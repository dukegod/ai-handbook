# 03 · Agent 编排 / 多 Harness 控制面 / 按任务分配模型

> 调研日期：2026-11-27 ｜ GitHub 数据均为当日 `gh api` / GitHub REST API 实测
> 标记口径：`[已确认]` 多源交叉 · `[单一来源]` 仅一处来源 · `[厂商自报]` 厂商自己发布未经独立审计 · `[信息缺失]` 未找到可靠来源
> 本文是 `model-router-report.html` 第 04、05、11 节的原始素材。

---

## 0. 三个必须先讲清楚的结论

**结论一：用户举的 orca.dev / t3.codes / multica.ai 三个产品属于同一层，但不是同一件事。** 它们做的是「多 harness 编排」——把多个 CLI agent 放进同一个工作台，**由人决定谁干什么**。它们**都不做请求级的自动模型路由**。

**结论二：「Cursor Router 没把缓存损失计入」这个批评前提是反的。** Cursor 官方原文明确说恰恰相反：

> "Cursor Router is cache-aware in both how it is trained and evaluated… our reported cost savings **include** the cost of cache misses in routing decisions." [已确认]

这条批评真实存在，但针对的是 **Manifest**——Manifest 正因为丢掉缓存折扣才整体判路由为负。

**结论三：真正做过这个实验并且公开复盘的是 Manifest。** 2026 年 3 月上线 LLM Router，6 月废弃，9 月 1 日彻底关掉。7000 个云用户、4 个月真实流量，结论是「省下的钱总会在别处还回去」。

---

## 1. 三个锚点产品：核实数据

| 维度 | **Orca** | **T3 Code** | **Multica** |
|---|---|---|---|
| GitHub 仓库 | `stablyai/orca` | `pingdotgg/t3code` | `multica-ai/multica` |
| Stars | 138,813 | 79,930 | 58,077 |
| Forks | 8,890 | 14,122 | 7,638 |
| 开源协议 | **MIT**（Copyright (c) 2026 Lovecast Inc.） | **MIT**（Copyright (c) 2026 T3 Tools Inc.） | **Multica License** = Apache-2.0 全文 + Part I 附加条件；`server/ee/`、`packages/ee/` 另受商业许可约束（GitHub API 报 `NOASSERTION`） |
| 创建时间 | 2026-03-17 | 2026-02-08 | 2026-01-13 |
| 最近 push | 2026-11-26 | 2026-11-26 | 2026-11-26 |
| 最新 release | v1.4.279 | v0.1.13（2026-11-26） | v0.13.0（2026-11-25） |
| 主体 | Lovecast Inc. d/b/a Stably AI，YC 背书 | T3 Tools Inc.（Theo Browne / Ping.gg） | Index Labs (Hong Kong) Limited |
| 官网 | `orca.dev` | `t3.codes` | `multica.ai` |
| 商业模式 | 免费开源，BYO 订阅 | 免费开源，**不转售 token** | 组织内自托管免费；对外托管/嵌入商业产品需商业授权 |

> 数据来源：`https://api.github.com/repos/{stablyai/orca,pingdotgg/t3code,multica-ai/multica}` + `releases/latest` + `license`，2026-11-27。

### 1.1 对几处细节的修正

| 待核说法 | 核实结果 | 依据 |
|---|---|---|
| Orca「27 个 agent」 | ✅ 对。官网对比表直接写 "27 supported agents" | orca.dev 官网 |
| Orca「支持 5 个 agent 并行跑同一 prompt 比 diff」 | ⚠️ **官方 docs 未见「上限 5」表述**，只说明 worktree-native 与 coordinator/worker 编排 | orca.dev/docs/model/worktrees → `[信息缺失]`；「up to five」仅见第三方镜像 `[单一来源]` |
| Orca 官网域名 | 规范域名已迁移至 **`orca.dev`**（GitHub `homepage` + `canonical` 均为 orca.dev），`onorca.dev` 为旧域/跳转 | 官网 |
| Multica「31 款 agent」 | ⚠️ 官方页面自相矛盾：文档对照表写 31，官网其他页面出现 26 / 28 / 29。**31 不宜当精确承诺** | `[信息缺失]` |
| T3 Code「81k+ stars」 | ✅ 对 | GitHub API |

### 1.2 三者定位（一句话）

- **Orca**：worktree-native 的桌面 ADE。官方定位 "The agent development environment"；一个 worktree = 一个任务 = 一个 agent 终端，终端/编辑器/浏览器都按 worktree 作用域。另有 "Coordinator agents that run worker agents" 能力。
- **T3 Code**：README 关键句 **"Change models in the middle of a thread. Let Claude hand a task to Codex."** 支持任何走 **ACP（Agent Client Protocol）** 的 agent——赌的是协议标准化而非功能清单。
- **Multica**：把 agent 当「同事」的任务管理层。三层：项目 / 任务 / 视图；任务可指派给人或 agent；执行发生在本机 daemon；自带 squads、skills、autopilots(cron)、review gates、execution-log replay。**不自带模型**，费用按各自 CLI 原有方式结算。

---

## 2. 关键区分：「多 harness 编排」≠「多模型路由」

```
┌─────────────────────────────────────────────────────────────────────┐
│  A. 多 Harness 编排（人的工作台）                                     │
│  决策主体：人（偶尔是 coordinator agent）                             │
│  决策粒度：一次任务 / 一个 session / 一个 worktree                    │
│  选什么：选"哪个 harness"（Claude Code 还是 Codex）→ harness 内部     │
│          再由 harness 自己决定用哪个模型                               │
│  代表：Orca、T3 Code、Multica、Conductor                              │
│  成本代价：并行的 harness × 各自的 token 消耗（无优化，纯放大）         │
│  不解决：单次请求该用哪个模型更划算                                    │
├─────────────────────────────────────────────────────────────────────┤
│  B. 多模型路由（请求级自动选模型）                                     │
│  决策主体：系统（分类器 / 规则 / 策略引擎）                             │
│  决策粒度：单个请求（或单个 session 的某一步）                          │
│  选什么：选"哪个模型"（在固定 harness 内部）                            │
│  代表：Cursor Router、Ramp Router、Factory Router、OpenRouter Auto    │
│  成本代价：路由本身的额外延迟/调用 + 缓存击穿 + 行为漂移 + 评估复杂度     │
│  不解决：并行吞吐、隔离、多 harness 协同                                │
└─────────────────────────────────────────────────────────────────────┘
```

Cursor Router 是 B 的典型："Cursor Router is not a fallback chain or a retry mechanism. It is a classifier that routes users to the best model option based on their query."

---

## 3. 竞品图谱（分层）

### 3.1 A 层：多 Harness 编排 / 工作台

| 产品 | 形态 | 开源 | 商业模式 | 备注 |
|---|---|---|---|---|
| **Orca** | 桌面（macOS/Win/Linux）+ iOS/Android + headless server | MIT | 免费，BYO 订阅 | 27 supported agents；coordinator/worker；内嵌 Chromium design mode；SSH worktree |
| **T3 Code** | 本地 server + Electron/Web/iOS/Android/CLI | MIT | 免费，不转售 token | 支持 ACP；每线程独立 worktree；一键 commit/push/PR |
| **Multica** | 桌面 + 自托管 server（Docker Compose / 单二进制 / Helm）+ iOS | Multica License | 组织内免费；对外需商业授权 | Slack/飞书官方，钉钉/企微/Telegram 社区维护 |
| **Conductor** | macOS 桌面 + Conductor Cloud（Vercel sandbox） | 闭源 | Free / Pro / Teams $60·用户·月 / Enterprise | 2026-03 完成 $22M Series A `[单一来源]`；每 workspace 一个 git worktree |
| **Goose** | CLI/桌面，Block 开源，Linux Foundation 治理 | Apache-2.0 | 免费 | 可作为 harness 被 Orca / Multica 驱动 |
| **OpenHands** | 自托管 agent 控制中心 | MIT | 免费 + 云 | 自我定位为 agent 控制中心 |
| **Codebuff**（现 freebuff） | CLI | Apache-2.0 | 免费 | — |

### 3.2 A' 层：单 harness 内的编排

| 产品 | 开源 / Stars | 编排形态 |
|---|---|---|
| **Claude Code** | 仓库无 license 文件（proprietary） | subagent + `opusplan` 别名 + `CLAUDE_CODE_SUBAGENT_MODEL` |
| **OpenCode** | MIT | 多 provider，75+ 模型可选 |
| **Gemini CLI** | Apache-2.0 | Google 自家模型 |
| **Cline** | Apache-2.0 | 显式选模型 |
| **Roo Code** | Apache-2.0 | 「一整个 AI 开发团队」，多模式 |
| **Kilo Code** | MIT | 多模型切换 |
| **Crush**（Charm） | NOASSERTION | 多 provider |
| **Aider** | Apache-2.0 | 显式 `--model`（节奏明显放慢） |
| **Qwen Code** | Apache-2.0 | 阿里开源，国产底座 |
| **MiniMax Code CLI** | MIT（2026-09-18 开源，仅覆盖 TUI / Headless / ACP） | 子 Agent + Skills + MCP + BYOK 自定义 Provider |

### 3.3 B 层：多模型路由（请求级自动选模型）

| 产品 | 决策依据 | 商业模式 / 自报数字 |
|---|---|---|
| **Cursor Router** | 学习式分类器：query + context + task complexity + domain + 各模型行为先验；600k+ 线上请求训练；reward = AFC + keep rate | 闭源，Teams/Enterprise；A/B 60%、早期客户 30–50% `[厂商自报]` |
| **Ramp Router**（router.com，2026-08-19） | 四种策略：flex tier、shadow models、benchmark routing、**NVIDIA Switchyard 升级式**；Ramp SWE-Bench 源自真实生产任务 | 闭源；**2026 年内路由免费**；内部降 30%、客户均值 40%、个别 92% `[厂商自报]`；27 模型，月路由 2.75T+ tokens；**默认保留输入输出与 tool calls 一年** |
| **Manifest LLM Router** | 四档复杂度：simple / standard / complex / reasoning | **已下线**（03 上线 → 06 废弃 → 09-01 关闭） |
| **Factory Router** | 按 coding session 选模型，卡住时升级 | 闭源 `[厂商自报]` 保留 Claude Opus 4.7 的 Terminal-Bench 2 表现 99%，每 session 成本降 20% |

### 3.4 C 层：多 Agent 编排框架

| 框架 | 协议 | 备注 |
|---|---|---|
| **AutoGen** | CC-BY-4.0 | 2023-09 起源；supervisor / peer-handoff 两大协调形态的普及者；2025-10 进入维护模式，官方指向 Microsoft Agent Framework |
| **CrewAI** | MIT | role-playing + hierarchical process |
| **LangGraph** | MIT | 图式编排，swarm mode |
| **OpenAI Agents SDK** | MIT | 2025-03 取代 Swarm，保留 handoffs |
| **Claude Agent SDK**（Python） | MIT | — |

### 3.5 国内编排侧

| 产品 | 关键事实 |
|---|---|
| **Kimi Code** | Plan / **Goal** / **Sub-agents** / **Agent Swarm**（宣传最多 300+ agent 协作，**任务分配由系统自动调度**）；Skills / Hooks / MCP / Plugins 四层扩展；JetBrains 经 ACP 接入 `[单一来源]` |
| **CodeBuddy / WorkBuddy**（腾讯云） | 多模型自由切换为标配；WorkBuddy 内置 11 款国产模型 + **Auto 模式自动调度**，接入混元 Hy3 后任务成功率 72% → 90% `[单一来源]` |
| **Qoder CN**（阿里，原通义灵码，2026-05-20 品牌升级） | **多模型中立**（Qwen / GLM / DeepSeek / Kimi / MiniMax），MCP 生态官方称 3000+ 工具 `[单一来源]` |
| **TRAE Work**（字节） | AI 原生 IDE，VS Code 同源；TRAE SOLO → TRAE Work（2026-06-09） |
| **MiniMax Code CLI** | 2026-09-18 开源 MIT，桌面客户端源码未开源；支持 OpenAI / Anthropic 兼容 BYOK |

---

## 4. 「模型分配决策依据」分类图（文字版树状）

```
模型分配决策依据
│
├── ① 显式用户选择（人工指定）                          【最主流】
│   ├── 触发：用户明确表达意图
│   ├── 实现：/model 选择器、--model flag、ANTHROPIC_MODEL
│   ├── 优点：零学习成本；可解释；行为稳定；缓存不被打断
│   ├── 失效：① 用户懒得切 → 退化成"全用高强度模型"（Cursor 官方观察：
│   │         约 60% 开发者只用一个 daily driver 模型）——这正是原始痛点
│   │        ② 中途切换使 prompt cache 失效（缓存按模型隔离）
│   │        ③ 团队无规范 → 各人各选，成本不可预测
│   └── 代表：Claude Code / Cursor 手动选 / 所有国产 CLI 的模型下拉
│
├── ② 任务类型静态规则（阶段驱动）                      【被低估，工程上最稳】
│   ├── 触发：任务的"阶段"或"角色"在调用前就已知
│   ├── 实现：Claude Code `opusplan`（plan 用 opus、执行切 sonnet）
│   │           Anthropic Research：lead 用 Opus 4，subagent 用 Sonnet 4
│   │           Ramp NVIDIA Switchyard：便宜模型跑常规轮次，只在最后 5 轮升级
│   ├── 优点：规则外生于模型，行为可预测、可审计、可评测；缓存粘性天然保留
│   ├── 失效：① 阶段边界判断错 ② 阶段间切换同样打断缓存
│   │        ③ 静态规则无法覆盖"阶段内难度差异"
│   └── 依据：Anthropic 自己就是这么做的（+90.2%）
│
├── ③ 任务复杂度分类器（学习式，请求级）                【厂商主推，争议最大】
│   ├── 触发：每个请求独立判定
│   ├── 实现：Cursor Router —— 600k+ 线上请求；输入四元组
│   │           （query / context / task complexity / domain）+ 模型行为先验；
│   │           reward = AFC + keep rate
│   ├── 优点：粒度最细；对"简单请求占大头"的批量流量收益最大
│   ├── 失效：① 分类错误 → 静默降级 ② 缓存击穿 ③ 行为漂移需持续重训
│   │        ④ 成本口径依赖厂商自报
│   └── 关键反面证据：Manifest 上线 3 个月即废弃；学术侧 4 router 中 3 个
│                     实质是固定 tier
│
├── ④ 副驾 / 多候选竞速（跑多个，人选）                   【Orca / T3 Code 的路子】
│   ├── 触发：单个任务价值高、失败代价大
│   ├── 实现：Orca 一个 prompt 扇出多 agent 到多 worktree，并排比 diff
│   │           More Agents Is All You Need：采样 + 投票
│   ├── 优点：质量上限高；把"选模型"变成"人看 diff"
│   ├── 失效：① token 成本成倍（多 agent 约 15× chat token）
│   │        ② 评审负担转嫁给人类（"工程师失控感"的主要来源）
│   │        ③ 收益不显著时纯浪费
│   └── 研究支撑：MoA / 多 agent 投票在同 token 预算下必须先打败单 agent 基线
│
├── ⑤ 成本 / 配额 / 预算驱动                          【成本套利视角】
│   ├── 实现：Ramp Router（四种策略 + Ramp SWE-Bench）
│   │           Cursor Router 三模式（Intelligence / Balance / Cost）
│   ├── 优点：目标明确（成本可测）；财务侧可对账
│   ├── 失效：① 目标函数错了——省 token ≠ 省总账
│   │        ② 硬性约束诱导行为劣化（单 agent 成功率 >45% 时加 agent 反而变差）
│   │        ③ 模型池跨厂商 → 数据合规/信任边界问题
│   └── 关键数字对比（务必分清口径）：
│       Cursor Router  [厂商自报] A/B 60% · 早期客户 30–50% · vs 全量 Opus 4.8
│       Ramp Router    [厂商自报] 内部 30% · 客户均值 40% · 单客户宣称 92%
│       RouteLLM       [论文] MT-Bench 85% · MMLU 45% · GSM8K 35%（保 95% GPT-4 质量）
│       FrugalGPT      [论文] 级联最多 98%
│       独立复核       LLMRouterBench：部分商业路由器不如恒定用最佳模型；现实约 25%
│
└── ⑥ 角色绑定 / 固定分工（谁做什么，用什么模型写死）        【Manifest 之后被重新看好的方向】
    ├── 触发：编排拓扑已知，角色可预先声明
    ├── 实现：Claude Code subagent 定义里的 `model:` 字段
    │           CLAUDE_CODE_SUBAGENT_MODEL 全局锁定
    │           Anthropic Research：lead=Opus 4 / subagent=Sonnet 4
    │           Multica：Lead → Backend/Frontend/QA 的固定流水线
    │           Kimi Code Goal 模式：系统按子任务性质自动分配
    ├── 优点：① 缓存粘性天然保留 ② 行为一致、可评测、可复现
    │        ③ 成本可控 ④ HN 共识：路由用在固定角色的 subagent 上效果好
    ├── 失效：① 拓扑写死后不适应新任务类型 ② 角色边界不清 → 协调开销上升
    │        ③ 需要人工设计拓扑，没有"自动"的省心
    └── 关键洞察：把"路由"从"每请求决策"上移为"每角色决策"，
                  就同时拿到了自动化的收益和缓存/一致性的好处
```

---

## 5. Claude Code 的模型分配机制（最纯粹的「任务类型规则」）

| 机制 | 细节 |
|---|---|
| 别名 | `default` / `best` / `fable` / `sonnet` / `opus` / `haiku` / `opusplan` / `opus[1m]` |
| **`opusplan`** | **"Special mode that uses opus during plan mode, then switches to sonnet for execution"** ← 厂商内置的「规划用强模型 / 编码用便宜模型」 |
| Subagent 继承 | "the switch also reaches subagents that inherit the main conversation's model"；要在子代理上固定小模型，需在其定义里设 `model:` |
| 全局锁定 | `CLAUDE_CODE_SUBAGENT_MODEL` |
| 别名钉死 | `ANTHROPIC_DEFAULT_OPUS_MODEL` / `_SONNET_` / `_HAIKU_` / `_FABLE_MODEL` |
| 缓存语义 | prompt cache 按模型隔离——中途切模型会使已累积上下文按全价重算 + cache-write 溢价 |

> 来源：code.claude.com/docs/en/model-config，2026-11-27 读取。

**平台设计启示**：Claude Code 的做法本质上是 ⑥角色绑定——不是每个请求重新决策，而是「主 agent 用 X、子 agent 用 Y、plan 阶段用 Z」在配置期就固定。这恰好同时避开了路由器的三大坑（缓存、漂移、不可预测）。

---

## 6. 多 agent 的 token 成本放大（Anthropic 原文口径）

> 来源：Anthropic《How we built our multi-agent research system》· anthropic.com/research/multi-agent-research-system

| 数字 | 原文口径 |
|---|---|
| 架构 | orchestrator-worker：lead agent 规划 → 并行 subagent 各持独立 context window → 汇总 |
| 质量 | Opus 4 主 + Sonnet 4 subagent，在内部 research eval 上比单 agent Opus 4 **高 90.2%** |
| 归因 | BrowseComp 上三因素解释 95% 差异；**仅 token 用量就解释 80%** |
| **token 倍数** | **"agents typically use about 4× more tokens than chat interactions, and multi-agent systems use about 15× more tokens than chats."** |
| 加速 | 并行化对复杂查询最多把研究时间缩短 **90%** |
| 限制 | "most coding tasks involve fewer truly parallelizable tasks than research, and LLM agents are not yet great at coordinating and delegating to other agents in real time" |

> ⚠️ **口径提醒**：15× 是「多 agent 系统 vs 一次 chat」，**不是**「多 agent vs 单 agent」。单 agent 已是 chat 的约 4×。写材料时混用这两个 4×/15× 会误导。

---

## 7. 学界研究补充

| 工作 | 核心结论 |
|---|---|
| **More Agents Is All You Need**（arXiv:2402.05120, TMLR, 腾讯） | 单纯「采样 + 投票」即可让性能随 agent 数增长，**不需要辩论或消息传递**。约 15 个 Llama2-13B 在 GSM8K 上追平单个 Llama2-70B。**任何 swarm 设计必须先在等 token 预算下打败采样+投票基线** |
| **Mixture-of-Agents**（ICLR 2025） | 分层组合开源模型，AlpacaEval 2.0 得分 65.1% vs GPT-4o 57.5%。⚠️ **未做算力对齐**，后续审计认为效应主要来自额外算力与聚合而非「协作」 |
| **Kim et al., Towards a Science of Scaling Agent Systems**（arXiv:2512.08296v3, Google/DeepMind/MIT, 2026-04-08） | **260 组受控配置 × 6 benchmark × 5 架构 × 3 模型家族**。多 agent 相对增益 **+80.8% ~ −70.0%，均值 −0.3%（95% CI [−58.7%, +77.2%]）**。单 agent 成功率 >45% 时多 agent 通常不值得；有效团队规模 3–4，协调开销指数 1.724；错误放大独立式 **17.2×**、集中式 **4.4×**；token 效率单 agent 67 任务/千 token → 集中式 21 → 混合式 **14**；架构选择预测准确率 87%；**「策略性地混合模型能力可以提升效率」** |
| **多 agent 辩论的退潮** | "Should we be going MAD?"（ICML 2024）→ 辩论不可靠地优于 self-consistency；"Stop Overvaluing Multi-Agent Debate"（2025）→ MAD 常不及简单 CoT 却更费算力；"Debate or Vote"（NeurIPS 2025 Spotlight）→ 辩论本身不改变期望正确性 |

---

## 8. 对内部 Agent 平台（OD / ODE / OxygenSE）的启示素材

### 8.1 通用可自建 vs 买 vs 别自建

| 能力 | 判断 | 理由 |
|---|---|---|
| **worktree / 沙箱隔离** | 🟢 完全自建（成本最低、价值最高） | Orca、T3 Code、Conductor 三个独立产品都把它当核心 |
| **任务队列 / Issue 化编排** | 🟢 可自建 | Multica 的核心抽象是 Issue 而非 prompt |
| **技能 / Skill 复用层** | 🟢 可自建 | Multica skills、Claude Code `.claude/agents/`、Orca `skills/` 三家独立印证 |
| **路由规则（按角色/按任务类型）** | 🟢 自建，且应自建 | 决策依据 ②⑥ 天然要求规则外生于模型 |
| **评测闭环（成本/质量可归因）** | 🟢 必须自建，不可采购 | Cursor 用 600k+ 线上请求训练路由；通用分类器只能学通用偏好 |
| **跨设备 / 移动审批 UI** | 🟡 可自建，但 ROI 低 | 受众是个人开发者；内部平台已有 IM 通道，复用更划算 |
| **并行 worktree 管理的桌面 IDE** | 🔴 不建议自建 | Orca/T3 Code 已 MIT 免费，直接用 |
| **请求级自动路由分类器** | 🔴 现阶段不建议自建 | Manifest 7000 用户 4 个月实测判负；4 router 中 3 个实质固定 tier；Cursor/Ramp 数字全为厂商自报 |
| **多厂商模型接入（跨信任边界）** | ⚠️ 走内部网关 | Ramp 默认保留输入输出一年的做法在企业内不可接受 |

### 8.2 常见失效模式（附取证）

| 失效模式 | 机理 | 取证 |
|---|---|---|
| **缓存击穿** | 模型切换使 prompt cache 失效；缓存读取比未缓存输入便宜 **75–90%**，所以丢缓存的损失量级 ≥ 路由收益 | Manifest 弃用公告；Cursor 官方明确把 cache miss 计入其收益（两者方向相反，说明这是行业共识风险） |
| **行为漂移** | 同一任务输出不可复现 → 评测集与线上分布脱节 → 路由器需持续重训 | Manifest 第 3 条理由；The honest guide to LLM routing |
| **评估复杂度** | 路由引入一层不确定性，评测/系统提示/可观测性/排障全部变难 | Manifest 第 4 条理由 |
| **工程师失控感** | ① 模型切换使工程师与工具脱节 ② 代理数量超过评审吞吐后，人从「作者」变成「裁判」 ③ 治理框架只写关键控制动作却不指定执行责任人 | Manifest 博客；Proton 的 AI manifesto（引 404 Media 调查）`[单一来源]`；SaferAI loss-of-control 研究 |
| **能力饱和 / 拆错任务** | 单 agent 成功率 >45% 时多 agent 反而更差；强顺序依赖任务上多 agent 掉 70% | Kim et al. |
| **错误级联放大** | 独立式架构错误放大 **17.2×**，集中式 **4.4×** | Kim et al. |
| **协调开销超线性** | 通信开销指数 **1.724**；混合式需约 6× 推理轮次 | Kim et al. |
| **无沙箱 / 权限过宽** | Multica 为无人值守运行给 Claude Code 传 `--permission-mode bypassPermissions`、给 Codex 传 `danger-full-access` | Multica Explained（代码审计）`[单一来源]`。**内部平台绝不能照抄** |
| **治理缺位** | 多数组织在 agent 已越界操作后才察觉；行业调研称 60% 组织把未经测试的 AI 代码部署到生产 | ChampSoft / TechOrange 引 Tricentis《2026 Quality Transformation Report》`[单一来源]` |

### 8.3 一条可直接落地的建议

> **先做 ⑥（角色绑定），再做 ②（任务类型规则），最后才评估 ③（请求级分类器）。**

理由链：
1. Anthropic 自己就是 ⑥+② 的实践者，且拿到 +90.2% 质量提升。
2. Claude Code 的 `opusplan` 与 subagent `model:` 字段证明 ②⑥ 可以零成本实现。
3. 学术侧给出量化判据：单 agent 成功率 >45% 别上多 agent；有效团队 3–4 个。
4. 唯一公开的生产级反例（Manifest）恰恰失败在「每请求动态分类」这一类；HN 共识是「路由用在固定角色 subagent 上才有效」。
5. 任何自建路由器都要用**自有评测集 + 自有流量分布**验证（Cursor 用 600k+ 自有请求训练才做到 60%）。

---

## 9. 信息缺口

| # | 缺口 | 状态 |
|---|---|---|
| 1 | Orca「最多 5 个 agent 扇出」的官方依据 | 官方 docs 只证实 worktree-native + coordinator/worker → `[信息缺失]` |
| 2 | Orca / T3 Code / Multica 的实际多 agent 成本数字 | 三家均未公布任何成本口径 → `[信息缺失]` |
| 3 | Multica 支持 agent 数的真实值 | 官方页面自相矛盾（26/28/29/31 并存）→ `[信息缺失]` |
| 4 | Multica 云版定价 | 官网 pricing 页脚本渲染，无可读价格表 → `[信息缺失]` |
| 5 | Cursor Router 的独立第三方审计 | 60% / 30–50% 全为厂商自报 → `[信息缺失]` |
| 6 | Cursor Router 分类器的训练特征 / 架构 | 官方只说「classifier」+ 四元组输入 + 600k+ 请求，未公开模型结构 → `[信息缺失]` |
| 7 | Ramp Router 四种策略的权重与实际分流比例 | 官网只给样本成本指数，无分流分布 → `[信息缺失]` |
| 8 | Ramp Router 是否把 cache miss 计入节省口径 | 未见公开声明（与 Cursor 相反的默认做法）→ `[信息缺失]`，**评估 Ramp 时必须问的第一题** |
| 9 | Ramp SWE-Bench 的构造细节 | 只说「源自真实生产工程任务」，无任务集/评分规则/基线 → `[信息缺失]` |
| 10 | Devin / Kiro / Antigravity 的模型分配机制 | 闭源未公开 → `[信息缺失]` |
| 11 | T3 Code「thread 内切模型」的技术实现 | README 只给一句结论；未公开是否保留上下文、如何处理缓存失效 → `[信息缺失]` |
| 12 | T3 Code 的 ACP 协议成熟度 | 未核实是否含 subagent / MCP 透传 → `[信息缺失]` |
| 13 | Orca / Multica / T3 Code 的审计报告 | 三家均无公开安全审计 → `[信息缺失]` |
| 14 | 「工程师失控感」的量化基线 | 有轶事与 hazard analysis，无 operational data → `[信息缺失]` |
| 15 | Kimi Code Swarm「300+ agent」与 Goal 自动调度的实际调度算法 | 只有宣传口径与二手转述 → `[单一来源]` |
| 16 | 国内产品是否有真正的请求级路由 | CodeBuddy / WorkBuddy 的 Auto 模式最接近，但分类依据、训练数据、精度均未公开 → `[信息缺失]` |
| 17 | Cursor Router 官方上线日期 | 二手源给出 2026-07-22 与 2026-07-30 两个日期 → `[单一来源]` |
| 18 | Anthropic 90.2% 的评测集 | 官方明确是 internal research eval，无法复现 → `[信息缺失]`，不可用于对外承诺 |
| 19 | Mixture-of-Agents 65.1% 的可复现性 | 未做算力对齐，AlpacaEval 2.0 榜单已下线 → `[信息缺失]` |

---

## 附：来源清单

| # | 来源 | 类型 | 日期 |
|---|---|---|---|
| 1 | GitHub REST API（`repos/*`, `releases/*`, `license`）—— 7+ 仓库 | 一手 | 2026-11-27 |
| 2 | Introducing Cursor Router — cursor.com/blog/router | 一手 | 2026-07-22 |
| 3 | 模型路由指南（中文）— cursor.com/guides/model-routing | 一手 | 2026-11-27 读取 |
| 4 | How we built our multi-agent research system — anthropic.com | 一手 | — |
| 5 | Model configuration — code.claude.com/docs/en/model-config | 一手 | 2026-11-27 读取 |
| 6 | Everyone is building LLM routers, we deprecated ours — manifest.build/blog | 一手 | 2026-07-31 |
| 7 | Orca 官网 + Orca Docs — orca.dev | 一手 | 2026-11-27 读取 |
| 8 | stablyai/orca README + LICENSE | 一手 | 2026-11-27 |
| 9 | pingdotgg/t3code README | 一手 | 2026-11-27 |
| 10 | multica-ai/multica LICENSE 全文 | 一手 | 2026-11-27 |
| 11 | Multica 官网（中文）— multica.ai/zh | 一手 | 2026-11-27 读取 |
| 12 | Introducing Ramp Router — router.com | 一手 | 2026-08-19 |
| 13 | More Agents Is All You Need — arXiv:2402.05120 (TMLR) | 一手（论文） | 2024-10 |
| 14 | Towards a Science of Scaling Agent Systems — arXiv:2512.08296v3 | 一手（论文） | 2026-04-08 |
| 15 | RouteLLM — arXiv:2406.18665 (ICLR 2025) + lm-sys/RouteLLM | 一手 | 2024-07 / 2026-11-27 |
| 16 | FrugalGPT — arXiv:2305.05176 (TMLR 2024) | 一手 | 2023-05 |
| 17 | The honest guide to LLM routing — seangeng.com | 二手（独立复核） | 2026-06 |
| 18 | Exploring Systems-Thinking Approaches to Loss of Control Risk — safer-ai.org | 一手（研究） | 2026 |
| 19 | Proton's AI manifesto（引 404 Media 调查） | 二手 | 2026-10-29 |
| 20 | Conductor.build 技术洞察（含 $22M Series A） | 二手 | 2026 |
| 21 | Kimi Code / CodeBuddy / Qoder CN / TRAE / MiniMax Code 中文评测与官方资料汇编 | 二手 | 2026-08 ~ 2026-09 |
