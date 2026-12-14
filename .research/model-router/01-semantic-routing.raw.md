<task_output status="succeeded">
<task_output_cursor next_offset="65536" truncated="true" />
我先确认一下交付形态：这个任务要求把调研笔记**写入一个文件**，而我这一层是只读的 Explore 角色，不能落盘。所以我会把全部调研做完并以**完整 Markdown 正文**返回，由 worker 或父会话负责写入指定路径。下面开始检索。
初步信号很足。接下来核一手来源：GitHub API（仓库是否归档/最后提交）、arXiv 摘要、官方博客。
关键修正已发现：arXiv 2602.03478 并不是「When Routing Collapses」，而是《When LLM Routers Overpay》；RouterBench 编号也是 2403.12031 而非 2407。继续核商业侧与反例。
商业侧已拿到关键一手材料。继续核 Martian、新玩家、Leaderboard Illusion、FrugalGPT 与 RouteLLM 原文口径。
重要发现：arXiv 2504.18796 是天体物理论文，不是「Leaderboard Illusion」；另外 Martian 似乎已从自动路由转向显式选模。逐项核实。
核心论文与反例已核实。补齐 RouteLLM 官方表格口径、其余开源项目状态，以及「When Routing Collapses」是否真实存在。
关键澄清已到位：2602.03478 的 v1 标题正是《When Routing Collapses》，v2 改名为《When LLM Routers Overpay》。继续核剩余开源项目与产品现状。
最后一轮补齐：vLLM SR 的学术口径、RouterArena、AWS Bedrock 定价口径、Martian 现状。
材料已足够。最后核两处：Manifest 原文日期、以及 2026 年新出的「路由器是否退化成常量」论文。
调研完成。下面是**完整 Markdown 正文**（可直接写入目标文件），以及交付摘要。

---

# 语义路由 / 智能模型选择：行业图谱（2026-11-27 快照）

> **交付说明**：本次任务要求把笔记写入 `~/github-projects/ai-handbook/.research/model-router/01-semantic-routing.md`，但 Explore 角色为严格只读，不能落盘。以下为**完整可直接落盘的内容**，请由 worker / 父会话写入该路径。我未修改仓库任何文件、未执行 git 操作。
>
> **标记约定**：`[已确认]` = 多源交叉验证；`[单一来源]` = 仅一个来源；`[厂商自报]` = 来自利益相关方自报数字；`[信息缺失]` = 检索后仍无法确认。

---

## 0. 三个必须先纠正的前提错误

调研开始前先核对了任务书里的引用，**三处编号/标题与实际不符**，这直接影响后续判断：

| 任务书里的说法 | 实际核实结果 |
|---|---|
| RouterBench = arXiv 2407.12005 | **实为 arXiv 2403.12031**（ICML 2024），标题《RouterBench: A Benchmark for Multi-LLM Routing System》，作者含 Martian 的 Jason Hu / Shriyash Upadhyay [来源: RouterBench: A Benchmark for Multi-LLM Routing System | Martian / UC Berkeley 等 | https://arxiv.org/abs/2403.12031 | 2024-03-19] |
| 「When Routing Collapses」arXiv 2602.03478 | **编号正确，但标题已变**。v1（2026-02-03）标题正是《When Routing Collapses: On the Degenerate Convergence of LLM Routers》；v2（2026-11-05 修订）改名为《When LLM Routers Overpay: The Cost of Strong-Model Preference》并增列作者 Long Chen [来源: arXiv 摘要页 v1/v2 | 南京大学 LAMDA | https://arxiv.org/abs/2602.03478 | 2026-02-03 / 2026-11-05] |
| 「Leaderboard Illusion」类问题（暗示 2504.18796） | **2504.18796 是一篇天体物理论文**（银河系宇宙线传播）。真正的《The Leaderboard Illusion》是 **arXiv 2504.20879** [来源: The Leaderboard Illusion | Cohere Labs 等 | https://arxiv.org/abs/2504.20879 | 2025-04-29] |

---

## 1. 这一层在 2026 年的整体状态（先给结论）

**「学习式语义路由」作为一个独立商业品类，在 2026 年基本不存在了。** 学术源头仍在产出、benchmark 仍在迭代，但商业侧出现了大规模退场与形态迁移：

- **退场**：Martian（最初的商业路由器之一）已把「逐请求模型路由」产品下线，公司转型为可解释性研究实验室 [已确认]；Unify 转向 agent 持续学习，旧路由仓库归档、文档/控制台/API 域名不再解析 [单一来源]；Manifest 上线 4 个月的路由功能后自己下线 [已确认]。
- **形态迁移**：Not Diamond 从「通用模型路由」彻底转为 **coding agent 专用路由** [已确认]；Martian 孵化 Thesean 推出 Ship 端点，主打「保持参考模型行为、质量不变、每请求成本保证降 50%」，本质是**运行时执行搜索**而非「换弱模型」[厂商自报]。
- **存活且活跃**：**vLLM Semantic Router** 是这一层当下唯一工程上持续高速演进的 OSS 项目（独立仓库、Go + Rust/Candle、2026-11-27 当天仍有 push）[已确认]。
- **学术共识转向悲观**：2025-2026 多篇独立评测（LLMRouterBench、RouterArena、Task-/Session-Level Routing）一致发现，**很多路由器的收益主要来自「选了哪一档模型的组合」，而不是真正的任务级定向能力**；商业路由器甚至不能稳定赢过简单基线 [已确认]。

---

## 2. 学术源头

### 2.1 FrugalGPT（Stanford, 2023）—— cascade 的原始思路

[已确认] 三类降本策略：**prompt adaptation / LLM approximation / LLM cascade**；FrugalGPT 是 LLM cascade 的一个实例，学习「不同 query 该用哪组 LLM 组合」。核心数字：**用 up to 98% 的成本降低达到与最佳单体 LLM（如 GPT-4）相当的性能；或在同等成本下把准确率比 GPT-4 提升 4%** [来源: FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance | Stanford (Lingjiao Chen, Matei Zaharia, James Zou) | https://arxiv.org/abs/2305.05176 | 2023-05-09]

> **口径提醒**：98% 是 **cascade（生成后再判质量、可能升级）** 在 GPT-4 / ChatGPT / J1-Jumbo 时代的模型池、GPT-3.5 时代价格结构下的结果。它**不是** pre-generation 分类路由的数字，且**不能**与 RouteLLM 的 85% 直接比较——两者 baseline、任务集、路由范式都不同。

### 2.2 RouteLLM（LMSYS, arXiv 2406.18665）—— 最常被引用的那组数字

论文 v4（2025-02-23 修订），ICLR 2025 会议论文；作者 Isaac Ong 等 8 人（UC Berkeley Sky Computing Lab / LMSYS，含 Ion Stoica）[已确认]。

**四种 router** [已确认]：similarity-weighted ranking（SW）、**matrix factorization（MF）**、**BERT classifier**、causal LLM classifier [来源: RouteLLM: Learning to Route LLMs with Preference Data | LMSYS / UC Berkeley | https://arxiv.org/abs/2406.18665 | 2024-06-26]

**训练数据**：Chatbot Arena 公开人类偏好数据（`lmsys-arena-human-preference-55k`）+ 数据增强（LLM judge 或 benchmark golden label）[已确认]

**官方 blog 的具体表格口径**（这是最常被误引的部分）[来源: RouteLLM: An Open-Source Framework for Cost-Effective LLM Routing | LMSYS | https://lmsys.org/blog/2024-07-01-routellm/ | 2024-07-01]：

| 数字 | 测量口径（必读） |
|---|---|
| **成本降低 85% / 45% / 35%** | 分别对应 **MT-Bench / MMLU / GSM8K**；对比对象是**始终只用 GPT-4**；同时**仍保留 GPT-4 的 95% 性能** |
| MT-Bench：MF router 仅用 **26% 的 GPT-4 调用**即达 95% GPT-4 性能 → 比 **random router 基线便宜约 48%** | **仅用 Arena 数据训练**；强模型 GPT-4 Turbo，弱模型 Mixtral 8x7B |
| MT-Bench：同一 router **14%** 的 GPT-4 调用 → **比 random 基线便宜 75%** | 训练数据 = Arena + **LLM judge 增强** |
| MMLU：**所有 router 在仅用 Arena 数据时接近随机水平**；加入 **MMLU validation split 的 golden label（约 1500 条，占训练数据 <2%）** 后，最好的 causal LLM router 需 **54% GPT-4 调用**达 95% 性能，**比 random 基线便宜 14%** | MMLU 与 Arena 分布差异大，**必须做域内增强才有可用信号** |
| vs 商业路由器：**同等性能下比 Martian、Unify AI 便宜 40%+** | MT-Bench，强模型 `gpt-4-turbo-2024-04-09`，弱模型 Llama 2 70B Chat 或 Mixtral-8x7B-Instruct-v0.1 |
| 迁移性：**不重训**直接换成 Claude 3 Opus vs Llama 3 8B，性能与原模型对相当 | 说明学到的是「问题难度」而非「模型特征」 |

**这些数字的适用边界（关键）** [已确认]：
1. **在 GPT-4 时代测的**：强模型是 GPT-4 Turbo（2024-04），弱模型是 Mixtral-8x7B / Llama-2-70B。2026 年的模型池里，这套强弱对比的价差结构已完全不同。
2. **基准是公开数据集，不是用户流量**：MT-Bench（80 题）、MMLU、GSM8K 是公开 benchmark；且 MMLU/GSM8K 上的数字**依赖 golden-label 增强**，本质上是**在测试分布内做了监督增强**——这一点论文自己也承认（训练/测试分布相似时收益最大）。
3. **85% ≠ 生产可实现**：它是「在 MT-Bench 上、把 85% 的调用从 GPT-4 换成 Mixtral」的**成本代理量**，且「比 random 基线便宜 48%/75%」是**相对 random 基线**的节省，不是绝对节省。两个口径经常被混用。
4. **论文 abstract 自身的表述更保守**：「significantly reduces costs—by over 2 times in certain cases」——即**超过 2 倍**的降本，而非统一 85% [来源: 同上 arXiv 摘要页]。

### 2.3 RouterBench（Martian 等，arXiv 2403.12031，ICML 2024）

[已确认] 事实：
- **405,467 条推理结果**，覆盖 **11 个模型 × 8 个数据集**（含 GSM8K、MMLU、MT-Bench、MBPP、HellaSwag、ARC-Challenge、Winogrande、RAG 数据集）[来源: RouterBench | Martian / UC Berkeley 等 | https://arxiv.org/abs/2403.12031 | 2024-03-19]
- 提供**预生成**的模型结果矩阵，因此测 router 无需重跑推理 [已确认]
- 提出理论框架 **c-q plane** 与 **AIQ（Area Improvement over Quality）** 指标 [已确认]
- **Oracle 上界**：逐样本知道哪个模型最好（并列取最便宜）的理想路由器；论文指出 **GPT-4 很少被 oracle 选中** [已确认]
- **Cascade 结果（重要但常被忽略）**：评判器（judge）**零错误**时，cascade 在 MMLU / MBPP / GSM8K 的 AIQ 均优于 Zero Router（0.901 vs 0.763、0.862 vs 0.660、0.680 vs 0.628）；但**评判器错误率 >0.1 后迅速恶化，>0.2 时基本失效** [已确认]
- **明确不测量**：延迟、吞吐量、总计算量 [已确认]
- 数据与代码：`github.com/withmartian/routerbench` [已确认]

### 2.4 「When Routing Collapses」/「When LLM Routers Overpay」（arXiv 2602.03478）

这是 2026 年**最重要的负向学术结果之一**，且它**直接反驳了厂商口径**。

- **v1 命题（2026-02-03）**：《When Routing Collapses: On the Degenerate Convergence of LLM Routers》——发现 **routing collapse**：**随着用户成本预算放宽，现有 router 反而系统性地选择最强最贵的模型**，即使便宜模型已经够用；在 RouterBench 上现有 router 的 **GPT-4 调用率随预算上升迅速饱和到接近 100%** [已确认]
- **归因**：**objective–decision mismatch**——很多 router 被训练来预测**标量性能分**，而路由决策本质上是对候选模型做**离散比较**；小的预测误差就会翻转相对排序，触发次优选择 [已确认]
- **v2 命题（2026-11-05）**：改名为《When LLM Routers Overpay: The Cost of Strong-Model Preference》，并明确「**歧义本身不足以解释该现象**」；过量付费发生在**不同价位模型提供等价或近等价效用**时，router 对贵模型存在**持久的模型级偏好**，预算放宽只是把这一偏好暴露出来 [已确认]
- **解法 EquiRouter**：**decision-aligned router**，用 **Cost-Aware Ranking Objective**（成对排序损失）+ 轻量 Query–Model 交互表示，直接学习 **query-dependent model rankings** [已确认]
- **效果**：在 **RouterBench** 上，EquiRouter 相比**最强先前 router**，在 **GPT-4 级性能下成本再降约 17%** [已确认]
- **复杂度**：每 query 时间 O(d_q·D) + O(K·D) + O(K·cost(g_θ))，**对候选模型数 K 线性**，相对调用 LLM 开销可忽略 [已确认]
- **OOD 结果**（RouterBench + MMR-Bench 多模态基准）：EquiRouter nAUC 0.7560 / QNC 0.9568；对照 MLPRouter 0.7532 / 1.0000、GraphRouter 0.6771 / 1.0000 [已确认]

### 2.5 「How Robust Are Router-LLMs?」（arXiv 2504.07113，Kassem / Schölkopf / Jin）

**编号正确**（任务书无误），提交日期 **2025-03-20**（2025 年 4 月公告）[已确认]。

- 提出 **DSC benchmark**（Diverse, Simple, Categorized）：按 **coding / translation / mathematics / human instructions / general knowledge / jailbreaking** 分类，并**额外纳入隐私与安全评估**（含偏好数据可能引入的 backdoor 风险）[已确认]
- 对 **3 个偏好学习 router + 2 个商业 router** 做实验 [已确认]
- **核心发现（杀伤力最强的一条）**：
  - **BERT-based router 把所有 coding 和 math query 都发给最强 LLM**，即使简单模型就够 [已确认]
  - **把 jailbreak（越狱）请求路由到更弱的模型**，从而**抬高安全风险** [已确认]
  - 总体结论：这些系统「虽然提升了效率，但常常做出次优的、类别驱动的决策」[已确认]

> 这条结论对「安全分类器/越狱检测与模型路由合并」的架构（vLLM SR 正是这么做的）是一个**直接的警告信号**：同一个 classifier 可能在做「难度分级」的同时意外承担了「安全分级」的语义。

### 2.6 必须补上的 2025–2026 独立评测（这是理解「85% 从何而来」的另一半）

**LLMRouterBench**（arXiv 2601.07206，2026-01）[已确认]
- 规模：**21 个数据集、33 个模型、40 万+ 实例**；集成 **10 个代表性 routing baseline**；提供性能导向与性能-成本权衡两套指标 [来源: LLMRouterBench: A Massive Benchmark and Unified Framework for LLM Routing | arXiv | https://arxiv.org/abs/2601.07206 | 2026-01]
- **核心结论**：
  - 确认「模型互补性」这一前提成立；
  - 但**统一评测下许多 routing 方法表现相近**；
  - **若干近期方法，包括商业路由器，无法稳定胜过简单基线**；
  - 与 Oracle 仍有显著差距，主要源于 **model-recall failures**；
  - **backbone embedding model 影响有限**；**扩大模型集成收益递减**，精心选模型更重要；
  - 支持 latency-aware 分析 [来源: 同上]
- **成本口径（相对 GPT-5 为 Best Single）** [单一来源，来自 alphaXiv 对论文图表的转述，原始表格未逐格核对]：
  | Router | PerfGain vs GPT-5 | CostSave |
  |---|---|---|
  | Avengers-Pro | +4.0% | +31.7% |
  | RouteLLM | +2.6% | +11.4% |
  | GraphRouter | +2.8% | −19.7%（更贵） |
  | OpenRouter | **−24.7%** | N/A（未达 GPT-5 准确率） |
  | HybridLLM / FrugalGPT | 负 | N/A |
  - 论文注明：OpenRouter 使用**平台自定义、用户不可配置**的模型池，与该 benchmark 的模型池不同，因此不可直接类比 [来源: LLMRouterBench 论文解读 | alphaXiv | https://alphaxiv.org/zh/abs/2601.07206 | 2026-01]

**RouterArena**（arXiv 2510.00202，ICLR 2026）[单一来源——编号与数字来自 Nadir 官方博客对论文的引述，未直接打开 arXiv 页面核对]
- **首个标准化、独立评测「路由器本身」的 benchmark**（区别于评测模型）
- 数据：**8,400 条 query / 9 个领域 / 44 个类别**，由 **23 个既有数据集**构建，按 **Bloom's taxonomy** 标定难度
- 评测 **27 个 router**，5 个维度：accuracy、cost、**相对理论 oracle 的路由最优性**、**对输入改写的鲁棒性**、**延迟开销**；合成单一 **Arena Score**（accuracy 与 cost 的加权调和平均）[来源: RouterArena Benchmark: How Far LLM Routers Fall From the Oracle | Nadir | https://getnadir.com/blog/routerarena-llm-router-benchmark-oracle-gap | 2026]
- **结论**：
  - **「没有任何 router 在所有指标上都排第一」**
  - 最接近 oracle 准确率的 **MIRT-BERT** 也只达到 oracle 的 **约 77% 准确率，却花费了 oracle 约 5 倍的成本**
  - 最便宜且最准确的一簇（Azure-Router / MIRT-BERT / NIRT-BERT）**原始准确率仅 60–67%**，但成本比 MLP / KNN / NotDiamond / vLLM Semantic Router 低约一个数量级
  - **所有 router 共享同一失效模式：即使便宜模型本可正确作答，仍向贵模型「对冲」** [来源: 同上]

**Task- and Session-Level Model Routing**（arXiv 2608.14641，2026-07-28，Kumar & Saminathan）[已确认]
- 统一测量协议 + 混合评测 **4 个开源 router**，跨 **RouterBench / BFCL v4 / tau2-bench / WebArena** 四个 benchmark
- **290 个冻结任务**，对照 **2,610 个锁定候选结果**矩阵 [来源: Task- and Session-Level Model Routing: A Common-Interface Hybrid Evaluation of Four Open-Source Routers Across Four Benchmarks | arXiv | https://arxiv.org/abs/2608.14641 | 2026-07-28]
- **结论（这是对「路由到底有没有用」最直接的实证）**：
  - **3 个 router 输出恒定或近似恒定的档位分配**（即它们实质上就是固定 tier）
  - **只有 vLLM Semantic Router 的分配随 prompt 内容有实质变化**，但**它在四个 benchmark 上都没有最高的观测成功率**
  - **Always-Mid 在 3 个 benchmark 上与 Aurelio 完全打平**，第 4 个差距在 0.003 以内
  - 对 vLLM SR：任务级优越性检验**未能检出其相对「按份额匹配的盲分配」的任务级优势**；仅在 WebArena 上、按协议声明的 5 个百分点边界内成立等价
  - 作者结论：**观测到的收益更贴近「所选档位组合」，而非已证明的任务级定向能力**；**固定 tier 基线与所选档位分布是路由器评测的必要对照**
  - 作者自己限定范围：结论仅针对这些配置、候选池与冻结 benchmark 样本 [来源: 同上]

**vLLM 自己的学术口径**：arXiv 2510.08731《When to Reason: Semantic Router for vLLM》（2025-10-09，NeurIPS 2025 ML for Systems workshop）[已确认]
- 对 query 分类其**是否需要 reasoning mode**，只在有益时开启 reasoning
- 数字：**MMLU-Pro 准确率 +10.2 个百分点，同时响应延迟 −47.1%、token 消耗 −48.5%**，对比「全部直接用 reasoning 的 vLLM 推理」 [来源: When to Reason: Semantic Router for vLLM | vLLM 项目 / arXiv | https://arxiv.org/abs/2510.08731 | 2025-10-09]
- **口径关键**：这是「**要不要开 reasoning**」的路由，**不是**「用哪个模型」的路由；baseline 是同模型的 reasoning-vs-non-reasoning，不可用作跨模型降本数字 [已确认]

**理论/架构参考**（补充，非本层核心）：
- arXiv 2603.21354《The Workload-Router-Pool (WRP) Architecture for LLM Inference Optimization》——vLLM Semantic Router 项目的愿景论文（2026-03），把「Workload 刻画 / Router 派发 / Pool 部署」拆成三层 [单一来源，经二手文章转述，未直接核 arXiv]

---

## 3. 开源项目现状（2026 年是否还活着）

**全部数据取自 GitHub REST API 实时查询（2026-11-27）**，非二手转述 [已确认]。

### 3.1 lm-sys/RouteLLM —— 冻结，但没死

| 字段 | 值 |
|---|---|
| stars / forks | **5,739 / 460** |
| 最后 push | **2024-08-10T19:10:15Z**（距今约 2 年 3 个月） |
| 是否 archived | **false**（未归档，只是无人维护） |
| open issues | 43 |
| license | Apache-2.0 |
| 创建 | 2024-06-03 |

[来源: GitHub REST API `repos/lm-sys/RouteLLM` | GitHub | https://api.github.com/repos/lm-sys/RouteLLM | 2026-11-27]

> **结论**：**代码库冻结，不是项目消亡**。星数仍在缓慢增长（第三方 star 追踪快照显示 2026-08-09 的 5,315 → 2026-11-27 的 5,739，30 天 +95 / 7 天 +19）[单一来源，whatstrending.ai 快照，非 GitHub 官方]；但 **2024-08 之后无任何提交**，且 **0 个 release**（第三方仓库统计：175 commits，12 个 open PR，7 个 PR 曾被合并）[单一来源]。**结论：不要基于它做生产选型，但论文方法仍是这一层的必读基线。**

### 3.2 vLLM Semantic Router —— 这一层当下唯一高速演进的 OSS 项目

| 字段 | 值 |
|---|---|
| 仓库 | **`vllm-project/semantic-router`（独立仓库）** |
| stars / forks | **6,539 / 1,155** |
| 最后 push | **2026-11-27T05:16:22Z**（查询当天仍在提交） |
| open issues | 703 |
| 主语言 / license | **Go** / Apache-2.0 |
| 创建 | 2025-08-26 |
| homepage | vllm-sr.ai |

[来源: GitHub REST API `repos/vllm-project/semantic-router` | GitHub | https://api.github.com/repos/vllm-project/semantic-router | 2026-11-27]

**与 vLLM 主仓的关系（任务书重点问项）** [已确认]：
- **未被并入 vLLM 主仓**。它是 **`vllm-project` 组织下的独立仓库**，有自己的 Go 核心 + Rust/Candle 绑定 + Helm chart + dashboard + CLI（`vllm-sr`），并以 `pip install vllm-sr` 独立分发。vLLM 主仓 `vllm-project/vllm` 中没有 semantic-router 的代码。
- 二者关系是**生态协同**：Semantic Router 面向「跨厂商 / 跨架构」的决策层，vLLM 面向自托管推理运行时；项目同时支持 Anthropic / OpenAI / 自托管上游。

**版本节奏（GitHub Releases API 核对）** [已确认]：

| 版本 | 代号 | 发布时间 | 备注 |
|---|---|---|---|
| 初始实验版 | — | **2025-09** | 14 个 MMLU 域类别的单维度分类 |
| **v0.1** | **Iris** | **2026-01-05** | 首个大版本；Signal-Decision Driven Plugin Chain 架构；6 类信号；Modular LoRA（HuggingFace Candle 合作）把多分类任务的基座计算开销从 O(n) 降到 **O(1) + O(n×ε)**；HaluGate 三阶段幻觉检测；MoM 模型家族（mom-domain-classifier / mom-pii-classifier / mom-jailbreak-classifier / mom-halugate-sentinel / mom-embedding-x）。自述社区数据：**600+ PR 合并、300+ Issue、50+ 贡献者**，参与方含 Red Hat、IBM Research、AMD、Hugging Face [来源: vLLM Semantic Router v0.1 Iris: The First Major Release | vLLM Project | https://vllm-project.github.io/2026/01/05/vllm-sr-iris.html | 2026-01-05] |
| **v0.2** | **Athena** | **2026-03-10** | Responses API、Intelligent MCP Gateway、Semantic Chain for Fusion、Intelligent Routing [来源: GitHub Releases API `vllm-project/semantic-router` | GitHub | https://api.github.com/repos/vllm-project/semantic-router/releases | 2026-11-27] |
| **v0.3** | **Themis** | **2026-06-05** | 多模型编排、Agentic 路由、Redis/Valkey 状态后端等 [来源: 同上] |
| **v0.4** | **Hermes** | **2026-09-27** | 自述 **982 commits、130 contributors、107 位首次贡献者（自 Themis 以来）**；发布 vllm_sr wheel/tarball + candle-semantic-router crate + libcandle .so/.a [来源: 同上] |

**架构原理** [已确认]：
- **Signal–Decision 插件链**：从 query 抽取六类信号 —— **domain**（MMLU 训练分类 + LoRA 可扩展）、**keyword**（快速可解释正则）、**embedding**（神经嵌入语义相似度）、**factual**（事实核查分类）、**feedback**（用户满意度）、**preference**（用户偏好）——送入支持 **AND/OR 组合**的决策引擎；越狱检测、PII 保护、语义缓存等成为**可按决策启用的模块化插件**。
- 决策结果映射到「模型 + 池 + 配置」。
- v0.4 起支持 **multi_factor selector**（组合 quality/latency/cost/load）、**session-aware agentic routing**、**RouterDC / RLDrivenSelector**、**原生 /v1/messages ingress（Anthropic 协议）** [来源: GitHub Releases API v0.3/v0.4 changelog | GitHub | 2026-11-27]
- v0.2 roadmap 原列 **KNN / MLP / Elo rating / RouterDC** 等 ML 驱动的模型选择算法（ML 模型选择算法当时仍在「研究阶段」）[来源: vLLM Semantic Router Q4 2025 Roadmap: Journey to Iris | vLLM Semantic Router | https://vllm-sr.ai/blog/q4-roadmap-iris | 2025-Q4]
- **Decision 3.0**：五个 Apache-2.0 开源决策模型（d3-lite 0.85B / d3-nano 2.21B / d3-mini 4.54B / d3-flash 8.39B / d3 26.09B），接受 text/JSON/image，返回带概率的 typed answers；自报单请求延迟（单卡 AMD Instinct MI325X，中位数）d3-nano 文本 **21.7 ms**、d3-lite 图像 **60.7 ms** [单一来源，经 Yelno 对 MarkTechPost 的转述，未直接核官方基准页]

**与 RouterArena 的关系**：v0.1 roadmap 明确提到「与 RouterArena 团队合作构建全面的路由器评估框架」[已确认，见 Iris 发布文]

### 3.3 其他 OSS

| 项目 | 状态（2026-11-27 GitHub API） | 备注 |
|---|---|---|
| **aurelio-labs/semantic-router** | **4,050 stars / 401 forks / MIT；最后 push 2026-11-25；未归档；open issues 44** | 创建 2023-10-30。定位「Superfast AI decision making and intelligent processing of multi-modal data」。**是 embedding 相似度路由这一派的代表，且仍活跃维护** [来源: GitHub REST API `repos/aurelio-labs/semantic-router` | GitHub | https://api.github.com/repos/aurelio-labs/semantic-router | 2026-11-27] |
| **anyscale/llm-router** | **261 stars / 26 forks；最后 push 2024-07-19；未归档；无 license** | 描述仅为「Tutorial for building LLM router」——是 RouteLLM 的**教程**而非产品仓库，已停更约 2 年 [来源: GitHub REST API `repos/anyscale/llm-router` | GitHub | https://api.github.com/repos/anyscale/llm-router | 2026-11-27] |
| **Unify**（开源部分） | **路由产品已退场** | 2026-10-07 起转向 agent continual learning，旧仓库归档，`unify.ai/llms.txt`、文档/控制台/API 域名不再解析 [单一来源（竞品口径）｜Standard Compute《What happened to Unify, TensorZero, OpenPipe, Glama, Martian and Roo Code Router?》| https://standardcompute.com/alternatives/discontinued-ai-gateways | 2026-10-13] |
| **Not Diamond 开源部分** | **基本不构成 OSS 供给** | Not Diamond 是**托管 SaaS**，无独立可自托管的路由开源实现；其「开源部分」历史上主要是 API 客户端与示例。官网导航只有 Pricing / Docs / About / Blog / Security，入口是 `code.notdiamond.ai`（登录制）[已确认，见 4.2] |

> **未检索到 / 无法确认**：Unify 官方 GitHub 组织下具体哪个仓库被归档、以及其归档的 commit 时间点——[信息缺失]（GitHub `Unify-ai/unify` 直接访问返回「资源不存在或不可访问」，可能组织名或仓库名不同）。

---

## 4. 商业产品

### 4.1 Martian —— **已不再是「模型路由器」公司**（任务书重点问项，已确认）

**当前状态（直接抓取 withmartian.com 首页确认）** [已确认]：
- 首页现在是一篇**可解释性研究实验室宣言**：「We're a team of researchers who've left the big labs to focus on understanding machine intelligence」，三大板块 **Measurement / Explanation / Application**，通篇讲 feature geometry、long-horizon interpretability、**「为理解智能而商业化研究」** [来源: Martian: Understanding Intelligence | Martian | https://withmartian.com/ | 2026-11-27 抓取]
- **首页已无任何路由产品入口**。
- 研究产品线（第三方整理）：**ARES**（RL 训练/评测 agent）、**K-Steering**（推理时行为引导）、**$1M Interpretability Prize** [单一来源，竞品方整理｜rightmodeler vs Martian | https://www.rightmodeler.com/vs/martian | 2026-10]

**「逐请求 Model Router」已下线** [单一来源（竞品口径，两家独立竞品互相印证）]：
- 截至 **2026-08-12**，router 产品站不可达、文档路径 **404**；Martian Gateway 文档描述的是 **explicit model selection（每次调用你自己指定模型）**，模型目录 200+/289 个模型，49 个 provider 前缀
- 商业定价：**按 provider list price 透传（pass-through）**，无平台加价 [来源: TrustedRouter vs Martian | TrustedRouter | https://trustedrouter.com/compare/martian | 2026-08+；rightmodeler vs Martian | https://www.rightmodeler.com/vs/martian | 2026-10]
- ToS（2026-01-15 更新）授权其使用客户材料训练改进模型，去标识化仅在独立的聚合数据条款下要求，无公开 opt-out / 留存窗口 / ZDR 选项 [单一来源，竞品口径]

**融资与 Accenture 投资** [已确认 + 单一来源混合]：
- **Accenture Ventures 投资 Martian**：2024-09-17 官方新闻稿；Accenture 同时计划把 Martian 的动态路由能力集成进其 **「switchboard」** 服务（该服务于 2023-11 上线）；新闻稿称 Martian **「built the first model router, backed by $9M from NEA, General Catalyst, CVP, and Prosus Ventures」**，并称 300+ 公司工程师使用过 [来源: Accenture Invests in Martian to Bring Dynamic Routing of Large Language Queries and More Effective AI Systems to Clients | Accenture / Business Wire | https://www.businesswire.com/news/home/20240917605865/en/ | 2024-09-17]
- 第三方融资数据库记录：**$9M Seed，2023-11-15**，投资方 Accenture Ventures / Carya Venture Partners (CVP) / General Catalyst / NEA / Prosus Ventures；后续**累计融资 32M**、2024 年入选 CB Insights AI 100 [单一来源｜ai.miraheze.org/wiki/Martian 与 recentfunding.com/companies/martian]
- [信息缺失] **2026 年是否仍有新一轮融资、当前估值**：查到「2026 年 4 月接近 13 亿美元估值」的说法，但**只出自一个 wiki 型二手源**，无法交叉验证 → 标记为未确认。

**新形态：Ship（由孵化实验室 Thesean 推出）** [厂商自报]：
- 2026-07-21/22 发布，**drop-in 端点**，模型串改为 **`ship-like/<model>`** 即可
- 官方口径：**「让 Opus 和 GPT-5.6 Sol 的使用成本降低 50%，由质量 SLA 担保」**——注意措辞不是「最高省 50%」或「平均省 50%」，而是**对每一个 API 请求保证降 50%**，且 **Martian 承担单次请求执行成本高于售价的风险**
- 机制：**runtime execution search**——推理时决定「每个请求分配多少算力 + 用什么具体方法执行」，可混合 models / tools / harnesses / **cascades** / ensembles；目标是 **behavioral equivalence + capability equivalence**，而非换弱模型 [来源: Ship 发布 HN 线程与官方账号 | Martian (@withmartian) | 2026-07-21；AI HOT 转述 | https://aihot.virxact.com/items/cmrv2lgp601t0binvk2d4w64a | 2026-07-22]
- 第三方称其宣称与 Claude Opus 4.8 有 **91% 行为分布重合** [单一来源，截图级证据｜AI Primer | https://www.ai-primer.com/engineer/stories/martian-ship-beta-model-compatible-inference | 2026-07]
- Kilo Code 称其在 Ship 发布前已作为 stealth model 跑量 [单一来源，同上]

> **对本层的意义**：Martian 的转向说明了一件重要的事——**当「换弱模型省钱」被证明不够可靠时，产业转向了「保持同一模型的行为不变、只优化执行路径」**。Ship 属于**执行层优化**，与「模型选择」已是不同问题，但机制上仍属于「运行时路由/调度」这一族。

### 4.2 Not Diamond —— **已确认转向 coding agent 专用路由**

**产品形态变化（官网一手确认）** [已确认]：
- 官网标题：**「Not Diamond - Model Routing for Coding Agents」**；meta description：**「Not Diamond is the world's most powerful intelligent model router for coding agents. We help engineering teams achieve frontier quality at a fraction of the price.」** [来源: Not Diamond 官网 | Not Diamond, Inc. | https://www.notdiamond.ai/ | 2026-11-27 抓取]
- 定位：「**不是一个 gateway**」，而是**stack-agnostic 的决策层**——「Integrations are stack agnostic through our secure API—our intelligent recommendations are executed in your model gateway and harness of choice」。官网原文：**「我们不是网关，我们的智能路由器只是决定何时用哪个模型，请求随后由你选择的 gateway 或 harness 在客户端执行」** [来源: Not Diamond 官网（含 pricing-old FAQ） | https://www.notdiamond.ai/pricing-old | 2026-11-27]
- 公司信息：Not Diamond, Inc.，**成立 2024-02**，旧金山 1292 Noe Street；CEO **Tomás Hernando Kofman**、CTO **Tze-Yang Tung**、COO **Jeffrey Akiki**；官网列出 13 名员工 [来源: Not Diamond 官网 Organization JSON-LD | 2026-11-27]
- **入口改为 waitlist / 申请访问**（`/code-waitlist` + "Request access"），登录入口 `code.notdiamond.ai` —— 属于**邀请制交付**，不是自助注册 [已确认]

**定价口径** [已确认 + 单一来源]：
- **PAYG：$0.05 / 100 万 tokens routed**（平价按「路由的 token 量」计，**不是**按模型调用计费）；**Enterprise** 单独询价，含 volume discount / SSO-SAML / SLA / 隐私保护部署；**无免费额度** [来源: Not Diamond 定价页快照 | https://www.notdiamond.ai/pricing-old | 2026-11-27；第三方定价追踪另记 2026-09-14 由「$10/10K recommendations」改为「$0.05/M tokens routed」| 单一来源]
- **路由延迟**：官方 FAQ（旧定价页）称 **10–100 ms**（取决于 router 训练数据量），另有网络延迟 [来源: 同上]；第三方目录另称 **100–200 ms/路由步** [单一来源，两者口径冲突]
- 官网内置**节省计算器**默认假设（1,000 工程师、$300/月人均支出、5% 月增长、Anthropic）：$4.8M/yr → $3.6M/yr，**「25% lower cost / Modeled at equivalent output quality」** [已确认（官网可直接读取）]
- 旧定价页 FAQ 还提到：**面向长程 coding agent 工作负载的下一代 router 有 early access program，自称「reducing cost by 30%+ without affecting the quality of the code」** [单一来源（旧页快照）]

**厂商自报的效果数字**（口径一律是厂商/客户证言，非独立基准）[厂商自报]：
- 官网自述：「achieving higher accuracy and cost efficiency than all other techniques」（无口径）
- 客户证言：Rootly（Sylvain Kalache, Head of AI Labs）称「across our SRE benchmarks, Not Diamond increased the average accuracy by **39%**, with some use cases more than doubling in performance」[厂商自报]
- Replicated（CEO Grant Miller）：称显著降低推理成本并改善输出质量 [厂商自报]
- 第三方目录另称「savings above 50% and accuracy gains above 5%」，另称「20–40% cost savings without quality degradation」——**这几个数字互相冲突且无统一口径** [单一来源]

**与 OpenRouter 的关系（已确认）**：Not Diamond 官网首页客户证言第一位就是 **OpenRouter CEO & 联合创始人 Alex Atallah**：「We use Not Diamond to power our intelligent routing feature, giving developers the ability to automatically use the best model on every input across every leading language model.」[来源: Not Diamond 官网 | 2026-11-27]

### 4.3 OpenRouter Auto Router（含 `:nitro` / `:floor`）

**机制（官方博客一手）** [已确认]：
- OpenRouter 把路由拆成**两个独立决策**：**哪个模型回答** + **哪个 provider 服务该模型**；整体职责共 4 项：model selection / provider selection / load balancing / failover [来源: How OpenRouter Model Routing Works | OpenRouter | https://openrouter.ai/blog/insights/model-routing | 2026]
- **provider 层默认策略**：降权过去 30 秒内有明显故障的 provider，然后在**最低价 provider 中按价格平方的倒数加权**选择，其余保留为 fallback；`sort` / `order` 可覆盖 [来源: 同上]
- **`:nitro` / `:floor`**：**`:nitro` ≡ `provider.sort: "throughput"`（优化吞吐）；`:floor` ≡ `provider.sort: "price"`（优化成本）**，都是模型 slug 后缀，一行改动 [来源: 同上；另见 How to Get the Lowest-Cost LLM Inference on OpenRouter | OpenRouter | https://www.openrouter.ai/blog/tutorials/how-to-get-the-lowest-cost-llm-inference-on-openrouter | 2026]
- **Auto Router 不额外收费**：「You pay the standard rate for whichever model openrouter/auto selects, with no additional Auto Router fee」[来源: 同上]
- **Auto Router 由 Not Diamond 驱动**：`openrouter/auto` 交给第三方路由器 NotDiamond，从**轮换模型池**中按单一 **`cost_quality_tradeoff` 滑杆（0–10，默认 7）**选择 [来源: OpenRouter 博客 + Nadir 对 OpenRouter 文档的引述 | https://openrouter.ai/blog/insights/model-routing；http://getnadir.com/blog/openrouter-vs-nadir-model-access-vs-cost-routing | 2026]
- 失败请求不计费（模型级 fallback 通过 `models` 数组按优先级；provider 级 fallback 默认开启 `allow_fallbacks: true`）[来源: 同上]
- 规模：**70+ providers**（官方博客口径）[来源: 同上]
- 平台费：**credit 购买收 5.5%（最低 $0.80），加密货币 5%**；BYOK 场景每月前 100 万请求免费，之后按该调用在 OpenRouter 平台价格的 **5%** 收费 [来源: 同上 + Nadir 引述的 OpenRouter FAQ | 2026]

> **重要区分**：`openrouter/auto`（**换模型**）与 `:nitro` / `:floor`（**同模型换 provider**）是**两层完全不同的机制**。任务书把 `:nitro`/`:floor` 理解为「路由变体」需要修正——它们是 provider 排序快捷方式，不是模型选择策略。

### 4.4 AWS Bedrock Intelligent Prompt Routing

[已确认 — 官方产品页原文]
- **官方宣称**：「Intelligent Prompt Routing can **reduce costs by up to 30% without compromising on accuracy**」（中文页：「可以在不影响准确性的情况下将成本降低多达 30%」）[来源: Amazon Bedrock Intelligent Prompt Routing | Amazon Web Services | https://aws.amazon.com/bedrock/intelligent-prompt-routing/ | 2026-11-27 抓取]
- **机制**：使用「advanced prompt matching and model understanding techniques」，**针对每个请求预测每个模型的性能**，再动态路由到「预测最可能以最低成本给出所需响应」的模型
- **硬约束（关键）**：**只能配置同一模型家族内的任意两个模型**——支持 Anthropic（Haiku、Haiku 3.5、Claude Sonnet 3.5 v1/v2）、Meta Llama（3.1 8b/70b、3.2 11B/90B、3.3 70B）、Amazon Nova（Lite、Pro）
- 可用 Bedrock 提供的默认 prompt router，或自行配置路由标准
- **每个请求完全可追溯**，便于定位哪个模型处理了哪个请求
- 定价页未发现「路由本身」单独计费项（AWS Bedrock 定价按模型 token 计）；[信息缺失] **官方未公开该 30% 的 benchmark 方法学、测试集与 baseline 口径**

> **口径对比**：30% 与 RouteLLM 的 85% **完全不可比**——AWS 是厂商在自家同族双模型（价差远小于 GPT-4 vs Mixtral-8x7B）上的产品宣称，且**没有公开 benchmark**；RouteLLM 是公开数据集上的同行评审结果。

### 4.5 Tokenless（YC S26）—— 机制最有意思的新玩家

[已确认 — 创始人 HN 原帖]
- **YC S26**，团队来自 Google DeepMind / Princeton / UC Berkeley；创始人 Rohit（Princeton 博士生）[来源: Launch HN: Tokenless (YC S26) – Automatic model switching to save money | Hacker News（news.ycombinator.com/item?id=49099143）| 2026-07-29]
- **形态**：**OpenAI 与 Anthropic 兼容的 drop-in 端点**（`https://api.usetokenless.com/openai/v1`、`/anthropic`），模型串用 `tokenless-pro` 等档位名；支持 BYOK；注册送 $20 免费额度 [来源: 同上 + runany.dev 技术核查 | https://runany.dev/blog/tokenless-model-router | 2026]
- **核心机制（与主流相反）**：**speculative execution 的反向版本**——**同时向一组模型 fan-out，实时观察它们的 reasoning traces，一旦某个模型明显领先就选中它并取消其余**，**只对赢家计费**。创始人称「这个技术 AFAIK 是新的」
- **第二个工程要点**：**「切换模型不会破坏缓存，前提是路由算法知道缓存何时是热的/冷的」** [来源: 同上]
- HN 帖自述：「we've been able to develop a version of the router that matches the performance of Claude Fable 5 at half the cost」[厂商自报]

**数字（口径混乱，必须并列呈现）** [厂商自报]：
| 来源 | 数字 |
|---|---|
| HN 帖正文（TerminalBench 2.1） | PRO 72% solved @ $0.32/task（−57% vs 最便宜）；GPT 5.5 76% @ $0.74；Opus 4.8 72% @ $2.41；MAX 82% @ $6.70。LiveCodeBench：PRO 89.0% @ $74.78 |
| 另一篇报道（不同模型名与基准） | Tokenless Pro 40.2% solve rate @ $2.25/task；Ultra Saver 30.9% @ $1.64；对照 GPT-5.6 Sol 33.0% @ $2.58、Claude Opus 5 32.8% @ $1.50、Claude Fable 5 26.8%、Gemini 3.6 Flash 24.5% @ $0.57 |
| 官网节省计算器 | $40,000/月账单 → 约 $26,000/月，**34% 混合节省，42% 的请求被改道到更便宜模型** |

**风险标注（必须保留）**：上述数字**全部来自公司自己的落地页**，未指明所用 agentic benchmark 名称与任务数量；把自己产品与「竞品最佳公开成绩」对比是**结构上有利的框架**；计算器的增长曲线外推自第三方支出指数（Ramp AI Index）而非自身客户数据；fan-out 带来的**额外延迟未被公开量化**（第三方推测前 100–200 ms 取消窗口）[已确认（二手分析对一手落地页的核对）｜glonce.com | https://glonce.com/tokenless-launches-ai-model-router-that-halves-inference | 2026-07]

**未公开**：订阅价格、路由费与推理费的拆分方式、公开的可复现 benchmark、路由决策的具体阈值逻辑 [信息缺失]

### 4.6 Parity Layer —— 「证明式路由」路线

[单一来源（厂商博客）]
- 机制差异：**不**在答案产生前决策，而是**并行跑便宜候选**，用**盲评**（format / categorical / semantic 三轴）对比**你自己 baseline 的 run-to-run 一致性**，确认便宜模型「匹配或超过」baseline 后才切换，**并保留 instant fallback** [来源: The Best LLM Routers in 2026, Compared Honestly | Parity Layer | https://paritylayer.com/blog/best-llm-routers-2026 | 2026]
- 宣称：**30–60% 节省**，「约 95% 置信度、30+ 次比较」
- 关键行业判断（值得作为本层的第三方共识引用）：**「RouteLLM 的 up to 85% @ 95% GPT-4 质量是在 MT-Bench 这类公开 benchmark 上测的，不是你的流量；而公开 leaderboard 恰恰是最容易被污染和 gaming 的表面」** [来源: 同上]
- **明确的适用边界**：Parity 自己承认**不适用于 coding agent**——「长程 agentic coding 是高方差工作，便宜模型仍然经常输，没有诚实的门槛能通过；那是 Not Diamond 的专长」[来源: 同上]

### 4.7 Weflayr（补充发现）

[单一来源] 巴黎创业公司，2026-10 宣布 **$2.5M pre-seed**（13books Capital 等联合投资），定位「AI builders 的 Margin Optimization Layer」：**先用客户自己的生产数据 benchmark 各模型**，再按客户特定的质-价曲线路由；Node.js SDK 用 JS Proxy 拦截调用；2026-10 公测 [来源: Weflayr 报道 | Startuply | https://startuply.vc/article/from-mangopay-s-api-to-ai-routing-weflayr-s-founder-pivot-1tlat5 | 2026-10]

### 4.8 商业产品横向速查

| 产品 | 定位（2026-11） | 决策机制 | 计费 | 关键自报数字 |
|---|---|---|---|---|
| **Not Diamond** | coding agent 专用路由决策层 | 学习式（生产流量持续学习） | $0.05/M tokens routed | 准确率 +39%（Rootly 证言）、成本降 30%+（EA 页）、官网计算器 25% |
| **Martian / Ship** | 可解释性实验室 + Gateway + Ship 执行端点 | 运行时执行搜索（混合/级联/集成） | Gateway 透传 list price；Ship 端点 | **每请求保证降 50%**，质量 SLA（厂商自报） |
| **OpenRouter Auto** | 平台内自动选模 | Not Diamond 驱动，`cost_quality_tradeoff` 0–10 默认 7 | 无额外路由费；credit 5.5% | — |
| **Tokenless** | drop-in 网关，fan-out 投机执行 | 并行多模型 + 领先者取消 | 未公开订阅价 | −34% 混合（自有计算器） |
| **AWS Bedrock IPR** | 同族双模型提示路由 | 逐请求预测各模型性能 | 按模型 token，无路由费 | 成本降 ≤30%（厂商自报，无方法学） |
| **Parity Layer** | 证明式路由 | 并行 + 盲评 + baseline 自一致性 | 未在检索到的页面披露 | 30–60%（厂商自报） |
| **Unify** | **路由已退场**，转 agent 持续学习 | — | — | — |

---

## 5. 反例与风险

### 5.1 Manifest 官方博客《Everyone is building LLM routers, we deprecated ours》

**原文（已直接抓取一手页面）** [已确认]：
- URL：**https://manifest.build/blog/why-we-deprecated-our-llm-router/**（标题《Everyone is building LLM routers, we deprecated ours》）
- 时间线：**2026 年 3 月**发布 Manifest LLM router → **2026 年 6 月**标记废弃 → **2026 年 9 月 1 日**彻底关停
- 其 router 把每个请求分到 **4 档复杂度：simple / standard / complex / reasoning**
- 结论第一句：**「We don't believe in model routing anymore. For most use cases, sticking to a single battle-tested model is the best thing you can do.」**
- 观察样本：**4 个月、7000 个云端用户**，「mixed results and a lot of GitHub issues and discussions」[来源: Everyone is building LLM routers, we deprecated ours | Manifest | https://manifest.build/blog/why-we-deprecated-our-llm-router/ | 2026-07-30/31（Manifest 博客列表条目为 Jul 31, 2026）]

**四条核心论证（原文要点）** [已确认]：

| # | 论点 | 原文关键内容 |
|---|---|---|
| 1 | **复杂度无法从 prompt 单独推断** | 「The prompt alone does not contain the whole task; it is just the trigger.」决定复杂度的上下文要靠 tool call、web search 后续才暴露。原文例子：「evaluate the tests for the repo $GIT_REPO and improve them」——目标是个人 HTML5 网站则很简单，目标是 Linux kernel 仓库则极其复杂 |
| 2 | **缓存比路由更适合降本** | 「**Cache reads are between 75% and 90% cheaper than uncached inputs.**」system prompt 与对话历史占大量 token 且位于 prompt 开头，前缀缓存极有效；「**一个缓存感知的 router 会通过给初始选中的模型加 sticky 来照顾这点**——换句话说，这个 router 的工作方式是，讽刺地，*不做它的事*」 |
| 3 | **路由破坏行为一致性** | 「工程师不该关心为任务选哪个 LLM」——Manifest **强烈反对**。原文类比：画家知道自己需要哪支画笔，匠人精心挑选工具；工作过程中来回跳模型会降低整体工作质量，并把人从「精通工具」上拉开 |
| 4 | **不可预测性本身有成本** | 在自动化 agentic workflow / autonomous agent 中，「**managing that extra layer of uncertainty can cost more than it saves**」——evals、system prompt、可观测性全都更难维护 |
| 5 | **总结句** | 「**The amount saved is paid somewhere else**, and that cost is harder to estimate.」（省下的钱在别处付了，而且那笔成本更难估算） |

> **注意**：任务书把 Manifest 的论证概括为「路由是优化问题不是能力问题」——这**不是原文表述**。原文的四条论证是：**复杂度不可从 prompt 推断 / 缓存优于路由 / 破坏行为一致性 / 不可预测性有隐性成本**。最后一句「省下的钱在别处付了」是最接近的等价表述。Manifest 提到的隐性成本具体是：**evals 复杂度、system prompt 碎片化、可观测性/调试难度**；**缓存击穿**原文谈的是**前缀缓存的收益**，不是「缓存击穿」（cache miss）风险——这个细节在二手摘要中常被改写。

### 5.2 路由 benchmark 的可 gaming 性

**（a）训练信号本身来自人类偏好榜 → 榜可以被 gaming** [已确认]
- 《The Leaderboard Illusion》（arXiv 2504.20879，Cohere Labs + Cohere + Princeton + Stanford + Waterloo + MIT + AI2 + UW；2025-04-29；**NeurIPS 2025 Datasets & Benchmarks Track**）[来源: The Leaderboard Illusion | arXiv | https://arxiv.org/abs/2504.20879 | 2025-04-29]
- 三个机制：**未披露的私有测试**（允许提交多个变体、保留最好成绩、撤回差成绩）+ **选择性撤回弱模型** + **Arena 数据访问不对称** [已确认]
- 关键数字：
  - Meta 在 Llama 4 发布前**测试了 27 个私有变体** [已确认]
  - **Google 获得约 19.2%、OpenAI 约 20.4%** 的全部 Arena 数据；而**合计 83 个开源权重模型只有约 29.7%** [已确认]
  - 即便只是有限额度的额外数据，在 Arena 分布上就可能带来**最高 112% 的相对性能提升**（保守估计）[已确认]
  - 审计规模约 **2M 场 battles、243 个模型、42 个 provider**；243 个公开模型中 **205 个被无通知移除，而官方正式 deprecate 的只有 47 个** [已确认（前一句）；移除数字来自二手综述的表格转述，标注为单一来源]
  - 训练预算固定时，把 Arena 训练数据占比从 0% 提到 70%，对 Llama-3.1-8B-Instruct 的胜率从 23.5% 升到 49.9%（ArenaHard，500 条英文 prompt + 自动模型评判），而独立知识基准准确率未提升 [已确认]
  - LMArena 随后做出政策调整：明示私测、标记退役模型、当并行测试变体超过 10 个时，分数在积累 2000 条新发布后投票前标记为 provisional [已确认]
- **对本层的直接含义**：RouteLLM 的训练信号来自 Chatbot Arena 偏好数据 → **它的 router 学到的是「Arena 分布上的难度偏好」**，而这个分布本身被证明存在系统性偏斜。**「router 会泛化到新模型对」（论文 Fig 7）不等于「会泛化到新任务分布」。**

**（b）2026 年的直接实验证据：很多 router 的「收益」其实来自档位组合** [已确认]
- arXiv 2608.14641：3/4 被测 router 输出**恒定或近恒定**档位；Always-Mid 与 Aurelio 在 3/4 benchmark 上完全打平；vLLM SR 相对「按份额匹配的盲分配」**没有任务级优势** [来源: 同上]
- 这条直接推翻了「router = 难度分类器」的直觉：**很多 router 只是常量策略的复杂包装。**

**（c）评测缺少必要对照** [已确认]
- 上述论文明确要求：**固定 tier 基线（Always-Cheap / Always-Mid / Always-Strong）与所选档位分布，必须作为路由器评测的必要对照** [来源: 同上]
- RouterArena 同样要求：以真实 oracle 而非单一固定模型作成本基准、在**改写后的输入**上测准确率、在**全难度分层**（不只 easy 切片）上报准确率、确认路由决策是**逐请求重新评估**而非一次性静态分类 [来源: RouterArena 解读 | Nadir | 2026]

### 5.3 公开 benchmark 数字 vs 生产流量数字：30–85% 区间的来源分歧

**这是本层最需要小心的地方。** 同一区间内混着四类完全不同的数：

| 数字 | 来源类型 | 口径 | 能否迁移到生产 |
|---|---|---|---|
| **98%** | 学术（同济评审） | FrugalGPT cascade；GPT-4 时代模型池；**生成后判质量** | 否（价格结构与模型池已变） |
| **85% / 45% / 35%** | 学术（ICLR 2025） | RouteLLM；MT-Bench / MMLU / GSM8K；**GPT-4 Turbo vs Mixtral-8x7B**；MMLU/GSM8K 需域内增强 | 部分（方法论可迁移，**具体比例不可**） |
| **3.66×** | 学术 | RouteLLM Table 6：最强 router 相对 **random 基线** 的最优成本节省倍数 | 否（random 基线极弱） |
| **30%** | **厂商自报** | AWS Bedrock IPR；同族双模型；**无公开 benchmark 方法学** | 否 |
| **25%** | 厂商（可交互计算器） | Not Diamond 官网默认假设 | 否 |
| **20–40% / 30%+ / 50%+ / 39%** | 厂商/客户证言，口径互相冲突 | Not Diamond | 否 |
| **34% 混合 / 42% 改道** | 厂商（自有计算器） | Tokenless | 否 |
| **30–60%** | 厂商（定位性主张） | Parity Layer，并**明确说自己不适用于 coding agent** | 否 |
| **17%**（再降） | 学术 | EquiRouter vs **最强先前 router**，RouterBench，GPT-4 级性能下 | 部分（这是**相对**数字，不是绝对节省） |
| **−24.7% PerfGain** | 学术 | LLMRouterBench 中 **OpenRouter** 相对 GPT-5 的平均准确率增益为负 | 否（模型池不同，论文已注明） |

**四条收敛性的判断**：
1. **「85%」是 MT-Bench 上的学术数字，且其最强表述（85%）对应的其实是「把 85% 的调用从 GPT-4 换成便宜模型」这一**成本代理量**，与「在生产流量上省 85% 的钱」不是一回事 [已确认]
2. **「30%」是 AWS 的产品宣称，同族双模型、无公开方法学**，量级天然低于 GPT-4 vs Mixtral 的跨代价差 [已确认]
3. **生产端的可期待值，被第三方明确给出过**：「**如果路由的理由是你在烧钱的 API 账单，诚实的期待是在『便宜模型已被证明匹配或超过当前模型』的那部分 prompt 上节省 30–60%**，并且这不适用于 coding agent」[单一来源｜Parity Layer | 2026]
4. **最强的反证来自学术侧**：在受控的 290 任务 / 2,610 结果矩阵上，**连收益都没能证明存在**（3/4 router 是常量的；vLLM SR 相对盲分配无任务级优势）[已确认｜arXiv 2608.14641]

**另外两条必须记住的横向风险**：
- **路由与模型漂移耦合**：被路由到的模型会静默更新（新版本、静默改指向、弃用），上个季度训练的 router 可能正把请求派给一个行为已经不同的模型——**路由与静默漂移检测是同一个问题的两个视角** [单一来源｜awesome-ai-gateway 路由综述 | https://github.com/ankita37105/awesome-ai-gateway/blob/main/docs/routing-landscape.zh-CN.md | 2026-07-23]
- **数据暴露面**：预测式路由必须在选模型之前读 prompt，router（往往是第三方）因此会看到全部 prompt——在网关本身之上**又多了一层数据暴露面** [单一来源｜同上]

---

## 6. 算法原理分类：四类路由决策的实现方式

> 分类依据为各项目/论文公开披露的实现机制；延迟与成本列为**已披露口径**，未披露者标 [信息缺失]。

### A. 分类器式（Classifier）

| 项 | 内容 |
|---|---|
| **代表** | RouteLLM 的 **BERT classifier** 与 **causal LLM classifier**；vLLM SR 的 **domain signal**（MMLU 训练分类 + LoRA）；NLI 零样本分类（BART-MNLI 路线）；AWS Bedrock IPR 的「prompt matching + model understanding」 |
| **输入特征** | 单一 prompt 文本（或其 embedding）；**不读历史**（除 vLLM SR 的 history-aware PII/jailbreak 信号外） |
| **延迟量级** | RouteLLM 的 BERT / MF / causal-LLM 路由器跑在 **Google Cloud g2-standard-4（1× NVIDIA L4）GPU**；SW ranking 跑在 **n2-standard-8（仅 CPU）** VM。论文表 7 结论：**即使是论文中最贵的路由器，引入的额外成本也不超过 GPT-4 生成成本的 0.4%** [单一来源（论文表 7 的二手转述），未回原文逐格核对]。NLI 零样本 50–200 ms（本地）[单一来源，二手技术综述] |
| **训练成本** | RouteLLM 路径：**Chatbot Arena 55k 偏好数据 + 增强**。关键实证：**仅用 Arena 数据时，MMLU 上所有 router 接近随机**；加入 **MMLU validation split 的 ~1500 条 golden label（<2% 训练数据量）** 即显著改善 → **域内小样本增强比堆数据更有效** [已确认] |
| **失效模式** | ① **类别化决策**（DSC 实证：BERT router 把所有 coding/math 打到最强模型，把 jailbreak 打到最弱模型）[已确认] ② **分布外退化**（MMLU 近随机）[已确认] ③ **安全语义混淆**（难度分类器被误用作安全分类器）[已确认] ④ **预算放宽后的强模型偏好**（routing collapse）[已确认] |

### B. 学习式（Learned / Ranking / Score-based）

| 项 | 内容 |
|---|---|
| **代表** | RouteLLM **matrix factorization**（论文推荐的默认路由）与 **SW ranking**；EquiRouter（成对排序损失 + Cost-Aware Ranking Objective）；RouterBench 生态的 KNNRouter / MLPRouter / EmbedLLM / GraphRouter / MIRT / NIRT / AvengersPro / CausalRouter；vLLM SR v0.2+ 规划中的 KNN/MLP/Elo/RouterDC/RLDrivenSelector |
| **输入特征** | 多数为 **query embedding + 模型侧表示**（模型 embedding 或模型特定 token）；RouteLLM MF 额外使用模型级偏置项 |
| **延迟量级** | RouteLLM：GPU 路由（MF / 分类器）与 CPU 路由（SW）分离部署；EquiRouter 每 query 复杂度 **O(d_q·D) + O(K·D) + O(K·cost(g_θ))**，**对候选数 K 线性**，「相对调用 LLM 开销可忽略」[已确认] |
| **训练成本** | RouteLLM：偏好数据 + 增强（见上）。EquiRouter：**学习 query-dependent model rankings**（而非标量分）→ 这正是修掉 routing collapse 的关键设计 [已确认] |
| **失效模式** | ① **objective–decision mismatch**：训练标量分、决策却依赖离散比较，微小误差翻转排序 [已确认] ② **routing collapse**：预算放宽即饱和到最强模型（EquiRouter 场景下 GPT-4 调用率迅速趋近 100%）[已确认] ③ **等价效用下的强模型偏好**：不同价位模型效用等价时仍系统性选贵者 [已确认] ④ **与模型版本强耦合**：训练绑定具体模型对，换版本需重校准 [推断，依据 RouteLLM 的「同路由器换模型对仍有效」是特性也是脆弱点] |

### C. Embedding 相似度（Semantic similarity）

| 项 | 内容 |
|---|---|
| **代表** | **aurelio-labs/semantic-router**（本派代表，仍活跃）；vLLM SR 的 **embedding signal**；Parity Layer 的并行候选盲评（变体） |
| **输入特征** | query 向量 vs **预编码的路由示例/参考 prompt** 的余弦相似度 |
| **延迟量级** | 本地小 embedding 模型 **~5–15 ms** 量级，零 LLM API 成本 [单一来源，二手技术综述（alivedise / iotdigitaltwinplm）；**未从 aurelio 官方 README 核实具体数字**] |
| **训练成本** | **零训练成本**——路由示例由人写/策展。这是它最大的优势，也是它最大的隐性成本 |
| **失效模式** | ① **参考 prompt 策展即整个工程**：新增意图要人工加示例，**没人给这份工作量做预算** [单一来源] ② **示例质量决定天花板**：意图边界模糊时相似度分类出错 ③ **易与规则/缓存混淆**：缓存感知路由会「为了缓存而故意不路由」（Manifest 原话：*the router will do its job by, ironically, not doing it*）[已确认] |

### D. 级联与投机执行（Cascade / Speculative fan-out）

| 项 | 内容 |
|---|---|
| **代表** | **FrugalGPT**（原始 cascade）；RouterBench 里的 cascade（含 judge 错误率注入实验）；**Tokenless** 的反向投机执行（并行 fan-out + 取消落后者）；**Martian Ship** 的「runtime execution search」（可混合 models/tools/harnesses/**cascades**/ensembles） |
| **输入特征** | prompt + **（已生成的）模型输出**（cascade 需要）；Tokenless/Ship 还需要**推理轨迹 / 执行过程信号** |
| **延迟量级** | **1–2× 调用的延迟倍数，p99 无界**（cascade 的 escalation 路径没有上界，除非显式封顶）；Tokenless 的 fan-out 取消窗口推测 **~100–200 ms** [单一来源]；Ship 以 SLO/SLA 承诺换取风险转移 [厂商自报] |
| **训练成本** | FrugalGPT 需**学习组合**（cascade 的顺序与组合）；Tokenless 宣称其核心技巧「在 NeurIPS 投稿季恢复期想出来的，简单想法却很快打到 SOTA」，但**阈值逻辑未公开** [单一来源] |
| **失效模式** | ① **judge 错误率是硬门槛**：RouterBench 实验中，**judge 零错误时 cascade 的 AIQ 全面优于 Zero Router（MMLU 0.901 vs 0.763、MBPP 0.862 vs 0.660、GSM8K 0.680 vs 0.628）；但错误率 >0.1 后迅速恶化，>0.2 时基本失效** [已确认] ② **延迟方差**：交互式场景不适配 ③ **缓存击穿**：多模型轮流调用会打散前缀缓存（Tokenless 明确把「切换模型不破坏缓存」作为工程要点）[已确认] ④ **计费语义复杂**：fan-out 期间被取消模型的 token 是否计费，各家口径不一（Tokenless 称只对赢家计费）[厂商自报] |

---

## 7. 关键数字总表

| 数字 | 指标 | 测量口径 | 类型 |
|---|---|---|---|
| 85% / 45% / 35% | 成本降低 | RouteLLM，MT-Bench / MMLU / GSM8K，vs 始终用 GPT-4，保留 95% GPT-4 性能 | 学术（ICLR 2025） |
| 26% → 14% | GPT-4 调用占比 | RouteLLM MF router，Arena-only vs +LLM-judge 增强，MT-Bench | 学术 |
| 48% / 75% | 相对 random 基线的节省 | 同上 | 学术 |
| 54% | GPT-4 调用占比 | RouteLLM causal LLM router，MMLU + ~1500 条 golden label 增强 | 学术 |
| 40%+ | 比 Martian / Unify 更便宜 | RouteLLM Fig 6，MT-Bench，gpt-4-turbo-2024-04-09 vs llama-2-70b / mixtral-8x7b | 学术 |
| 0.4% | 最贵路由器的额外成本占 GPT-4 生成成本比 | RouteLLM 表 7 | 学术（单一来源转述） |
| 98% | 成本降低（匹配 GPT-4 性能） | FrugalGPT cascade，GPT-4 时代模型池 | 学术 |
| +4% | 同成本下准确率提升（vs GPT-4） | FrugalGPT | 学术 |
| 405,467 | 推理结果条数 | RouterBench，11 模型 × 8 数据集 | 学术 |
| 0.901 / 0.862 / 0.680 vs 0.763 / 0.660 / 0.628 | AIQ（cascade @ judge 零错 vs Zero Router） | RouterBench，MMLU / MBPP / GSM8K | 学术 |
| >0.1 / >0.2 | cascade 失效的 judge 错误率阈值 | RouterBench | 学术 |
| 17% | EquiRouter 在 GPT-4 级性能下再降的成本 | vs 最强先前 router，RouterBench | 学术 |
| 27 / 19.2% / 20.4% / 29.7% / 112% | Meta 私测变体数 / Google / OpenAI Arena 数据份额 / 83 个开源模型合计份额 / 额外数据带来的相对提升 | The Leaderboard Illusion，~2M battles、243 模型、42 provider | 学术 |
| 205 / 47 | 无通知移除 vs 正式 deprecate 的模型数 | 同上 | 学术（表格数字为二手转述） |
| 8,400 / 9 / 44 / 27 | RouterArena query 数 / 领域 / 类别 / 被测 router 数 | 23 个既有数据集 + Bloom 难度标注 | 学术（单一来源） |
| 77% / 5× | MIRT-BERT 达到的 oracle 准确率比例 / 其成本倍数 | RouterArena | 学术（单一来源） |
| 60–67% | 最便宜且最准确一簇的原始准确率 | RouterArena（Azure-Router / MIRT-BERT / NIRT-BERT） | 学术（单一来源） |
| 290 / 2,610 / 3-of-4 | 冻结任务数 / 锁定候选结果数 / 输出恒定档位的 router 数 | arXiv 2608.14641，RouterBench + BFCL v4 + tau2-bench + WebArena | 学术 |
| 0.003 / 5pp | Always-Mid 与 Aurelio 的差距 / vLLM SR 等价成立的边界 | 同上 | 学术 |
| +10.2pp / −47.1% / −48.5% | MMLU-Pro 准确率 / 延迟 / token | arXiv 2510.08731，「是否开 reasoning」路由，vs 全量 reasoning | 学术 |
| ≤30% | 成本降低 | AWS Bedrock Intelligent Prompt Routing，同族双模型，**无公开方法学** | **厂商自报** |
| 50% | 每请求成本保证降幅 | Martian Ship（Thesean），质量 SLA | **厂商自报** |
| $0.05 / M tokens | 路由费 | Not Diamond PAYG | 已确认（官方定价页快照） |
| 10–100 ms | 路由延迟 | Not Diamond 官方 FAQ（旧定价页） | 已确认（单一来源口径） |
| 25% | 官网默认假设下的节省 | Not Diamond 官网计算器默认参数 | **厂商自报** |
| 39% | 平均准确率提升 | Rootly 客户证言（Not Diamond 官网） | **厂商自报** |
| 34% / 42% | 混合节省 / 改道比例 | Tokenless 官网计算器（$40k/月 → $26k/月） | **厂商自报** |
| −57% | 相对最便宜方案的每任务成本差 | Tokenless 官网，TerminalBench 2.1 | **厂商自报** |
| 30–60% | 合理期待区间 | Parity Layer 的行业定位（明确排除 coding agent） | **厂商自报** |
| 75–90% | 缓存读取相对未缓存输入的价格优势 | Manifest 博客 | **厂商自报**（AWS 另有「prompt caching 成本降 ≤90%、延迟降 ≤85%」官方口径） |
| 7,000 / 4 个月 | Manifest 路由功能的观察样本 | Manifest 博客 | 已确认（厂商一手） |
| 6,539 / 1,155 | vLLM SR stars / forks | GitHub API，2026-11-27 | 已确认 |
| 5,739 / 460；2024-08-10 | RouteLLM stars / forks；最后 push | GitHub API，2026-11-27 | 已确认 |
| 4,050 | aurelio semantic-router stars | GitHub API，2026-11-27 | 已确认 |
| 261 | anyscale/llm-router stars（最后 push 2024-07-19） | GitHub API，2026-11-27 | 已确认 |
| 982 / 130 / 107 | vLLM SR v0.4 自 Themis 以来的 commits / contributors / 首次贡献者 | GitHub Releases v0.4.0 | 厂商自报（项目官方） |
| 600+ / 300+ / 50+ | Iris 自述的 PR / Issue / 贡献者 | vLLM 官方发布文 | 厂商自报 |

---

## 8. 信息缺口（检索过但无法确认 / 重要但查不到）

1. **Manifest 博客的精确发布日**：一手页面**不含日期元数据**；Manifest 博客列表条目显示 **Jul 31, 2026**，而第三方镜像记为 2026-07-30。→ 取 **2026-07-30/31**。
2. **Martian 的「router 与 pricing 页面 404」的具体时点与范围**：我**直接抓取了 withmartian.com 首页**并确认其为研究实验室宣言（这部分 [已确认]），但「router 站点不可达、文档 404、2026-08-12」这组细节**只来自两个竞品方**（TrustedRouter、rightmodeler）与一份竞品市场地图（Standard Compute），**无法用 Martian 官方渠道交叉验证** → 标 [单一来源]。
3. **Martian 的当前估值与最新一轮融资**：「2026 年 4 月接近 $1.3B」仅出自一个 wiki 型二手源，未交叉验证；Accenture 投资（2024-09）与 $9M seed（2023-11）为 [已确认]。**2026 年是否仍有新融资** → [信息缺失]。
4. **Unify 的开源仓库具体归档状态**：GitHub `U
</task_output>