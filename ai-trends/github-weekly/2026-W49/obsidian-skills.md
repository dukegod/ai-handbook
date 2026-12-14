---
title: 'obsidianmd/obsidian-skills：7 个 skill 铺十几条安装路径，格式方开始抢分发位'
description: 'Obsidian 官方 Agent Skills 仓库的深度解读——7 个 skill 精确对应 Markdown、Bases、JSON Canvas、CLI、Headless、Defuddle、Knap 七种开放格式，十几条安装路径覆盖 Claude Code、ChatGPT、Codex、Cursor、Antigravity、Grok Bot、Hermes、Kiro、Copilot、OpenCode，以及 Gemini CLI 只能取单文件 release 的分发约束'
audience: beginner
difficulty: 🟢
status: published
lastUpdated: 2026-11-30
---

# obsidianmd/obsidian-skills：7 个 skill 铺十几条安装路径，格式方开始抢分发位

> **TL;DR**：55,102 star、3,919 fork，**本周涨星 +1,465，涨星只占存量 2.7%**——这是典型的大项目持续吸量，不是爆发。MIT，Shell，建仓 2026-01-02，最新 release **1.2.3（2026-11-25）**，最近提交 2026-11-26，**只有 8 个 open issue**，是本周健康度最高的仓库之一。这是 **Obsidian 官方**出的 Agent Skills 集合。

## 是什么

它遵循 [Agent Skills 规范](https://agentskills.io/specification)，因此任何支持 skill 的 Agent 都能用：Claude Code、Claude、ChatGPT、Antigravity、Cursor、GitHub Copilot、Grok Bot、Hermes Agent、Kiro、Muse、OpenCode 等。

**它只有 7 个 skill，但每一个都精确对应一种开放格式**，这是它和「堆了一百个通用 skill」的仓库最根本的区别。

## 技术亮点

1. **七个 skill 的职责边界很清楚。**

   | Skill | 对应什么 |
   | --- | --- |
   | `obsidian-markdown` | Obsidian 方言 Markdown：wikilink、embed、callout、properties |
   | `obsidian-bases` | `.base` 文件：视图、过滤器、公式、汇总 |
   | `json-canvas` | `.canvas` 文件：节点、边、分组、连接 |
   | `obsidian-cli` | 通过 Obsidian CLI 操作 vault，含插件与主题开发 |
   | `obsidian-headless` | 命令行同步与发布 vault，不需要桌面端 |
   | `defuddle` | 网页转干净 Markdown，去掉噪音省 token |
   | `knap` | 用 JSON / CSV 渲染 Markdown 模板，支持批量文件生成 |

   注意最后一个组合：`defuddle`（读网页）+ `knap`（写模板）**组合起来就是一条完整的「读进来 → 写出去」通路**，不是七个孤立能力。

2. **分发矩阵才是重头戏。** README 给出了十几套安装方式：Claude Code 的 `claude plugin marketplace add obsidianmd/obsidian-skills`；ChatGPT 与 Codex 的插件目录；Antigravity 的 `agy plugin install`；Grok Bot 的插件页；Cursor 与 Hermes 的 Marketplace；Kiro 的 `kiro-cli powers install`；GitHub Copilot、OpenCode 等则用 `npx skills add`，它会问你要装进哪个 Agent。

3. **Gemini CLI 的单文件约束是个具体的坑。** Gemini CLI 从最新 release 安装，且**只在 release 里恰好有一个文件时才选它**，否则退回源码归档、而源码归档没有 Gemini manifest。所以每个版本都要单独发 release，附加 `obsidian-gemini.tar.gz`，并且**不能附加别的文件**。这个坑不踩过一次根本想不到。

4. **版本维护靠脚本。** `./scripts/bump.sh patch` 一把改掉所有 manifest 里的版本号，脚本也接受 `major`、`minor` 或显式版本号。

## 后续发展建议

**这是「内容方自己下场做 skill」的信号。** Obsidian 不是第三方插件作者，它是有格式话语权的一方——它定义了 Bases 和 JSON Canvas，现在同时定义 Agent 怎么读写这些格式。**格式方做 skill，比第三方做 skill 的分发优势高一个量级**，因为不兼容自己的格式它就没有存在意义。这也是为什么安装路径能铺得这么快、issue 只有 8 个。

判断：**更值得抄的不是「装一堆 skill」，而是「把内部平台的专有格式和协议写成 skill，并配一套读写工具」**。这样 Agent 是原生支持平台的，而不是平台去适配 Agent——方向反了，成本差一个量级。

需要留意的两点：版本才 1.2.3，建仓 11 个月仍是早期；Muse 跑在 Meta 云上，`obsidian-cli` skill 在那儿用不了——**skill 对运行环境的假设很容易写漏**，写完要按宿主逐个验。

## 下一步

- 看另一个「skill 库」的反例对照 → [janestreet/agent_skills](./agent-skills.md)
- 看本地个人 Agent 的完整形态 → [linger](./linger.md)

## 如果你想

- 想看 skill 生态全景 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
