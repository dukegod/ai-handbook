---
title: 'Claude-BugHunter 深读：85 个 skill、681 个已披露报告模式，以及「知识层可移植、执行层不可移植」的切分'
description: 'elementalsouls/Claude-BugHunter 月涨 30,664 拿下月榜第一，涨星/存量比 85.1%——85 个 skill、16 个斜杠命令、681 个来自 HackerOne 已披露报告的检测模式，跨 24 类漏洞，同时装进 Claude Code、OpenCode、Codex CLI、Hermes Agent 与 Antigravity 五个 harness'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-07
---

# Claude-BugHunter 深读

> **TL;DR**：本周涨星 **+7,983**、月涨 **+30,664**，月榜第一，涨星/存量比高达 **85.1%**——几乎一个月吃满自己的全部存量。这是一个**自包含的漏洞猎捕 skill 包**：85 个 skill、16 个斜杠命令、681 个来自 HackerOne 已披露报告的检测模式（633 个已逐条标注来源、可审计），覆盖 24 类核心漏洞，外加企业身份与基础设施攻击矩阵。最见功力的设计是**移植边界划分**：知识层（skill）全仓标准 Agent Skills 格式，五家 harness 通用；执行层（斜杠命令和 `/hunt` 引擎）**明确只留给 Claude Code**。

## 是什么

作者是安全研究员 Sachin Sharma。README 的定位一句话：**装上之后，Claude Code 不再是聊天机器人，而是一个资深漏洞猎捕研究员或红队操作员**——它知道技术、链式模板、VRT 映射、平台 CVE 链和操作纪律，而且**保持在范围内**。

四层结构：

- **Think**——`bb-methodology` + `redteam-mindset`：5 阶段非线性工作流、批判性思维框架、红队纪律。
- **Hunt webapps**——58 个 `hunt-*` skill，从 **681 份 HackerOne 已披露报告**里提炼：分类检测模式、payload、绕过表、链式模板。
- **Hit the perimeter**——企业平台链：M365 / Entra ID、Okta 作 IdP、vCenter、SSL-VPN 设备、SharePoint 本地部署、Android APK 红队、供应链侦察，含 2024–2026 年的 CVE 链和拿凭据后的提权。
- **Ship it**——`triage-validation` + 报告 + `evidence-hygiene`：**7 问 Gate**、VRT 感知的定级、超出范围申辩、PII 脱敏、红队交付物格式。

**触发方式是按主题自动加载**：用日常语言描述你在测什么，相关 skill 自动进来，不必按名字调用。README 的示例 transcript 展示了这条链路——「Testing acme.com, an in-scope HackerOne target」，加载 `web2-recon`、`offensive-osint`、`bb-methodology`，跑子域名枚举、存活探测、技术指纹，最后给出排序后的攻击面。

**范围是刻意划的，README 叫它「设计决策，不是缺口」**：

- **在范围内**：漏洞赏金、Web 应用渗透测试、外部红队（互联网暴露面初始访问）、云配置错误 + 拿凭据后提权、侦察与 OSINT、报告（HackerOne / Bugcrowd / Immunefi 等）。
- **明确不在范围内**：内网 Active Directory 攻击（BloodHound、Kerberoasting、DCSync、Pass-the-Hash 等，理由是「操作风险画像不同，需要不同工具链和判断力，未来的另一个包」）、C2 框架（Cobalt Strike、Sliver、Mythic、Havoc）。

**安装路径有两条**：A 是 Claude Code 插件（`/plugin marketplace add` + `/plugin install`），85 个 skill 和 16 个命令以 `claude-bughunter:` 命名空间加载，**升级插件版本即更新，不往 `~/.claude/` 拷文件**；B 是 clone 后跑安装脚本，把 skill 和命令拷进 `~/.claude/`，附带 `hunt` 交付脚手架。另有独立的 `cbh` CLI 可单独装。

**多 harness 支持**：skill 是标准 Agent Skills（`SKILL.md`）格式，`--all` 会自动探测已装 harness 并把 skill 复制到各自目录——Claude Code、OpenCode、OpenAI Codex CLI、Hermes Agent、Google Antigravity，`--burp-mcp` 可把 Burp MCP 服务器接到每一处。

## 技术亮点

**一、来源可审计是它区别于「让模型自由发挥」的根本。** README 写的是 681 个「disclosed-report patterns」，其中 **633 个已逐条引用且可审计**。这句话的信息量比数字本身大：每个检测模式背后都有真实的公开披露报告，而不是模型编的。**skill 生态里最稀缺的不是数量，是来源可信度**——这跟 `janestreet/agent_skills` 用 12,317 star 证明的「单 skill 也能爆」是同一条线上更严格的一端。

**二、「保持在范围内」被当作功能设计。** README 强调 agent「stays in scope」，并专门用一节把 AD 攻击和 C2 框架列为 out of scope。这在安全类 skill 里很关键——**范围声明本身就是安全机制**，避免 agent 在授权边界外主动扩展。

**三、知识层与执行层切得很干净。** README 明说：「完整的**知识**层移植到全部五家——但斜杠命令和 `/hunt` 引擎**按设计只留给 Claude Code**」。翻译成工程语言：**把内容格式标准化，把编排能力绑定**。比「每个 harness 都做一套完整实现」成本低得多，也比「所有 harness 共享一套编排」更诚实——`/hunt` 依赖 Claude Code 的斜杠命令机制，本来就搬不动。

**四、可选依赖做得干净。** HackerOne 账号**可选**——不填 API 用户名和 token，HackerOne MCP 就只能读公共项目和公开工具（查重、查项目范围），所有 skill 和公共工具照常工作。这把「接第三方凭证」从「装包必填」降级成「增强项」，是值得学的默认值。

## 后续发展建议

**技术判断：这一期 skill 生态的竞争点又变了一次，从「数量」到「分发」，再到「来源可信度与边界清晰度」。**

W45 是 skill 数量战（周榜 13/16 是 skill），W49 是分发路径战（官方出品铺十几条安装路径、单 skill 仓库拿 12,317 star），本期是**来源战**——633 个逐条可审计的引用。演进线很清晰：**skill 的护城河正从「有没有」转向「敢不敢让人验」**。

三条建议：

- **做内部 skill 库，必须建「来源可追溯」这一层。** 一个 skill 声称能检测某类漏洞，团队要知道模式来自哪里：真实披露报告、公开 CVE，还是模型生成的直觉。**没有来源标注的 skill 越多，团队越依赖它，越不能审。**
- **权限与凭证要默认最小化。** 「HackerOne 账号可选、不填也能用全部核心功能」是很好的默认值设计。内部 skill 库同理——**能不接凭证就不接，接了要能一键断开**。
- **知识层与执行层可以分开授权。** **内容跨 harness 通用，编排绑定单一宿主**，成本差一个数量级。内部平台要给多个 harness 提供同一套知识资产，这是唯一现实的路径。

**需要标注的信号**：最新 release 仍是 **v2.1（2026-06-05）**，已 6 个月未发版，仓库 12-07 仍在 push。**内容更新停了但流量还在**——典型的「star 收割完、进入长尾」形态，85.1% 的涨星/存量比说明存量几乎全是最近一个月涨的。本项目涉及攻防技术，**使用前必须确认授权范围**——README 把「超出范围」写进了交付流程，这点值得尊重。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看 skill 生态的更多样本 → [Claude-BugHunter 之外的口径对照](./plugins.md)

## 如果你想

- 想知道这些 Agent Skill 怎么组织 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
