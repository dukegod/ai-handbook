---
title: 模型路由行业深度调研
description: 模型路由（Model Routing）的七层技术地图、2026 年格局变化、独立评测的反面证据与企业侧落地路径——四个子主题的总纲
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
    - name: paperclipai/paperclip GitHub 仓库
      url: https://github.com/paperclipai/paperclip
      accessedAt: 2026-11-27
---

# 模型路由行业深度调研

> **TL;DR**：「模型路由」是七门被混用的生意，核心误解在于**把「人决定用哪个工具」和「系统决定用哪个模型」当成同一件事**。前者（编排层）正在洗牌，后者的独立商业形态（语义路由）正在退潮，而真正大规模落地的是「按任务类型分配模型」这种规则式实现。

⏱ 预计阅读时间：8 分钟（本页为总纲，四个子主题另有约 40 分钟）

## 你能在这里学到

- 七层技术地图：编排、语义、切换、接入、服务、实例、记忆各自决定什么
- 三种同名不同义的「路由」：聚合路由、语义路由、多 harness 编排
- 2026 年这一层发生了什么：谁在被收购、谁在自砍、谁已经死了
- 独立评测给出的现实收益，与厂商口径差了一个量级
- 每个子主题的边界与推荐读法

## 前置知识

- 了解 [模型选型指南](/ai-trends/model-selection/model-selection-guide) 的基本框架即可，本文不重复讲怎么挑单个模型
- 不需要读过任何路由相关论文，关键定义本文都会给
- 术语不熟可查 [术语表](/contributing/glossary)

---

## 一、四个子主题

| 子主题 | 讲什么 | 读它如果你 |
| --- | --- | --- |
| **[编排层：Top 5 深潜](./model-routing/orchestration)** | Orca / paperclip / ruflo / T3 Code / Multica 的定位、核心抽象、协议、模型分配机制；已死产品与教训；六种模型分配决策依据 | 关心「人怎么指挥多个 agent」「工作台怎么选型」 |
| **[语义路由与 provider 切换](./model-routing/routing)** | 五组受控独立评测的反面证据、五类路由算法、agent 本地侧的现成实现（Claude Code Router 等）、RouteLLM 冻结警示 | 关心「按请求自动选模型到底有没有用」 |
| **[网关层与供应链](./model-routing/gateways)** | Top 5 网关对比、路由深度 L0–L5 分级、LiteLLM 两次投毒的完整根因链与六条硬规则 | 关心「接入治理怎么做」「会不会被供应链打穿」 |
| **[选型与落地路径](./model-routing/adoption)** | 五步落地顺序（不要跳步）、自建/买/别自建判断表、多 agent 的量化判据 | 要把结论落成内部平台的方案 |

---

## 二、七层地图：先把「路由」拆开

```mermaid
flowchart TB
  subgraph OFF["请求路径之外 · 人做主 · 任务/会话级"]
    O["编排层 · 选哪个 harness<br/>Orca · paperclip · ruflo<br/>T3 Code · Multica"]
  end
  subgraph ON["请求路径上 · 系统做主 · 逐请求"]
    S["语义层 · 选哪个模型<br/>Cursor Router · vLLM SR<br/>Not Diamond · Ramp"]
    X["切换层 · agent 本地换 provider<br/>Claude Code Router · cc-switch<br/>CLIProxyAPI"]
    A["接入层 · 选哪个供应商<br/>OpenRouter · LiteLLM<br/>Bifrost · Portkey"]
    V["服务层 · 打成标准端点<br/>NVIDIA NIM · vLLM<br/>SGLang · TensorRT-LLM"]
    I["实例层 · 选哪个副本<br/>Dynamo · llm-d<br/>AIBrix · Mooncake"]
    M["记忆层 · KV cache 放哪<br/>LMCache · Mooncake Store"]
  end
  OFF -.->|"人发起调用<br/>agent 内部再各自选模型"| ON
  S --> X --> A --> V --> I
  M -.->|"缓存挂在哪个副本<br/>决定该副本是否最优"| I
```

| 层 | 决定什么 | 谁在这一层 | 2026 状态 |
| --- | --- | --- | --- |
| **编排层** | 选哪个 harness | Orca、paperclip、ruflo、T3 Code、Multica | 洗牌中，大量产品死亡 |
| **语义层** | 用哪个模型 | Cursor Router、vLLM Semantic Router、阿里云智能路由、Not Diamond、Ramp Router | 活跃但退潮 |
| **切换层** | agent 本地换哪个 provider | Claude Code Router、cc-switch、CLIProxyAPI | **规模最大的一层** |
| **接入层** | 用哪个供应商 | OpenRouter、LiteLLM、Bifrost、Portkey、Cloudflare / Vercel | 赢麻了 |
| **服务层** | 把模型打成标准端点 | NVIDIA NIM、vLLM、SGLang、TensorRT-LLM | 基础设施化 |
| **实例层** | 用哪个副本 | NVIDIA Dynamo、llm-d、AIBrix、Mooncake Conductor | 生态收敛中 |
| **记忆层** | KV cache 放哪 | LMCache、Mooncake Store、SGLang HiCache | **不是路由器** |

**记忆层值得单说**：LMCache / Mooncake 是把 KV cache 从 GPU 显存卸载到 CPU、磁盘或远端池的**存储层**，本身不做副本选择。但它决定了实例层的选择空间——**缓存挂在哪个副本上，直接决定该副本对某条请求是不是最优**。

**关键事实：跨层信号没有打通。** 语义层（任务难度）拿不到记忆层的缓存位置，也拿不到实例层的实时负载；接入层不知道 GPU 在烧什么；实例层不知道这个请求值多少钱。相邻层确有跨界产品——NVIDIA 横跨服务层 + 实例层，vLLM Semantic Router 自称「模型与算力的可编程决策层」，Bifrost 在接入层里带了复杂度路由——但真正需要跨的是「**语义 ↔ 记忆 / 实例**」这一刀，目前没有一家做到。

---

## 三、三种同名不同义的「路由」

```mermaid
flowchart LR
  A1["聚合路由<br/>同一模型换供应商<br/>OpenRouter"] --> C1["赢麻了<br/>模型会越来越多，需要一扇大门"]
  A2["语义路由<br/>每请求换模型<br/>Cursor Router · vLLM SR"] --> C2["退潮<br/>价差被实验室抹平"]
  A3["多 harness 编排<br/>人决定用哪个 agent<br/>Orca · T3 Code"] --> C3["洗牌中<br/>判断力留在人手里"]
```

| 维度 | A · 多 harness 编排 | B · 多模型路由 |
| --- | --- | --- |
| 决策主体 | 人（偶尔由 coordinator agent 派发） | 系统（分类器 / 规则 / 策略引擎） |
| 决策粒度 | 一次任务 / 一个 session / 一个 worktree | 单个请求 |
| 可解释性 | 高——人知道自己在用什么 | 低——Cursor Router 默认**隐藏**实际命中的模型 |
| 失败可复现 | 高——同 harness 同模型，行为可复现 | 低——同输入可能命中不同模型 |
| 缓存行为 | 不受影响 | **直接受影响**——切模型使 prompt cache 失效 |
| 评估方式 | 对同一 harness 建评测集即可 | 必须先固定路由策略 + 记录路由决策 |
| 是否降低单请求成本 | **不降低**，并行反而放大 | 目标是降低，但收益口径分歧极大 |

「聚合」与「语义」听上去一样，经济学上却是**相反**的赌注：前者赌「模型会越来越多，需要一扇统一大门」，后者赌「模型之间的价差会一直大到能赚」。2026 年的结果是前者赢、后者输。

---

## 四、2026 格局：一年之内三次洗牌

| 时间 | 事件 | 影响 |
| --- | --- | --- |
| 2026-03-03 | Mintlify 收购 Helicone，转入维护模式 | 观测性市场出现空缺 |
| 2026-03-24 | LiteLLM 供应链攻击 | 网关成为高价值攻击目标 |
| 2026-04-10 | bloop 关停，Vibe Kanban 转社区维护 | 编排层第一次「公司倒闭、代码留下」 |
| 2026-04-30 → 05-29 | Palo Alto Networks 收购 Portkey | 路由被打包进「AI 运行时安全控制平面」 |
| 2026-05-26 | OpenRouter $113M Series B，估值约 13 亿美元 | 周处理量 25 万亿 tokens，半年内 5 倍 |
| 2026-06 | Manifest 废弃路由器 | 仅运行 3 个月 |
| 2026-07-22 | Cursor Router 发布 | 请求级路由成为 coding agent 标配 |
| 2026-08-19 | Stripe 宣布收购 OpenRouter | 中立层成为支付巨头战略资产 |
| 2026-09-01 | Manifest 彻底关停路由器 | 公开实证「省下的钱在别处还回去」 |
| 2026-10-11 | OpenRouter 交割完成 | 从 WSJ 独家到交割历时约 10 周 |
| 2026-10-21 | LiteLLM 第二次被投毒 | 基础设施入侵，签名有效也不代表安全 |
| 2026-11 起 | Conductor 加入 Meta 并停止服务 | 编排层第一个被巨头收走的头部产品 |

**读法：省钱工具在被收购，省钱算法在被关停，干活的工作台在被疯狂复制。** 但工作台这一层也在洗牌——Conductor 被 Meta 收购后关停、Vibe Kanban 的公司倒闭、Crystal 弃用换闭源继任者。**这一层的规律是「大鱼吃小鱼 + 大量死亡」，不是「百花齐放」。**

---

## 五、四个核心判断

### 判断 1：你的直觉成立，但层次要分清

「不同任务用不同模型」在 2026 年已是行业标配（Cursor 的 Router 是 Teams / Enterprise 默认功能），不是需要论证的观念。**但它被实现的路径主要是规则式的，不是分类器式的。**

### 判断 2：请求级自动路由作为独立商业形态正在退潮

Manifest 上线 3 个月后废弃、9 月 1 日彻底关停；Martian 官网首页已换成可解释性研究实验室宣言、路由入口全部撤掉；开源旗舰 RouteLLM 最后一次提交停在 2024-08-10；Not Diamond 从「通用模型路由」转向 coding agent 专用。

### 判断 3：独立评测给出的现实收益，比厂商口径低一个量级

厂商说省 30%–60%，独立评测说约 25%，而且更狠的发现是：**4 个被测 router 里有 3 个输出恒定或近似恒定的档位分配**——它们实质上就是固定 tier。详见 [语义路由与 provider 切换](./model-routing/routing)。

### 判断 4：多 agent 编排的成本代价是真实的

Anthropic 官方：agent 比对话耗约 4× token，多 agent 系统耗约 15× token；且明确指出**大多数编码任务可并行的部分比研究任务少得多**。学术界进一步量化：多 agent 相对单 agent 的平均增益是 **−0.3%**。

---

## 参考

- [Stripe Newsroom · Stripe 同意收购 OpenRouter](https://stripe.com/newsroom/news/stripe-agrees-to-acquire-openrouter)（访问于 2026-11-27）
- [Manifest · Everyone is building LLM routers, we deprecated ours](https://manifest.build/blog/why-we-deprecated-our-llm-router/)（访问于 2026-11-27）
- [Anthropic · How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)（访问于 2026-11-27）
- [Cursor · Introducing Cursor Router](https://cursor.com/blog/router)（访问于 2026-11-27）

## 下一步

- 想知道「人怎么指挥多个 agent」 → [编排层：Top 5 深潜](./model-routing/orchestration)
- 想知道「按请求自动选模型到底有没有用」 → [语义路由与 provider 切换](./model-routing/routing)
- 要落成内部平台的方案 → [选型与落地路径](./model-routing/adoption)

## 如果你想

- 理解工具调用层的协议基础 → [什么是 MCP](/claude-code/mcp/what-is-mcp)
- 看编码 Agent 本身怎么配置模型 → [Claude Code 模型选型与配置](/claude-code/basics/model-selection)
- 理解 Agent 平台要承载什么 → [AI 研发体系总览](/ai-harness/)
