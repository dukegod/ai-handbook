---
title: 'mdiri-ai/SoduWork：多 harness 之上的一层「请求—评审—签字」'
description: 'SoduWork 深度解读——Hub 作为事实单一来源、ACP 与原生 adapter 接多个 harness、插件即版本化工作流、请求自带验收标准与独立 AI 评审，以及 475 个 open issue 背后的成熟度信号'
audience: advanced
difficulty: 🟡
status: published
lastUpdated: 2026-11-23
---

# mdiri-ai/SoduWork：多 harness 之上的一层「请求—评审—签字」

> **TL;DR**：6,829 star、549 fork，JavaScript + MIT，**建仓 25 天（2026-10-29）**，最新 release **v1.13.19（2026-11-19）**，最近提交 2026-11-23，**475 个 open issue**。它是本期最标准的「多 Agent 协作平台」样本：**Hub 做事实单一来源，ACP 与原生 adapter 把多个 harness 接进来，请求自带验收标准、独立 AI 评审、人签字**，插件是版本化、可评审、可授权、可撤销的方法包。

📅 数据窗口：2026-11-17 ~ 2026-11-23 ｜ 🏷️ 多 Agent 编排 / 团队协作 / harness 聚合 ｜ 本周涨星 未进周榜 ｜ 总 star 6,829

## 是什么

[mdiri-ai/SoduWork](https://github.com/mdiri-ai/SoduWork) 自述为 "The AI-native engine for teams and their agents"，一句话是 **"A chat ends with an answer. A SoduWork request ends when the person who asked signs off."**

形态上是 Hub、管理控制台、桌面客户端三层：首次运行在本机拉起三者，本地用 SQLite 就能跑；给团队部署用 `python3 ops/self-host/deploy.py up` 起这三者加 PostgreSQL，前面挂 HTTPS 反代。模型侧是自建的 Model catalog，Pi 内置。

架构上最关键的一点是：**请求、执行、评审、复用全都在同一个 issue 池里流转**。

## 技术亮点

**第一，它把「harness」和「模型」显式分开了。** README 原话：*"A harness is the agent runtime that does the work. It is not the model."* 所有 harness 通过**一个 adapter 接口**接入，issue、插件、评审都不依赖单个 harness；支持 ACP 的程序加一条目录声明就能接进来。

**第二，多 harness 接入是分层的，不是逐个重写。** 对照表写得很清楚（摘要标 9 个，表里列 7 个）：**Pi 内置**；**OpenCode 与 Codex 走原生 adapter**；**DeepSeek Harness、Qwen Code、Kimi Code、Codex Harness 走 ACP**。有个容易踩的细节：Codex 用它自己的 OpenAI 账号，**不会自动使用你在 Model catalog 里配的 API key**。

**第三，多 Agent 协作被拆成五层，并且明确「Agent 不会自己把活交给另一个 Agent」。** 表格列出 Harness、Single method、Combined methods、People and agents、In parallel 五层，决定权分别是 harness 自身、Skill 或插件、插件工作流、请求人与承接人、Hub。原文：*"Agents don't hand work to other agents on their own."* 这是它和「多 Agent 编排器」路线最实质的差别——编排权留在人手里。

**第四，插件不是 prompt，是带版本与验收标准的包。** README 把 Skill、Agent、plugin、app 按七项能力对齐：只有 plugin 和 app 同时具备逐步流程、切换 harness、验收标准加 AI 评审加签字、版本化、UI。plugin 是 JSON——`schemaVersion`、`key`、`version`、`workflow.nodes`，节点有 `ai`、`ai_review`、`publish`，`ai_review` 可 `dependsOn` 前一步。**方法与环境分离**：插件定义方法，harness、模型、runner、密钥在绑定插件时才选。

**第五，Runner 的执行语义写得很实。** runner 通过 WebSocket 连 Hub，**每次派发都有 ID，同一个任务不会被取两次**；每个 harness 跑在自己的子进程里；**事件先落盘在执行主机上，断线后再补发**。

**第六，数据去向这章对得住企业选型的第一问。** 自托管时 issue、插件、聊天历史存在自己的 Hub，任务在你选的目录里跑；**每次运行拿一个短期凭证，密钥不明文写进 harness 的配置文件**。不利的一面它也写了：发给所配置服务商的 prompt 和文件，对那个服务是可见的。

## 后续发展建议

**第一，「多 harness 聚合」已经从「各写一个 Agent」走到「一层适配器加一个事实源」。** 从 W45 的 [DeepSeek 原型](../2026-W45/dsh-superagent.md)、W46 的 [OpenMausBot](../2026-W46/openmausbot.md) 到本期，演进很清楚：模型层收敛成目录，harness 层收敛成 adapter，协作层收敛成一个 Hub。**内部平台最该抄的不是它的界面，是「Hub 是事实单一来源」这条不变式**——issue、workflow、approval、evidence 都在 Hub，客户端只是视图，换 harness、换客户端、换模型都不会丢记录。

**第二，它把「验收标准、独立 AI 评审、人签字」做成了默认流程而不是可选项。** 每个请求都带验收标准，一个**独立的** AI 评审逐条检查，人做最终判断。这和 W47 的 [Elephant/Goldfish](../2026-W47/elephant-goldfish-model.md) 是同一条线（评审者必须有独立性），但它被固化成了平台的默认数据结构。**内部平台若只做「Agent 交付、人看一眼」，缺的就是「请求自带验收标准」这个字段。**

**第三，插件是这套体系里最有迁移价值的部分。** 方法与环境分离、版本不可变、可移植，加上评审—授权—撤销三件套，**这是把「一个人的用法」变成「团队资产」的最小机制**。取舍也要看清：README 明说 plugin 不总是 workflow，workflow 才是给多步工作、审批点和失败恢复用的。

**第四，它对「多 Agent 编排」的定义是克制的，这既是优点也是天花板。** 「Agent 不会自己交接」意味着自治度低、可预测性高——内部平台选型要先问清楚：要的是可预测的流水线，还是自治协作？

**风险与局限**：**475 个 open issue 对 6,829 star 约 7%**，远高于同量级项目，是「需求极宽加早期不成熟」的强信号；**v1.13.19 说明发版极频繁，建仓 25 天就走到 1.13**，接入方需要锁版本；README 自述 **public beta**，明确写着生产前先评估。它自列的硬限制也要照抄：**「Runners 和 skills 不是通用沙箱，实际隔离取决于 harness 和你的环境，只把 runner 接到你信任的 Hub」**；云端交接只搬上下文，不搬运行中的进程和浏览器会话；**账号计量与客户端更新轮询（每 6 小时）没有关闭开关**，只能靠自建 Hub 规避。

## 下一步

- 想看 Agent 的知识供给怎么做 → [Modern Web Guidance 深度解读（本期同期）](./modern-web-guidance-src.md)
- 想看「人在环路」怎么产品化 → [Plannotator 深度解读（往期）](../2026-W47/plannotator.md)

## 如果你想

- 想理解 Agent 协作为什么要职责分离 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看协议层怎么做可信传递 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
- 想看 Agent 工具全景 → [AI 工具全景](../../../ai-coding/tools/overview.md)
