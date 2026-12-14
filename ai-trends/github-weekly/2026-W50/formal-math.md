---
title: 'formal-math 深读：Anthropic 把「机器可验证的证明」变成了竞赛提交'
description: 'Anthropic 官方开源 6 个 Lean 4 形式化证明项目——Riemann zeta 函数零点、3SUM 与 APSP 亚二次算法、ETH 的反驳、VP≠VNP、格密码学量子算法、不变子空间问题——按 Palomar registry 的竞赛模板组织，CI 用独立 nanoda 内核加 landrun 沙箱交叉验证'
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-12-07
---

# formal-math 深读

> **TL;DR**：这是 **Anthropic 官方**仓库，不是社区项目——6 个 Lean 4 形式化证明，对应 2026 年数学界还没解决完的硬骨头，其中两项直接标注为「Claude」的工作：ETH 的反驳（`eth/`）和 VP ≠ VNP（`vp-vnp/`）。它空降本周周榜第一（涨星 +949，涨星/存量 **43.8%**，典型的新项目爆发），但真正值得看的不是 star，是**它把「模型能不能做 X」变成了一个可自动判定的工程问题**：CI 要求 `lake build` 通过且受信 comparator 之外无 `sorry`，再用独立的 `nanoda` 内核和 `landrun` 沙箱复验一遍。

## 是什么

一个 Lean 4 形式化证明仓库，每个子目录是一个**自包含的 Lake 工程**——各自钉死工具链版本、各自的 README 和构建说明，从子目录内部构建。整体结构照搬 [Palomar](https://palomar-registry.org/) 竞赛的提交模板：`Challenge.lean`（陈述待证命题）、`Solution.lean`（证明）、`comparator.json`（比对配置）、`formalization.yaml`（形式化声明）。

六个项目覆盖的命题：

| 目录 | 命题 | 工具链 |
| --- | --- | --- |
| `zeta23/` | Riemann zeta 函数超过三分之二的零点是简的且在临界线上（Alpöge–Furman） | Lean 4.33.0-rc2 |
| `3sum-apsp/` | word RAM 上 3SUM 需 O(n^1.9992) 步、(min,+)-product 与 APSP 需 O(n^2.99942) 步 | Lean 4.33.1 |
| `eth/` | 单机确定性图灵机计数 k-CNF 的满足赋值，**反驳指数时间假设**（标注为 Claude 的工作） | Lean 4.33.1 |
| `vp-vnp/` | VP ≠ VNP，且 VNP 不包含于 VP 的闭包（标注为 Claude 的工作） | Lean 4.33.1 |
| `lattices/` | 四篇格问题与格密码学论文的主定理，含格上「星系拟多项式」量子算法 | Lean 4.34.1 |
| `isp-hilbert-spaces/` | ℓ² 上存在只有 {0} 与 ℓ² 两个闭不变子空间的有界算子——**不变子空间问题有否定答案** | Lean 4.34.1 |

`lattices/` 目前没有 `formalization.yaml`，**不提交 Palomar**，CI 只在手动运行时（`workflow_dispatch`）验证，且用自己的一套工具链 pin。

## 技术亮点

**判过标准是双重的，不只看能不能编译。** CI 的通过条件有两条硬要求：

1. `lake build` 在钉死的工具链上成功，且**除受信的 comparator 陈述文件（`Challenge.lean`、`Challenge/<Topic>.lean`）外不出现 `sorry`** —— 「没证完」用 `sorry` 占位是 Lean 里的常规操作，这里被明确禁止。
2. Palomar registry 的验收检查（`leanprover/comparator`，配一个工具链匹配的 `lean4export`、**独立的 `nanoda` 内核**和 **`landrun` 沙箱**）在它声明的每个 comparator 配置下都打印 `Your solution is okay!`。

用**另一个内核**复验，是这套流程最关键的一环：`nanoda` 不是 Lean，意味着证明不依赖 Lean 自身的信任假设。同理，`landrun` 沙箱保证 comparator 在受限环境里跑。

**CI 是增量的，且 pin 是可审计的。** PR 和 push 只验证**有文件改动的那个项目目录**；只改 CI 配置或文档则不验证任何项目（除非改的是 `.github/pins/<project>.env`，那就验证该项目）。PR 复用同一工具链和 manifest 的上次 Lake 构建（只重建改动的 module），合并到 `main` 和手动运行则从头构建。工具链版本全部钉在 `.github/pins/<project>.env` 里，每个项目可以用不同版本——`vp-vnp/` 甚至把 Mathlib 钉到了 `0df444a` 这个具体 commit。

**新增项目的门槛写死在 README 里**：`lakefile.toml`、`lean-toolchain`、`lake-manifest.json`、一个只依赖 Mathlib 的 `Challenge` 模块（陈述主定理）、一个从库中证明它们的 `Solution` 模块，以及至少一个 comparator 配置。

## 后续发展建议

**技术判断：这是能力评测范式的一次迁移，值得内部平台跟进。**

过去判断「模型能不能做 X」靠跑 benchmark、看分数，问题是分数不可复现、容易被污染。`formal-math` 换了个思路：**把命题写成机器可判定的形式，然后让一个独立验证器说了算**。这是把主观问题工程化的典范——`sorry` 被禁、独立内核复验、沙箱隔离，三个约束加起来构成一条可信的证据链。

对内部平台的直接启示有两条：

- **任何「模型能不能做 X」的验收，都可以往「有没有独立验证器」上收。** 不必都是数学——代码迁移、依赖升级、配置生成都能设计出类似 `comparator.json` 的比对配置：不看模型说了什么，只看产物在独立实现下行为是否一致。这跟上一期 `rust-anything` 的 `gate` 闸门是同一条思路，但这里的验证器更严格——它不看 diff，跑语义。
- **`Challenge` / `Solution` 分离值得抄。** 把「命题」和「证明」拆成两个文件，命题部分单独接受外部验证器的审查，模型只能动证明部分。这比「让模型自己写测试自己过」强，因为测试和实现共享同一个错误来源。

**两个需要保持清醒的地方**：`lattices/` 不在 Palomar 提交范围内，说明这批证明并非都在走竞赛验证流程；仓库 2,166 star、涨星/存量 43.8%，是典型的「新鲜事」曲线，还看不出长期维护迹象——CI 配置、pin 文件、Mathlib 版本升级都是持续成本。仓库**没有 release，也没有任何 topics**。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看协议侧动向 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)

## 如果你想

- 想了解 Agent Skill 的组织方式 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
