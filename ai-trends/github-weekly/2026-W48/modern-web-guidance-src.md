---
title: 'GoogleChrome/modern-web-guidance-src：让编码 Agent 用上「当前这版」Web 最佳实践'
description: 'Modern Web Guidance 深度解读——262 条 Web 特性指南的检索式供给、Baseline 与 Origin Trial 门控、带 Playwright grader 的 eval 闭环与 uplift 快照，以及指南内容 CC-BY 4.0 的授权边界'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-11-23
---

# GoogleChrome/modern-web-guidance-src：让编码 Agent 用上「当前这版」Web 最佳实践

> **TL;DR**：**本周涨星 +3,575，总 star 10,266，811 fork**，涨星占存量 **34.8%**，是典型的新项目爆发。TypeScript，代码 **Apache-2.0**、指南内容 **CC-BY 4.0**，建仓 2026-01-27，最近提交 2026-11-22，**至今没有 release**，384 个 open issue。它由 Google Chrome、Microsoft Edge、Mozilla Firefox 和 MDN 团队共同维护，把 Web 平台知识做成 **262 个现代 Web 特性**（CSS 与布局 140、HTML 与 DOM 37、JavaScript 与 APIs 85）的可检索条目，并配了一套带 Playwright grader 的 eval 闭环。

📅 数据窗口：2026-11-17 ~ 2026-11-23 ｜ 🏷️ 上下文工程 / 编码 Agent 知识供给 ｜ 本周涨星 +3,575 ｜ 总 star 10,266

## 是什么

[GoogleChrome/modern-web-guidance-src](https://github.com/GoogleChrome/modern-web-guidance-src) 是 [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) 的源仓库，装着编写、校准和评测内容的代码与文档。装完后，编码 Agent 会在相关任务上激活 `modern-web-guidance` skill，通过 CLI 把针对性指南拉进上下文。

它要解决的问题在 README 的 Why 一节写得很直白：训练数据里塞满旧代码，**所以 Agent 倾向于默认写老写法**，为已有原生实现的活儿写出臃肿的 JavaScript。

## 技术亮点

**第一，它走的是检索式上下文供给，不是把文档塞进上下文。** 三步：Agent 跑 `modern-web-guidance search "<query>"`，工具**用离线、零依赖的 embedding 模型加 BM25** 在本地匹配最佳指南，不调用搜索 API、不需要 API key；再 `retrieve <guide-id>` 把代码模式、坑和 fallback 精确插进上下文窗口。README 还给了一条很硬的自检口径：**指南被设计成 token-efficient，靠 eval 剪掉模型本来就会的低价值内容**。

**第二，「该不该用」被写成了分级策略，而不是一句「用最新的」。** Safe Adoption of Modern Features 一节把特性分开处理：纯增量增强（可让老浏览器静默忽略）与关键行为（dialog 控件、network beacon）分别给不同深度的 fallback；fallback 优先用**轻量的、针对场景的自定义实现（少于 50 行代码）或条件加载的 polyfill**，而不是重型第三方包；还专门记录平台坑，比如 `fetchLater()` 的 **64KB payload 配额**和 macOS 特有的滚动条行为。

**第三，最值钱的是它给这套东西配了评测。** eval 流程是闭环：专家写指南和 demo，生成针对真实 webapp（`daily-grind`、`devtools-times`）的任务与 golden solution，用 Playwright grader 校准——**对 golden solution 必须 100% 通过，对未修改的基线应用必须 100% 失败**——再跑有 skill 与无 skill 的端到端对比。指标是两个：**opportunity 是 100% 减去无引导时的通过率，uplift 是引导后减无引导**；README 明说，如果模型不用这套指南也能过，**就把这条建议剪掉**。

**第四，最近一次 eval 快照是可核对的数字。** Nov 8 那行：`antigravity_cli (gemini-4-argon)` 214 个任务、1673 项检查，**58% → 94%（+36pp）**；`codex_cli (gpt-6.1-sol)` 215 个任务、1795 项检查，**54% → 82%（+28pp）**；`claude_code (opus-5-5)` 215 个任务、1801 项检查，**57% → 88%（+31pp）**。

**第五，实验性特性有门。** Origin Trial API 和 volatile 特性（单引擎、3 个月内发布或仍在稳定中）**仍能被 search 到，但 retrieve 被 gate 住**，需要开发者显式同意；解锁靠仓库根目录或 `~/.mwgrc` 里的 `allowOriginTrials`、`allowVolatileFeatures`。浏览器兼容数据直接接 **Baseline** 项目的实时数据。

**第六，隐私这节比多数开源项目具体。** 采集的是安装次数、调用方 Agent 名、指南检索 ID 和 **Agent 生成的 CLI 搜索词**；**不采集原始用户 prompt**；采集代码位置直接给到 `src/cli/modern-web.ts`；关掉靠环境变量 `DISABLE_TELEMETRY=1`。

## 后续发展建议

**第一，这是「上下文工程」这条线目前最完整的样本，因为它把知识供给做成了检索而不是投喂。** 262 个特性对应一个 CLI 检索接口和一个约 205 token 的 skill 包，**上下文里放的是当下这一条指南，不是整本手册**。内部平台的知识供给若还在用「把文档塞进提示词」，成本和命中率都比这个差一档。

**第二，「该不该用这个新特性」应该是知识条目的一部分，而不是 Agent 的临场判断。** fallback 分级、Origin Trial 门控、Baseline 兼容数据合在一起，**把渐进采用做成了检索结果的一部分**。内部平台可以直接抄这个形状：**每条知识必须同时写清「怎么用」「什么时候别用」「怎么退」。**

**第三，最该抄的是它给知识配 eval 的那条纪律。** 「模型本来就会的建议就剪掉」把知识库从「作者觉得重要」变成「可证明有用」。内部平台要给 Agent 供给内部规范（我们的组件用法、接口约定），**没有 eval 就只是把过时的内部 wiki 换个地方放**。

**风险与局限**：这个仓库**至今没有任何 release**，**384 个 open issue 对 10,266 star 约 3.7%**；**指南内容是 CC-BY 4.0，代码才是 Apache-2.0**，内部平台若要把指南内容直接搬进自己的知识库，得先处理署名义务；更新链路本身有单点风险——README 写明 **Anthropic 于 10 月 12 日停止在 `claude-plugins-official` 市场更新第三方插件，导致安装停在 `v0.0.194`**（issue #3533），官方给的解法是改用 `googlechrome` 市场。**知识新鲜度依赖的正是这套插件分发链路，一旦它断了，指南就停在旧版本**——而这恰恰是这个项目要解决的那个问题本身。

## 下一步

- 想看同一周的沙箱隔离怎么做 → [Claude-Cage 深度解读（本期同期）](./claude-cage.md)
- 想看「品味」怎么写成可执行 checker → [taste-skill 深度解读（往期）](../2026-W47/taste-skill.md)

## 如果你想

- 想理解 Agent 上下文该怎么工程化 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看 Agent 工具全景 → [AI 工具全景](../../../ai-coding/tools/overview.md)
- 想看可复用组件与开源项目清单 → [开源项目推荐](../../research-highlights/open-source.md)
