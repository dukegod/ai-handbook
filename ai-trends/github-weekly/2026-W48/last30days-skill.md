---
title: 'mvanhorn/last30days-skill：烧上下文的上下文工程与多 host 分发'
description: 'last30days-skill 深度解读——按真人互动量排序的信源可信度工程、多 host 安装矩阵、Keychain 凭据分层、版本化 JSON 输出'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-11-23
---

# mvanhorn/last30days-skill：烧上下文的上下文工程与多 host 分发

> **TL;DR**：72,855 star、6,432 fork，**本周涨星 +4,731，涨星占存量 6.5%**——大项目持续吸量，不是新项目爆发；最新版本 **v4.6.0（2026-11-22）**，最近提交 2026-11-23。Python + MIT，`/last30days` 把「过去 30 天发生了什么」包成一条 skill：并行搜 Reddit、X、YouTube、HN、Polymarket 等三十来个来源，**按真人互动量而不是 SEO 排序**，再由 Agent 合成带出处的简报。它不省上下文，它烧上下文；工程量在**信源排序、多 host 分发、自带密钥**。

📅 数据窗口：2026-11-17 ~ 2026-11-23 ｜ 🏷️ Skill 生态 / 上下文工程 / 信息源调研 ｜ 本周涨星 +4,731 ｜ 总 star 72,855

## 是什么

[mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) 是一条 `/last30days` 技能，定位是「按真人投票打分而不是按编辑排序的搜索引擎」。README 的对比很直白：**「Google 聚合编辑，`/last30days` 搜人。」**

它的前提是承认每个平台都是围墙花园：Google 搜不到 Reddit 评论和 X 帖子，ChatGPT 有 Reddit 协议却搜不了 X 和 TikTok，Gemini 有 YouTube 没有 Reddit，Claude 原生一个都没有。**「解锁点不是一个更好的搜索引擎，而是十几个互不相通的平台，由一个 Agent 桥接起来。」**

七步流程：解析主体（X handle、GitHub 仓库、subreddit）→ 并行搜所有来源并按互动量与新鲜度打分 → 取全文而不只是链接 → 跨源合并成簇 → 合成带出处的简报 → 会话可继续追问。

## 技术亮点

**第一，「按真人投票打分」是把信源可信度写进了排序逻辑，不是写进提示词。** 章节标题就叫 "Sources, scored by the people"，判断原则是「一个 1,500 赞的 Reddit 帖子比没人看的博客文章是更强的信号」。落到实现：Reddit 取真实 upvote 数、YouTube 取完整字幕、Polymarket 取真金赔率。

**第二，它把「一个 skill 铺满多个 host」做成了可核对的安装矩阵。** README 的 Install 表列了七条分发路径：Claude Code 走 marketplace、Grok（xAI Build CLI）走原生插件、Grok Bot 走官方市场、Codex / Cursor / Copilot / Gemini CLI 与**其他 50+ 个 host** 共用 `npx skills add -g`、claude.ai 上传 `.skill`、Claude Desktop 用 `.mcpb` 扩展、OpenClaw 用 `clawhub install`。DeepSeek Harness 走另一条：它从 `~/.agents/skills` 加载，正好是 `npx skills -g` 的安装位置，**所以零配置就生效**。背后是 [agentskills.io](https://agentskills.io) 开放标准。

**第三，凭据管理被当成一等公民。** 基础层（Reddit、HN、Polymarket、GitHub、专利与招聘页）**零密钥零配置**；arXiv、Techmeme、Yahoo Finance 由 setup 自动装免费 CLI。进阶层要自带密钥：X 走官方 API 或浏览器登录 cookie、YouTube 走 `yt-dlp`、TikTok / Instagram / Threads / LinkedIn 走 ScrapeCreators（**1 万次免费，之后按量付费**）、Web 搜索走 Brave（**每月 2,000 次免费**）。macOS 上可选把密钥存进系统 Keychain，服务名 `last30days-<KEY>`，**优先级最低**——`.env` 与进程环境仍然优先。

**第四，输出面向 Agent 而不是面向人。** Configuration 段给了一条 `--emit=json` 的**带版本号的 agent profile**，`--json-profile=raw` 才是未版本化的内部结构；`--discover` 发现模式在 agent host 上跑「三命令 host-judged 协议」——模型命名话题、过滤垃圾、打分价值、写内容角度。默认全在本地跑，**只有当你配了推理供应商密钥时**，引擎才会把研究主题和检索到的片段发过去做相关性重排。

## 后续发展建议

- **判断一：这是一个「烧上下文」的上下文工程样本，评估标准不该是省了多少 token。** 它的产物是跨源简报，代价是把几十个来源的原文抓回来、合并、排序。**内部平台要做调研类 skill，别拿上下文预算当唯一指标**，更该看三件事：来源是否可核验、结论是否带出处、能否被追问。
- **判断二：信源可信度应该做成排序机制，不是提示词里的一句话。** 它把 upvote、播放量、赔率直接当成排序特征，并把媒体博客降级为「众多信号之一」。**这比让模型自己判断「哪个来源更可靠」要稳**，后者每次跑都可能不一样。
- **判断三：多 host 分发正在从「谁家支持」变成「有没有开放标准」。** README 里 Codex、Cursor、Copilot、Gemini CLI 与「其他 50+ host」共用同一条 `npx skills add`，DeepSeek Harness 甚至零配置搭车。**内部平台要接入第三方 skill，应先对齐开放标准的目录与 frontmatter 约定**——[stitch-skills](./stitch-skills.md) 就站在标准制定方那侧。
- **判断四：凭据是 skill 铺开后的真问题，它给了两个值得抄的做法。** 一是**优先级明确的凭据层**（Keychain 最低、`.env` 与环境变量更高），二是**免费层开箱即用**——基础信源零密钥零成本。

**风险与局限**：**23 个 open issue 对 72,855 star，是本期健康度最高的仓库之一**，但成本分布极不均匀——**输出质量很依赖「用户配了哪几个密钥」**，README 自己也承认可用性取决于凭据、已装工具和显式 opt-in。**隐私代价是可选但真实的**：一旦配了推理供应商密钥，检索到的内容片段就会被发出去。**Claude Desktop 与 Claude Code 的凭据库是分开的**（README 明说是 by design），同一个 key 要重填一次；Claude Desktop 侧还要求 Python 3.12+，**Windows 支持因 manifest 入口问题暂缓**。README 另提醒 Claude Code 不去重，两种安装方式并存时 `/last30days` 会显示两条。

## 下一步

- 想看同一个 skill 怎么被官方标准接纳 → [stitch-skills（本期同期）](./stitch-skills.md)
- 想看「工具型 skill」的另一种解法 → [ffmpeg-skill（本期同期）](./ffmpeg-skill.md)
- 想看 Agent Skills 规范最早是怎么定的 → [anthropic-skills（往期深读）](../2026-W45/anthropic-skills.md)

## 如果你想

- 想理解这类信息类 skill 在 Agent 体系里的位置 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看有哪些可复用的开源项目 → [开源项目推荐](../../research-highlights/open-source.md)
- 想看各家 Agent 工具形态的横向对比 → [AI 工具全景](../../../ai-coding/tools/overview.md)
