---
title: 'forma 深读：953 MB 的 Blender 栈，换成 1.7 MB 的纯 Rust 二进制'
description: 'wrong-nebula/forma 用纯 Rust 重写 headless Blender 的建模、布尔与预览工作流——冷启动评测加 GLB 导出从 1,306.8 ms 降到 15.3 ms，12 模型 token 从 294,661 降到 84,551，通过率从 79.1% 提到 95.5% 到 100%，MCP 工具 schema 只占 900 个 o200k token'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-07
---

# forma 深读

> **TL;DR**：**建仓仅 4 天，11,778 star**，本周新锐榜第二。它做的事是**把 headless Blender 的 3D 建模、布尔运算和预览工作流整个换掉**——不是插件、不是包装，是用纯 Rust 重写：953 MB 的桌面栈和脆弱的 `bpy` 脚本，换成 **~1.7 MB** 的单个二进制（原生）或 **~0.8 MB** 的 WASM 包。README 给的对比表很硬：冷启动评测 + GLB 导出从 1,306.8 ms 降到 **15.3 ms**，12 个模型的完成 token 从 294,661 降到 84,551，**通过率从 79.1% 提到 95.5%–100%**，峰值内存从 223 MB 降到 6–14 MB。

## 是什么

一个为 AI agent 设计的 headless 3D 多面体建模引擎，形态是 CLI + WASM + MCP server 三合一，GPL-3.0 协议。

被替换掉的是 Blender 的 `bpy` 脚本那一套。Forma 的替代品是四样东西：

- **一门声明式管道语言 `Forma-Pipe`**，用 `|` 串起原语与操作：`box | bevel | shell | cut`。
- **语义化选择器**——`vertical`、`top_rim`、`bottom_rim`、`outer_rim`、`top`、`sides`，**不用脆弱的整数顶点索引**。
- **默认严格的流形 CSG 布尔**。
- **事务性快照**和内置的零 GPU 影棚渲染器。

功能面上：双精度多面体网格内核（watertight 流形多边形 / 三角形）、BVH 局部化布尔运算（自动分块 + 多孔图案回退）、保环倒角、shell/solidify、感知折痕的 Catmull-Clark 细分、`pipe`、`loft`（8..128 段）、螺旋 `thread`、`sweep`、`text3d`、`pattern_linear` / `pattern_radial`。

空间约束与特征查询这块值得单说：`clearance(a, b)` 做 BVH 加速的三维间隙检查、`section(part, z)` 做二维截面回路/面积查询、`features(part)` 做确定性几何事实提取（平面、孔与凸台、对称性、`min` / `p01` / `med` 壁厚，按零件惰性缓存）、以及 Euler 示性数诊断。

**最见功力的是 `forma lint`**：零 ML 权重的「工艺检查」加两两装配接触图（`INTERSECTING`、`CONTACT`、`NEAR_GAP`、`DISJOINT`）——**干净的构建额外消耗 0 个 token**。

导入导出覆盖 `.glb`（glTF 2.0，Y-up）、`.obj`、`.stl`，导出含原生 `.glb`（PBR + LSCM/三平面 UV）、**解析式 B-Rep ISO 10303-21 `.step` AP214**（抬升 `PLANE`、`CYLINDRICAL_SURFACE`、`CONICAL_SURFACE`、`SPHERICAL_SURFACE`、`TOROIDAL_SURFACE` 与精确的 `LINE` / `CIRCLE` / `ELLIPSE` / C¹ `B_SPLINE_CURVE` 边，**对照 OpenCASCADE 8.0 验证过**）、`.3mf`、`.svg`、`.png`，甚至 `.blend`（经可选 Blender 桥）。

Agent 接入有四条路：**MCP、CLI、Agent Skill（`SKILL.md`）、GBNF 受限解码语法**（`grammar/forma_pipe.gbnf`）。还有 `llms.txt` 这种机器可读索引。

## 技术亮点

**一、它优化的不是「性能」，是「agent 的成功率」。** README 的对比表把六个维度并排放，最反直觉的是两个：**完成 token 少 3.49 倍**、**通过率提升 16.4 个百分点**。

原因在语言设计里：`bpy` 脚本要求模型写出正确的 Python API 调用序列，任何一个参数错就是整体失败；而 `Forma-Pipe` 是**声明式管道**——`box | bevel | shell | cut` 这种形式，**模型更容易生成合法序列，而且失败点是局部的**。**token 减少是结果，通过率提升才是目的**。这一点比 89× 的速度提升更值得注意——速度对 agent 任务不是瓶颈。

**二、MCP 工具 schema 只占 900 个 `o200k` token，4 个工具。** 4 个工具是 `eval`、`inspect`、`tx`、`export`，且做了融合设计：`eval(out=[])` 把求值和输出合到一次调用、`export(paths=[])` 批量导出、`observe()` 走增量优先、`sync:` 处理陈旧状态。这是**认真对待 agent 上下文预算的设计**——README 把「MCP Tool Schema Budget」单列成一行的做法本身就说明作者知道工具 schema 是 agent 成本的一部分。

**三、`--strict` 和事务性 eval 构成安全网。** `forma eval --strict --critique --out out.glb script.forma`——事务性求值 + 零 token 的干净构建批评。**编译不出错、破坏不了当前状态、还能自动挑毛病**，这三条同时具备的工具目前不多。

**四、`forma-server` 被刻意隔离。** 独立的可选 HTTP/1.1 worker crate（`< 5 MB` 的 scratch Dockerfile），README 明确写「对核心 `forma` CLI、`forma-mcp` 或 `forma-3d` npm/WASM 包零影响」。**不让可选能力污染核心路径**，这是工具设计的纪律。

**五、目标规划器在跨引擎上做 backward planning。** 从期望的输出倒推选引擎、复用共享前置——可用引擎包括 Forma（几何与 CAD 导出）、Hullyeah（网格条件化与碰撞外壳）、BoneDry（绑定与动画）、Jolteon（光照与渲染）、RootCause。

## 后续发展建议

**技术判断：这条路的价值不在 Blender，在「专用重写」这个模式本身——但要按可复现性打折。**

- **专用重写的真正收益是「把不确定性从 agent 身上移到工具里」。** `bpy` 是一套庞大、脆弱、对模型不友好的 API；Forma 用一门 4 工具、900 token 的专用语言重写同一个领域。**当通用工具对 agent 不友好时，为 agent 重写一遍专用工具可能是最高杠杆的一件事**——尤其在冷启动、内存、schema 预算三个维度同时吃紧的场景。这跟 [llm.asm](./llm-asm.md) 是同一个逻辑的两个极端：一个从 CAD 领域往小了做，一个从操作系统整个往下做。
- **「为模型设计一门窄语言」比「给模型一个复杂 API」更有效。** 这一条可以直接搬到内部平台：**凡是 agent 调用频繁、参数复杂的外部系统，都值得做一层窄接口**。内部平台的 MCP 网关如果只是把下游 API 原样映射出去，等于把复杂度全部转嫁给模型。
- **验证机制要能独立于生成机制。** `.step` 导出对照 OpenCASCADE 8.0 验证、lint 用零 ML 权重的确定性规则——**用独立的实现来验生成结果**，这条思路和 [formal-math](./formal-math.md) 的独立 `nanoda` 内核是同一个。

**需要标注的信号**：**仓库 description 写「1.2 MB pure-Rust rewrite」，README 写「~1.7 MB native / ~0.8 MB WASM」，数字对不上**——要么 description 过期，要么统计口径不同，看的人要自己核。另外两个信号：open issue 156（建仓 4 天，对一个 11,778 star 的项目算正常），最新 release `v0.4.6` 是 **2026-12-07 当天**发的，发版节奏很密。benchmark 里说的「12 个模型 / 9 个实验室」是**作者自己的评测**，README 提到完整复现步骤在 `benchmarks/`——**但按作者自己的数字评估自己的产品，天然需要打折**。正确的用法是：拿它的设计思路（窄语言、schema 预算、零 token lint），而不是直接引用它的性能数字。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看同一条路线的极端版本 → [llm.asm 深读：裸金属 UEFI 上跑 35B MoE](./llm-asm.md)

## 如果你想

- 想知道这些 Agent Skill 怎么组织 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
