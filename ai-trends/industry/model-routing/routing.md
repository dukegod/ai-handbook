---
title: 语义路由与 provider 切换
description: 请求级自动选模型的五组受控独立评测反面证据、五类路由算法、agent 本地侧的现成实现，以及 RouteLLM 冻结两年留下的警示
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-12-14
verifiedWith:
  sources:
    - name: Task- and Session-Level Model Routing（arXiv 2608.14641）
      url: https://arxiv.org/abs/2608.14641
      accessedAt: 2026-11-27
    - name: RouterArena（arXiv 2510.00202，ICLR 2026）
      url: https://arxiv.org/abs/2510.00202
      accessedAt: 2026-11-27
    - name: LLMRouterBench（arXiv 2601.07206）
      url: https://arxiv.org/abs/2601.07206
      accessedAt: 2026-11-27
    - name: When LLM Routers Overpay（arXiv 2602.03478）
      url: https://arxiv.org/abs/2602.03478
      accessedAt: 2026-11-27
    - name: How Robust Are Router-LLMs?（arXiv 2504.07113）
      url: https://arxiv.org/abs/2504.07113
      accessedAt: 2026-11-27
---

# 语义路由与 provider 切换

> **TL;DR**：请求级自动选模型的**独立评测结论比厂商口径低一个量级**，且最致命的发现是——**很多「路由器」实质上就是固定 tier**。但与此同时，「按任务类型分配模型」在 agent 侧已经以规则式实现大规模落地。两条路的答案其实是同一个：**先用规则，不要先上分类器。**

⏱ 预计阅读时间：11 分钟

## 你能在这里学到

- 五组受控独立评测分别测出了什么，结论为何比厂商口径狠
- 五类路由算法的输入特征、代价与典型失效模式
- agent 本地侧的现成实现：Claude Code Router 等如何按请求类型分配模型
- RouteLLM 冻结两年留下的警示，以及学术源头数字的正确口径

## 前置知识

- 先读 [模型路由行业深度调研](../model-routing) 的「七层地图」，理解语义层与切换层的位置
- 建议先读 [编排层：Top 5 深潜](./orchestration) 的「六种决策依据」，本篇是对其中第 ③ 种（学习式分类器）的反驳与补充

---

## 一、这一层在 2026 年的状态

**「学习式语义路由」作为一个独立商业品类，在 2026 年基本不存在了。**

| 事件 | 说明 |
| --- | --- |
| Manifest 自己的路由器下线 | 2026-03 上线、06 废弃、09-01 关停。基于 7000 个云用户、4 个月真实流量 |
| Martian 转型 | 官网首页已换成可解释性研究实验室宣言，路由产品入口全部撤掉 |
| RouteLLM 冻结 | 开源旗舰最后一次提交停在 2024-08-10 |
| Not Diamond 转向 | 从「通用模型路由」彻底转为 coding agent 专用 |
| Unify 退场 | 路由仓库归档，转向 agent 持续学习 |

**但存活且活跃的 OSS 项目只有一个**：vLLM Semantic Router（`vllm-project/semantic-router`，6,539★，Apache-2.0，Go，2026-11-27 仍在提交）。

---

## 二、五组受控独立评测

这是理解「85% 从何而来」以及「它能不能信」的另一半。

| 评测 | 规模 | 核心结论 |
| --- | --- | --- |
| **Task- & Session-Level Model Routing**<br>（arXiv 2608.14641） | 290 冻结任务 × 2,610 锁定结果矩阵 × 4 router × 4 benchmark | **3 个 router 输出恒定或近似恒定的档位分配**；Always-Mid 与最佳打平；唯一有实质变化的 vLLM SR 在四个 benchmark 上都没有最高成功率 |
| **RouterArena**<br>（arXiv 2510.00202，ICLR 2026） | 8,400 query / 9 领域 / 44 类别，27 个 router | **无一在所有指标第一**；最接近 oracle 的 MIRT-BERT 只达 oracle 约 77% 准确率，却花 oracle 约 5 倍成本 |
| **LLMRouterBench**<br>（arXiv 2601.07206） | 21 数据集 / 33 模型 / 40 万+ 实例 | 许多方法表现相近；**若干近期方法（含商业路由器）无法稳定胜过简单基线**；与 Oracle 差距主要来自 model-recall failures |
| **When LLM Routers Overpay**<br>（arXiv 2602.03478） | RouterBench 全量 + 预算扫描 | **routing collapse**：预算放宽时 router 反而系统性选最强最贵的模型，GPT-4 调用率饱和到接近 100% |
| **How Robust Are Router-LLMs?**<br>（arXiv 2504.07113） | 3 个偏好学习 router + 2 个商业 router | BERT router 把所有 coding / math query 都发给最强 LLM；**把 jailbreak 请求路由到更弱的模型** |

### 2.1 三条最致命的发现

**① 很多「路由器」只是常量策略的复杂包装。**
在 290 个冻结任务上，4 个被测 router 里有 3 个输出的档位分配几乎不变；唯一有实质随内容变化的 vLLM Semantic Router，**在四个 benchmark 上都没有最高的观测成功率**，且任务级优越性检验**未能检出它相对「按份额匹配的盲分配」的优势**。

**② 所有 router 共享同一个失效模式：对冲贵模型。**
RouterArena 测遍 27 个 router 后发现，**即使便宜模型本可正确作答，它们仍倾向于选贵模型**。这不是某个产品的实现缺陷，是当前路由范式的系统性问题。

**③ 原因被定位到训练目标本身。**
*objective–decision mismatch*——router 被训练来预测**标量性能分**，而路由决策本质上是对候选模型做**离散比较**；小的预测误差就会翻转相对排序，触发次优选择。解法 EquiRouter 用成对排序损失直接学 query-dependent 的模型排序，在 RouterBench 上于 GPT-4 级性能下再降约 17% 成本。

### 2.2 一个被普遍忽略的安全警告

*How Robust Are Router-LLMs?* 发现难度分类器会**把 jailbreak（越狱）请求路由到更弱的模型**——难度分级在无意中承担了安全分级语义，反向抬高安全风险。

这条对当下流行架构是直接警告：**vLLM Semantic Router 正是把 domain / complexity / jailbreak / pii / language / context / keyword 七类信号交给同一个决策层**。「这个请求难不难」和「这个请求安不安全」是两个正交维度，合并训练时容易互相污染。

> **给内部平台的直接动作**：安全判定（越狱 / PII / 注入检测）必须与难度分级**走不同的模型和不同的训练数据**，不要图省事合成一个。

### 2.3 训练信号本身可能是有偏的

**The Leaderboard Illusion**（arXiv 2504.20879，NeurIPS 2025 Datasets & Benchmarks Track）审计了约 200 万场 Arena 战斗、243 个模型、42 个 provider：

- Google 获得约 **19.2%**、OpenAI 约 **20.4%** 的全部 Arena 数据，而 **83 个开源权重模型合计只有约 29.7%**
- 243 个公开模型中 **205 个被无通知移除**，官方正式 deprecate 的只有 47 个
- 训练预算固定时，把 Arena 训练数据占比从 0% 提到 70%，Llama-3.1-8B-Instruct 在 ArenaHard 上胜率从 23.5% 升到 49.9%，**而独立知识基准准确率毫无提升**

RouteLLM 的训练信号正来自 Arena 偏好数据，所以它的 router 学到的是「Arena 分布上的难度偏好」。**论文证明的「router 会泛化到新模型对」，不等于「会泛化到新任务分布」。**

### 2.4 一条必须写进评测规范的要求

上述论文一致提出：**固定 tier 基线（Always-Cheap / Always-Mid / Always-Strong）与所选档位分布，必须作为路由器评测的必要对照。**

意思是——如果你的路由策略把 60% 流量打到便宜模型，而一个「永远用中间档」的静态策略也能达到同样效果，那么这套路由**没有产生任何任务级价值**，它只是换了一种方式表达常量分配。

---

## 三、五类路由算法

| 类型 | 输入特征 | 决策延迟 | 训练成本 | 典型失效模式 |
| --- | --- | --- | --- | --- |
| **规则式** | 意图标签、长度、租户、预算 | < 1 ms | 零 | 规则写不全；模型迭代后规则腐化 |
| **分类器式** | query、context、复杂度、领域 | 10–40 ms | 需标注样本 | 训练分布与线上漂移；**难度不可从 prompt 推断** |
| **学习式** | 偏好对 / 胜负率 | 20–100 ms | 高（需偏好数据） | 对模型版本高度敏感，模型换代即失效 |
| **Embedding 相似度** | 向量距离 + 预设意图簇 | 5–20 ms | 低（聚类即可） | 边界样本漂移；可解释但表达力有限 |
| **级联 / 投机执行** | 先便宜模型，判不过再升级 | 2× 延迟 | 中（需判别器） | 最坏情况成本翻倍；需精确保存上下文 |

---

## 四、agent 本地侧的现成实现：切换层

这一层跑在 **agent 进程与模型供应商之间**，是开发者本地侧的代理。**它是「按任务类型分配模型」真正被大规模使用的地方。**

| 项目 | Stars | 最后提交 | 协议 | 定位 |
| --- | --- | --- | --- | --- |
| **cc-switch**<br>`farion1231/cc-switch` | **157,534** | 2026-11-27 | MIT | 跨平台桌面 provider 管理器：Claude Code / Codex / OpenCode / DeepSeek Harness / Kimi Code / Grok 一键切换 |
| **CLIProxyAPI**<br>`router-for-me/CLIProxyAPI` | **59,575** | 2026-11-27 | MIT | 把 Antigravity / Codex / Claude Code / Grok Build / Devin **包装成 OpenAI 兼容 API** |
| **Claude Code Router**<br>`musistudio/claude-code-router` | **38,381** | 2026-11-21 | MIT | **本地模型网关 + 控制面**，按请求类型分配模型 |

### 4.1 Claude Code Router 的路由规则

它的 `Router` 配置块按**请求类型**分配模型，**这就是「决策依据 ② 任务类型规则」的现成开源实现**：

| 路由键 | 用途 |
| --- | --- |
| `default` | 常规编码 |
| `background` | 廉价快速的杂活（diff 摘要、分支命名、上下文压缩） |
| `think` | 推理密集型（规划） |
| `longContext` | 超过 `longContextThreshold`（默认 60,000 token）的长上下文 |
| `webSearch` / `image` | 联网搜索 / 图像（beta） |

每项值是 `provider,model` 形式，`/model` 命令可中途覆盖。**两个更值得抄的机制：**

- **子代理级路由**：prompt 开头嵌 `<CCR-SUBAGENT-MODEL>provider,model</CCR-SUBAGENT-MODEL>`，即可为子代理单独指定模型
- **自定义路由脚本**：写一个 JS 模块返回 `provider,model`，用 `CUSTOM_ROUTER_PATH` 指定——这是「规则路由」的**可编程形态**，不是黑盒分类器

### 4.2 这条路的代价

- **缓存与工具调用会退化**：prompt caching、native computer use、tool-use 严格性在 Anthropic 之外都打折
- **edit 格式是给 Claude 调的**：换模型后 diff 行号错、上下文缺失、hunk 格式错乱，agent 反复重试。解法是加一层独立的「快应用」模型做确定性合并（Morph Fast Apply 口径约 98% 准确率、10,500 tokens/s，`[厂商自报]`）
- **版本耦合**：路由依赖 Claude Code 的内部请求格式，CLI 升级可能静默打断路由 → **必须锁版本**

> **一个二手源已被一手数据推翻**：有站点称 Claude Code Router 已 EOL、2026-01-06 后停更、不兼容 Claude Code 2.x。GitHub API 实测 `pushed_at = 2026-11-21`，仓库未归档，v3.1.6 于 2026-11-21 发布。**以 API 为准，那条是过时快照。**

---

## 五、学术源头：数字的正确口径

### 5.1 RouteLLM（arXiv 2406.18665，ICLR 2025）

最常被引用的「85%」在这里——**必须连口径一起引用**：

| 数字 | 测量口径 |
| --- | --- |
| 成本降低 **85% / 45% / 35%** | 分别对应 **MT-Bench / MMLU / GSM8K**；对比对象是**始终只用 GPT-4**；同时**仍保留 GPT-4 的 95% 性能** |
| MT-Bench：MF router 仅用 **26% 的 GPT-4 调用**达 95% 性能 → 比 random router 基线便宜约 48% | **仅用 Arena 数据训练**；强模型 GPT-4 Turbo，弱模型 Mixtral 8x7B |
| MT-Bench：同一 router **14%** 的 GPT-4 调用 → 比 random 基线便宜 75% | 训练数据 = Arena + **LLM judge 增强** |
| MMLU：**所有 router 仅用 Arena 数据时接近随机水平**；加入约 1500 条 golden label（占训练数据 <2%）后，最好的 causal LLM router 需 **54% GPT-4 调用** | **MMLU 与 Arena 分布差异大，必须做域内增强才有可用信号** |

**迁移性**：不重训直接换成 Claude 3 Opus vs Llama 3 8B，性能与原模型对相当——说明学到的是「问题难度」而非「模型特征」。这是 RouteLLM 唯一真正重要的性质。

**现状**：`lm-sys/RouteLLM` 5,739★，Apache-2.0，**未归档但无人维护**，最后一次提交 2024-08-10（距核验日约 2 年 3 个月），43 个 issue 未关闭。

> **推论**：静止在 2024 年 GPT-4 时代论文数字上的产品已经是历史文物。要用 RouteLLM，只当**实现参考**，不当现成方案。

### 5.2 FrugalGPT（Stanford，arXiv 2305.05176，TMLR 2024）

级联的原始思路：先跑便宜模型，可靠性不足才升级。级联最多 **98%** 降本并匹配最佳单模型；论文测得最贵 / 最便宜 API 之间约 **150×** 价差。

### 5.3 vLLM Semantic Router —— 这一层唯一在高速演进的 OSS 项目

| 版本 | 代号 | 时间 | 关键 |
| --- | --- | --- | --- |
| 初始实验版 | — | 2025-09 | 14 个 MMLU 域类别的单维度分类 |
| **v0.1** | **Iris** | 2026-01-05 | Signal-Decision Driven Plugin Chain；6 类信号；Modular LoRA 把多分类基座开销从 O(n) 降到 **O(1) + O(n×ε)**；HaluGate 三阶段幻觉检测 |
| **v0.2** | **Athena** | 2026-03-10 | Responses API、Intelligent MCP Gateway、Semantic Chain for Fusion |
| **v0.3** | **Themis** | 2026-06-05 | 多模型编排、Agentic 路由、Redis / Valkey 状态后端 |
| **v0.4** | **Hermes** | 2026-09-27 | 自述 982 commits、130 contributors；发布 wheel / tarball + `candle-semantic-router` crate |

同期还发布了 **Decision 2.0 / 3.0、Vela 2.0** 等开放路由模型（2026-10，HuggingFace 下载量 143K+）。

---

## 六、结论：先用规则，再考虑分类器

1. **公开 benchmark 数字不能外推到生产。** 学术口径（RouteLLM 85%、FrugalGPT 98%）测于公开数据集与旧一代模型；厂商口径（Cursor 60%、Ramp 客户均值 40%）测于自家流量；独立评测口径（~25%）最接近真实生产。**做预算时用第三个数字。**
2. **先上规则路由 + 显式 opt-in。** 它可解释、可审计、保留缓存粘性、不需要标注数据。
3. **动态分类器的门票是三个前提**：≥ 数百条标注的真实生产请求、有线上反馈信号做 reward、**把切换模型导致的缓存失效成本计入节省口径**。缺一个，数字就不可信。
4. **评测必须带固定 tier 基线。** 否则「我们上了路由器，省了 30%」只是一句无法证伪的话。

---

## 参考

- [Task- and Session-Level Model Routing（arXiv 2608.14641）](https://arxiv.org/abs/2608.14641)（访问于 2026-11-27）
- [RouterArena（arXiv 2510.00202）](https://arxiv.org/abs/2510.00202)（访问于 2026-11-27）
- [LLMRouterBench（arXiv 2601.07206）](https://arxiv.org/abs/2601.07206)（访问于 2026-11-27）
- [When LLM Routers Overpay（arXiv 2602.03478）](https://arxiv.org/abs/2602.03478)（访问于 2026-11-27）
- [How Robust Are Router-LLMs?（arXiv 2504.07113）](https://arxiv.org/abs/2504.07113)（访问于 2026-11-27）
- [The Leaderboard Illusion（arXiv 2504.20879）](https://arxiv.org/abs/2504.20879)（访问于 2026-11-27）
- [RouteLLM（arXiv 2406.18665）与 lm-sys/RouteLLM](https://github.com/lm-sys/RouteLLM)（访问于 2026-11-27）
- [vLLM Semantic Router 官方文档](https://vllm-sr.ai/)（访问于 2026-11-27）
- [musistudio/claude-code-router](https://github.com/musistudio/claude-code-router)（访问于 2026-11-27）

## 下一步

- 想知道接入治理怎么做 → [网关层与供应链](./gateways)
- 要落成内部平台的方案 → [选型与落地路径](./adoption)

## 如果你想

- 理解编排层的六种决策依据 → [编排层：Top 5 深潜](./orchestration)
- 理解工具调用层的协议基础 → [什么是 MCP](/claude-code/mcp/what-is-mcp)
