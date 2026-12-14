---
title: 'yetone/magpie：把所有订阅塞进一个本地网关，模型接入层开始长出协议'
description: 'yetone/magpie 的深度解读——本地网关同时说 OpenAI Chat、Responses、Anthropic Messages 与 Gemini 四种线协议，订阅与 Key 池化、五种路由组模式、会话粘账号保 prompt cache、隐私掩码用同值同占位符保住缓存、原子改写各 Agent 配置'
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-11-30
---

# yetone/magpie：把所有订阅塞进一个本地网关，模型接入层开始长出协议

> **TL;DR**：43,339 star、3,982 fork，**月涨 +18,389，涨星占存量 42.4%**——大项目持续吸量。MIT，Go，建仓 2026-09-23，最新 release **v0.1.5146（2026-11-30）**，最近提交 2026-11-30，**5,531 个 open issue（异常多）**。

## 是什么

它的主张一句话说完：**你付的每个套餐都锁死在买它的那一个 Agent 里**——Claude Code 用 Claude 订阅，Codex 用 ChatGPT 套餐，模型清单、Key、base URL 各存各的格式。magpie 把这些全收进一个应用和一个本地网关，**任何 Agent 都能用你所有的套餐，一个用完了下一个顶上**。

## 技术亮点

1. **网关在 `127.0.0.1:3425`，同时说四种线协议。** OpenAI Chat、OpenAI Responses、Anthropic Messages、Gemini 都能走，并且翻译流式、tool call 和 reasoning。**这实际上是在本地实现了一个模型接入层的协议转换器**——对外是各厂商的原生协议，对内是一份统一清单。

2. **改写别人的配置是原子的。** Agent 的配置文件被重写，但**注释、顺序和格式都保留**；配置在 Profile 里存成「预算」「专注」两套，一键切回。

3. **五种路由组模式。** `smart`（优先用最快重置的订阅，少浪费额度）、`order`（第一个不行换下一个）、`rotate`（每轮换）、`usage`（用得少的先）、`pace`（按每小时剩余周额度挑）。

4. **会话粘在账号上。** 一个对话**会一直留在刚回答它的那个账号上**，目的是保住厂商的 prompt cache——路由可以换，缓存不能丢。

5. **隐私掩码的设计值得单独抄。** 请求发出前在本机把 key、密码、邮箱换成 `{{API_KEY_k3v9x2mq}}` 这样的占位符，回复里再换回来（**流式文本和 tool call 参数都换**）。关键在三条约束：**同一个值每次用同一个占位符**，所以对话、prompt cache 和 thinking signature 都不会失效；**只存内存不落盘**；**掩码跑不起来就把请求扣住返回 503**，绝不照原文发出去。规则找不到的名字、地址、密码，可以交给本机一个 1.6 GB 小模型去找。

6. **daily warm-up。** 按你指定的时间，把 Claude 和 ChatGPT 账号的 5 小时窗口提前启动，别让额度白等到重置。

7. **它会读你的登录态。** 从 Claude Code 和 Codex 的登录文件、钥匙串里发现订阅账号（可关）。适配清单里有 100 多个 Agent，包括 Claude Code、Codex、Cursor、OpenCode、MiniMax Code、OpenMausBot、T3 Code 等。Mac 构建做了签名和公证，每个 release 带 GitHub Actions 的 build attestation。

## 后续发展建议

**「多协议网关 + 订阅池化 + 原子改写 Agent 配置」这三件事，正好补的是 harness 层一直缺的接入层。** 大多数 Agent 把模型配置写死在各自目录里，magpie 做的是**把这些目录当成一个可编程的目标**——这是很工程的一步。

但要清醒地看到代价：它改的是**别人家的配置和登录态**，天然处在各厂商服务条款的灰色地带；同时 5,531 个 open issue 说明这种「到处插手」的架构维护成本极高。它是一个产品，不是一段可借鉴的代码。

**最值得抄的只有掩码那一条**：占位符替换 + 同值同占位符 + 掩码失败就扣住请求，这三条组合起来才让脱敏**不破坏 prompt cache 和 tool call**。很多团队做密钥脱敏就栽在「每处占位符不一样」，结果缓存命中率崩掉，或者 tool call 参数里的密钥没换干净。

对内部平台的启示：**跨系统集成时，模型与供应商接入层值得单独抽一层协议转换网关**，而不是让每个 Agent 各写一套 provider 适配——尤其在有多个模型供应商、多种线协议、多个信任边界的场景下。

## 下一步

- 看本地模型侧的运行时 → [linger](./linger.md)
- 看「免费模型」接入的灰色路径 → [dsh-our-free-model](./dsh-our-free-model.md)

## 如果你想

- 想看模型选型 → [模型选型决策树](../../model-selection/model-selection-guide.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
