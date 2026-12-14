---
title: 'opencli 深读：把任意网站变成 Agent 的 CLI，170+ 站点适配器且零内置 token 开销'
description: 'jackwener/OpenCLI 是面向 AI Agent 的浏览器自动化 CLI，Apache-2.0，带 170+ 内置站点适配器并走已登录的 Chrome，零 cookie 导出、零内置 LLM token 开销；命令契约固化为 ok/data 与 ok/error 的 JSON 结构'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-14
---

# opencli 深读

> **TL;DR**：本周周榜第十五位，总 star 33,354，**涨 1,483、涨星/存量比 4.4%**——同样是**成熟项目的常规曝光，不是新爆发**。它的命题很实在：**把任意网站变成 CLI，让 Agent 通过你已登录的 Chrome 去操作它**。三个关键取舍：**170+ 内置站点适配器**（B 站、知乎、小红书、Reddit、HackerNews、Twitter/X 等）、**零 cookie 导出**（直接用你本机已登录的浏览器会话）、**零内置 LLM token 开销**（工具本身不塞模型，只输出结构化数据）。

## 是什么

JavaScript，Apache-2.0，建仓 2026-03-14，最新 release `v2.1.0`（2026-12-09），仓库仍在 push（2026-12-14），open issue 262。

它给自己定位成 **通用浏览器自动化 CLI**，也是 **agent-browser 的替代方案**——README 里直接放了与 browser-use、Playwright MCP、agent-browser 的对比页和迁移指南。

**一个入口，三种用法**：

1. **用内置适配器**：直接调用已适配站点的命令（README 点名 Bilibili、Zhihu、Xiaohongshu、Reddit、HackerNews、Twitter/X 等）。
2. **让 Agent 操作任意网站**：装 `opencli-browser` Skill 进 Claude Code、Cursor 等 Agent，它就能通过 `opencli browser` 原语在**你已登录的浏览器**里导航、点击、输入、提取、检视任意页面。
3. **写新适配器**：用 `opencli browser` 加 `opencli-adapter-author` Skill 端到端完成——从初次侦察、字段解码、写代码到 `opencli adapter test`。

Agent 侧的五个动作：导航到任意 URL、用**结构化 DOM 快照**（不是截图）读取页面内容、交互（点击按钮、填表单、选选项、按键）、从页面或拦截的网络 API 响应里提取数据、等元素 / 文本 / 页面跳转。

## 技术亮点

**一、命令契约被固化成 JSON 结构，这是这个项目最值钱的部分。**

默认输出是 `{ "ok": true, "data": ... }`，失败时是 `{ "ok": false, "error": { "code": "...", "message": "...", "hint": "..." } }`，**写在 stdout**，退出码非零，日志走 stderr。显式的人类可读格式、帮助、版本与补全保留自己的格式，浏览器 follow 模式用 JSON Lines。

**失败时给 `hint` 这一项特别值得注意**——Agent 拿到的不只是「失败了」，而是「失败原因 + 下一步该干什么」。**这比给一堆 schema 更能实际降低 Agent 的重试成本**，因为它把恢复路径写进了机器可读的契约里。

**二、`list` 的分页设计考虑的是上下文预算。** `list` 返回**紧凑的、分页的能力清单**（`commands`、`total`、`nextOffset`），参数用 `<command> --help -f json` 读。**这是「工具能力发现」的正确形态**——一次性把几十个站点的全部命令塞进上下文是浪费，只给目录、要什么再取什么。

**三、零内置 LLM token 开销是一个架构选择，不是省事。** 大多数浏览器自动化工具会在内部跑一个模型来判断「点哪个按钮」。**OpenCLI 干脆不内置模型**，把判断权交给外部 Agent，工具只负责确定性地执行与提取。**代价是 Agent 得多花轮次，收益是工具层完全可预测、可测试、可复用。**

**四、它走的是「结构化 DOM 快照」而不是截图。** 截图要消耗视觉 token 且不可被文本 grep；DOM 快照能被精确检索与断言。**这是同样的取舍在读取侧的应用。**

**五、写适配器有完整方法论。** `opencli-adapter-author` Skill 覆盖初次侦察、字段解码、编码、`opencli adapter test`——**把「怎么给一个新站点做适配」本身当成一个可交付的 Skill**，而不是留在维护者脑子里。

**六、诊断命令被显式重命名。** `state --diagnostics` 与 `network --static` 取代了 `analyze` 与 `discover`。**命名上区分了「诊断」与「发现」，也区分了「静态快照」与「持续观察」**——这类语义区分直接影响 Agent 的调用选择。

## 后续发展建议

**技术判断：它是「通用适配器」这一派的代表，与本周的「专用窄接口」派正好构成对照；两派各有明确的适用边界。**

- **适配器派的核心价值是「覆盖率」，但代价是「每站点一个适配器」的长尾维护。** 170+ 适配器意味着站点改版就要修适配器。**内部平台如果走适配器路线，必须先想清楚适配器的失效检测与降级策略**——这是这条路最容易被低估的成本。
- **可抄的是那套命令契约。** `ok / data / error{code,message,hint}` 的结构加上 stdout 与 stderr 分离、退出码语义、显式的 `--help -f json` 查询方式，**几乎可以原样搬到内部平台的工具协议里**。尤其 `hint` 字段——**给 Agent 可执行的恢复路径，比给更多参数说明有用得多**。
- **「零内置 LLM」这个决策值得内部平台认真评估。** 工具层放模型会让工具变得不可测、不可复用、成本不可预测。**把判断留给 Agent、把执行留给工具**，这条边界对内部平台同样成立。
- **两派该怎么选。** 对**结构稳定、字段清晰、调用频繁**的系统，做专用窄接口（见 [sculta](./sculta.md)、[agy-fast](./agy-fast.md)）；对**结构不稳定、需求发散**的系统，做通用适配器 + 结构化抽取（见本项目）。**判断依据是「字段语义是否稳定」，而不是「站点是否重要」。**
- **与 Agent 权限边界的关联。** 「走你已登录的 Chrome」意味着工具天然继承了你在该站点的全部权限。**这在内部平台里必须配一层「Agent 能用哪个浏览器 profile」的隔离**——否则 Agent 的一次误操作就可能带着你的登录态提交表单。这也是 [infisical](./infisical.md) 那套「凭证不进上下文」思路在浏览器侧的对应问题。

**需要标注的信号**：**「170+ 内置适配器」与「零内置 LLM token 开销」均为 README 自述，本期未独立核实**；仓库有 `opencli.info/compare` 对比页与迁移指南，但**对比结论由项目方自己发布**，评估替代方案时应看第三方实测。最新 release `v2.1.0`（2026-12-09）发版节奏正常，仓库 push 活跃。本周涨星仅 1,483（存量比 4.4%），**说明它已过爆发期，处于稳定吸量状态**。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看窄接口那一派 → [sculta 深读：1.7 MB 纯 Rust 重写 headless 3D](./sculta.md)

## 如果你想

- 想看工具调用链怎么设计 → [工具调用基础](../../../getting-started/tool-calling.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
