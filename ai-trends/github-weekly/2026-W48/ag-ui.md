---
title: 'ag-ui-protocol/ag-ui：把「Agent 怎么跟人说话」定成一份可冻结的协议'
description: 'AG-UI 深度解读——1.0 规范冻结与 JSON Schema 生成 SDK、31 类事件八族的事件模型、AG-UI 与 MCP / A2A / A2UI 的分层边界、CopilotKit 主导的生态，以及 604 个 open issue 暴露的协议落地成本'
audience: advanced
difficulty: 🟡
status: published
lastUpdated: 2026-11-23
---

# ag-ui-protocol/ag-ui：把「Agent 怎么跟人说话」定成一份可冻结的协议

> **TL;DR**：21,233 star、2,158 fork，**本周涨星 +3,620，涨星占存量 17.0%**。TypeScript，MIT，仓库建于 **2025-05-07**，最新 release `release/2026-11-21`（2026-11-21），最近提交 2026-11-22，**604 个 open issue**。AG-UI 是「Agent ↔ 前端应用」的**运行时事件协议**，与 MCP（给 Agent 工具）、A2A（Agent 之间协作）**互补而非竞争**。

📅 数据窗口：2026-11-17 ~ 2026-11-23 ｜ 🏷️ Agent 协议 / Agent-UI 交互 ｜ 本周涨星 +3,620 ｜ 总 star 21,233

## 是什么

[ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui) 的定位句是：**The open protocol that connects any agent to any app.** 它要解决「Agent 不适合请求/响应模型」这件事——Agent 会流式吐 token、会在响应中途调工具、会改共享状态、会等人类、会开 subagent，而每个框架做法都不一样。AG-UI 用**一条双向事件流**替换这些自定义接线：Agent 发出带类型的事件，任意客户端都能渲染，**不管这个 Agent 是哪个框架写的**；同一个 Agent 可同时驱动 Web、App、终端或 Slack。

按 README 的说法，它和另外两个开放协议互补：**MCP 给 Agent 工具与上下文，A2A 让 Agent 与其他 Agent 协作，AG-UI 把 Agent 带到用户面前**，一个 Agent 常常三个都用。

生态面：README 明说 AG-UI **已被 Google、Microsoft、Amazon、Oracle 采用**，集成覆盖 LangChain、CrewAI、Microsoft Agent Framework、Google ADK、AWS Strands Agents、Mastra、Pydantic AI、LlamaIndex、Agno、AG2、Claude Agent SDK 等（每个都有 Dojo 在线 demo）；客户端有 CopilotKit、Slack & Teams、终端、OpenBot。官方 SDK 为 TypeScript、Python、.NET，外加 Kotlin、Go、Rust 等社区 SDK。项目由 CopilotKit 创建。

## 技术亮点

**第一，1.0 把「协议」落到了工程可依赖的形态上。** README 用 IMPORTANT 标出：**AG-UI 1.0 已发布，协议有稳定且冻结的规范，由 JSON Schema 支撑，TypeScript / Python / .NET 三个 SDK 都从这份 schema 生成**；并且**双向向后兼容——0.x Agent 能配 1.0 客户端，反之亦然**。schema 生成 SDK 意味着**事件类型、字段名、序列化行为不会在实现之间漂移**，双向兼容意味着框架升级可分批推进。

**第二，事件模型分层，且只有一层是必需的。** 1.0 定义 **31 类事件、八个族**：生命周期与步骤、文本消息、工具调用、状态（`STATE_SNAPSHOT` + `STATE_DELTA` 的 JSON Patch）、推理、活动、子 Agent、透传（`RAW` / `CUSTOM`）。README 明确：**只有 run 生命周期是必需的**，最小 Agent 发几个事件就能跑起来，之后按需生长。**这是协议的正确形态——最小内核加可选扩展面。**

**第三，共享状态用「快照 + JSON Patch 增量」表达，这是它与生成式 UI 规范的关键分野。** README 的 NOTE 写得很清楚：**A2UI、MCP Apps、Open-JSON-UI 是「生成式 UI 规范」，描述 Agent 想展示什么界面；AG-UI 是承载这些载荷的运行时协议**。生成式 UI 的产物最终仍要靠 AG-UI 这条事件流送回前端。

**第四，传输层可选，不是写死的。** 规范定义了 HTTP + SSE 和二进制 HTTP + Protobuf 两种绑定，**middleware 还能适配任意来源的事件**。这让「Agent 跑在本地还是另一个集群」变成一次传输层选择，而不是一次协议重写。

**第五，「人在环路」被写成协议语义而不是 UI 约定。** 特征表里 Human in the loop 一行是：**运行以 `interrupt` 结果结束，用户批准、修改或拒绝，下一次 run 恢复**；Subagents 一行写明**每个事件都归属到产生它的 subagent run**。前者是可被 harness 编排的状态机。

## 后续发展建议

**最有价值的判断是：AG-UI 与 A2A 不在同一层，把它们放进一张「协议竞品图」比较是错的。** README 的 Where AG-UI fits 一节给出明确三分：**MCP 管工具与上下文、A2A 管 Agent 之间的协作、AG-UI 管 Agent 到用户这一段**，AG-UI 甚至能作为说 MCP 或 A2A 的 Agent 的前端。由此得到四条判断：

- **跨系统集成的前端边界正在被标准化。** A2A 解决「Agent 与 Agent 怎么委派」，AG-UI 解决「Agent 与前端应用怎么传状态与事件」，**两者是同一张图的上下两层**。内部平台若同时做跨系统委派和前端交互，**应分别选型，不要互相替代**。

- **协议成熟的标志不是「事件多」，而是「能不能生成代码」。** AG-UI 1.0 的关键动作是**用 JSON Schema 冻结规范并从它生成三语言 SDK**。选协议的硬判据应是：**规范有没有机器可读的单一定义？SDK 是不是从它生成的？**

- **事件族的设计值得抄。** 「只有生命周期必需」加「状态用快照 + JSON Patch」加「每个事件归属到具体 subagent run」，是长时运行、多 Agent 协作下**前端可观测性的最小充分集合**。

- **生态背书已跨过单点依赖。** README 明说 **Google、Microsoft、Amazon、Oracle 都已采用**，框架集成覆盖十家以上主流框架。**协议层一旦有多家大厂同时押注，迁移成本就是护城河**。

**风险与局限**：**604 个 open issue 对 21,233 star 是 2.8%，比例明显偏高**（同期 chrome-devtools-mcp 只有 139 个对 58,880 star），说明规范细节与框架集成的边缘问题仍密集；**协议由 CopilotKit 创建并主导演进**，治理集中度是长期风险；最新 release 标签是 `release/2026-11-21` 这种**日期式命名而非语义化版本号**，与 spec 的 1.0 并不同步——**生产接入方必须自己固定版本，不能靠 semver 判断兼容性**；事件频率上限、state 分片策略这类数字 README 未给，**未核实**。

## 下一步

- 想看「人怎么把判断塞回 Agent 上下文」 → [plannotator 深度解读](../2026-W47/plannotator.md)
- 想看 Agent 侧的可观测与调试工具接入 → [chrome-devtools-mcp 深度解读](./chrome-devtools-mcp.md)
- 想看「换一个无前情上下文当评审者」 → [elephant-goldfish-model 深度解读](../2026-W47/elephant-goldfish-model.md)

## 如果你想

- 想理解 Agent 间委派协议与 Agent-UI 协议的区别 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
- 想比较各家 Agent 工具形态 → [AI 工具全景](../../../ai-coding/tools/overview.md)
- 想看 Agent 平台该有哪些基础设施层 → [AI Native 方法论](../../../ai-harness/index.md)
