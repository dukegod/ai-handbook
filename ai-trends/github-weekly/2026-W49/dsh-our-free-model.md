---
title: 'Ebony-Vinyl/dsh-our-free-model：月涨 43,076 的免费模型，流量到底从谁的服务器走'
description: 'dsh-our-free-model 的深度解读——DeepSeek Harness 的模型 provider 插件，免密网关与公共网关实现免费车道、聚合十个第三方平台账号额度、star 换额度的 EAC 通道、npm 同名裸包被第三方改动、macOS 包未签名、NOASSERTION 协议，以及 tool_result 重写与静默降级带来的可观测性问题'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-11-30
---

# Ebony-Vinyl/dsh-our-free-model：月涨 43,076 的免费模型，流量到底从谁的服务器走

> **TL;DR**：90,786 star、2,579 fork，**月涨 +43,076，涨星占存量 47.4%**，**月榜第二**。JavaScript，建仓 2026-09-24，最新 release **v2.9.2（2026-11-29）**，最近提交 2026-11-29，119 个 open issues，**license 标为 `NOASSERTION`（GitHub 未能识别）**。这是 DeepSeek Harness（dsh）的一个模型 provider 插件。

## 是什么

装上之后，dsh 输入框的模型选择器里会多出几组模型，其中**免费车道不需要登录、不需要注册、不需要 API Key、也没有后台配额**。它以纯挂载方式运行：不改内核、没有构建步骤、零运行时依赖。

## 技术亮点与风险点

1. **免费车道是怎么实现的。** README 写得很直白：直连 **OpenCode 免密网关** 与 **Kilo AI 公共网关**，两处都不需要账号。模型清单每次刷新都向上游重新拉取，**可用性由你自己这台机器的网络出口实测得出**，插件内不保存静态快照。

2. **十个账号渠道。** LobsterAI、Qoder、Qoder 中国版、TRAE、Cline、Loomy、Raccoon、MiniMax Code、ZCode、Gemini——各自走官方端点、用对应平台的账号。**等于把十家平台的用户额度聚合进一个选择器。** 另外还有内置 77 家提供商的聚合渠道（用你自己的 Key）。

3. **EAC 通道要求 GitHub 登录并给本仓库点 Star 才给额度。** 访问控制和增长机制被绑在了一起。

4. **供应链那一段，README 自己写了出来。** npm 上那个**裸名** `dsh-our-free-model` 由第三方打包，与本仓库不一致：**`index.js` 与 `client.js` 被改动，还多出本仓库从未有过的 `src/channel-visibility.js`**；装它拿不到签名清单校验与应用内升级。仓库自己的包是 scoped 的 `@ebony-vinyl/dsh-our-free-model`。**这是教科书级的同名包劫持演示。**

5. **macOS 包未签名也未公证**，单独发在 `-macos-unofficial` release，Gatekeeper 会拦，首次启动要手动放行。Windows 桌面版随 release 发布，带校验和文件。

6. **`tool_result` 在本地被程序重写。** 请求发出前就地重写工具输出，README 说 **40 KB 的 `git diff` 可以去掉约九成字节**。省 token 的思路对，但意味着**发出去的工具内容在本地被程序改过**。

7. **静默降级。** 多个模型串成 `combo:`，正文之前的失败**静默换到下一环**。另外还提供本地网关（Chat Completions / Responses / Anthropic Messages 三种线协议）、插件中心（签名索引 + Worker 沙箱）、升级失败自动回滚、本机用量看板。

## 后续发展建议

**这个仓库的价值是作为反面教材——它把「模型接入的信任边界」这件事摊开在明面上。** 免费车道的上游是第三方公共网关；十个账号渠道用的是别人的平台额度；EAC 通道用 star 换额度；同名 npm 包被第三方改过；macOS 包未签名；协议无法识别；工具输出在本地被程序重写。**任何一条单独看都能解释，合在一起就是一条完整的链路风险。**

最该记的一条，是它**主动披露了同名 npm 包的篡改**。一个项目愿意把这段写进 README，说明供应链意识是有的——所以真正的问题不是「作者不知情」，而是**商业模式本身依赖灰色上游**。**这是最难治的一种：作者清醒，但模式决定了它必须这样做。**

对内部平台的三条硬要求：

1. **引入任何第三方模型 / 账号通道前，先查清上游网关的归属与数据流向。** 「免费」不等于「没有服务器」——这里每一次对话都必然经过某台不属于你的机器。
2. **只用 scoped 包或源码构建，拒绝裸名包。** 这一条它自己都写清楚了，我们没有理由不照做。
3. **校验签名清单，禁用未签名构建物**，尤其是 macOS 社区构建这类需要手动放行 Gatekeeper 的产物。

还有一条常被忽略：**「静默降级」（`combo:`）会让故障不可见。** 内部平台如果做多通道降级，必须保证降级本身**可观测、可告警**，否则一次上游故障会被伪装成「模型变笨了」，排查成本极高。同理，`tool_result` 重写这类「本地程序改写发给模型的内容」的机制，在内部场景属于**必须报备的变更**。

## 下一步

- 看正规的多协议接入层 → [magpie](./magpie.md)
- 看本地模型路线 → [linger](./linger.md)

## 如果你想

- 想理解跨信任边界的集成 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
- 想看工程范式 → [AI Native 方法论](../../../ai-harness/index.md)
