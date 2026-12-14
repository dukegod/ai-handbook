---
title: 'janestreet/agent_skills：12,317 star 换来的，是一篇 README'
description: 'Jane Street 开源 agent_skills 的深度解读——整个仓库只有 socratic-tutor 一个 skill，26 天拿下 12,317 star、仅 1 个 open issue、无 release、最近提交停在 2026-11-17；价值不在代码而在机构把可泛化的方法论单向输出、明确不接协作的边界'
audience: beginner
difficulty: 🟢
status: published
lastUpdated: 2026-11-30
---

# janestreet/agent_skills：12,317 star 换来的，是一篇 README

> **TL;DR**：12,317 star、848 fork，建仓 2026-11-03，存活 26 天，MIT，最近提交 **2026-11-17**，**只有 1 个 open issue，没有任何 release**。整个仓库**只有一个 skill**：`socratic-tutor`。它是 Jane Street 把内部在用的东西原样导出的一份分享。

## 是什么

仓库只有一句话的定位：「Agent skills from Jane Street」，每个 skill 是一个目录，里面放一个 `SKILL.md`。

目前目录里**只有一项**：

- **socratic-tutor** —— 把 LLM 变成一个严格的一对一私教，按苏格拉底方法教你任意主题。

## 技术亮点

1. **教学流程被拆成了明确的阶段。** README 里写得很具体：**先做诊断 → 给出 0 到 5 级技能图 → 一次只问一个问题 → 间隔复习 → 最终评估**。这是把「教」这件事做成了状态机，而不是一段提示词。

2. **协作姿态是明确写出来的，而且是单向的。** README 原话大意是：这些 skill 是从我们内部仓库导出的，我们每天都用；因为是想分享**我们觉得有用的东西**，所以**不寻求新的 skill，也不接受修改已有文本的 pull request**；如果你改造后更好用，**请留自己那份**。Issues 欢迎，但不保证都能处理。

3. **两种用法都给了。** 支持 `SKILL.md` 格式的编码 Agent：把目录复制到 skills 目录里，然后说「teach me X」；普通聊天机器人：把 `SKILL.md` 正文粘进 system prompt。

4. **还写了 prior art 声明。** 它指出用提问来教学就是苏格拉底方法，这套东西比 LLM 老得多，并声明自己的 skill 是内部写的、并非有意抄自其他实现。

## 后续发展建议

**这个仓库的价值是作为「机构怎么输出方法论」的最小样本。** 量化机构愿意开源的是**可泛化的流程**——教学法，不是交易策略。边界画得很清楚，这对企业内部平台其实更有参考价值：**能公开的应该是流程与方法，不是业务数据与策略。**

但必须看清楚它是什么：12,317 star 换来的是一篇 README 的内容密度。**26 天、1 个 issue、无 release、最近提交停在 11-17**——它不是一个在维护的项目，是一个**在传播的观点**。社区一定会拿它当模板 fork，star 会继续涨，但那 12,317 并不代表成熟度。选型时**别把 star 当成熟度信号**。

值得和 W47 的 `addyosmani/agent-skills` 对照：同样是 skill 仓库，一个是 25+ skill 的**开放协作平台**，一个是**单向输出**且明确不接协作。评估任何 skill 生态项目，第一件事是分清它属于哪种形态——前者要看 issue 与 PR 活跃度，后者要看观点是否成立。

## 下一步

- 看官方如何做 skill 分发 → [obsidianmd/obsidian-skills](./obsidian-skills.md)
- 看一个真有工程深度的 skill 项目 → [rust-anything](./rust-anything.md)

## 如果你想

- 想看 Agent 工程范式 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
