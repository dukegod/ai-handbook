---
title: 'XinaTian/MROffice：把 Office 文件编辑做成 MCP 工具，文档成为 Agent 的工作面'
description: 'MROffice 的深度解读——开源 Office 兼容编辑器与 MCP server、六个工具面覆盖创建到导出、基于未见过编辑的更新被拒绝而不是覆盖、session token 加 OAuth 2.1 授权服务器、AGPL-3.0 与托管 embed 的授权差异，以及与 univer 的路线对照'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-11-30
---

# XinaTian/MROffice：把 Office 文件编辑做成 MCP 工具，文档成为 Agent 的工作面

> **TL;DR**：5,882 star、453 fork，建仓 2026-11-10，存活 19 天，**AGPL-3.0**，TypeScript，最新 release **v0.1.9（2026-11-26）**，最近提交 2026-11-26，**只有 2 个 open issue**。

## 是什么

它是 MR Office 这套 AI 办公套件**编辑器的开源部分**：文档、表格、演示、PDF、代码五个编辑器，构建后可以自己跑、也可以嵌进自己的产品。它的定位是「最接近 Microsoft Office 的开源 AI 办公套件」——**关键在「兼容真实 Office 文件」而不是「造一套新格式」**。

## 技术亮点

1. **MCP 工具面覆盖了完整链路。** `create_document`、`open_document`、`update_document`、`get_document`、`render_page`、`export_document`（可导出 docx / xlsx / pptx / pdf / md / html / csv）。接法很短：

   ```bash
   # Claude Code
   claude mcp add mroffice -- npx -y mroffice-mcp
   # Codex
   codex mcp add mroffice -- npx -y mroffice-mcp
   ```

   也可以直接连托管端点 `https://mcp.mroffice.ai/mcp`，**OAuth 登录、不用 key**。

2. **并发冲突的处理方式是对的，这是全篇最值得记的一条。** README 的原话大意是：**你和 AI 编辑同一个文档，助手会先读回你的改动再继续；而基于它没见过的改动所做的更新会被拒绝，而不是被丢掉。** 很多 MCP 文档工具在这里直接覆盖——这就是「Agent 把人写的东西改没了」的来源。

3. **AI 的改动要确认才落地。** 提议被应用需要你确认；**如果文件在这期间变了，提议作废**，不会覆盖你写的东西；每一步都能撤销。

4. **Embed 路线把密钥留在服务端。** MR Office 托管编辑器，你的服务端签发**短期 session token**（`secretKey` 不出服务器），页面用 `open()` 打开编辑器。免费额度：localhost 每月 1,000 session、自有域名 100 个、2 个 app。

5. **它自己是 OAuth 2.1 授权服务器。** PKCE、client ID metadata documents、动态注册，你的应用可以用 MR Office 账号做单点登录。

6. **定价对比直接点名了对手。** README 写明：ONLYOFFICE Docs Developer Edition 约 **$6,000/年**（250 并发、自己跑服务器），**Univer Pro 未公开价格**。Starter $29/月含 5,000 session，Pro $149/月含 40,000 session。

7. **授权边界要算清。** 五个编辑器开源部分是 **AGPL-3.0**：只要有人通过网络使用你的修改版，就必须提供完整源码并保留 "MR Office" 署名。**托管 embed 则不给你的自有应用加 AGPL 义务**，商用授权另议。

## 后续发展建议

**「Agent 改文档」真正难的不是能写，是改错时不丢人的东西。** MROffice 把这条写进了工具契约而不是文档里——基于未见过编辑的更新直接拒绝。**这正是文档类 Agent 工具里最常被跳过、也最该抄的一条。**

和上周的 `univer` 是正面竞争，但路线不同：`univer` 是「办公 SDK」，自己造一套格式；MROffice 是「兼容真实 Office 文件」，并且先收编 **MCP** 这条更现实的接入路径。**接入现有格式通常比造新格式更快拿到生态**——因为用户的文件已经在那个格式里了。

要打的折扣也要说清楚：核心开源部分 AGPL-3.0，商用要单独谈授权；19 天 5,882 star 但只有 2 个 issue，是典型「star 快、issue 少」的新项目——**看不出真实使用强度，也看不出 bug 密度**。

对内部平台的直接启示：如果要跨系统做文档 / 表格类 Agent 接入，**MCP + OAuth + session token 这三件套已经是可复制的最小契约**；尤其「编辑冲突要拒绝而不是覆盖」这一条，可以直接写进我们的集成规范。

## 下一步

- 看 Agent 原生 UI 的另一条路线 → [exact](./exact.md)
- 看模型接入层 → [magpie](./magpie.md)

## 如果你想

- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
