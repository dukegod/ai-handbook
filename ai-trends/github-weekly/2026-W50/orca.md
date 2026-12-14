---
title: 'orca 深读：用你自己的订阅，跑一支 bot 舰队'
description: 'stablyai/orca 周涨 15,240 拿下本周榜首——用你自己的 Claude Code 或 Codex 订阅在桌面、移动端和远程运行时上并行调度一支 bot 舰队，coordinator 把大任务拆给各自 worktree 里的 worker，bot 的 SOUL.md 与 MEMORY.md 是可读可改的纯 Markdown'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-07
---

# orca 深读

> **TL;DR**：本周涨星第一（**+15,240**，涨星/存量 9.4%），MIT 协议，161,485 star。Orca 的定位一句话说清：**用你自己的 Claude Code 或 Codex 订阅，在桌面、移动端和远程运行时上并行调度一支 bot 舰队**——从 Slack、Linear 或 GitHub 派活，coordinator 把大任务拆开、丢给各自 worktree 里的 worker agent，干完回来给你一个带测试的 PR。真正值得抄的设计是它的**可审计性**：bot 的「灵魂」和记忆是纯 Markdown 文件（`SOUL.md`、`MEMORY.md`），你可以直接读、直接改。

## 是什么

一个开源的 agent IDE（macOS / Windows / Linux），核心主张写在首页大字上：**Bring your own everything**——你的 Claude Code 或 Codex、你的本地或远程机器、你的工具。

功能面按 README 的分块看：

- **Orca Bots**：在 Slack、Linear、GitHub 上让 bot 去修 bug，回来拿到一个**测过的** PR。它跑在你自己的 Claude Code 或 Codex 上，Orca 里可以打开它的工作来审阅或插手。
- **Orchestrate Agents**：把一个大任务交给一个 agent，它自己拆解、启动若干 worker agent（各自独立 worktree），再把结果收回来。
- **Run Anywhere**：配一台 Remote Orca Server、在任意 SSH 主机上工作，或者给某个 worktree 单独配一台云 VM——**笔记本合盖了 agent 还在跑**。
- **Mobile App**：iOS / Android 客户端，agent 需要你的时候推送到手机，你在聊天里回一句，工作继续。
- **Chat or Terminal**：同一段对话可以在聊天 UI 和原生 CLI 之间搬，不丢上下文。
- **Parallel Worktrees**：把任务快速拆成隔离环境，多个 agent 并排干活互不干扰。
- **Review AI Output**：在 diff 的具体行上留 note，把聚焦的反馈发回给 agent；配合 Git 集成，从 diff 生成 commit message 和 PR，把 CI 失败或 PR review comment 再发回给 agent 去修。
- **Design Mode**：在 Orca 内置浏览器里点任意元素，复制它的 HTML、样式和选择器，粘进 agent 对话框。
- **Plugins**：主题、编辑器、语言、面板的社区插件市场。

它同时支持 **30+ 个 CLI agent**——Claude Code、Codex、Grok、Cursor、GitHub Copilot、Muse、DeepSeek Harness、OpenCode、Amp、Antigravity、Pi、oh-my-pi、Hermes Agent、Devin、Goose、Droid、Kimi Code、Kiro、Mistral Vibe、Qwen Code、Rovo Dev 等。README 的原则是：**能跑在终端里的，就能跑在 Orca 里**。

还有几个容易被忽略但很关键的能力：**Bot Schedules & Triggers**（每个工作日 9 点跑，或 PR 打开、CI 失败、webhook 触发时跑）、**Bot Memory in Markdown**（`SOUL.md` / `MEMORY.md`，明文可读可编辑）、**Usage & Accounts**（看额度用了多少、何时重置，不登出就能切账号）、**Computer Use**（没有 CLI 或 API 时，让 agent 看屏幕、驱动桌面应用和外部浏览器）、**Mobile Emulator**（旁边跑 iOS 模拟器或 Android 模拟器，让 agent 自己点、自己检查）。

## 技术亮点

**一、模型不是它的一部分，它只做调度。** Orca 不提供模型，全部靠你自己的订阅。README 把「支持哪些 agent」做成一张三十多个 logo 的墙，逻辑非常清楚：**harness 层的竞争已经卷不动了，价值转移到「怎么把多个 harness 编排起来」**。这也解释了为什么它把 `SOUL.md` / `MEMORY.md` 做成纯 Markdown——既然 agent 是黑盒，配置和记忆就必须是人能读懂、能改的。

**二、隔离的单位是 worktree，不是会话。** Parallel Worktrees 和 Orchestrate 两块加起来讲的是同一件事：**每个 worker 拿到自己的 git worktree 和自己的 agent**，因此互不干扰；worktree 还能各自绑定一台云 VM 或 SSH 主机，笔记本合盖不影响。这比「一个 agent 开多个终端 tab」强一个量级——工作区、依赖、构建产物全隔离。

**三、把「需要人」变成一等状态。** 移动端推送的意义不在于「在手机上聊天」，而在于 **agent 遇到需要授权或需要判断时会挂起，把问题精确地推到你手边**，你回一句它继续。README 里那张图描述的场景是：bot 修完 checkout bug、开了 PR、卡在一个问题上等「Needs you」。这是把 human-in-the-loop 从「用户主动去看」改成「系统主动找人」。

**四、全量 CLI 可控。** README 明确写：Orca 里能做的，你的 agent 也能做——建 worktree、启动 worker、驱动浏览器和桌面应用、调度自动化，都在命令行里。**这意味着 Orca 不是 agent 的另一个前端，而是一层 CLI 化的运行时**，agent 可以反过来操作它。

## 后续发展建议

**技术判断：这期的信号是「运行时的竞争单元变了」，不是「又出了一个 IDE」。**

Orca 值得关注的点不在功能清单，而在它把三件事同时做了：**多 agent 并行（worktree 隔离）、跨设备触达（手机回一句）、运行时可编程（Orca CLI 让 agent 操作 Orca）**。三者叠起来，才形成一个完整的「agent 舰队」。

对内部平台的三条具体启示：

- **资源隔离的单位要选对。** Orca 选 git worktree 而不是容器或虚拟机，是因为代码类任务里 worktree 足够、且启动成本极低。内部平台如果还在按「会话」分配资源，应该重新评估——按「工作区」而非「会话」切分，才能支撑真正的并行。
- **触达策略要内建，不能靠人去看。** 「Needs you」这种挂起态 + 主动推送的组合，比任何 dashboard 都有效。内部的 agent 平台如果没有「把问题推回给人」的通道，再多任务最终都会堵在队列里。
- **配置和记忆必须是人能直接编辑的纯文本。** `SOUL.md` / `MEMORY.md` 的价值在于「可读、可改、可 diff、可评审」。用数据库存这些内容，运维和排障成本会高一个数量级。这条对做平台的人特别重要——**可观测性在可编辑性面前不值一提**。

**需要标注的信号**：`orca` 有 **11,494 个 open issue**（6,741 条 issue + 4,753 个 PR）。我抽查了最新的若干条，全是真实用户的具体缺陷和功能请求（Slack 消息延迟 13 分钟、Windows 启动控制字符、cookie 导入显示为失败等），**不是机器人灌水**。这说明它在真实承载生产负载——同时也说明积压本身就是维护成本信号。最新 release 是 `v1.4.294`（2026-12-07），**每天发版**，README 自己都说「changelog 才是真正的功能列表」。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看团队形态的对照 → [qm 深读：团队级多人 agent harness](./qm.md)

## 如果你想

- 想知道这些 Agent Skill 怎么组织 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
