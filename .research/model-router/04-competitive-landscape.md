# 04 · 竞品全景补遗：编排层 + provider 切换层

> 调研日期：2026-11-27 ｜ GitHub 数据均由 REST API / Search API 当日实测
> 本文补 `03-agent-orchestration.md` 的两个缺口：**① 漏了 provider 切换层；② 编排层的生死全景没查全。**
> 标记口径同前：`[已确认]` / `[单一来源]` / `[厂商自报]` / `[信息缺失]`

---

## 0. 这次补到了什么

1. **漏了一整层**：**provider 切换层**（Claude Code Router、cc-switch、CLIProxyAPI）。这一层是**直接回答「不同任务用不同模型」的开源实现**，而且规模远超我原报告里任何一个产品。
2. **编排层不是「爆发」，是「洗牌 + 批量死亡」**：Conductor 被 Meta 收购后关停、Vibe Kanban 的公司倒闭、Crystal 弃用换闭源继任者；同时 paperclip（117k★）、herdr（53k★）、agent-orchestrator（15k★）挤进来。
3. **一个重要的现成结论**：Claude Code Router 的路由规则（default / background / think / longContext / webSearch / image）就是本报告「决策依据 ② 任务类型规则」的**主流开源实现**——不需要动态分类器。

---

## 1. provider 切换层（漏掉的一层）

这一层跑在 **agent 进程与模型供应商之间**，是 agent 本地侧的代理，与企业网关（接入层）不是一回事。

| 项目 | Stars | 创建 | 最后提交 | 协议 | 语言 | 定位 |
| --- | --- | --- | --- | --- | --- | --- |
| **cc-switch**<br>`farion1231/cc-switch` | **157,534** | 2025-08-04 | 2026-11-27 | MIT | Rust / Tauri | 跨平台桌面 All-in-One provider 管理器：Claude Code / Codex / OpenCode / DeepSeek Harness / Kimi Code / Grok 等一键切换；含 provider-management、skills-management、mcp、wsl-support |
| **Claude Code Router**<br>`musistudio/claude-code-router` | **38,381** | 2025-02-25 | **2026-11-21** | MIT | TypeScript | **本地模型网关 + 控制面**。按任务类型把请求路由到不同模型；同时服务 Claude Code / Claude Design / Codex / Grok CLI / Kimi CLI / OpenCode / Pi / WorkBuddy |
| **CLIProxyAPI**<br>`router-for-me/CLIProxyAPI` | **59,575** | 2025-07-01 | 2026-11-27 | MIT | Go | 把 Antigravity / Codex / Claude Code / Grok Build / Muse Code / Devin **包装成 OpenAI / Gemini / Claude / Codex 兼容 API** |

> 三者 star 量级都在 4 万～16 万之间——**这个量级远超我原报告里任何一个编排层产品**，说明「在 agent 侧做 provider 切换」才是开发者真正在用的一层。

### 1.1 Claude Code Router 的路由规则（最值得抄的部分）

它的 `Router` 配置块按**请求类型**分配模型，这是本报告「决策依据 ② 任务类型规则」的现成实现：

| 路由键 | 用途 |
| --- | --- |
| `default` | 常规编码 |
| `background` | 廉价快速的杂活（diff 摘要、分支命名、上下文压缩） |
| `think` | 推理密集型（规划） |
| `longContext` | 超过 `longContextThreshold`（默认 60,000 token）的长上下文 |
| `webSearch` | 联网搜索 |
| `image` | 图像（beta） |

每项的值是 `provider,model` 形式；`/model` 命令可中途覆盖。

**其他值得抄的机制：**

- **子代理级路由**：prompt 开头嵌入 `<CCR-SUBAGENT-MODEL>provider,model</CCR-SUBAGENT-MODEL>`，即可为子代理单独指定模型
- **自定义路由脚本**：写一个 JS 模块返回 `provider,model`，在 `config.json` 里用 `CUSTOM_ROUTER_PATH` 指定——**这就是「规则路由」的可编程形态**
- **transformer 插件系统**：按供应商 API 形态改写请求/响应
- **环境变量插值**：API Key 可写 `"$OPENAI_API_KEY"` / `"${OPENAI_API_KEY}"`，递归生效，不落盘明文

### 1.2 这条路的已知代价（选型时必须知道）

- **缓存与工具调用会退化**：prompt caching、native computer use、tool-use 严格性在 Anthropic 之外都会打折
- **Claude Code 的 search-and-replace edit 格式是给 Claude 调的**：换模型后 diff 行号错、上下文缺失、hunk 格式错乱 → agent 重试。Morph 的 **Fast Apply** 是解法：单独的「快应用」模型把粗改和原文件做确定性合并，官方口径 ~10,500 tokens/s、约 98% 准确率
- **版本耦合**：路由依赖 Claude Code 的内部请求格式，CLI 升级可能静默打断路由 → 必须锁版本
- **一个二手源的说法已被一手数据推翻**：有站点（x-cmd）称 CCR 已 EOL、2026-01-06 最后更新、不兼容 Claude Code 2.x；但 GitHub API 显示 `pushed_at = 2026-11-21`，仓库未归档，v3.1.6 于 2026-11-21 发布。**以 API 为准，该「EOL」说法是过时快照。**

### 1.3 CLIProxyAPI 的独特定位

它不是「路由到不同模型」，而是**把多个 CLI harness 的订阅包装成标准 API**——即「订阅转 API」。这对没有企业 API 预算、但已有多个工具订阅的个人/小团队是另一条降本路径。与企业内部的合规路径不同，**商业使用前需自行确认各供应商 ToS**。

---

## 2. 编排层全景：活着的

| 项目 | Stars | 创建 | 最后提交 | 协议 | 语言 | 定位 |
| --- | --- | --- | --- | --- | --- | --- |
| **Orca**<br>`stablyai/orca` | 138,813 | 2026-03-17 | 2026-11-26 | MIT | TypeScript | worktree-native 桌面 ADE，27 agent |
| **paperclip**<br>`paperclipai/paperclip` | **117,451** | 2026-03-02 | 2026-11-27 | MIT | TypeScript | **「agent 当员工」的控制面**：每个 agent 有角色、上级、月度预算、组织架构工位；工作在任务板上流转。**与 Multica 最直接对标** |
| **ruflo**<br>`ruvnet/ruflo` | 82,520 | 2025-06-02 | 2026-11-27 | MIT | TypeScript | 自称「the original agent harness」，多玩家 swarm、联邦、向量 RAG；集成 Claude Code / Codex / Hermes |
| **T3 Code**<br>`pingdotgg/t3code` | 81,353 | 2026-02-08 | 2026-11-27 | MIT | TypeScript | coding agent 控制面，ACP 协议化 |
| **herdr**<br>`herdrdev/herdr` | 53,122 | 2026-03-27 | 2026-11-19 | Apache-2.0 | Rust | 自称「the runtime your coding agents live on」，终端多路复用 / workspace manager |
| **oh-my-claudecode**<br>`Yeachan-Heo/oh-my-claudecode` | 41,088 | 2026-01-09 | 2026-11-26 | MIT | TypeScript | **Teams-first 多 agent 编排**（面向 Claude Code） |
| **agent-orchestrator**<br>`OrchestratorInc/agent-orchestrator` | 15,203 | 2026-02-13 | 2026-11-27 | Apache-2.0 | TypeScript | 「Plan, run and supervise **fleets** of agents from task to merged PR」；桌面 + iPhone/Android；支持 Claude Code、Codex 与 35+ agent |
| **omnigent**<br>`omnigent-ai/omnigent` | 11,583 | 2026-06-11 | 2026-11-27 | Apache-2.0 | Python | **meta-harness**：编排 Claude Code / Codex / Cursor / Pi，**换 harness 不改代码**，强制策略与沙箱，任意设备实时协作 |
| **superplane**<br>`superplanehq/superplane` | 10,163 | 2025-05-07 | 2026-11-27 | NOASSERTION | Go | 「Open source factory for one-shot engineering」 |
| **munder-difflin**<br>`HarnessMD/munder-difflin` | 10,007 | 2026-05-31 | 2026-11-27 | MIT | TypeScript | 本地优先、多 provider、agent-team |
| **Bindu**<br>`GetBindu/Bindu` | 9,947 | 2025-03-16 | 2026-11-25 | NOASSERTION | Python | **agent 的身份、通信与支付层**（topics 带 a2a） |
| **claude-squad**<br>`smtg-ai/claude-squad` | 8,874 | 2025-03-09 | 2026-11-13 | **AGPL-3.0** | Go | 终端 TUI，tmux 多 pane |
| **Emdash Classic**<br>`generalaction/emdash` | 6,313 | 2025-08-28 | 2026-11-23 | Apache-2.0 | TypeScript | 并行跑 coding agent，隔离 git worktree，本地或 SSH |
| **Multica**<br>`multica-ai/multica` | 58,077 | 2026-01-13 | 2026-11-26 | Multica License | Go | 人 + agent 混编任务板，31 款 CLI |

### 2.1 三个值得单独说的定位

**paperclip（117k★）——「agent 当员工」范式。** 与 Multica / Orca 的差别在**它把 agent 组织成公司结构**：每个 agent 有角色、有上级、有月度预算、有工位。预算机制最狠：用量达 80% 告警，达 100% **自动暂停该 agent**（即使公司层面还有预算），且心跳不再触发。官方文档自己写明真实成本：一个活跃 agent 团队每月模型费用 $20–100+。

**omnigent（11.6k★）——meta-harness + 治理。** 「换 harness 不改代码」是它对 Orca / T3 Code 的差异化；更重要的是它把**策略与沙箱**做进框架层，而不是事后补。这正好对上 Multica 那种「为了无人值守而放宽权限」的隐患。

**agent-orchestrator（15.2k★）——从 task 到 merged PR 的全链路。** 桌面 + 移动端，支持 35+ agent。

---

## 3. 编排层全景：已经死了或被收购的

| 项目 | 结局 | 时间 | 细节 |
| --- | --- | --- | --- |
| **Conductor** | **加入 Meta，停止服务** | 2026-11 起 | 11-04 停止新用户；11-13 Cloud 转只读；11-20 起删除数据；Mac app 修到 2027 年初。曾融资 $22M `[单一来源]` |
| **Vibe Kanban** | **公司 bloop 关停，项目转社区维护** | 2026-04-10 | 28,831★，Apache-2.0，Rust。最后 release v0.1.44（2026-04-24）；GitHub API 显示 `pushed_at = 2026-11-15`，**未归档、仍在收提交**，但 537 open issue 无人接手。远程服务（issues / comments / projects / orgs）30 天后移除 |
| **Crystal** | 弃用，换闭源付费继任者 | 2026-02 | 原为 MIT Electron 应用；继任者 Nimbalyst 闭源付费 |
| **Superset** | 改名 | 2026-10 | → **Paradev**，MIT |

### 3.1 三条可复用的教训

**① 开源保不住代码，保不住数据。** Vibe Kanban 的代码还在（Apache-2.0，`npx vibe-kanban` 照跑），但关停公告里被移除的是**托管的 issues / comments / projects / orgs**——也就是用户的任务、决策、评审历史。**你的工作流不是代码组成的，是任务、决策、评审历史和上下文。** 把看板做成纯文件（Markdown ticket）才能扛住公司倒闭。

**② 「免费用户为主，找不到想做且能兴奋的商业模式」也是死因。** bloop 的原话。这条对内部平台选型有直接含义：**优先选有付费用户、有托管服务的商业产品做底座**，免费开源项目只当能力补充。

**③ 停止维护的开源工具，破坏性变更会持续累积。** agent CLI 是全行业迭代最快的软件之一，包裹它们的工具需要持续做兼容性适配——而这份工作现在压在志愿者身上。「未维护」是一个倒计时。

---

## 4. 编排层内部的四个细分赛道

观察下来，这一层不是一锅粥，按**隔离方式**和**入口形态**至少分四类：

| 细分 | 隔离方式 | 代表 | 谁适合 |
|---|---|---|---|
| **worktree 隔离** | 每个 agent 一个 git worktree（共享本机环境） | Orca、T3 Code、Emdash、Claude Squad、Paradev | 个人与小团队，成本最低 |
| **容器隔离** | 每个 agent 一个容器 | Sculptor | 需要更强环境隔离 |
| **控制面 / 运行时** | 后台服务 + 多客户端 | T3 Code、herdr、ruflo | 要跨设备、要长时间跑 |
| **组织化控制面** | agent 有角色 / 上级 / 预算 | paperclip、superplane、Multica | 要治理与成本归因 |

**常见上限**：多数人在同一台机器上现实上限是 **3–8 个并发 agent**——再往上瓶颈是**人的评审吞吐**，不是 agent。[来源: AgentsRoom 对比文 | 2026]

---

## 5. 信息缺口

| # | 缺口 | 状态 |
| --- | --- | --- |
| 1 | Conductor 加入 Meta 的官方公告 | **未取到一手**（conductor.build 被 Cloudflare 拦），依据是 dev.to 与 superset.sh 两个二手源互相印证 `[单一来源]` |
| 2 | bloop 关停公告原文 | 未直接取到 blog 原文，依据 4 个互相印证的二手源 `[单一来源]` |
| 3 | Crystal → Nimbalyst 的确切日期与条款 | 2026-02 弃用为二手源口径 `[单一来源]` |
| 4 | paperclip 的真实月活与付费转化 | 官方只给成本区间，未给规模 `[信息缺失]` |
| 5 | 上述项目的多 agent 实际成本 | **几乎所有产品都不公布成本口径**，`[信息缺失]` 是行业普遍空白 |
| 6 | Paradev（Superset）的 GitHub star 与活跃度 | 未单独取 API 数据 `[信息缺失]` |
| 7 | Morph Fast Apply 的 98% 准确率 | 厂商自报，未见独立评测 `[厂商自报]` |
| 8 | CCR 的 EOL 说法 | 已由 GitHub API 推翻（一手 `pushed_at = 2026-11-21`），二手快照过期 |
