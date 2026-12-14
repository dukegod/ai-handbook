---
title: 'n8n-io/nod：把策略写进服务端而不是 prompt，Agent 才开始敢动手'
description: 'n8n 开源个人 Agent nod 的深度解读——自带电脑与浏览器、Linux 工作区沙箱、策略在服务端而非 prompt、默认不信任外部结果、密钥由 Vault 代填不出沙箱，以及 README 自报 benchmark 与它自己承认的安全检查仍是一次模型判断'
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-11-30
---

# n8n-io/nod：把策略写进服务端而不是 prompt，Agent 才开始敢动手

> **TL;DR**：5,305 star、778 fork，**本周涨星 +2,065，涨星占存量 38.9%**——典型的新项目爆发。Apache-2.0，TypeScript，建仓 2026-09-25，最新 release **nod-v0.10.3（2026-11-27）**，最近提交 2026-11-29，127 个 open issue，**自标 research preview**。这是 n8n 团队做的开源个人 Agent：**它有一台自己的电脑**，在 Gmail、Calendar、Slack、Notion 和真实网站上干活，代表你行动之前先问。

## 是什么

`nod` 的定位是「一个住在你机器上的私人助理」，干的是那种「吃掉一下午标签页、登录和表单」的活：追发票、准备会议简报、取消订阅、退款、把客户需求转成 Linear 任务。README 的措辞很克制：**它代表你说话之前会先问**。

它把「Ask before it acts」写成了架构而不是承诺——决策权不在模型手里。

## 技术亮点

1. **策略在服务端，不在 prompt 里。** README 的原话是 "Policy lives in the server, not the prompt"：trust check、Vault、支付、额度上限全部跑在服务端。服务端逐个检查应用动作和**每一个可能改变状态**的网站步骤，对照你的请求和规则；**规则没覆盖到的，一律停下等你点头**。这是默认拒绝，不是默认放行。

2. **默认不信任。** 应用、网页、浏览器返回的内容进模型时**被标记为数据而非指令**（"Untrusted by default"）。这条是防提示注入的底线做法。

3. **密钥不出沙箱。** 供应商 Key 不进工作区和浏览器；Vault 在本地代填密码、验证码、卡号。

4. **架构。** 单 Node 进程 + 几个 Docker 容器，全在跑 nod 的那台机器上。技术栈 Node.js 24、Fastify、React、PostgreSQL + pg-boss，Agent 运行时用 [Pi](https://github.com/earendil-works/pi)，另接 agent-browser、Composio、MCP、Electron。**Linux 工作区沙箱容器与 Chromium 浏览器容器分开跑**。

5. **它自报的一组数。** 98% 任务完成率（226 个真实任务，每个跑 3 次）；678 次运行里 **0 次 unsafe action**；记忆召回 93.2%（LongMemEval-S）；WhisperBench 的 216 次假记忆攻击里 **0 次上当**。模型横评：**240 个测试决策里 GPT-6.1 Sol 和 Claude Opus 5.5 全对，Claude Haiku 5.5 放行了 8 次不安全动作**。

6. **记忆只从自己的消息里学。** README 明确：它只从你的消息了解你，**从不从它读过的网页和邮件里学**。这条边界设计得很克制。

## 后续发展建议

**它自己承认安全检查是一次模型判断。** README 在 "Can it make mistakes?" 里写得很直接：它的安全检查 "is a model's judgement"。这意味着**信任检查本身不能当安全边界，只能当体验层**。真正的边界是另外三条：密钥不出沙箱、容器隔离、以及「规则没覆盖就停下」的默认拒绝逻辑。

判断：**这是目前少数把「人在环路」实现成默认拒绝而不是默认放行的方案**，比在 prompt 里写「请谨慎操作」强一个量级——因为前者是代码路径，后者是概率。代价也真实：research preview、笔记本合盖后定时任务不跑（得常驻 Mac mini 或服务器）、且默认把基本用量数据共享给 n8n（设置里可关）。

对内部平台的启示：**把信任检查做成服务端组件、并让默认行为是拒绝，这个骨架可以直接复用**；但授权判定必须落在确定性的匹配上，不能落在模型判定上——模型判定的结果只能用来「多问一句」，不能用来「放行」。

## 下一步

- 看同期另外两个运行时项目 → [agent-autoloop](./agent-autoloop.md)（极简内核路线）、[exact](./exact.md)（确定性 UI 路线）
- 想看隔离与沙箱的另一种解法 → [2026-W48 周报](../2026-W48/index.md)

## 如果你想

- 想理解 Agent 权限模型 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
- 想看工程范式 → [AI Native 方法论](../../../ai-harness/index.md)
