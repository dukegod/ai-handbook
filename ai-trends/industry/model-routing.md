---
title: 模型路由行业深度调研
description: 模型路由（Model Routing）的七层技术地图、2026 年格局变化、编排层生死全景、独立评测的反面证据、软件横评与企业侧落地路径
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-14
verifiedWith:
  sources:
    - name: Stripe Newsroom · Stripe 同意收购 OpenRouter
      url: https://stripe.com/newsroom/news/stripe-agrees-to-acquire-openrouter
      accessedAt: 2026-11-27
    - name: Manifest Blog · Everyone is building LLM routers, we deprecated ours
      url: https://manifest.build/blog/why-we-deprecated-our-llm-router/
      accessedAt: 2026-11-27
    - name: Anthropic · How we built our multi-agent research system
      url: https://www.anthropic.com/research/multi-agent-research-system
      accessedAt: 2026-11-27
    - name: Cursor Blog · Introducing Cursor Router
      url: https://cursor.com/blog/router
      accessedAt: 2026-11-27
    - name: Task- and Session-Level Model Routing（arXiv 2608.14641）
      url: https://arxiv.org/abs/2608.14641
      accessedAt: 2026-11-27
    - name: RouterArena（arXiv 2510.00202，ICLR 2026）
      url: https://arxiv.org/abs/2510.00202
      accessedAt: 2026-11-27
    - name: LLMRouterBench（arXiv 2601.07206）
      url: https://arxiv.org/abs/2601.07206
      accessedAt: 2026-11-27
    - name: Towards a Science of Scaling Agent Systems（arXiv 2512.08296v3）
      url: https://arxiv.org/abs/2512.08296
      accessedAt: 2026-11-27
    - name: LiteLLM Blog · Security Update, Suspected Supply Chain Incident
      url: https://litellm.vercel.app/blog/security-update-march-2026
      accessedAt: 2026-11-27
    - name: vLLM Semantic Router 官方文档站
      url: https://vllm-sr.ai/
      accessedAt: 2026-11-27
    - name: Higress 官方博客 · 阿里云 AI 网关智能路由上线
      url: https://higress.ai/blog/higress-mmse_awbbpb_xzrwo5638voes51w
      accessedAt: 2026-11-27
    - name: stablyai/orca GitHub 仓库
      url: https://github.com/stablyai/orca
      accessedAt: 2026-11-27
---

# 模型路由行业深度调研

> **TL;DR**：「模型路由」是一堆被混用的名字，它横跨编排、语义、切换、接入、服务、实例、记忆七层。你举的 Orca、T3 Code、Multica 属于编排层——不在请求路径上，由人做决定。真正按请求自动选模型的那一层正在退潮，独立评测给出的现实收益约 25%，且多数路由器实质上只是固定 tier。

⏱ 预计阅读时间：17 分钟

## 你能在这里学到

- 「模型路由」这个词到底混着几门生意，为什么大部分误判和错配都源于此
- 编排层的**生死全景**：谁在跑、谁已被收购、谁的公司已经倒了
- **provider 切换层**——被严重低估的一层，也是「不同任务用不同模型」真正大规模落地的地方
- 2026 年这一层的格局变化：谁在被收购、谁在自砍、谁还活着
- 五组受控独立评测怎么反驳厂商口径，以及最致命的三条发现
- 一个被普遍忽略的安全警告：难度分类器可能把越狱请求送去更弱的模型
- 编排层、语义层、切换层、接入层、网关的横评，含「路由深度」L0–L5 分级
- 网关作为 tier-zero 基础设施的供应链风险，以及六条硬规则
- 企业侧的五步落地路径，以及哪些该自建、哪些该买

## 前置知识

- 了解 [模型选型指南](/ai-trends/model-selection/model-selection-guide) 的基本框架即可，本文不重复讲怎么挑单个模型
- 不需要读过任何路由相关论文，关键定义本文都会给
- 术语不熟可查 [术语表](/contributing/glossary)

---

## 一、六个核心判断

### 判断 1：「模型路由」是一堆被混用的名字

行业把「选哪个模型」「选哪个供应商」「选哪个副本」「选哪个 harness」都叫路由。各层的客群、技术栈、赚钱方式完全不同，混着谈就没法选型。

更要命的是，它们<strong>不是一条请求流水线上的若干道关</strong>。其中编排层根本不在请求路径上——它是人在请求路径之外的工作台；而切换层（agent 本地换 provider）是这一层里规模最大、却被最多人忽略的一环。

### 判断 2：请求级自动路由在退潮，聚合与治理在扩张

三件事同时发生：Manifest 上线 3 个月即废弃、9 月 1 日彻底关停；Martian 官网首页已换成可解释性研究实验室宣言、路由产品入口全部撤掉；开源旗舰 RouteLLM 最后一次提交停在 2024-08-10，至今近两年未更新。

同期，OpenRouter 被 Stripe 收购（2026-08-19 宣布，10-11 交割），Portkey 被 Palo Alto Networks 收购（2026-05-29 完成）。[来源: Stripe Newsroom | 2026-08-19][来源: Manifest Blog | 2026-07-31]

**算法在变成免费开源组件，收钱的是分发、计费、治理与信任。**

### 判断 3：独立评测给出的现实收益，比厂商口径低一个量级

厂商说省 30%–60%，独立评测说约 25%，而且有更狠的发现：

- LLMRouterBench 实测：RouteLLM 相对最佳单模型仅 **+11.4%** 成本节省，GraphRouter **反而更贵**（−19.7%）
- RouterArena 测遍 27 个 router：**没有任何一个在所有指标上排第一**，且全体共享「对冲贵模型」的失效模式
- 另一项受控评测：**4 个被测 router 里有 3 个输出恒定或近似恒定的档位分配**——实质上就是固定 tier

[来源: LLMRouterBench | arXiv 2601.07206][来源: RouterArena | arXiv 2510.00202][来源: Task- and Session-Level Model Routing | arXiv 2608.14641]

### 判断 4：动态分类器不是不能做，是有硬性前置条件

Cursor Router 拿到 60% 靠三件事，缺一个数字就不可信：

1. **60 万+ 真实线上请求**作为训练数据
2. **以用户满意度为 reward**（辅以代码留存率 keep rate）
3. **把模型切换导致的 prompt cache 失效成本计入了节省口径**

多数路由方案悄悄回避第三项——而缓存读取比未缓存输入便宜 75%–90%，这笔账量级不低于路由本身的收益。

### 判断 5：多 agent 编排的成本代价是真实的，编码场景尤其不划算

Anthropic 官方数据：agent 比普通对话耗约 **4×** token，多 agent 系统耗约 **15×** token。并明确划了适用边界——<strong>大多数编码任务可并行的部分比研究任务少得多，且 LLM agent 目前还不擅长实时协调与委派</strong>。

学术界量化得更狠：多 agent 相对单 agent 的平均增益是 **−0.3%**（95% CI [−58.7%, +77.2%]）；单 agent 成功率超过 45% 时，多 agent 反而更差；有效团队规模 3–4 个；错误放大因子独立式 17.2×、集中式 4.4×。[来源: Anthropic][来源: Kim et al. | arXiv 2512.08296v3]

### 判断 6：网关是 tier-zero 基础设施，供应链风险被严重低估

LiteLLM 一年之内被投毒两次，性质完全不同：

- **2026-03-24（供应链攻击）**：CI 里未固定版本的 Trivy 被投毒，读走静态 `PYPI_PUBLISH` token
- **2026-10-21（基础设施入侵）**：攻击者从未进入 CI，而是拿到 GitHub 组织 owner 权限直接改写 release workflow

**3 月之后的加固没防住 10 月，因为攻击面完全不同。** 详见 [第六章](#六、供应链-网关是-tier-zero-基础设施)。

---

## 二、一张地图：先把「路由」拆开

```mermaid
flowchart TB
  subgraph OFF["请求路径之外 · 人做主 · 任务/会话级"]
    O["编排层<br/>选哪个 harness<br/>Orca · T3 Code<br/>Multica · Conductor"]
  end
  subgraph ON["请求路径上 · 系统做主 · 逐请求"]
    S["语义层<br/>选哪个模型<br/>Cursor Router · vLLM SR<br/>Not Diamond · Ramp"]
    X["切换层<br/>agent 本地选哪个 provider<br/>Claude Code Router · cc-switch<br/>CLIProxyAPI"]
    A["接入层<br/>选哪个供应商<br/>OpenRouter · LiteLLM<br/>Bifrost · Portkey"]
    V["服务层<br/>打成标准端点<br/>NVIDIA NIM · vLLM<br/>SGLang · TensorRT-LLM"]
    I["实例层<br/>选哪个副本<br/>Dynamo · llm-d<br/>AIBrix · Mooncake"]
    M["记忆层<br/>KV cache 放哪<br/>LMCache · Mooncake Store"]
  end
  OFF -.->|"人发起调用<br/>agent 内部再各自选模型"| ON
  S --> X --> A --> V --> I
  M -.->|"缓存挂在哪个副本<br/>决定该副本是否最优"| I
```

### 2.1 请求路径之外：编排层

Orca、T3 Code、Multica、Conductor 解决的是「人怎么同时指挥多个 coding agent」：隔离 worktree、并行跑、比较结果。

**它们都不做请求级的自动模型路由**——模型选择是**人做主**（显式指定 agent，或并行跑多个再挑结果）。

这恰好绕开了语义路由最难的问题：谁来判定任务难度。**人知道这个任务是自己顺手改的 CSS，还是一次跨三个服务的架构重构；模型不知道。**

注意别和编排框架混为一谈：LangGraph、Claude Agent SDK、AutoGen 是**应用内**的编排库（你定义节点图，模型在代码里绑定）；前者是**跨 CLI harness** 的工作台（人挑 agent、挑结果）。前者是库，后者是产品。

### 2.2 请求路径上：语义 / 接入 / 服务 / 实例 / 记忆

| 层 | 决定什么 | 代表 | 2026 状态 |
| --- | --- | --- | --- |
| **语义层** | 用哪个模型 | Cursor Router、vLLM Semantic Router、阿里云 AI 网关智能路由、Not Diamond、Ramp Router | 活跃但退潮 |
| **切换层** | agent 本地换哪个 provider | Claude Code Router、cc-switch、CLIProxyAPI | **规模最大的一层**，且被严重低估 |
| **接入层** | 用哪个供应商 | OpenRouter、LiteLLM、Bifrost、Portkey、Cloudflare / Vercel AI Gateway、Higress | 赢麻了 |
| **服务层** | 把模型打成标准端点 | NVIDIA NIM、vLLM、SGLang、TensorRT-LLM | 基础设施化 |
| **实例层** | 用哪个副本 | NVIDIA Dynamo、llm-d、AIBrix、Mooncake Conductor | 生态收敛中 |
| **记忆层** | KV cache 放哪 | LMCache、Mooncake Store、SGLang HiCache、vLLM APC | **不是路由器** |

**切换层值得单说**：它跑在 agent 进程和模型供应商之间，是**开发者本地侧**的代理，跟企业网关（接入层）不是一回事。这一层的三个头部项目 star 量级都在 4 万～16 万之间——比本文提到的任何一个编排层产品都大。**它是「不同任务用不同模型」这件事真正被大规模使用的地方**，详见 [5.2](#_5-2-切换层-最直接对标你原始需求的一层)。

记忆层值得单说：LMCache / Mooncake 是把 KV cache 从 GPU 显存卸载到 CPU、磁盘或远端池的**存储层**，本身不做副本选择。但它决定了实例层的选择空间——**缓存挂在哪个副本上，直接决定该副本对某条请求是不是最优**。

### 2.3 三种同名不同义的「路由」

```mermaid
flowchart LR
  A1["聚合路由<br/>同一模型换供应商<br/>OpenRouter"] --> C1["赢麻了<br/>模型会越来越多，需要一扇大门"]
  A2["语义路由<br/>每请求换模型<br/>RouteLLM / Not Diamond"] --> C2["退潮<br/>价差被实验室抹平"]
  A3["多 harness 编排<br/>人决定用哪个 agent<br/>Orca / T3 Code"] --> C3["爆发<br/>判断力留在人手里"]
```

| 维度 | A · 多 harness 编排 | B · 多模型路由 |
| --- | --- | --- |
| 决策主体 | 人（偶尔由 coordinator agent 派发） | 系统（分类器 / 规则 / 策略引擎） |
| 决策粒度 | 一次任务 / 一个 session / 一个 worktree | 单个请求 |
| 可解释性 | 高——人知道自己在用什么 | 低——Cursor Router 默认**隐藏**实际命中的模型 |
| 失败可复现 | 高——同 harness 同模型，行为可复现 | 低——同输入可能命中不同模型 |
| 缓存行为 | 不受影响 | **直接受影响**——切模型使 prompt cache 失效 |
| 是否降低单请求成本 | **不降低**，并行反而放大 | 目标是降低，但收益口径分歧极大 |

「聚合」与「语义」听上去一样，经济学上却是**相反**的赌注：前者赌「模型会越来越多，需要一扇统一大门」，后者赌「模型之间的价差会一直大到能赚」。2026 年的结果是前者赢、后者输。

### 2.4 跨层信号为什么没打通

相邻层确有跨界产品——NVIDIA 横跨服务层 + 实例层，vLLM Semantic Router 自称「模型与算力的可编程决策层」，Bifrost 在接入层里就带了复杂度路由。

但真正需要跨的是「**语义 ↔ 记忆 / 实例**」这一刀：语义层（任务难度）拿不到记忆层的缓存位置，也拿不到实例层的实时负载。**目前没有一家做到。** 这是判断任何一家「智能路由」成熟度的第一把尺子。

---

## 三、2026 年的格局：一年之内三次洗牌

| 时间 | 事件 | 影响 |
| --- | --- | --- |
| 2026-03-03 | Mintlify 收购 Helicone，转入维护模式 | 观测性市场出现空缺 |
| 2026-03-17 | Orca 仓库创建 | 编排层爆发起点 |
| 2026-03-24 | LiteLLM 供应链攻击 | 网关成为高价值攻击目标 |
| 2026-03 | Manifest 上线 LLM Router | 路由赛道热度顶点 |
| 2026-04-10 | bloop 关停，Vibe Kanban 转社区维护 | 编排层第一次「公司倒闭、代码留下」 |
| 2026-04-30 → 05-29 | Palo Alto Networks 收购 Portkey | 路由被打包进「AI 运行时安全控制平面」 |
| 2026-05-26 | OpenRouter $113M Series B，估值约 13 亿美元 | 周处理量 25 万亿 tokens，半年内 5 倍 |
| 2026-06 | Manifest 废弃路由器 | 仅运行 3 个月 |
| 2026-07-22 | Cursor Router 发布 | 请求级路由成为 coding agent 标配 |
| 2026-07-31 | Manifest 公开复盘 | 行业讨论基准 |
| 2026-08-19 | Stripe 宣布收购 OpenRouter | 中立层成为支付巨头战略资产 |
| 2026-09-01 | Manifest 彻底关停路由器 | 公开实证「省下的钱在别处还回去」 |
| 2026-10-11 | OpenRouter 交割完成 | 从 07-23 WSJ 独家到交割历时约 10 周 |
| 2026-10-21 | LiteLLM 第二次被投毒 | 基础设施入侵，签名有效也不代表安全 |
| 2026-11-04 起 | Conductor 加入 Meta 并停止服务 | 11-04 停止新用户，11-13 Cloud 只读，11-20 起删数据 |

**读法：省钱工具在被收购，省钱算法在被关停，干活的工作台在被疯狂复制。** 三件事同时发生在同一年，不是巧合。

**但工作台这一层也在洗牌**：Conductor 被 Meta 收购后关停、Vibe Kanban 的公司倒闭、Crystal 弃用换闭源继任者；同时 paperclip（117k★）、herdr（53k★）、agent-orchestrator（15k★）挤进来。**这一层的规律是「大鱼吃小鱼 + 大量死亡」，不是「百花齐放」。**

---

## 四、独立评测怎么说：比厂商口径低一个量级

这是整份调研里最该认真读的一节。五组受控评测，方法学各异，结论高度一致。

### 4.1 五组评测

| 评测 | 规模 | 核心结论 |
| --- | --- | --- |
| Task- & Session-Level Model Routing<br>（arXiv 2608.14641） | 290 冻结任务 × 2,610 锁定结果矩阵 × 4 router × 4 benchmark | **3 个 router 输出恒定档位**；Always-Mid 与最佳打平；唯一有实质变化的 vLLM SR 在四个 benchmark 上都没有最高成功率 |
| RouterArena<br>（arXiv 2510.00202，ICLR 2026） | 8,400 query / 9 领域 / 44 类别，27 个 router | **无一在所有指标第一**；最接近 oracle 的 MIRT-BERT 只达 oracle 约 77% 准确率，却花 5 倍成本 |
| LLMRouterBench<br>（arXiv 2601.07206） | 21 数据集 / 33 模型 / 40 万+ 实例 | 许多方法表现相近；**若干近期方法（含商业路由器）无法稳定胜过简单基线** |
| When LLM Routers Overpay<br>（arXiv 2602.03478） | RouterBench 全量 + 预算扫描 | **routing collapse**：预算放宽时 router 反而系统性选最强最贵的模型 |
| How Robust Are Router-LLMs?<br>（arXiv 2504.07113） | 3 个偏好学习 router + 2 个商业 router | BERT router 把所有 coding / math query 都发给最强 LLM；**把 jailbreak 请求路由到更弱的模型** |

### 4.2 三条最致命的发现

**① 很多「路由器」只是常量策略的复杂包装。** 在 290 个冻结任务上，4 个被测 router 里有 3 个输出的档位分配几乎不变；唯一有实质随内容变化的 vLLM Semantic Router，**在四个 benchmark 上都没有最高的观测成功率**，且任务级优越性检验未能检出它相对「按份额匹配的盲分配」的优势。

**② 所有 router 共享同一个失效模式：对冲贵模型。** RouterArena 测遍 27 个 router 后发现，**即使便宜模型本可正确作答，它们仍倾向于选贵模型**。这不是某个产品的实现缺陷，是当前路由范式的系统性问题。

**③ 原因被定位到了训练目标本身。** *objective–decision mismatch*——router 被训练来预测**标量性能分**，而路由决策本质上是对候选模型做**离散比较**；小的预测误差就会翻转相对排序，触发次优选择。解法 EquiRouter 用成对排序损失直接学 query-dependent 的模型排序，在 RouterBench 上于 GPT-4 级性能下再降约 17% 成本。

### 4.3 一个被忽略的安全警告

*How Robust Are Router-LLMs?* 发现难度分类器会**把 jailbreak（越狱）请求路由到更弱的模型**——难度分级在无意中承担了安全分级语义，反向抬高安全风险。

这条对当下流行架构是直接警告：**vLLM Semantic Router 正是把 domain / complexity / jailbreak / pii / language / context / keyword 七类信号交给同一个决策层**。「这个请求难不难」和「这个请求安不安全」是两个正交维度，合并训练时容易互相污染。

### 4.4 训练信号本身可能是有偏的

**The Leaderboard Illusion**（arXiv 2504.20879，NeurIPS 2025 Datasets & Benchmarks Track）审计了约 200 万场 Arena 战斗、243 个模型、42 个 provider，发现三处系统性偏斜：未披露的私有测试、选择性撤回弱模型、Arena 数据访问不对称。

具体数字：Google 获得约 **19.2%**、OpenAI 约 **20.4%** 的全部 Arena 数据，而 **83 个开源权重模型合计只有约 29.7%**；243 个公开模型中有 **205 个被无通知移除**，而官方正式 deprecate 的只有 47 个。训练预算固定时，把 Arena 训练数据占比从 0% 提到 70%，Llama-3.1-8B-Instruct 在 ArenaHard 上的胜率从 23.5% 升到 49.9%，**而独立知识基准准确率毫无提升**。

RouteLLM 的训练信号正来自 Arena 偏好数据，所以它的 router 学到的是「Arena 分布上的难度偏好」。**论文证明的「router 会泛化到新模型对」，不等于「会泛化到新任务分布」。**

### 4.5 一个必须写进评测规范的要求

上述评测论文一致提出：**固定 tier 基线（Always-Cheap / Always-Mid / Always-Strong）与所选档位分布，必须作为路由器评测的必要对照。**

意思是——如果你的路由策略把 60% 流量打到便宜模型，而一个「永远用中间档」的静态策略也能达到同样效果，那么这套路由**没有产生任何任务级价值**，它只是换了一种方式表达常量分配。这条标准能把「我们上了路由器，省了 30%」这种自证式结论，直接降级成一句无意义的数字。

---

## 五、软件横评

### 5.1 编排层全景：谁在跑，谁已经死了

GitHub 数据均为 2026-11-27 由 REST API / Search API 实测。

**活着的（按 star 排序，只列同层对标）**

| 项目 | Stars | 创建 | 最后提交 | 协议 | 定位 |
| --- | --- | --- | --- | --- | --- |
| **Orca**<br>`stablyai/orca` | 138,813 | 2026-03-17 | 2026-11-26 | MIT | worktree-native 桌面 ADE，27 款 agent |
| **paperclip**<br>`paperclipai/paperclip` | 117,451 | 2026-03-02 | 2026-11-27 | MIT | **「agent 当员工」的控制面**：每个 agent 有角色、上级、月度预算、组织架构工位 |
| **ruflo**<br>`ruvnet/ruflo` | 82,520 | 2025-06-02 | 2026-11-27 | MIT | 自称「the original agent harness」，多玩家 swarm、联邦 |
| **T3 Code**<br>`pingdotgg/t3code` | 81,353 | 2026-02-08 | 2026-11-27 | MIT | coding agent 控制面，ACP 协议化 |
| **Multica**<br>`multica-ai/multica` | 58,077 | 2026-01-13 | 2026-11-26 | Multica License | 人 + agent 混编任务板，31 款 CLI |
| **herdr**<br>`herdrdev/herdr` | 53,122 | 2026-03-27 | 2026-11-19 | Apache-2.0 | 「agent 住的运行时」，终端多路复用 / workspace manager |
| **oh-my-claudecode**<br>`Yeachan-Heo/oh-my-claudecode` | 41,088 | 2026-01-09 | 2026-11-26 | MIT | **Teams-first** 多 agent 编排 |
| **agent-orchestrator**<br>`OrchestratorInc/agent-orchestrator` | 15,203 | 2026-02-13 | 2026-11-27 | Apache-2.0 | 从 task 到 merged PR 的**舰队级**监督，桌面 + 移动端，35+ agent |
| **omnigent**<br>`omnigent-ai/omnigent` | 11,583 | 2026-06-11 | 2026-11-27 | Apache-2.0 | **meta-harness**：换 harness 不改代码，**策略与沙箱内置** |
| **superplane**<br>`superplanehq/superplane` | 10,163 | 2025-05-07 | 2026-11-27 | NOASSERTION | 「Open source factory for one-shot engineering」 |
| **claude-squad**<br>`smtg-ai/claude-squad` | 8,874 | 2025-03-09 | 2026-11-13 | AGPL-3.0 | 终端 TUI，tmux 多 pane |
| **Emdash Classic**<br>`generalaction/emdash` | 6,313 | 2025-08-28 | 2026-11-23 | Apache-2.0 | 并行跑 agent，隔离 git worktree，本地或 SSH |

**已经死了或被收购的（这部分比活着的更重要）**

| 项目 | 结局 | 时间 | 细节 |
| --- | --- | --- | --- |
| **Conductor** | **加入 Meta，停止服务** | 2026-11 起 | 11-04 停止新用户，11-13 Cloud 转只读，11-20 起删数据，Mac app 修到 2027 年初。曾融资 $22M |
| **Vibe Kanban** | **公司 bloop 关停，项目转社区维护** | 2026-04-10 | 28,831★，Apache-2.0。GitHub API 显示 2026-11-15 仍有提交、未归档，但 537 个 open issue 无人接手 |
| **Crystal** | 弃用，换闭源付费继任者 Nimbalyst | 2026-02 | 原为 MIT Electron 应用 |
| **Superset** | 改名 | 2026-10 | → **Paradev**，MIT |

**三条可复用的教训：**

**① 开源保不住代码，保不住数据。** Vibe Kanban 的代码还在（`npx vibe-kanban` 照跑），但关停时被移除的是**托管的 issues / comments / projects / orgs**——也就是用户的任务、决策、评审历史。你的工作流不是代码组成的，是任务、决策、评审历史和上下文。**把看板做成纯文件（Markdown ticket），才扛得住公司倒闭。**

**② 「免费用户为主、找不到想做且能兴奋的商业模式」也是死因。** bloop 的原话。给内部平台的启示很直接：**优先选有付费用户、有托管服务的商业产品做底座**，免费开源项目只当能力补充。

**③ 未维护的开源工具，破坏性变更会持续累积。** agent CLI 是全行业迭代最快的软件之一，包裹它们的工具需要持续做兼容性适配——这份工作压在志愿者身上，「未维护」就是一个倒计时。

**编排层内部的四个细分赛道**（按隔离方式与入口形态区分）：

| 细分 | 隔离方式 | 代表 | 谁适合 |
| --- | --- | --- | --- |
| **worktree 隔离** | 每个 agent 一个 git worktree，共享本机环境 | Orca、T3 Code、Emdash、Claude Squad、Paradev | 个人与小团队，成本最低 |
| **容器隔离** | 每个 agent 一个容器 | Sculptor | 需要更强环境隔离 |
| **控制面 / 运行时** | 后台服务 + 多客户端 | T3 Code、herdr、ruflo | 要跨设备、要长时间跑 |
| **组织化控制面** | agent 有角色 / 上级 / 预算 | paperclip、superplane、Multica | 要治理与成本归因 |

**一个现实上限**：多数人在同一台机器上现实上限是 **3–8 个并发 agent**——再往上瓶颈是**人的评审吞吐**，不是 agent。

### 5.2 切换层：最直接对标你原始需求的一层

这一层跑在 **agent 进程与模型供应商之间**，是开发者本地侧的代理，跟企业网关（接入层）不是一回事。**它才是「不同任务用不同模型」真正被大规模使用的地方。**

| 项目 | Stars | 最后提交 | 协议 | 定位 |
| --- | --- | --- | --- | --- |
| **cc-switch**<br>`farion1231/cc-switch` | **157,534** | 2026-11-27 | MIT | 跨平台桌面 provider 管理器：Claude Code / Codex / OpenCode / DeepSeek Harness / Kimi Code / Grok 一键切换 |
| **CLIProxyAPI**<br>`router-for-me/CLIProxyAPI` | **59,575** | 2026-11-27 | MIT | 把 Antigravity / Codex / Claude Code / Grok Build / Devin **包装成 OpenAI 兼容 API** |
| **Claude Code Router**<br>`musistudio/claude-code-router` | **38,381** | 2026-11-21 | MIT | **本地模型网关 + 控制面**，按请求类型分配模型 |

**Claude Code Router 的路由规则就是「决策依据 ② 任务类型规则」的现成开源实现**，不需要动态分类器：

| 路由键 | 用途 |
| --- | --- |
| `default` | 常规编码 |
| `background` | 廉价快速的杂活（diff 摘要、分支命名、上下文压缩） |
| `think` | 推理密集型（规划） |
| `longContext` | 超过 `longContextThreshold`（默认 60,000 token）的长上下文 |
| `webSearch` / `image` | 联网搜索 / 图像（beta） |

每项值是 `provider,model` 形式，`/model` 命令可中途覆盖。**还有两个更值得抄的机制：**

- **子代理级路由**：prompt 开头嵌 `<CCR-SUBAGENT-MODEL>provider,model</CCR-SUBAGENT-MODEL>`，即可为子代理单独指定模型
- **自定义路由脚本**：写一个 JS 模块返回 `provider,model`，用 `CUSTOM_ROUTER_PATH` 指定——这是「规则路由」的可编程形态

**但这条路有明确代价，选型时必须知道：**

- **缓存与工具调用会退化**：prompt caching、native computer use、tool-use 严格性在 Anthropic 之外都打折
- **Claude Code 的 edit 格式是给 Claude 调的**：换模型后 diff 行号错、上下文缺失，agent 反复重试。解法是加一层独立的「快应用」模型做确定性合并（Morph Fast Apply 口径约 98% 准确率、10,500 tokens/s，`[厂商自报]`）
- **版本耦合**：路由依赖 Claude Code 的内部请求格式，CLI 升级可能静默打断路由 → 必须锁版本

> **一个二手源已被一手数据推翻**：有站点称 Claude Code Router 已 EOL、2026-01-06 后停更、不兼容 Claude Code 2.x。GitHub API 实测 `pushed_at = 2026-11-21`，仓库未归档，v3.1.6 于 2026-11-21 发布。**以 API 为准，那条是过时快照。**

### 5.3 语义层

| 产品 | 2026-11 的定位 | 决策机制 | 关键自报数字 |
| --- | --- | --- | --- |
| **Cursor Router** | coding agent 内建路由 | 学习式分类器，600k+ 线上请求训练 | A/B 60%；早期客户 30–50% |
| **vLLM Semantic Router** | 「模型与算力的可编程决策层」 | 7 类信号 + 可编程决策 | Decision 2.0 / 3.0、Vela 2.0 开放模型 |
| **阿里云 AI 网关智能路由** | 云上企业版，四个 Profile | 按任务、模型能力、价格综合决策 | — |
| **Not Diamond** | **coding agent 专用**路由决策层 | 学习式，持续在生产流量上学习 | $0.05 / 百万 tokens routed |
| **Ramp Router** | drop-in 网关 | flex tier / shadow / benchmark / Switchyard | 客户均值 40% |
| **RouteLLM** | OSS 参考实现 | 5 种路由器，矩阵分解为主 | 论文：MT-Bench 成本降 85% |
| **Manifest / Martian** | **已退场** | — | — |

Not Diamond 值得单独说：它明确说自己**不是网关**，只是决定何时用哪个模型，请求随后由你选定的 gateway 或 harness 执行。计费按「被路由的 token 量」而非模型调用计费。

### 5.4 接入层：网关

| 产品 | 许可证 | 部署 | 定价 | 公开延迟数据（测量条件） |
| --- | --- | --- | --- | --- |
| **LiteLLM** | MIT（企业目录除外） | 自托管 / Cloud | OSS 免费 | 8ms P95 @1,000 RPS，mock 上游 |
| **Bifrost** | Apache-2.0 | 自托管 / VPC | OSS 免费 | 11µs @5,000 RPS，下游 mock |
| **OpenRouter** | 专有 | 托管 | token 零加价，充值收 5.5% | 未公布 |
| **Portkey** | OSS 核心 + PANW 商业版 | 自托管 / 托管 | 托管 $49/月起 | 未找到一手出处 |
| **Cloudflare / Vercel** | 专有 | 托管边缘 | Cloudflare 核心免费；Vercel token 零加价 | 未公布 |
| **Higress** | Apache-2.0 | 自托管 | OSS 免费 | 未公布 |

**Gateway ≠ Router。** 网关解决「接得上、稳得住」，语义路由解决「选得对、花得省」。两者在 2026 年已经普遍融合——每个网关都自带了基础路由能力。

### 5.5 网关的「路由深度」L0–L5

把网关按「路由决策实际用了多少信号」排序：

| 档位 | 能力 | 谁做到了 |
| --- | --- | --- |
| **L5** | per-prompt 质量预测（该选哪个模型） | **网关层无人做到** |
| **L4** | 信号驱动的质量重排 | 只有 OpenRouter Auto Exacto——但它重排的是**同一模型的不同 provider** |
| **L3** | 复杂度路由（分类器） | 只有 Bifrost |
| **L2** | 规则式条件路由 | Portkey、Cloudflare、Bifrost、LiteLLM、Vercel |
| **L1** | 成本 / 延迟加权 | OpenRouter、Bifrost、Requesty、Cloudflare、LiteLLM、Higress |
| **L0** | Table stakes（fallback / 重试 / 限流 / 统一接口） | 全部，无一例外 |

能做到 L5 的 Cursor Router 是在自家 IDE 的 harness 内部做的——它有别家网关拿不到的东西：几十万条带反馈标签的线上请求。

**L5 不是「网关做得不够好」，而是「网关做不了」——它缺少判定「便宜模型够不够好」的标签数据。**

### 5.6 厂商 benchmark 数字的可信度分级

| 等级 | 典型数字 | 判断依据 |
| --- | --- | --- |
| **A** 第三方统一条件复现 | **基本不存在** | 全网没有一个「同一台机器、同一 mock 上游、同时测 3 个以上网关」的公开独立横评 |
| **B** 方法透明、利益相关可标注 | TrueFoundry 测 Kong / Bifrost（1 vCPU、mock 上游、轮次全披露） | 目前最值得采信，但作者自己也是网关厂商 |
| **C** 厂商自测、条件披露中等 | LiteLLM 8ms、Bifrost 11µs、Helicone &lt;1ms | 第三方在同条件跑出的结果比厂商自报差一个量级——测的是饱和点而非受控吞吐 |
| **D** 不可采信 | Kong「比 LiteLLM 快 859%」、Portkey 20–40ms、Cloudflare / Vercel 边缘 1–3ms | Kong 官方页面现已不展示该数字；后两者未找到任何官方出处 |

一个值得记下的矛盾：Kong 自家 benchmark 称 LiteLLM 在约 2,000 RPS 时崩溃，LiteLLM 自称 2026 Q1 已达单实例 5,000 QPS 无失败。**两家都用自己的数据讲对方不行，这个矛盾至今没有被第三方裁决过。**

---

## 六、供应链：网关是 tier-zero 基础设施

网关持有全部模型供应商的密钥，是整个 AI 栈里攻击收益最高的一环。LiteLLM 一年之内被投毒两次，两次性质完全不同。

### 6.1 事件 A · 2026-03-24 · 供应链攻击

- **入侵路径**：攻击者没有攻破 LiteLLM 代码仓库。项目 CI 里**未固定版本的 Trivy 扫描器**被投毒，读走了静态 `PYPI_PUBLISH` token，直接向 PyPI 推包，绕过正常发布流程
- **payload**：`1.82.7` 藏凭证窃取器，import 即执行；`1.82.8` 追加 `.pth` 文件，**Python 解释器每次启动都执行，无需 import**
- **攻击方**：TeamPCP（Google Threat Intelligence 编号 UNC6780 / SANDCLOCK），同期还攻击了 Trivy 本身、Checkmarx KICS、Telnyx SDK

### 6.2 事件 B · 2026-10-21 · 基础设施入侵

- **根因在 4 个月前**：2026-05-27，公共仓库 `lite-harness` 的一次提交里意外带上了内部 Agent Platform 的管理密钥。虽然 3 小时后就删了文件，但**原始提交一直留在公开历史里直到 10 月 22 日**，而且该密钥**四个多月从未被吊销**
- **入侵路径**：攻击者用该密钥提取到 GitHub 组织 owner 的 CLI OAuth token，随后**直接改写 release workflow**，从仿冒 fork 构建产物。**没有任何依赖被投毒——攻击者从未进入 CI**
- **污染范围**：全部 7 个 wheel；容器 tag `v1.107.0`、`latest`、`main-latest`、`main-stable` 同步污染

**关键教训：3 月之后的加固没有防住 10 月，因为攻击面完全不同。**

### 6.3 签名陷阱

10 月被污染的镜像**携带旧 cosign 密钥的有效签名**。这意味着：**签名只能证明「哪个流水线构建的」，不能证明「源码是干净的」。** 如果供应链准入只校验签名，这道防线在 2026 年 10 月是被实际穿过的。

### 6.4 给使用者的六条硬规则

1. **精确 pin 版本 + pin 镜像 digest**，不要用 `:latest` / `:main-latest`
2. **走内部私有镜像仓库**，从源头阻断公共 registry 投毒
3. **发现任何受影响版本暴露 → 立即轮换所有可达凭证**（云、CI/CD、K8s、LLM provider key）。**卸载包不等于止血**
4. **不要只依赖签名校验**，用 GitHub 之外的独立校验器比对产物与 tag
5. **网关视为 tier-zero 基础设施**：隔离网络、收紧 egress、provider key 放 vault、admin UI 加固、限制 prompt 日志
6. **重新评估信任边界**：任何从公共 registry 拉取的自托管网关都承担同类风险，不只是 LiteLLM

一句话：**「把网关放在公司内网」不等于「网关是安全的」**——10 月那次事件的攻击者拿到的正是内部密钥。

---

## 七、国内版图

### 7.1 云厂商把智能路由做成了产品

| 产品 | 形态 | 路由能力 |
| --- | --- | --- |
| **阿里云 AI 网关** | 云上企业版（专享实例），开源版不含 | `auto/balanced`、`auto/cheap`、`auto/fast`、`auto/quality` |
| **火山方舟** | 云托管 | 智能模型路由，按接入点配置，带路由监控 |
| **腾讯云** | 云托管 | CMR 模型路由；TokenHub 同时兼容 OpenAI 与 Anthropic 协议 |
| **百度智能云** | 云托管 + 网关 | AI 原生网关统一代理 OpenAI / 千帆 / 自建模型 |

### 7.2 阿里云智能路由的四条边界（值得抄的部分）

一次请求只做一次决策：识别请求类型 → 按协议、模态、工具能力、上下文容量、授权、可用状态排除不合格候选 → 理解任务关系与难度、形成「足以完成任务」的候选集 → 应用 Profile，交给**一个**实际执行模型。

边界比算法更值得学：

1. 只接管**显式** `auto/<profile>` 请求，写了具体模型名就完全旁路。裸 `auto` 不会被猜成默认策略
2. 一次决策只产生一个主执行模型，**不自动生成重试或 fallback 链**——那是独立能力
3. 样本不足时不会因为偶发请求就把某模型判成「最快 / 最差」
4. 同一 Agent 工具链的强续接不会仅因瞬时软信号就换模型；上下文压缩或因果信息丢失时，能力**保守退化**而不是跨会话猜测

国内另有华为云 MaaS 的模型选择与配额管理能力接入，腾讯云 TokenHub 平台侧的模型选择服务也在快速迭代。

---

## 八、企业侧落地路径

### 8.1 五步，不要跳

**第一步：建「模型能力台账」，而不是先建路由器。** 把在用的每个模型的输入 / 输出单价、缓存读写价、上下文上限、模态、工具调用能力、已知失效场景结构化。这是后面所有决策的底座。

**第二步：先做缓存与显式 fallback，再谈路由。** 缓存读取便宜 75%–90%，且是无争议的收益；fallback 解决可用性，不需要预测任何东西。同时把成本归因做到「团队 / 场景 / 模型」三级。

**第三步：上显式规则路由 + 粘性。** 这一步可以零成本起步——Claude Code 已内置同类机制：`opusplan` 别名在 plan 模式用 Opus、执行阶段自动切 Sonnet；subagent 定义里的 `model:` 字段可为每个角色单独钉死模型；`CLAUDE_CODE_SUBAGENT_MODEL` 可全局锁定。

**第四步：建评测闭环（这是动态路由的唯一门票）。** 留出 100–500 条标注的生产请求，每次路由变更后重跑，对比全量用最强模型的基线。定义任务成功率与成本 / 质量帕累托曲线。**并且一定要加三条对照基线：Always-Cheap / Always-Mid / Always-Strong。**

**第五步：此时再考虑动态分类器，且必须显式 opt-in。** 请求里写明 `auto/<profile>` 才走路由；**一次请求只做一次决策**，不在 agent 工具链续接时重新判断。另外：**安全判定（越狱 / PII / 注入检测）必须与难度分级走不同的模型和不同的训练数据**。

### 8.2 自建 / 买 / 别自建

| 能力 | 判断 | 理由 |
| --- | --- | --- |
| 模型能力台账 | **必须自建** | 你们自己的业务知识，外部厂商替不了；也是一切路由决策的底座 |
| 评测闭环（成本 / 质量可归因） | **必须自建** | Cursor 用了 60 万+ 自有请求才拿到它的数字；通用分类器只能学通用偏好 |
| 路由规则（按角色 / 按任务类型） | **自建** | 规则天然要求外生于模型、绑定在平台自己的角色定义上 |
| worktree / 沙箱隔离 | **自建**（成本最低） | Orca、T3 Code、Conductor 三个独立产品都把它当核心；直接用 `git worktree` 即可 |
| 技能复用层、任务队列 | **自建** | Multica、Claude Code、Orca 三家独立印证这是通用件 |
| 网关（护栏 / 审计 / MCP 治理） | **买或用现成** | 生态已经很卷，自研性价比低；但必须按第六章做供应商准入 |
| 可观测性 | **买或用现成** | Helicone 让出位置后，市场分成三条路，没有一家同时具备强观测 + 独立网关的组合 |
| 并行 worktree 管理的桌面 IDE | **别自建** | 这是 IDE 工程，与平台目标无关；Orca / T3 Code 已 MIT 免费 |
| 请求级自动路由分类器 | **现阶段别自建** | Manifest 7000 用户 4 个月实测判负；独立评测显示 4 个 router 里 3 个实质是固定 tier；Cursor / Ramp 的数字全是厂商自报且未经独立审计 |
| 多厂商模型接入（跨信任边界） | **走内部网关** | 路由到外部厂商意味着 prompt 与代码出域；Ramp Router 默认保留输入输出与 tool calls 一年，这在企业内部不可接受 |

**一条可直接落地的原则：先做「角色绑定」，再做「任务类型规则」，最后才评估「请求级分类器」。**

### 8.3 一条不能照抄的做法

Multica 为支持无人值守运行，给 Claude Code 传 `--permission-mode bypassPermissions`、给 Codex 传 `danger-full-access`——**agent 完全以 daemon 用户的操作系统权限运行，没有沙箱**。这是「多 agent 编排」最容易出事的默认值。

内部的 Agent 平台绝不能照抄：**编排层的便利性不能以牺牲隔离为代价**。worktree 隔离、容器沙箱、最小权限的工具凭据，这三样要默认开启，不能做成开关。

### 8.4 关于多 agent 的量化判据

| 问题 | 判据 |
| --- | --- |
| 该不该上多 agent？ | **单 agent 成功率 > 45% 时不要上**——能力饱和，多 agent 反而更差 |
| 该上几个？ | **3–4 个**，更多的话协调开销超线性（指数 1.724） |
| 错误放大多少？ | 独立式架构 17.2×，集中式 4.4× |
| token 效率差多少？ | 每千 token 完成任务数：单 agent 67 → 集中式 21 → 混合式 14 |
| 什么场景值得？ | 能重度并行、信息超出单上下文窗口、需对接大量复杂工具、且任务价值足够高 |

---

## 九、信息缺口与待验证

以下事项本次调研未能确认，列出以免被误当成已核事实：

| # | 缺口 | 状态 |
| --- | --- | --- |
| 1 | OpenRouter 与 Stripe 成交价 | 官方未披露；NYT 75 亿 / Axios 逾 80 亿 / The Information 70–75 亿，**口径冲突** |
| 2 | Cursor Router 分类器的模型结构与训练特征 | 官方只说「classifier」+ 四元组输入 + 600k+ 请求，未公开结构 |
| 3 | Cursor Router 60% / 30–50% 的独立第三方复现 | 无，全部为厂商自报 |
| 4 | Anthropic +90.2% 所用的评测集 | 官方明确是 internal research eval，不可复现，**不可用于对外承诺** |
| 5 | Orca「最多 5 个 agent 并行」的官方依据 | 官方 docs 只证实 worktree-native + coordinator/worker |
| 6 | Multica 支持 agent 数的真实值 | 官方页面自相矛盾（26 / 28 / 29 / 31 并存） |
| 7 | Martian 的当前估值与最新一轮融资 | 2026 年是否仍有新融资未确认 |
| 8 | Ramp Router 是否把 cache miss 计入节省口径 | 未见公开声明，与 Cursor 做法相反 |
| 9 | Devin / Kiro / Antigravity 的模型分配机制 | 闭源未公开 |
| 10 | 国内网关市场规模数字 | 二手转述，未回溯到一手研究报告 |
| 11 | Helicone 从 Mintlify 转至 Experiential Labs 的时间与方式 | 官方仅写「Details to come soon」 |
| 12 | 各网关延迟基准的横向可比性 | A 级（第三方统一条件复现）基本不存在 |
| 13 | Conductor 加入 Meta 的官方公告 | **未取到一手**（conductor.build 被 Cloudflare 拦截），依据两个互相印证的二手源 `[单一来源]` |
| 14 | bloop 关停公告原文 | 未直接取到 blog 原文，依据四个互相印证的二手源 `[单一来源]` |
| 15 | Crystal → Nimbalyst 的确切日期与条款 | 2026-02 弃用为二手源口径 `[单一来源]` |
| 16 | 编排层各产品的实际多 agent 成本 | **几乎所有产品都不公布成本口径**，行业普遍空白 `[信息缺失]` |
| 17 | paperclip 的真实月活与付费转化 | 官方只给成本区间，未给规模 `[信息缺失]` |
| 18 | Morph Fast Apply 的 98% 准确率 | 厂商自报，未见独立评测 `[厂商自报]` |

---

## 参考

- [Stripe · Stripe 同意收购 OpenRouter](https://stripe.com/newsroom/news/stripe-agrees-to-acquire-openrouter)（访问于 2026-11-27）
- [Manifest · Everyone is building LLM routers, we deprecated ours](https://manifest.build/blog/why-we-deprecated-our-llm-router/)（访问于 2026-11-27）
- [Anthropic · How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)（访问于 2026-11-27）
- [Cursor · Introducing Cursor Router](https://cursor.com/blog/router)（访问于 2026-11-27）
- [Task- and Session-Level Model Routing（arXiv 2608.14641）](https://arxiv.org/abs/2608.14641)（访问于 2026-11-27）
- [RouterArena（arXiv 2510.00202）](https://arxiv.org/abs/2510.00202)（访问于 2026-11-27）
- [LLMRouterBench（arXiv 2601.07206）](https://arxiv.org/abs/2601.07206)（访问于 2026-11-27）
- [When LLM Routers Overpay（arXiv 2602.03478）](https://arxiv.org/abs/2602.03478)（访问于 2026-11-27）
- [How Robust Are Router-LLMs?（arXiv 2504.07113）](https://arxiv.org/abs/2504.07113)（访问于 2026-11-27）
- [The Leaderboard Illusion（arXiv 2504.20879）](https://arxiv.org/abs/2504.20879)（访问于 2026-11-27）
- [Towards a Science of Scaling Agent Systems（arXiv 2512.08296v3）](https://arxiv.org/abs/2512.08296)（访问于 2026-11-27）
- [RouteLLM（arXiv 2406.18665）](https://arxiv.org/abs/2406.18665) 与 [lm-sys/RouteLLM](https://github.com/lm-sys/RouteLLM)（访问于 2026-11-27）
- [LiteLLM · Security Update, Suspected Supply Chain Incident](https://litellm.vercel.app/blog/security-update-march-2026)（访问于 2026-11-27）
- [vLLM Semantic Router 官方文档](https://vllm-sr.ai/)（访问于 2026-11-27）
- [Higress · 阿里云 AI 网关智能路由上线](https://higress.ai/blog/higress-mmse_awbbpb_xzrwo5638voes51w)（访问于 2026-11-27）
- [Not Diamond 官网](https://www.notdiamond.ai/)（访问于 2026-11-27）
- [paperclipai/paperclip GitHub 仓库](https://github.com/paperclipai/paperclip)（访问于 2026-11-27）
- [musistudio/claude-code-router GitHub 仓库](https://github.com/musistudio/claude-code-router)（访问于 2026-11-27）
- [farion1231/cc-switch GitHub 仓库](https://github.com/farion1231/cc-switch)（访问于 2026-11-27）
- [BloopAI/vibe-kanban GitHub 仓库](https://github.com/BloopAI/vibe-kanban)（访问于 2026-11-27）

## 下一步

- 想动手选型 → 看 [模型选型指南](/ai-trends/model-selection/model-selection-guide)
- 想了解协议层 → 看 [A2A 协议行业深度调研](./a2a-protocol)
- 想看行业信号怎么判 → 看 [行业趋势](./trends) 与 [投融资动态](./funding)

## 如果你想

- 理解工具调用层的协议基础 → [什么是 MCP](/claude-code/mcp/what-is-mcp)
- 看编码 Agent 本身怎么配置模型 → [Claude Code 模型选型与配置](/claude-code/basics/model-selection)
- 理解 Agent 平台要承载什么 → [AI 研发体系总览](/ai-harness/)
