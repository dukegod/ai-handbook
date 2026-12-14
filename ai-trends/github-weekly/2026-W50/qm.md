---
title: 'qm 深读：把 agent 当成有身份、有权限边界、有常驻实例的组织成员'
description: 'yc-software/qm 是 YC 背书的团队级多人 agent harness——每人、每个房间各有独立的记忆、文件、keychain 视图、权限、cron、web app 与持久沙箱，三档安全姿态（Strict / Auto / Dangerous）加命令策略与内容审查，核心逻辑与团队定制分离在 deployment 目录里'
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-12-07
---

# qm 深读

> **TL;DR**：README 第一句就把定位说透了：**大多数 agent 是按个人助理设计的，让一个 agent 服务全团队会迅速变复杂；QM 是按团队设计的。** 每个人、每个房间都有自己的 scope——独立的记忆、文件、keychain 视图、权限、cron、web app 和持久沙箱；agent 常驻不停，按计划和 webhook 在你不在时继续干活；部署在自己的云、用自己的模型和 key。它的核心抽象是 **scope**，不是 session。

## 是什么

一个多人 agent harness，同时接 Slack 和 Web，两个界面共用同一套身份和配置。

关键设计是 **scope 隔离**。README 里有一条边界说得很清楚——**共享房间不能读个人记忆**；反向地，在携带某人权限的认证内网轮次里，那个人主动共享的文件、产物和 skill 可以被读到。成员离开房间后，roster 一更新，新搜索就找不到该房间内容，但之前的回复仍留在对话里。

**技术栈**：核心直接跑 TypeScript on Node，用 Fastify 做 HTTP；Slack 插件用 Bolt；Web UI 用 Vite 构建、Lit 渲染。Slack 插件是可选的进程内插件，由 core 启动监管。

**架构分层**：

- **DB（Postgres）**：会话、记忆、队列
- **Core（无头）**：API、身份、策略、调度器 + Agent loop（用 **Pi**）
- **Sandbox**：每个 scope 一个，承载文件、工具、已登录的服务

核心对每个 scope 提供一组**固定的小工具集**，其中一个 `execute` 在 scope 自己的隔离沙箱里跑命令——那是它的「持久电脑」，装好的工具留在那儿。Core 还负责对外的前门：登录、可选的内置 auth broker、Web UI（静态发布，`qm ui publish` 可不重启 core 更新）。

**关键解耦**：core 本身通用。**团队特有的东西——组织配置、自定义工具与 skill、沙箱镜像、基础设施——都放在 deployment 目录里**，由 `qm` CLI 校验并部署。每个底座（会话存储、沙箱、记忆）都坐在接口后面；记忆可按 scope 路由到外部 provider，同时保留内置 notebook。

**部署路径**：`qm init . --org <slug> --target <aws|render|fly>` 生成一个组织自有的 deployment 仓库，依赖 `@yc-software/qm`。初始化会为 agent 物化一个 deployment skill，走完基础设施、Web 登录、连接器凭据、可选 Slack 接入、部署和实地验证——**不需要 checkout 源码**。

## 技术亮点

**一、三档安全姿态，且窄的 scope 只能收紧不能放宽。** 这是 README 里最见功力的部分：

| 姿态 | 行为 |
| --- | --- |
| **Strict** | 除两个「无副作用的收尾动作」外，**每一次 agent 工具调用都要暂停等人工审批** |
| **Auto**（默认） | 拦截私有网络访问 |
| **Dangerous** | 没有工具审批闸门，内容审查仅观察 |

内容审查是部署级设置 `securityScreen.mode`：`off`（默认）/ `observe` / `enforce`，分类器可选内置 `model` 或外部 `proxy`。`enforce` 隔离被标记内容等待放行，Dangerous 姿态下最高只到 `observe`。

**命令策略出厂是空的**，管理员可加审批规则和硬性拒绝（递归删除、破坏性 SQL），在管理台 Command policy 卡片或 `PUT /v1/admin/scopes/<scopeId>/command-policy` 配置。**已配置的规则在所有姿态下都生效，包括 Dangerous**——这说明姿态放宽的是「自动审批」，不是「硬性禁令」。

**二、共享姿态与安全姿态正交。** `Isolated` 决定「房间内容能不能在 DM 里被召回」；`Open` 决定「带某人权限的轮次能不能读该人主动共享的东西」。刻意拆开是因为失效模式不同：安全姿态管「agent 能做什么」，共享姿态管「数据流向哪」。

**三、模型可换，不绑单一厂商。** 底层用 Pi 跑多厂商模型。README 对比：ChatGPT Dots、Grok Bot 这类托管常驻 agent 跑在厂商云上、用厂商模型；**QM 跑在你自己这里**。

**四、部署与源码分离。** deployment 仓库承载配置与基础设施，core 只做通用逻辑——「升级 QM」和「改团队配置」互不干扰，同一套 core 能服务多个组织。

## 后续发展建议

**技术判断：QM 和 Orca 合起来，把 agent 平台的两个设计维度定下来了。**

- **Orca 的坐标系是「个人 + 多 bot」**——一个人的订阅、一支并行舰队、worktree 隔离、手机触达。
- **QM 的坐标系是「组织 + 多 scope」**——多人共享、scope 级权限与记忆隔离、安全姿态分级、组织自持部署。

前者解决「一个人怎么用满 agent」，后者解决「一个组织怎么不让 agent 越界」。**内部平台必须先明确站哪一边**：做个人生产力工具抄 Orca 的并行与触达；做企业级平台必须有 QM 的 scope 与姿态分级——否则 agent 拿到全组织权限，出事就是全组织的事故。

三条建议：

- **安全姿态分级要区分「自动审批」和「硬性禁令」两套机制。** QM 的做法值得直接抄：审批闸门可以随姿态放宽，但「递归删除」「破坏性 SQL」这类硬拒绝在任何姿态下都生效。**只做审批不做禁令，Dangerous 姿态就等于没有安全边界。**
- **权限和共享要拆成两个正交维度。** 「agent 能做什么」和「数据能流到哪」是两个问题，混在一起设计就一定会出现「为了安全把协作也关了」的退化。
- **scope 是比 session 更好的抽象。** session 是「一次对话」，scope 是「一个主体 + 一份边界」（人、房间、项目）。内部平台如果只用 session 建模，跨会话的记忆、权限、cron 全都无处安放。

**需要标注的信号**：QM 本周只涨 **405** star（全榜最低区间），存量 16,456，**涨星/存量仅 2.5%**；open issue **1,197**（376 issue + 821 PR）。README 说「QM runs in yours」，交付方式是「让 coding agent 照部署指南做」——**上手门槛被刻意做高了**，可能是本周流量偏低的原因。它是 YC 背书的项目，团队形态的样本值得继续观察一期。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看个人形态的对照 → [orca 深读：用你自己的订阅跑一支 bot 舰队](./orca.md)

## 如果你想

- 想知道平台承载与治理怎么设计 → [AI 研发 Agent 平台](../../../ai-harness/agent-platform/index.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
