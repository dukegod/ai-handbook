---
title: 编排层 Top 5 深潜
description: Orca、paperclip、ruflo、T3 Code、Multica 五个多 harness 编排产品的定位、核心抽象、协议与模型分配机制，附编排层的生死全景与六种决策依据
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-14
verifiedWith:
  sources:
    - name: stablyai/orca GitHub 仓库
      url: https://github.com/stablyai/orca
      accessedAt: 2026-11-27
    - name: paperclipai/paperclip GitHub 仓库
      url: https://github.com/paperclipai/paperclip
      accessedAt: 2026-11-27
    - name: pingdotgg/t3code GitHub 仓库
      url: https://github.com/pingdotgg/t3code
      accessedAt: 2026-11-27
    - name: multica-ai/multica GitHub 仓库
      url: https://github.com/multica-ai/multica
      accessedAt: 2026-11-27
    - name: ruvnet/ruflo GitHub 仓库
      url: https://github.com/ruvnet/ruflo
      accessedAt: 2026-11-27
---

# 编排层 Top 5 深潜

> **TL;DR**：这一层是「人怎么同时指挥多个 coding agent」。**它不在请求路径上，模型选择由人做主**——这恰好绕开了语义路由最难的问题（谁来判定任务难度）。五个头部产品里，只有 Multica 用了非标准开源协议。

⏱ 预计阅读时间：12 分钟

## 你能在这里学到

- Top 5 产品的定位差异：worktree 桌面 IDE、agent 组织架构、swarm 框架、跨设备控制面、任务板
- 五个产品的核心抽象、协议与模型分配机制各是什么
- 这一层已经死了的产品，以及三条能直接复用的教训
- **六种模型分配决策依据**——这是整个调研里最可复用的资产
- 四个细分赛道的选型对照

## 前置知识

- 先读 [模型路由行业深度调研](../model-routing) 的「七层地图」与「三种路由」两节，理解编排层的定位
- 了解 [Worktree](/claude-code/advanced/worktree) 的基本概念——本层几乎所有产品都以它为隔离单位

---

## 一、这一层的 Top 5

GitHub 数据由 REST API 于 2026-11-27 实时拉取。

| 项目 | Stars | 创建 | 最后提交 | 协议 | 语言 | 核心抽象 |
| --- | --- | --- | --- | --- | --- | --- |
| **Orca**<br>`stablyai/orca` | 138,813 | 2026-03-17 | 2026-11-26 | MIT | TypeScript | worktree-native 桌面 ADE |
| **paperclip**<br>`paperclipai/paperclip` | 117,451 | 2026-03-02 | 2026-11-27 | MIT | TypeScript | **agent 组织架构** |
| **ruflo**<br>`ruvnet/ruflo` | 82,520 | 2025-06-02 | 2026-11-27 | MIT | TypeScript | swarm 编排框架 |
| **T3 Code**<br>`pingdotgg/t3code` | 81,353 | 2026-02-08 | 2026-11-27 | MIT | TypeScript | 跨设备控制面（ACP） |
| **Multica**<br>`multica-ai/multica` | 58,077 | 2026-01-13 | 2026-11-26 | **Multica License** | Go | 人 + agent 混编任务板 |

**共同点**：全部 BYO subscription（自带 Claude Code / Codex / Cursor 订阅），都不卖 token、不托管模型。**它们卖的是「让人的意图被正确分发到合适的执行器」。**

---

## 二、Top 5 逐个拆解

### 2.1 Orca — worktree-native 的桌面 ADE

官方定位 "The agent development environment"。核心抽象是 **worktree**：一个 worktree = 一个任务 = 一个 agent 终端，终端、编辑器、浏览器都按 worktree 作用域。

- **模型选择机制**：显式——建 worktree 时选 agent（可设默认），模型由 harness 内部再定
- **值得抄的**：把 worktree 做成产品语言，而不是实现细节；内置 Chromium 的 design mode（点 UI 元素把 HTML / CSS / 截图送进 agent 上下文）
- **规模**：27 款 agent；桌面 + iOS / Android 移动端；Slack / Linear / GitHub bots
- **注意**：Orca 的仓库 topics 里有 `yc-backed`，主体是 Lovecast Inc. d/b/a Stably AI

### 2.2 paperclip — 把 agent 组织成一家公司

**与 Multica 最直接对标，但哲学更激进**：每个 agent 有角色、上级、月度预算、组织架构工位，工作在任务板上流转。

- **预算机制最狠**：用量达 80% 告警，达 100% **自动暂停该 agent**（即使公司层面还有预算），心跳不再触发
- **成本口径**：官方文档自己写明——一个活跃 agent 团队每月模型费用 **$20–100+**，取决于 agent 数量与工作频率
- **值得抄的**：**把 agent 当员工治理**这个模型，比「任务板 + 状态机」更贴近内部平台的组织语义
- **失败模式**：agent 失败的表现是**沉默**——你的营销 agent 不是坏了，是 19 号用完了额度

### 2.3 ruflo — 自称「the original agent harness」

多玩家 swarm、联邦、向量 RAG，集成 Claude Code / Codex / Hermes。定位偏**框架与运行时**而非桌面产品。

- **模型选择机制**：显式，且提供协作式多 agent 拓扑
- **值得注意**：2025-06 就创建，是 Top 5 里最老的（其他四个都是 2026 年才起步）——**说明这个赛道 2025 年就有人在做，但形态在 2026 年才收敛**
- **风险**：框架型产品容易被更上层的平台（如 paperclip、Multica）吞掉定位

### 2.4 T3 Code — 跨设备控制面

README 有一句话值得抄进内部规范：<em>「Change models in the middle of a thread. Let Claude hand a task to Codex.」</em>

- **模型选择机制**：显式 + **thread 内切换**——这是五个里唯一直接支持「中途换模型」的
- **协议赌注**：支持任何走 **ACP（Agent Client Protocol）** 的 agent。它赌的是**协议标准化**而非功能清单
- **形态**：本地 server + Electron / Web / iOS / Android / CLI；每线程独立 worktree 与分支；一键 commit / push / PR
- **值得抄的**：把「控制面」与「执行器」分离，多端只是控制面的一种终端

### 2.5 Multica — 人 + agent 混编任务板

三层结构：项目 / 任务 / 视图。任务可指派给人或 agent；执行发生在本机 daemon；自带 squads、skills、autopilots（cron）、review gates、execution-log replay。

- **接入广度**：官方文档写 31 款 CLI（但官网其他页面出现 26 / 28 / 29 等数字，**31 不宜当精确承诺**）
- **协议**：**唯一非标准开源协议**——LICENSE 是「Apache-2.0 全文 + Part I 附加条件」，`server/ee/` 与 `packages/ee/` 另受商业许可约束。官方 FAQ 明确：组织内部使用免费自托管，**对外提供托管服务或嵌入自己销售的产品需要商业授权**
- **值得抄的**：skills 复用层、autopilots（定时自动建任务）、review gates（审批卡点）
- **不能抄的**：为支持无人值守给 Claude Code 传 `--permission-mode bypassPermissions`、给 Codex 传 `danger-full-access`——**agent 完全以 daemon 用户的操作系统权限运行，没有沙箱**。这是「多 agent 编排」最容易出事的默认值，内部平台绝不能照抄

---

## 三、已经死了的：这一层在洗牌，不是在爆发

| 项目 | 结局 | 时间 | 细节 |
| --- | --- | --- | --- |
| **Conductor** | **加入 Meta，停止服务** | 2026-11 起 | 11-04 停止新用户，11-13 Cloud 转只读，11-20 起删数据，Mac app 修到 2027 年初 |
| **Vibe Kanban** | **公司 bloop 关停，转社区维护** | 2026-04-10 | 28,831★，Apache-2.0，Rust。GitHub API 显示 2026-11-15 仍有提交、未归档，但 537 个 open issue 无人接手 |
| **Crystal** | 弃用 | 2026-02 | 原为 MIT Electron 应用，换闭源付费继任者 Nimbalyst |
| **Superset** | 改名 | 2026-10 | → **Paradev**，MIT |

### 三条能直接复用的教训

**① 开源保不住代码，保不住数据。**
Vibe Kanban 的代码还在（`npx vibe-kanban` 照跑），但关停时被移除的是**托管的 issues / comments / projects / orgs**——也就是用户的任务、决策、评审历史。**你的工作流不是代码组成的，是任务、决策、评审历史和上下文。把看板做成纯文件（Markdown ticket），才扛得住公司倒闭。**

**② 「免费用户为主、找不到想做且能兴奋的商业模式」也是死因。**
bloop 的原话。给内部平台的启示很直接：**优先选有付费用户、有托管服务的商业产品做底座**，免费开源项目只当能力补充。

**③ 未维护的开源工具，破坏性变更会持续累积。**
agent CLI 是全行业迭代最快的软件之一，包裹它们的工具需要持续做兼容性适配——这份工作压在志愿者身上，「未维护」就是一个倒计时。

---

## 四、四个细分赛道

按**隔离方式**与**入口形态**区分，同一个赛道里选型逻辑完全不同。

| 细分 | 隔离方式 | 代表 | 谁适合 |
| --- | --- | --- | --- |
| **worktree 隔离** | 每个 agent 一个 git worktree，共享本机环境 | Orca、T3 Code、Emdash、Claude Squad、Paradev | 个人与小团队，成本最低 |
| **容器隔离** | 每个 agent 一个容器 | Sculptor | 需要更强环境隔离 |
| **控制面 / 运行时** | 后台服务 + 多客户端 | T3 Code、herdr、ruflo | 要跨设备、要长时间跑 |
| **组织化控制面** | agent 有角色 / 上级 / 预算 | paperclip、superplane、Multica | 要治理与成本归因 |

**一个现实上限**：多数人在同一台机器上现实上限是 **3–8 个并发 agent**——再往上瓶颈是**人的评审吞吐**，不是 agent。

---

## 五、模型分配的六种决策依据

这是本调研最可复用的资产。编排层「选哪个模型」看起来玄学，拆开只有六种依据：

### ① 显式用户选择（人工指定）

- **触发**：用户明确表达意图
- **实现**：`/model` 选择器、`--model` flag、`ANTHROPIC_MODEL`、各 IDE 的模型下拉
- **优点**：零学习成本；可解释；行为稳定；**缓存不被打断**
- **失效模式**：① 用户懒得切 → 退化成「全用高强度模型」（Cursor 官方观察：约 60% 开发者只用一个 daily driver 模型——**这正是原始痛点本身**）；② 中途切换使 prompt cache 失效；③ 团队无规范 → 各人各选，成本不可预测
- **代表**：Claude Code / Cursor 手动选 / 所有国产 CLI 的模型下拉

### ② 任务类型静态规则（阶段驱动）—— 被低估，但工程上最稳

- **触发**：任务的「阶段」或「角色」在调用前就已知
- **实现**：Claude Code 的 `opusplan` 别名——**plan mode 用 Opus、执行阶段自动切 Sonnet**；Anthropic Research 系统：lead 用 Opus 4、subagent 用 Sonnet 4；Ramp 的 NVIDIA Switchyard：便宜模型跑常规轮次，只在最后升级
- **优点**：规则外生于模型，行为可预测、可审计、可评测；**缓存粘性天然保留**
- **失效模式**：① 阶段边界判断错（写代码阶段用了规划模型）；② 阶段间切换同样打断缓存；③ 静态规则覆盖不了「阶段内难度差异」
- **依据**：Anthropic 自己就是这么做的，且拿到 +90.2% 质量提升

### ③ 任务复杂度分类器（学习式，请求级）—— 厂商主推，争议最大

- **触发**：每个请求独立判定
- **实现**：Cursor Router——600k+ 线上请求训练；输入四元组（query / context / task complexity / domain）+ 各模型行为先验；reward = 用户满意度 AFC + 代码留存率 keep rate
- **优点**：粒度最细；对「简单请求占大头」的批量流量收益最大
- **失效模式**：① 分类错误 → **静默降级**（用户无感，质量掉）；② 缓存击穿；③ 行为漂移 → 评测集与线上分布脱节，路由器需持续重训；④ 成本口径依赖厂商自报，未经独立审计
- **关键反面证据**：Manifest 上线 3 个月即废弃；独立评测显示 4 个 router 里 3 个实质是固定 tier

### ④ 副驾 / 多候选竞速（跑多个，人选）

- **触发**：单个任务价值高、失败代价大
- **实现**：Orca 一个 prompt 扇出多 agent 到多 worktree，并排比 diff；More Agents Is All You Need：采样 + 投票
- **优点**：质量上限高；把「选模型」变成「人看 diff」，判断力留在人手里
- **失效模式**：① token 成本成倍（多 agent 约 15× chat token）；② 评审负担转嫁给人类（这是「工程师失控感」的主要来源）；③ 收益不显著时纯浪费

### ⑤ 成本 / 配额 / 预算驱动

- **触发**：成本或配额成为硬约束
- **实现**：Ramp Router（flex tier / shadow models / benchmark routing / Switchyard 四种策略 + Ramp SWE-Bench）；Cursor Router 三模式（Intelligence / Balance / Cost）
- **优点**：目标明确（成本可测）；财务侧可对账
- **失效模式**：① 目标函数错了——**省 token ≠ 省总账**（维护、评估、排障）；② 硬约束诱导行为劣化（单 agent 成功率 >45% 时加 agent 反而变差）；③ 模型池跨厂商 → 数据合规与信任边界问题

### ⑥ 角色绑定 / 固定分工

- **触发**：编排拓扑已知，角色可预先声明
- **实现**：Claude Code subagent 定义里的 `model:` 字段；`CLAUDE_CODE_SUBAGENT_MODEL` 全局锁定；Anthropic Research：lead=Opus 4 / subagent=Sonnet 4；Multica：Lead → Backend / Frontend / QA 的固定流水线；Kimi Code Goal 模式：系统按子任务性质自动分配
- **优点**：① **缓存粘性天然保留**（同一角色始终同一模型）；② 行为一致、可评测、可复现；③ 成本可控（贵的角色用贵模型，廉价的批量角色用廉价模型）；④ Manifest 的 HN 讨论公认：**路由用在固定角色的 subagent 上效果好**
- **失效模式**：① 拓扑写死后不适应新任务类型；② 角色边界不清 → 职责重叠 → 协调开销上升；③ 需要人工设计拓扑，没有「自动」的省心
- **关键洞察**：把「路由」从「每请求决策」上移为「**每角色决策**」，就同时拿到了自动化的收益和缓存 / 一致性的好处

---

## 六、给内部平台的选型建议

**优先顺序：⑥ 角色绑定 → ② 任务类型规则 → 最后才评估 ③ 请求级分类器。**

理由链：

1. Anthropic 自己就是 ⑥+② 的实践者，且拿到 +90.2% 质量提升
2. Claude Code 的 `opusplan` 与 subagent `model:` 字段证明 ②⑥ 可以零成本实现
3. 学术侧给出量化判据：单 agent 成功率 >45% 别上多 agent；有效团队 3–4 个
4. 唯一公开的生产级反例（Manifest，7000 用户 4 个月）恰恰失败在「每请求动态分类」这一类；而 HN 共识是「路由用在固定角色 subagent 上才有效」
5. 任何自建路由器都要用**自有评测集 + 自有流量分布**验证——通用分类器只能学通用偏好

更详细的落地步骤见 [选型与落地路径](./adoption)。

---

## 参考

- [stablyai/orca](https://github.com/stablyai/orca)（访问于 2026-11-27）
- [paperclipai/paperclip](https://github.com/paperclipai/paperclip)（访问于 2026-11-27）
- [ruvnet/ruflo](https://github.com/ruvnet/ruflo)（访问于 2026-11-27）
- [pingdotgg/t3code](https://github.com/pingdotgg/t3code)（访问于 2026-11-27）
- [multica-ai/multica](https://github.com/multica-ai/multica)（访问于 2026-11-27）
- [Orca 官网 · Worktrees 文档](https://orca.dev/docs/model/worktrees)（访问于 2026-11-27）
- [Claude Code · Model configuration](https://code.claude.com/docs/en/model-config)（访问于 2026-11-27）

## 下一步

- 想知道「按请求自动选模型到底有没有用」 → [语义路由与 provider 切换](./routing)
- 要落成内部平台的方案 → [选型与落地路径](./adoption)

## 如果你想

- 理解 Agent 平台要承载什么 → [AI 研发体系总览](/ai-harness/)
- 看编码 Agent 本身怎么配置模型 → [Claude Code 模型选型与配置](/claude-code/basics/model-selection)
- 理解工具调用层的协议基础 → [什么是 MCP](/claude-code/mcp/what-is-mcp)
