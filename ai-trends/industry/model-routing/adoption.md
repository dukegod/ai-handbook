---
title: 选型与落地路径
description: 模型路由能力的企业侧五步落地顺序、自建/买/别自建判断表，以及多 agent 编排的量化判据与一条不能照抄的做法
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-14
verifiedWith:
  sources:
    - name: Anthropic · How we built our multi-agent research system
      url: https://www.anthropic.com/research/multi-agent-research-system
      accessedAt: 2026-11-27
    - name: Towards a Science of Scaling Agent Systems（arXiv 2512.08296v3）
      url: https://arxiv.org/abs/2512.08296
      accessedAt: 2026-11-27
    - name: Manifest Blog · Everyone is building LLM routers, we deprecated ours
      url: https://manifest.build/blog/why-we-deprecated-our-llm-router/
      accessedAt: 2026-11-27
    - name: vLLM Semantic Router 官方文档站
      url: https://vllm-sr.ai/
      accessedAt: 2026-11-27
---

# 选型与落地路径

> **TL;DR**：落地顺序不能跳——**先台账、再缓存与 fallback、再显式规则路由、然后评测闭环、最后才考虑动态分类器**。动态分类器有三条硬门槛（标注数据、线上反馈信号、缓存失效成本入账），缺一条，节省率就不可信。

⏱ 预计阅读时间：8 分钟

## 你能在这里学到

- 五步落地顺序，以及每一步为什么不能提前
- 哪些能力该自建、哪些该买、哪些绝对别自建
- 多 agent 编排的量化判据：什么时候不要上、上几个、错误放大多少
- 一条多 agent 编排最常见的反面做法

## 前置知识

- 读完 [模型路由行业深度调研](../model-routing) 的总纲
- 建议按需读 [编排层：Top 5 深潜](./orchestration) 与 [语义路由与 provider 切换](./routing)

---

## 一、五步落地顺序

### 第一步：建「模型能力台账」，而不是先建路由器

把在用的每个模型的输入 / 输出单价、缓存读写价、上下文上限、模态、工具调用能力、已知失效场景结构化。

这是后面所有决策的底座。vLLM Semantic Router 的 ModelCard、阿里云智能路由的候选集排除，都是同一件事。**没有台账，路由就是拍脑袋。**

### 第二步：先做缓存与显式 fallback，再谈路由

- **缓存读取比未缓存输入便宜 75%–90%**，且这是无争议的收益
- **fallback 解决可用性**，不需要预测任何东西
- 同时把**成本归因做到「团队 / 场景 / 模型」三级**，否则后面无法验证路由是否真的省钱

Manifest 的顺序判断是对的：**先缓存、再 fallback、最后才考虑动态路由。**

### 第三步：上显式规则路由 + 粘性

把「这个场景该用什么模型」写成可读的显式规则。会话内保持粘性，避免上下文在模型间来回搬。

**规则要版本化、可回滚、可解释**——每条路由决策都要能回答「为什么是这个模型」。

> **这一步可以零成本起步**：Claude Code 已内置同类机制——`opusplan` 别名在 plan 模式用 Opus、执行阶段自动切 Sonnet；subagent 定义里的 `model:` 字段可为每个角色单独钉死模型；`CLAUDE_CODE_SUBAGENT_MODEL` 可全局锁定。**抄思路即可，不必抄产品。**

### 第四步：建评测闭环（这是动态路由的唯一门票）

留出 100–500 条标注的生产请求，每次路由变更后重跑，对比「全量用最强模型」的基线。

**两个核心指标**：任务成功率（对应 Cursor 的 AFC）、成本 / 质量帕累托曲线。

**两个必须监控的项**：缓存命中率（切模型导致的缓存击穿会吃掉路由收益）、路由决策日志。

**三条必须加的对照基线**：Always-Cheap / Always-Mid / Always-Strong。

> **为什么必须加固定 tier 基线**：如果你的路由策略把 60% 流量打到便宜模型，而一个「永远用中间档」的静态策略也能达到同样效果，那么这套路由**没有产生任何任务级价值**。这条标准能把「我们上了路由器，省了 30%」这种自证式结论直接降级。

### 第五步：此时再考虑动态分类器，且必须显式 opt-in

| 要求 | 具体做法 |
| --- | --- |
| **显式 opt-in** | 请求里写明 `auto/<profile>` 才走路由，写了具体模型名就完全旁路（阿里云的做法；裸 `auto` 不被猜成默认策略） |
| **一次请求只做一次决策** | 不在 agent 工具链续接时重新判断 |
| **保留升级通道** | 给「便宜模型不够用」的请求一条显式升级路径，而不是让分类器承担所有判断 |
| **安全与难度分离** | **安全判定（越狱 / PII / 注入检测）必须与难度分级走不同的模型和不同的训练数据**——已有论文证明合并会导致越狱请求被路由到更弱的模型 |
| **灰度与回滚** | 按比例、按租户灰度；回滚阈值提前定好 |

---

## 二、自建 / 买 / 别自建

| 能力 | 判断 | 理由 |
| --- | --- | --- |
| **模型能力台账** | **必须自建** | 你们自己的业务知识，外部厂商替不了；也是一切路由决策的底座 |
| **评测闭环（成本 / 质量可归因）** | **必须自建，不可采购** | Cursor 用了 60 万+ 自有请求才拿到它的数字；通用分类器只能学通用偏好 |
| **路由规则（按角色 / 按任务类型）** | **自建** | 规则天然要求外生于模型、绑定在平台自己的角色定义上；采购路由器等于把角色语义外包 |
| **worktree / 沙箱隔离** | **自建**（成本最低） | 三个独立头部产品都把它当核心；直接用 `git worktree` 即可 |
| **技能 / Skill 复用层、任务队列** | **自建** | 三个独立产品印证这是通用件 |
| **网关（护栏 / 审计 / MCP 治理）** | **买或用现成** | 生态已经很卷，自研性价比低；但必须按 [网关层与供应链](./gateways) 做供应商准入 |
| **可观测性** | **买或用现成** | 市场已分化成三条路，没有一家同时具备强观测 + 独立网关 |
| **并行 worktree 管理的桌面 IDE** | **别自建** | 这是 IDE 工程（终端渲染、Chromium 嵌入、diff 视图），与平台目标无关；已有 MIT 免费实现 |
| **请求级自动路由分类器** | **现阶段别自建** | Manifest 7000 用户 4 个月实测判负；独立评测显示 4 个 router 里 3 个实质是固定 tier；Cursor / Ramp 的数字全是厂商自报且未经独立审计 |
| **多厂商模型接入（跨信任边界）** | **走内部网关** | 路由到外部厂商意味着 prompt 与代码出域；有产品默认保留输入输出与 tool calls 一年，这种做法在企业内部不可接受 |

---

## 三、多 agent 编排的量化判据

Anthropic 官方数据：agent 比普通对话耗约 **4×** token，多 agent 系统耗约 **15×** token。同时明确指出**大多数编码任务可并行的部分比研究任务少得多**，且 LLM agent 目前还不擅长实时协调与委派。

学术界（Kim et al., arXiv 2512.08296v3，260 组受控配置 × 6 benchmark × 5 架构 × 3 模型家族）给出更硬的判据：

| 问题 | 判据 |
| --- | --- |
| **该不该上多 agent？** | **单 agent 成功率 > 45% 时不要上**——能力饱和，多 agent 反而更差 |
| **该上几个？** | **3–4 个**；再多协调开销呈超线性（指数 1.724） |
| **错误放大多少？** | 独立式架构 **17.2×**，集中式 **4.4×**（单 agent 为 1.0×） |
| **token 效率差多少？** | 每千 token 完成任务数：单 agent 67 → 集中式 21 → 混合式 **14** |
| **什么场景值得？** | 能重度并行、信息超出单上下文窗口、需对接大量复杂工具、且**任务价值足够高** |
| **混合模型能力有效吗？** | 有效。论文明确写道：<em>「我们的异构性实验表明，策略性地混合模型能力可以提升效率。」</em>——这与 Anthropic 的「Opus 4 主 agent + Sonnet 4 subagent」实践互为印证 |

> **注意口径**：Anthropic 的 15× 是「多 agent 系统 vs 一次 chat」，**不是**「多 agent vs 单 agent」。单 agent 已是 chat 的约 4×，所以多 agent 相对单 agent 约 3.75×。写材料时混用这两个数会误导。

---

## 四、一条不能照抄的做法

Multica 为支持无人值守运行，给 Claude Code 传 `--permission-mode bypassPermissions`、给 Codex 传 `danger-full-access`——**agent 完全以 daemon 用户的操作系统权限运行，没有沙箱**。

这是「多 agent 编排」最容易出事的默认值。

**内部的 Agent 平台绝不能照抄**：编排层的便利性不能以牺牲隔离为代价。**worktree 隔离、容器沙箱、最小权限的工具凭据，这三样要默认开启，不能做成开关。**

---

## 五、给内部平台的一条整体建议

> **先做「角色绑定」，再做「任务类型规则」，最后才评估「请求级分类器」。**

理由链：

1. Anthropic 自己就是 ⑥+② 的实践者，且拿到 +90.2% 质量提升
2. Claude Code 的 `opusplan` 与 subagent `model:` 字段证明 ②⑥ 可以零成本实现
3. 学术侧给出量化判据：单 agent 成功率 >45% 别上多 agent；有效团队 3–4 个
4. 唯一公开的生产级反例（Manifest，7000 用户 4 个月）恰恰失败在「每请求动态分类」这一类；HN 共识是「路由用在固定角色 subagent 上才有效」
5. 任何自建路由器都要用**自有评测集 + 自有流量分布**验证

---

## 参考

- [Anthropic · How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)（访问于 2026-11-27）
- [Kim et al. · Towards a Science of Scaling Agent Systems（arXiv 2512.08296v3）](https://arxiv.org/abs/2512.08296)（访问于 2026-11-27）
- [Manifest · Everyone is building LLM routers, we deprecated ours](https://manifest.build/blog/why-we-deprecated-our-llm-router/)（访问于 2026-11-27）
- [Claude Code · Model configuration](https://code.claude.com/docs/en/model-config)（访问于 2026-11-27）
- [vLLM Semantic Router 官方文档](https://vllm-sr.ai/)（访问于 2026-11-27）

## 下一步

- 想深入某个子主题 → [编排层 Top 5](./orchestration) / [语义路由与 provider 切换](./routing) / [网关层与供应链](./gateways)
- 想了解 Agent 平台整体要承载什么 → [AI 研发体系总览](/ai-harness/)

## 如果你想

- 理解工具调用层的协议基础 → [什么是 MCP](/claude-code/mcp/what-is-mcp)
- 看编码 Agent 本身怎么配置模型 → [Claude Code 模型选型与配置](/claude-code/basics/model-selection)
