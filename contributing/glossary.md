---
title: 术语表
description: AI Handbook 中英双语术语锁定表；每篇文档的术语必须与本表对齐
audience: beginner
difficulty: 🟢
status: published
lastUpdated: 2026-12-14
verifiedWith:
  scope: '2026-12-14 新增「AI 基础设施与路由」段（AI 网关 / 模型路由 / 聚合路由 / 语义路由 / Harness / Agent 编排 / Prefix Cache / KV Cache 卸载），来源为 GitHub REST API 实测与官方文档；模型条目沿用 2026-11-13 重核记录，其余条目沿用原记录'
  sources:
    - name: InstructGPT
      url: https://arxiv.org/abs/2203.02155
      accessedAt: 2026-09-30
    - name: DPO
      url: https://arxiv.org/abs/2305.18290
      accessedAt: 2026-09-30
    - name: DeepSeekMath
      url: https://arxiv.org/abs/2402.03300
      accessedAt: 2026-09-30
    - name: RAG
      url: https://arxiv.org/abs/2005.11401
      accessedAt: 2026-09-30
    - name: LangChain Memory overview
      url: https://docs.langchain.com/oss/python/concepts/memory
      accessedAt: 2026-09-30
    - name: LangGraph Workflows and agents
      url: https://docs.langchain.com/oss/python/langgraph/workflows-agents
      accessedAt: 2026-09-30
---

# 术语表

> 中英双语术语表。新术语先补表，再写正文。

## 阅读方式

- **首选写法**：正文统一表达
- **中文括注**：首次出现时解释，后续保持一致
- **避免**：同一术语多种译法混用

## AI 研发体系（专题约定）

以下定义用于本站的阅读框架，不代表行业统一分类或成熟度标准。

| 首选写法 | 定义与边界 |
| --- | --- |
| **AI coding** | AI 参与理解、实现、调试和验证编码任务的工作方式；不等于自动完成产品交付 |
| **AI Native** | 将 AI 作为默认执行者来设计研发分工、上下文、工程结构和质量机制；人的决定责任仍需明确 |
| **AI 研发 Agent 平台** | 组织项目、任务、Agent、工具、产物和证据的承载与治理系统；平台存在不代表自交付成立 |

## AI 自交付（专题约定）

以下是本专题的工作定义，不代表行业统一标准。

| 首选写法 | 定义与边界 |
| --- | --- |
| **AI 自交付** | AI 在明确目标、验收与有效授权范围内持续推进工作，提供可审阅的交付结果；不预设无人参与或自动发布 |
| **交付责任模型** | 描述交付需考虑的责任及其依赖；阶段可以合并、并行或不适用 |
| **验收证据** | 支持某项验收判断的实际观察或检查结果，结论受版本、环境和覆盖范围限制 |
| **证据有效性** | 证据在当前条件下是否仍足以支持对应结论；旧记录仍可存在而结论需要复核 |
| **规范性模型** | 说明在给定目标和约束下应遵循哪些原则，不直接证明其效果已实现 |

## AI 基础与训练

| 首选写法 | 一句话定义与边界 |
| --- | --- |
| **LLM（大语言模型）** | 从大规模语言数据中学习的模型；模型与聊天产品分开称呼 |
| **Token（词元）** | 模型处理文本的基本单位，不一定等于一个字或单词 |
| **预训练（Pre-training）** | 在大规模数据上学习通用表征、知识和能力 |
| **后训练（Post-training）** | 预训练后的能力与行为适配，可包含 SFT、偏好优化和强化学习 |
| **SFT（监督微调）** | 用示范数据适配模型；不只改变格式，也可能学习知识 |
| **Scaling Law（缩放定律）** | 规模与性能的经验关系；需要考虑参数、数据与计算的配比 |
| **LoRA（低秩适配）** | 冻结基座权重，训练低秩增量参数 |
| **QLoRA** | 结合量化基座与 LoRA，降低微调的显存需求 |
| **RLHF（人类反馈强化学习）** | 用人类反馈形成奖励，指导强化学习 |
| **RLAIF（AI 反馈强化学习）** | 用 AI 反馈形成奖励；仍依赖人类设计的原则与评估 |
| **DPO（直接偏好优化）** | 直接用偏好数据优化模型，不单独训练显式奖励模型 |
| **RLVR（可验证奖励强化学习）** | 用答案校验、测试等可验证结果提供奖励 |
| **PPO（近端策略优化）** | 强化学习策略优化算法，可用于 RLHF 等训练流程 |
| **GRPO（组相对策略优化）** | 利用同一问题多份回答的相对奖励优化策略 |

这些方法并非技术世代的替代关系，见 [预训练与微调](/ai-core/fundamentals/pretraining) 和 [RLHF 与对齐](/ai-core/fundamentals/alignment)。

## AI 应用

| 首选写法 | 定义 |
| --- | --- |
| **Prompt（提示词）** | 给模型的任务要求与资料 |
| **Context（上下文）** | 本次调用可用的信息 |
| **Context Window（上下文窗口）** | 单次处理的长度上限，通常以 token 计数 |
| **Memory（记忆）** | 保存并取回会话或跨会话信息的应用机制 |
| **工具调用（Tool Calling / Function Calling）** | 模型请求调用工具，由运行程序实际执行 |
| **工具结果（Tool Result）** | 工具返回的数据，不自动成为指令 |
| **Agent（智能体）** | 由模型动态选择步骤与工具的系统 |
| **Workflow（工作流）** | 预设步骤与分支的执行流程 |
| **RAG（检索增强生成）** | 先检索资料，再据此生成答案 |
| **Embedding（嵌入）** | 将内容表示为数值向量 |
| **向量检索** | 按向量相似度查找候选内容 |
| **分块（Chunking）** | 将资料拆成可检索片段 |
| **重排（Reranking）** | 对检索候选重新评估相关性并排序 |
| **评估（Evaluation）** | 按预定标准检验系统表现 |

按 [应用主线](/getting-started/#理解-ai-应用) 阅读。Claude Code 用法见 [上下文](/claude-code/basics/context-window)、[记忆](/claude-code/advanced/memory) 与 [工作流](/claude-code/subagents-and-workflows/workflow-orchestration)。

## AI 基础设施与路由

| 首选写法 | 定义 | 边界 |
| --- | --- | --- |
| **AI 网关（AI Gateway）** | 位于应用与模型供应商之间的统一接入层；负责鉴权、限流、计费、可观测与故障转移 | 不负责判断该用哪个模型 |
| **模型路由（Model Routing）** | 按请求特征决定交给哪个模型处理的决策层 | 口语里常与「AI 网关」混用，两者不是一回事 |
| **聚合路由（Aggregation Routing）** | 同一个模型在多个供应商之间挑选 | 只换供应商，不换模型 |
| **语义路由（Semantic Routing）** | 按请求的意图或难度决定用哪个模型 | 本质是「用模型选模型」，判定难度远高于挑供应商 |
| **Harness（编码智能体外壳）** | 承载编码 Agent 的 CLI 或 IDE 产品，如 Claude Code、Codex | 指工具，不指模型 |
| **Agent 编排（Agent Orchestration）** | 把多个 Agent 按既定拓扑协同执行 | 分工与交接规则由编排层定义，不在请求路径上 |
| **Prefix Cache（前缀缓存）** | 复用相同前缀的 KV cache，降低重复 prefill 成本 | 按模型隔离，中途切模型会使其失效 |
| **KV Cache 卸载（KV Cache Offloading）** | 把 KV cache 从 GPU 显存移到 CPU、磁盘或远端存储 | 是存储层，不是路由器 |

配套阅读：[模型路由行业深度调研](/ai-trends/industry/model-routing)。

## Claude 与 Anthropic 家族

| 首选写法 | 说明 | 边界 |
| --- | --- | --- |
| **Anthropic** | Claude 系列模型与 Claude Code 的出品公司 | 不用「Claude 公司」 |
| **Claude** | 模型本身；家族含 Opus / Sonnet / Haiku / Fable | 不指公司也不指工具 |
| **Claude Code** | Anthropic 出品的命令行工具（CLI） | 首次出现建议加括注：`Claude Code（Anthropic 官方 CLI）` |
| **Claude.ai** | 网页/桌面/移动端聊天产品 | 与 Claude Code 是不同产品 |
| **Claude Agent SDK** | 用于构建自定义 Agent 的 SDK | 不同于 Anthropic SDK（HTTP 客户端） |
| **Claude Code SDK** | 从代码中程序化调用 Claude Code 的 SDK | 与 Claude Agent SDK 不同 |
| **Fable 5.2** | 最新 Fable；ID `claude-fable-5-2`；长时运行 agent 专家 | 需 Claude Code v2.1.321+；非任何 provider 的默认模型 |
| **Fable 5.1** | 上一代 Fable；ID `claude-fable-5-1` | 已被 Fable 5.2 取代，仍可用 |
| **Fable 5** | 初代 Fable；ID `claude-fable-5` | 已被 Fable 5.1 取代，仍可用 |
| **Opus 5.5** | 当前旗舰推理模型；ID `claude-opus-5-5` | Claude Code v2.1.280+ 起 `opus` 别名解析到它 |
| **Opus 5** | 上一代旗舰推理模型；ID `claude-opus-5` | 已被 Opus 5.5 取代，仍可用；别写 `Opus4.8` |
| **Opus 4.8** | 更早一代推理模型；ID `claude-opus-4-8` | 仍可用 |
| **Sonnet 5.5** | 当前平衡型主力；ID `claude-sonnet-5-5` | Claude Code v2.1.284+ 起 `sonnet` 别名解析到它 |
| **Sonnet 5** | 上一代平衡型；ID `claude-sonnet-5` | 已被 Sonnet 5.5 取代，仍可用 |
| **Haiku 5.5** | 快速轻量；ID `claude-haiku-5-5` | 唯一按 prompt 长度分档计价 |
| **Haiku 4.5** | 上一代快速轻量；ID `claude-haiku-4-5-20251001` | 已被 Haiku 5.5 取代，仍可用 |
| **Mythos 5** | Project Glasswing 模型；`claude-mythos-5` | limited availability，未 GA |
| **alias 与快照的区别** | 4.6 世代之前 `claude-sonnet-4-5` 是便利 alias；4.6 世代起 dateless ID 本身就是 pinned 快照 | 要固定版本必须写完整 ID |

## Claude Code 核心概念

| 首选写法 | 一句话定义 | 相关章节 |
| --- | --- | --- |
| **Session（会话）** | 一次 Claude Code 交互过程，含完整上下文与工具调用历史 | [/claude-code/basics/sessions](/claude-code/basics/sessions) |
| **CLAUDE.md** | 项目/用户/企业级的持久化上下文文件，Claude Code 每次自动加载 | [/claude-code/basics/claude-md](/claude-code/basics/claude-md) |
| **Permission（权限）** | Claude Code 对工具调用的准入策略；分 `allow / deny / ask` | [/claude-code/basics/permissions](/claude-code/basics/permissions) |
| **Plan Mode** | 只读探索 + 计划审批模式；退出时才开始写文件 | [/claude-code/basics/plan-mode](/claude-code/basics/plan-mode) |
| **Tool（工具）** | Claude 可调用的能力单元（Read、Write、Bash、Grep …） | [/claude-code/tools/overview](/claude-code/tools/overview) |
| **Slash Command** | 用户输入 `/xxx` 触发的自定义快捷指令 | [/claude-code/customization/slash-commands](/claude-code/customization/slash-commands) |
| **Skill（技能）** | 声明式扩展；含 SKILL.md 与触发描述，Claude 根据 description 自动选用 | [/claude-code/skills/what-is-a-skill](/claude-code/skills/what-is-a-skill) |
| **Hook** | 在特定生命周期事件（工具前/后/停止/提交）自动执行的脚本 | [/claude-code/customization/hooks](/claude-code/customization/hooks) |
| **Subagent（子代理）** | 通过 Task 工具派生的独立 Agent；有自己的上下文与工具集 | [/claude-code/subagents-and-workflows/what-is-a-subagent](/claude-code/subagents-and-workflows/what-is-a-subagent) |
| **Worktree** | Git 的多工作树能力；Claude Code 用它实现隔离改动 | [/claude-code/advanced/worktree](/claude-code/advanced/worktree) |
| **Headless / 非交互模式** | 用 `claude -p` 一次性输入输出，不进入 REPL | [/claude-code/advanced/headless](/claude-code/advanced/headless) |

## MCP 生态

| 首选写法 | 一句话定义 |
| --- | --- |
| **MCP（Model Context Protocol）** | 让 LLM 与外部工具/数据源通信的开放协议 |
| **MCP Server** | 提供工具/资源的服务端进程；可用 stdio / SSE / HTTP 传输 |
| **MCP Client** | 消费 MCP Server 的一方；Claude Code 内置 client |
| **MCP Transport** | 协议底层通道：stdio（本地进程）/ SSE（长连）/ HTTP（无状态） |
| **.mcp.json** | 项目级 MCP 配置文件 |

## API 与 SDK

| 首选写法 | 一句话定义 |
| --- | --- |
| **Messages API** | Anthropic HTTP API 的主入口，对话式请求 |
| **Tool Use** | Messages API 里让 Claude 调用外部工具的机制 |
| **Structured Outputs** | 强制 Claude 返回符合 schema 的 JSON |
| **Prompt Caching** | 对超长系统提示按 5min / 1h 缓存，最高节省 90% 输入成本 |
| **Message Batches** | 异步批量提交请求；50% 折扣，24h 窗口 |
| **Extended Thinking** | 让模型显式思考（消耗 thinking token） |
| **Vision** | 图片理解能力；直接传入 base64 或 URL |
| **Computer Use** | 让 Claude 通过 display/bash/text editor 工具操控计算机 |
| **Token Counting API** | 预估请求 token 消耗的独立端点 |
| **Files API** | 上传文件在多次请求间复用的能力 |
| **Batch API 折扣** | 提交后 24h 内异步取回，输入输出各 50% off |

## 提示工程

| 首选写法 | 一句话定义 |
| --- | --- |
| **System Prompt** | 请求头部的系统级指令；定义角色、目标、约束 |
| **Chain of Thought（CoT）** | 引导模型逐步推理的提示模式 |
| **Few-shot** | 通过示例演示期望格式 |
| **Prefill** | 预填 assistant 回复开头，锁定输出格式 |
| **XML Tags** | 用 `<example>` `<context>` 等标签结构化提示 |
| **Prompt Injection** | 通过外部数据篡改模型行为的攻击手法 |

## 常见易错

- ❌ `Claude 公司` → ✅ `Anthropic`
- ❌ `ClaudeCode` → ✅ `Claude Code`（中间有空格）
- ❌ `MCP 服务器` → ✅ `MCP Server`
- ❌ `技能` → ✅ `Skill` （若面向新手可加括注 `Skill（技能）`）
- ❌ `cluade` → ✅ `claude`
- ❌ `Opus4.8` → ✅ `Opus 4.8`
- ❌ 中英不加空格：`使用ClaudeCode完成` → ✅ `使用 Claude Code 完成`
- ❌ `LLM 路由` 与 `AI 网关` 当同一件事 → ✅ 前者决定「用哪个模型」，后者管「怎么接入与治理」

## 参考

- [InstructGPT](https://arxiv.org/abs/2203.02155)、[DPO](https://arxiv.org/abs/2305.18290)、[DeepSeekMath](https://arxiv.org/abs/2402.03300)（训练术语；访问于 2026-09-30）
- [Anthropic 官方文档 · Model overview](https://docs.claude.com/en/docs/about-claude/models/overview)（访问于 2026-07-23）
- [Anthropic 官方术语](https://docs.claude.com/)（访问于 2026-07-23）

## 下一步

- 回到 [写作规范](/contributing/style-guide)
- 查看 [路线图](/contributing/roadmap) 了解各章节推进状态

## 如果你想

- 系统学习模型选型 → [模型选择](/claude-code/basics/model-selection)
- 理清 Skill vs Command vs Agent → [Skill vs Command vs Agent](/claude-code/skills/skills-vs-commands-vs-agents)
