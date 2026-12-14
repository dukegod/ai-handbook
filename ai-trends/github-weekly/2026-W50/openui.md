---
title: 'openui 深读：把「模型生成 UI」从 JSON 换成一个专为流式设计的语言'
description: 'thesysdev/openui 用 OpenUI Lang 取代 JSON 作为模型生成 UI 的载体——基准显示比 Vercel json-render 少 51.7% 到 67.1% 的 token，60 tok/s 下端到端 4.9 秒对 14.2 秒，框架无关核心配 React、Vue、Svelte、Angular 四套运行时'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-07
---

# openui 深读

> **TL;DR**：本周涨星 **+3,232**（涨星/存量 **16.4%**，典型新项目放量），存量 19,744，MIT 协议。OpenUI 做的是 Generative UI 的**载体层**：不是又一个组件库，而是把「模型输出 UI」这件事从 JSON 换成一个专为流式设计的语言——**OpenUI Lang**。README 给的基准是：对等 JSON 格式**少用最多 67% token**（七场景合计 4,800 vs 10,180，-52.8%），60 tok/s 下端到端 4.9 秒对 14.2 秒。

## 是什么

一个全栈、框架无关的 Generative UI 框架，核心是 **OpenUI Lang**——一门为「模型生成的结构化 UI」设计的紧凑、流式优先的语言。

README 给的定位是：**不把模型输出只当文本**，而是让你定义组件、从组件库生成提示词指令、然后在模型流式输出时渲染结构化 UI。

工作链路是五步（README 的 mermaid 图）：

1. 定义或复用组件库
2. 从组件库生成系统提示词
3. 把提示词发给你的模型
4. 把 OpenUI Lang 的输出流式返回客户端
5. 边渲染边出结果

**为什么值得单独造一门语言**，README 给了四条理由：

- **流式输出**——token 到达即增量吐出 UI。
- **Token 效率**——比等效 JSON 少用最多 67%。
- **受控渲染**——输出被限制在你定义并注册的组件内。
- **类型化组件契约**——组件 props 和结构用 **Zod schema** 提前定义。

**包结构**是分层设计，最值得注意的是 `@openuidev/lang-core`：**框架无关的解析、提示词生成、运行时求值和类型层，不依赖 React、Angular、Vue 或 Svelte**。其余包按框架绑定：`@openuidev/react-lang`（React 渲染运行时）、`@openuidev/react-headless`（自带聊天 UI 的 React 集成）、`@openuidev/react-ui`（预置聊天布局和 UI 原语，含两套内置组件库）、`@openuidev/react-email`（邮件生成与 HTML 导出）、`@openuidev/assistant-ui`、`@openuidev/vue-lang`、`@openuidev/svelte-lang`，以及 `@openuidev/langchain`（**把 OpenUI 通过 AG-UI 流式输出**，供 LangChain / LangGraph agent 使用）。

上手用 `npx @openuidev/cli@latest create --name genui-chat-app` 一步脚手架。仓库还带一个 Agent Skill，让 Claude Code、Codex、Cursor、Copilot 这类编码助手帮忙脚手架和调试。

## 技术亮点

**一、基准给得规矩，可以复核。** README 写明用 `tiktoken`（GPT-5 编码器）测量，对比两种基于 JSON 的流式格式，覆盖七个 UI 场景，完整方法与复现步骤在 `benchmarks/` 目录里：

| 场景 | Vercel json-render | Thesys C1 JSON | OpenUI Lang | vs Vercel | vs C1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| simple-table | 340 | 357 | 148 | -56.5% | -58.5% |
| chart-with-data | 520 | 516 | 231 | -55.6% | -55.2% |
| contact-form | 893 | 849 | 294 | **-67.1%** | -65.4% |
| dashboard | 2,247 | 2,261 | 1,226 | -45.4% | -45.8% |
| pricing-page | 2,487 | 2,379 | 1,195 | -52.0% | -49.8% |
| settings-panel | 1,244 | 1,205 | 540 | -56.6% | -55.2% |
| e-commerce-product | 2,449 | 2,381 | 1,166 | -52.4% | -51.0% |
| **合计** | **10,180** | **9,948** | **4,800** | **-52.8%** | **-51.7%** |

关键在于**两个对照组都是同类的 JSON 流式格式**——不是拿 OpenUI 去比「不带结构」，而是比「同样带结构但用 JSON 写」。所以 -52.8% 是**语言设计本身的收益**，不是「有没有结构化」的收益。这个对比设计比数字本身更有参考价值。

**二、受控渲染是一个安全属性，不只是功能。** 「输出被限制在你定义并注册的组件内」——这意味着模型不能凭空生成一个未注册组件塞进页面。**对于把模型输出直接渲染到生产界面的系统，这条比省 token 重要得多**。配上 Zod schema 的类型化契约，模型输出的合法性在渲染前就有边界。

**三、和 AG-UI 的关系值得注意。** topics 里挂着 `ag-ui`，`@openuidev/langchain` 明确写着「stream OpenUI through AG-UI」。**Generative UI 有两件事要标准化：模型和前端之间怎么传（AG-UI 那类协议）、以及前端怎么把结构化输出变成界面（OpenUI Lang 这类载体）**——OpenUI 选的是后者，并且主动挂到前者的生态里。这跟本期 `cursor/plugins` 定目录规范、`awesome-design-md` 定上下文格式是同一件事的不同切面：**Agent 生态正在同时把「上下文」「工具」「产出」三处都契约化**。

**四、对比表很诚实。** README 的「How OpenUI compares」一节把 Vercel json-render、Google A2UI、CopilotKit OpenGenUI 四个方案并排比，包括对自己不利的项：CopilotKit 的流式是「Partial」、A2UI 只能自定义组件、json-render 和 A2UI 都没有内置数据获取。多平台覆盖上 OpenUI 写的是 Web / 移动 / 邮件，而 json-render 多了 PDF 和视频。

## 后续发展建议

**技术判断：这是一个「协议层在收编」的信号，值得内部平台跟进。**

- **省 token 的收益是二阶的，真正的收益在「产出可校验」。** README 把 token 效率排在第一位，但 OpenUI Lang 真正的价值是**它让模型生成的界面变成有 schema、有组件白名单、可被前后端共同验证的东西**。这个收益在生产里远大于 50% 的 token 节省——省下的 token 是边际成本，能被验证的产出是可运维资产。
- **「受控渲染 = 安全边界」的思路应当直接搬到内部平台。** 内部 Agent 平台如果让模型直接吐 HTML/JSON 塞进页面，就等于把 XSS 和组件越权留在了生产链路上。**组件白名单 + 类型化契约是最低成本的防线**，比事后做内容过滤更可靠。

两条具体建议：

- **做内部前端产出时，先定「载体」再定「组件库」。** OpenUI 的顺序值得抄：先有语言（带语法、可解析、可流式），组件库从语言里长出来。反过来做——先堆组件再想办法让模型稳定输出——大概率卡在 JSON 解析的脆弱性上。
- **注意它的依赖面。** `@openuidev/langchain` 挂在 AG-UI 上，意味着它选的是 AG-UI 那条线。内部平台如果走的是 A2A 或自研协议，这层要重新评估：协议选型一旦错了，载体层跟着返工。

**需要标注的信号**：OpenUI 2024-12-02 建仓，**已近两年**，所以不是新项目——但本周才第一次进周榜。最新 release 是 `@openuidev/devtools@0.3.2`（2026-12-04），仓库 12-07 仍在 push，维护活跃。存量 19,744 但 **open issue 235**，对一个近两年的项目属于正常水平。README 里专门声明了一句：「OpenUI 没有官方加密货币、代币或币，任何使用 OpenUI 名义的资产都与本项目无关」——说明这个项目**被冒名过**，遇到相关项目要核来源。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看协议侧的另一条线 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)

## 如果你想

- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
