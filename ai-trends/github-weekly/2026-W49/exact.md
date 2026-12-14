---
title: 'expo/exact：把 UI 声明成语言，让 Agent 用十个操作确定性驱动每个平台'
description: 'expo/exact 的深度解读——Agent 原生全平台框架、十个操作统一驱动 web 与 iOS macOS Android Linux Windows、可 seek 的时钟让 Agent 与测试不再 sleep、Contract 语言让整个应用进上下文窗口、性能预算作为硬约束，以及 pre-1.0 无 release 的成熟度边界'
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-11-30
---

# expo/exact：把 UI 声明成语言，让 Agent 用十个操作确定性驱动每个平台

> **TL;DR**：5,351 star、175 fork，建仓 2026-11-02，存活 28 天，MIT，**Rust**，最近提交 2026-11-30，81 个 open issues，**目前没有任何 release**。README 明确写着：**pre-1.0、每天都在变、无打包发行版、无 API 稳定性保证、无向后兼容层，要自己从仓库 checkout 构建。**

## 是什么

Expo 做的全平台应用框架，主张不是 cross-platform 而是 **all-platform**：Web 用浏览器自己的 DOM 与 CSS，iOS 用 UIKit，macOS 用 AppKit（不用 SwiftUI），Android 用硬件加速的 RenderNode 配 Material 3，Linux 与 Windows 直接绘制。「全平台」只是把每个平台都做对之后的副产品。

三条优先级：**Agent Native**、**Speed is King**、**No Compromises**。

## 技术亮点

1. **十个操作驱动所有平台。** `tree`、`screenshot`、`tap`、`type`、`state`、`layout`、`logs`、`clock`、`prefer`、`perf`——同一套操作跑 web、macOS、iOS 模拟器与真机、Linux、Android、Windows，统一入口是 `scripts/agent.mjs`。

2. **时间可以被 seek，这是全项目对 Agent 最值钱的一条。** 在 driven mode 下，**时间只在 driver 移动时钟时才前进**（`clock +60000`、`clock settle`）。README 的原话：Agent 和测试**永远不需要 `sleep()` 等动画或网络定时器，因此永远不会因为时序而 flaky**。

3. **UI 用 `Contract` 声明。** 紧凑、严格类型、无隐藏副作用、无数据竞争，和应用逻辑之间只有**一个显式边界**。关键承诺：**整个应用能塞进模型的上下文窗口**；开发构建把每个渲染节点映射回声明它的那一行；编译器每次最多报 20 条结构化、可执行的诊断。

4. **一条命令完成验证。** `bun exact.mjs verify` 构建应用、跑全部已写测试、验明暗两色、多种屏宽、无障碍树、动态字号溢出与滚动手感，输出一份结构化报告。

5. **性能是硬约束，不是事后调优。** 冷启动到首帧 100 ms p50、保存到呈现 100 ms p50、首帧前零 app JS、web runtime 约 20 KB、单 crate 改动 30 秒内重建。预算写在 `rules/RULES.md` 里，**每次改动过闸，其余每小时跑，性能回退自动二分到 breaking commit**。Conduit 基准上 web 版 26 KB，对比 React 19 的 81 KB，可交互时间比 React SSR 水合完成早约 300 ms。

6. **原生优先级的判定规则是 `author → platform → default`。** 不写就用平台真控件（iOS 上是 UIKit，macOS 上是 AppKit，Web 上是浏览器自己的 DOM）；写了就完全自控。60 多个官方包覆盖相机、passkey、HealthKit、通知、定位、地图、支付、语音等，还能通过 native module（Swift / Kotlin / Rust）接自定义控件，用 access hatch 拿回真实平台对象。

## 后续发展建议

**「可 seek 的时间」比「十个操作」更值钱。** 只要 Agent 驱动的界面里还有动画和定时器，验证就会退化成 flaky 测试；把时间从环境变量变成 driver 控制的资源，等于**给 Agent 一台确定的实验台**。这个思路应该被搬到任何「Agent 要能自己验证结果」的场景——数据管道、部署后的冒烟检查、后台任务复现——而不只是 UI。

`Contract` 那种「整个应用塞进上下文窗口」的设计，与本期 Obsidian 官方 skill 的思路是同一问题的两种形态：**都在把工具的接口压缩到模型能完整持有的规模**。接口大到模型装不下，Agent 就只能盲调。

风险要说透：README 自己写了 pre-1.0、无 release、无稳定性保证、无兼容层；28 天 5,351 star、81 issue，骨架很大但还很脆；175 个 fork 对 5,351 star 的比例极低，说明**大部分人只是围观**。

内部平台选型时，真正该抄的是两条判据——**有没有把时间、随机数、副作用这些不确定源显式化**，以及**错误能不能被结构化地报出来**（20 条诊断、映射回声明行）。这两条比框架本身重要得多。

## 下一步

- 看文档类 Agent 的接入契约 → [MROffice](./mroffice.md)
- 看「让 Agent 跑起来」的另一条路线 → [nod](./nod.md)

## 如果你想

- 想看工程范式 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
