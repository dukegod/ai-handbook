---
title: 'freehand 深读：微软把 harness 砍成一个 bash 工具，然后证明弱模型更该用传统 harness'
description: 'microsoft/FreeHand 是微软开源的极简 Agent harness——约 200 词运行时描述加一个 bash 工具，模型自己管上下文；README 称在 5 个 benchmark 上得分最高成本最低，但弱模型场景顺序反转；作者同时声明该工具没有沙箱'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-14
---

# freehand 深读

> **TL;DR**：**Microsoft 亲自下场做 harness，26 天 11,426 star**，本周新锐榜第 5。它的命题很激进：主流 harness 往模型脑子里塞了一堆预设（规则提示词、几十个预设计工具、固定超时、阈值自动压缩），这套东西**对弱模型是拐杖，对前沿模型是牢笼**。Freehand 的形态是——**约 200 词的纯描述性运行时提示、一个 `bash` 工具、超时由模型自己定、上下文由模型自己在运行时裁剪**。任务开始前模型只看到约 0.35K token 和一个工具。README 给了 5 个 benchmark × 3 个模型家族共 11 个设置的对比，并明说弱模型下顺序反转。

## 是什么

一个本地运行的 Agent harness，Python，MIT 协议，26 天前建仓，本周仍在 push（2026-12-14）。

它把主流 harness 的四层预设逐层拆掉，README 用一张对照表说清楚：

| 决策 | 典型 harness | Freehand |
| --- | --- | --- |
| 怎么approach任务（策略） | 长系统提示词里的规则、工作流与提醒 | 纯描述性的运行时提示，没有规则 |
| 用什么工具（执行） | 几十个预设计工具 | 一个 `bash`，工具由模型自己搭 |
| 命令跑多久（执行） | 固定超时与轮询间隔 | 模型自定每条命令超时，可脱离运行 |
| 上下文留什么（记忆） | 到阈值就自动压缩 | 模型在运行时自己管理上下文 |

自动压缩仍保留为可选项，默认关闭；只有在上下文真的塞不下时，才做兜底摘要。这一段实现改编自 `pi`（`badlogic/pi-mono`）。

模型侧只有一条规则：**给它一个 shell、自己的记忆、和一个计量表，其余都让它自己决定**。计量表每轮都回给模型看：上下文大小、token（含缓存占比）、成本、已用时间。

人机分离的另一侧做得很完整：桌面应用（beta）、浏览器界面（`freehand web`）、终端界面，支持流式 Markdown、打断、会话恢复、逐轮撤销、模型切换、成本与上下文显示、HTML 导出。另有 `freehand acp` 把同一套 Agent 通过 ACP v1 暴露给编辑器和本地客户端。

模型接入覆盖 OpenAI（默认，支持 ChatGPT Plus / Pro 登录）、Anthropic、GitHub Copilot（实验）、Amazon Bedrock、Azure OpenAI 与 Microsoft Foundry 的 Claude、Google Vertex AI，以及任何 OpenAI 兼容的 Chat Completions API 和 LiteLLM 这类网关。

## 技术亮点

**一、它的评测设计比它的结论更重要。** README 给的对比覆盖 Terminal-Bench 4、Terminal-Bench Science、Agents' Last Exam、OSWorld 2.1、AutomationBench，模型是 GPT-6-astra、Claude Opus 5.5、Gemini 4 Carbon。对第一方 harness 高 5.1 分、成本低 45%，同机同端点复跑时其他 harness 多花 17%–62% 的时间。但**同一份 README 也写明**：换成 GPT-6 Sol、Claude Sonnet 5.5、DeepSeek V4.1 Flash 后顺序反转——第一方 harness 反而更高。**一个愿意公布自己弱势区间的 benchmark 结果，可信度高于只报赢的那部分。**

**二、「模型自管上下文」和「自动压缩」是两种不同的产品哲学。** 前者把裁剪权交给模型，代价是弱模型可能不会裁；后者按阈值机械压缩，代价是模型在没准备好的节点丢掉关键信息。Freehand 默认关掉自动压缩、只在真正塞不下时才兜底——**这是把「压缩失败」和「压缩过早」当成两种不同故障来对待**。

**三、安全边界被显式声明，而不是被默认。** README 用引用块顶在最前面：*Alpha。Freehand has no sandbox：模型的命令以你的权限运行，不会有任何确认。* 不信任的代码请用容器或 VM。安全章节进一步写明命令以你的身份运行，带着你的文件、网络、凭证与环境变量。**把「没有沙箱」写成第一屏而不是免责声明末尾，是诚实度，也是一种路线选择。**

**四、它是一系列实验中的一个，不是孤例。** README 顶部标着 **AgentOpt 系列**：SkillLens、SkillOpt、Resource2Skill、EnvOpt、EvalOpt、Freehand。这说明微软在把 Agent 工程当成一条可拆解的线来做，而不是做一个 CLI。

## 后续发展建议

**技术判断：harness 的前沿正在从「编排模型」转向「把控制权还给模型」，但这个结论有前提条件，不能被简化成「harness 越简单越好」。**

- **这套打法的成立条件是「模型能自己做出好决策」。** README 自己把边界画得很清楚：*Use it with a frontier model.* 弱模型下传统 harness 更好。**对内部平台的启示**：harness 策略必须按模型档位分档，而不是一套预设打天下——用强模型跑极简 harness、用弱模型跑带预设和工具裁剪的 harness，这是两个不同的产品配置。
- **值得抄的是「把 harness 决策显式列成表」这个做法。** 那张四行对照表（策略 / 工具 / 超时 / 记忆）本身就是一份 harness 设计说明书。**内部平台如果要让业务方自配 Agent，这四个维度应该是配置面，而不是埋在代码里的默认值。**
- **要警惕的是评测的归属。** benchmark 是作者自己跑的，模型选择（GPT-6-astra、Claude Opus 5.5、Gemini 4 Carbon）也是自己选的。**正确用法是拿它的设计取向（单一 shell 工具 + 模型自管上下文 + 显式计量表），而不是直接把 5.1 分当结论。**
- **与本期其他项目对照看更清楚。** [agy-fast](./agy-fast.md) 走的是「工具侧做批处理省上下文」，Freehand 走的是「模型侧自己做决策」——**同一个目标的两种解法**：一个压缩输入，一个压缩决策权。

**需要标注的信号**：**仓库至今没有 release**（`releases/latest` 返回 404），README 明确说桌面版是**未签名、未公证**的预览安装包，macOS 上要先 `xattr -cr` 清隔离属性才能打开；仅支持 macOS 与 Linux，**原生 Windows「coming soon」**。open issue 391。仓库 26 天 11,426 star 属于爆发期，**不能据此判断生产可用性**。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看上下文预算的另一条解法 → [agy-fast 深读：Antigravity 上下文加速插件](./agy-fast.md)

## 如果你想

- 想看主流 harness 怎么被对比 → [AI 工具全景](../../../ai-coding/tools/overview.md)
- 想理解「上下文是产品指标」 → [上下文与记忆基础](../../../getting-started/tokens-context-memory.md)
