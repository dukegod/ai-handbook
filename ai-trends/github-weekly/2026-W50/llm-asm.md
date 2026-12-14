---
title: 'llm.asm 深读：没有 Linux、没有 CUDA、没有驱动、没有 libc，在 UEFI 里跑 35B MoE'
description: 'alesha-pro/llm.asm 用纯 x86-64 NASM 写 UEFI Ring-0 启动器并手写 26,641 条 Ampere SASS 指令槽，在单张 RTX 3090 上跑 Qwen4-35B-A3B——64K 上下文占 22,398 MiB 显存，145 到 150 tok/s，峰值 153.5 tok/s，模型还能热重载运行中的 Ring-0 C 应用'
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-12-07
---

# llm.asm 深读

> **TL;DR**：本周新锐榜第 11，12 天 6,469 star。README 的副标题是一串否定句：**Beyond Linux. Beyond CUDA. Beyond the Operating System.** 这是一个 UEFI Ring-0 可执行文件，用纯 x86-64 汇编从冷启动把 GPU 拉起来，**零 Linux、零 CUDA、零 NVIDIA 驱动、零 libc**，直接在上面跑 `Qwen4-35B-A3B`（64K 上下文占 22,398 / 24,576 MiB 显存，**145–150 tok/s**，峰值 153.5），同时模型能写、编译并**热重载运行中的 Ring-0 C 应用**。

## 是什么

自述是「自演进的 Ring-0 AI 操作系统与 GPU 推理引擎」，语言是纯 x86-64 NASM 加手工汇编的 NVIDIA Ampere SASS，MIT 协议。

**启动路径**（README 的「Zero Stack, Cold Silicon to Tokens」）：

- UEFI x86-64 Ring-0 启动器 `loader.asm` 自己初始化**私有页表**、PCIe BAR0、VBIOS `FWSEC-FRTS`、SEC2、R610 GSP-RM 固件、Ampere `GMMU v2`，以及 `0xC7C0` 计算 / `0xC7B5` DMA 通道。
- 手写的 `SM86` SASS：**26,641 个自定义 128 位 Ampere 指令槽**，覆盖 DP4A 量化 GEMV、HMMA / IMMA Tensor Core prefill、Gated DeltaNet 递归、split-K attention 和 MoE kernel，**调度器违规为 0**。

**运行时**：

- **内置微型 C 编译器**，编译一个 Standard-C 子集（`<os.h>` 画布 API），**<1 ms** 直接在 Ring-0 RAM 里编成带边界检查的 8 字节字节码，跑在 32 KiB 代码 / 32 KiB 数据的沙箱里（50 万步上限）。
- **原子原地热重载**：模型通过 `app_write` / `app_read` / `app_list` / `app_run` 操作 16 个 RAM-FS 槽位。**编译错误不会崩溃也不会覆盖正在运行的应用**，编译通过则热重载进对应面板。
- **非阻塞分屏 UI（约 22 Hz）**：左面板常驻对话，右面板放 `nvtop` GPU HUD、RAM-FS 应用启动器，或运行中的 C / Web 应用。`wm_bg_pump` 以约 22 Hz 滴答，**在 Qwen4 生成 token 的同时派发按键**。
- **实时主题与 Ring-0 HTTP API**：`set_theme` 在 2 ms 内重绘 1280×800；`/effort off|low|high|xhigh` 切换可见的 `[THINK]` 推理过程且**不擦 KV cache**；纯 NASM 写的 Intel `e1000` / `e1000e` TCP/IPv4 在 `:8080` 提供 OpenAI 兼容的 HTTP / SSE API 和可编辑 Web UI。

**性能数据**（README 标注在单张 RTX 3090 24 GB GDDR6X 上实测，底下没有 Linux 内核、没有 `nvidia.ko`、没有 CUDA runtime）：

| 模式 | 模型 | 量化 | 上下文 | Prefill | Decode |
| --- | --- | --- | ---: | ---: | ---: |
| 裸金属 UEFI | Qwen4-35B-A3B | UD-IQ4_XS + 11 GiB PLE | 65,536（FP16 KV） | — | 145–150 tok/s（峰值 153.5） |
| 裸金属 UEFI | Qwen3.5-35B-A3B | Q4_K_M（20.5 GiB） | 65,536（FP16 KV） | — | **194–226 tok/s** |
| Linux 静态 ELF | Qwen3.5-35B-A3B | Q4_K_M | 65,536（FP16 KV） | 5,609.5 tok/s | 224.55 tok/s（对比 llama.cpp CUDA **+46.3%**） |
| Linux 静态 ELF | Qwen3.5-0.8B | Q8_0 | 8,192+ | 28,935.6 tok/s | 696.83 tok/s（**+66.8%**） |

README 里还直接放了一张 `llm.asm` 在 UEFI GOP framebuffer 上以 149.0 tok/s 跑 `Qwen4-35B-A3B` 的实时截图。

## 技术亮点

**一、它真正证明的是「推理栈的依赖可以一路剥到底」。** 剥的顺序是：操作系统 → CUDA runtime → 驱动 → libc → 操作系统 API。每一层剥掉后还要自己补上：PCIe 枚举、页表、固件握手、GPU 内存管理、TCP/IP 协议栈、显示输出。**这是一个把「AI 基础设施」这件事的物理底面摊开给人看的项目**——它的价值不在于实用，而在于**它让「推理需要一整套操作系统栈」这个假设变得可被质疑**。

**二、自演进的部分是环形闭合的，不是一个附加功能。** 模型运行在 Ring-0，能调用 `app_write` 把新代码写进 RAM-FS、调 `app_run` 跑起来、看结果、再改。**编译错误不崩溃、不覆盖运行中应用**这条约束是整个热重载设计的关键——**在一个没有进程隔离、没有内核保护的环境里，错误隔离必须由应用自己保证**。这是所有「自举」项目最容易做漏的地方。

**三、KV cache 与推理档位解耦。** `/effort` 切换可见推理不擦 KV cache——意味着调整思考深度不重算前缀。**这是推理服务里很实用但常被忽略的细节**，README 把它单列出来，说明是实测踩出来的。

**四、有对照组的自证。** README 不只给裸金属数字，还给了 Linux 静态 ELF 版本与 `llama.cpp` CUDA 的对比（+46.3% / +66.8% decode、+9.8% prefill）。**给出对照组才能让读者判断「提升来自绕过 CUDA 还是来自实现质量」**——这个诚实度比数字本身更值得信任。

**五、审计路径留了工具。** 那 26,641 个 SASS 指令槽由 `sass-toolchain` 验证，README 标注「调度器违规 0」并附链接。**给手写机器码配一个可复跑的审计工具**，这是低层项目里少见的做法。

## 后续发展建议

**技术判断：这是一个「边界探测」项目，不是产品——但它对内部平台有一条具体的启示。**

- **真正的启示是「依赖剥离」这个思考方式。** 内部平台做推理服务时，通常假设「有一套现成的运行时可用」。llm.asm 逼问的是：**每一层依赖都是必要的吗？** 剥掉一层能省多少？省下来的是成本、还是可移植性、还是攻击面？**对于要在多个环境（自有机房、边缘、客户的隔离环境）跑同一套推理的场景，这种追问直接决定架构。**
- **自举型系统必须自带错误隔离。** 模型能写代码、能改运行中的系统——这个组合一旦没有「编译失败不影响存量」的约束，一次幻觉就能毁掉整个环境。**这条设计约束比功能本身更值得抄**，而且它跟 [forma](./forma.md) 的事务性 eval、`--strict` 是同一个思路的不同量级。
- **但不要把它当成可用方案。** 手写 26,641 条 SASS 指令、手写 TCP/IP 栈、手写 C 编译器——**这个项目的维护成本无法被 star 掩盖**。它适合当参考实现读，不适合当依赖引入。

**需要标注的信号**：仓库 2026-11-25 建仓，12 天 6,469 star，**没有 release**（latest release 查询 404），open issue 44，12-06 仍在 push。README 里留了一行待办：「把即将发布的裸金属 Qwen4-35B-A3B 现场编码与热重载演示视频 / GIF 放这里」——**演示视频还没放**。同时 README 的性能数字全部是**作者自测**，没有第三方复现；`Qwen4-35B-A3B` 这个模型名本身也值得单独核实（README 里同时出现了 `Qwen4-35B-A3B` 和 `Qwen3.5-35B-A3B` 两种写法，**版本标注不一致**）。这些都属于「读的时候要留一分」的信号。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看同一条路线的另一端 → [forma 深读：953 MB 的 Blender 栈，换成 1.7 MB](./forma.md)

## 如果你想

- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
- 想看模型选型 → [模型选型决策树](../../model-selection/model-selection-guide.md)
