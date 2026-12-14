---
title: 'simplexai-labs/linger：本地 125B 当大脑，Agent 每晚改自己的判断规则'
description: 'simplexai-labs/linger 的深度解读——PolyStrata MoE 推理引擎让 125B 模型跑在 12 GB 显卡加 64 GB 内存上、Model Autopilot 的架构搜索、硬件与云端模型档位对照表、Another Me 每晚归档成 wiki 记忆、Dreaming 递归改写决策规则，以及 license 未识别与默认测试密码等风险'
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-11-30
---

# simplexai-labs/linger：本地 125B 当大脑，Agent 每晚改自己的判断规则

> **TL;DR**：5,451 star、504 fork，建仓 2026-11-10，存活 20 天，TypeScript，**license 为 `NOASSERTION`（GitHub 未能识别）**，最新 release **desktop-v0.1.12（2026-11-28）**，最近提交 2026-11-30，185 个 open issue，桌面版标注 Beta。

## 是什么

一个完全跑在你自己 PC 上的开源个人 Agent，宣传语是「跑在本地的 Claude 级大脑」。三条主线：**本地模型**、**主动做事**、**记得住**。

## 技术亮点

1. **PolyStrata MoE 推理引擎是核心。** 它把模型**最忙的 expert 留在 GPU，其余部分放 RAM 或 SSD**，从而让更大的模型用更小的显存跑起来：**125B 的 Qwen3.8-Flash-Next 在 12 GB 显卡 + 64 GB 内存上跑得动**。没有云账单，没有 token 费用。

2. **Model Autopilot 做了一次架构搜索。** README 说他们在实验室跑了 **49 个语言模型 × 2 个推理引擎 × 1 到 8 bit 量化 × 64K 到 256K 上下文窗口**，逐档在 NVIDIA 卡和 Mac 上测。安装器读你的 GPU、内存和带宽，只留至少 64K 上下文的，先选最聪明再选最快的，**并且答对了一个真问题才算装成功**。

3. **给出了一张硬件与云端模型的对照表**，这大概是第一份把「本地能跑什么」直接对齐「云端哪一档」的公开数据：

   | 硬件 | 推荐模型 | 对标 |
   | --- | --- | --- |
   | Mac 16 GB | Spark-X2.6-4B Q4_K_M | ≈ Gemini 2.5 Pro |
   | Mac 24 / 32 GB | Inkling 2 Mini UD-Q4_K_M | ≈ Claude Sonnet 4.6 |
   | Linux NVIDIA 12 GB + 32 GB | Inkling 2 Mini UD-Q3_K_XL | ≈ Claude Sonnet 4.6 |
   | Linux NVIDIA 24 GB + 64 GB | Qwen3.8-Flash-Next GSQ-RCO IQ2_XS | ≈ Claude Opus 4.6 |

4. **记忆靠 wiki 页，不靠向量库。** Another Me 每晚把邮件、聊天和会议归档成 wiki 页，**所有 Agent 都能搜**——「告诉一个 Agent，所有 Agent 都知道了」。

5. **Dreaming：每晚重写自己的决策规则。** 它读自己白天发的消息落地如何，然后改写第二天决策用的规则；**不重训练，学到的东西是一小串规则**。两种学习方式：隐式强化（你对某类事情连续拒绝两次，它就变成一条规则）和直接说明（说一次即可）。

6. **Agent teams 靠一份 `team.md`。** 需要多个 Agent 时，它把现有的叫上、缺的现建，然后写一份所有 Agent 都遵守的 `team.md`。

7. **后台委派与模型调度。** 长活交给后台副本，聊天不中断；所有 Agent、审批和后台任务共用本地模型，**你正在等的活先跑**。

## 后续发展建议

**「递归自改进」这一层既值得研究也值得警惕。** 它的好处是**可审计**——学到的东西就是明文规则串，能读能改，不涉及训练权重。但 README 只说它读自己消息的落地情况，**没有说用什么基线判断「这次改好了还是改差了」**。自改进如果没有对照基线，本质是把「更合我心意」当成了「更好」。**这是评估任何自改进 Agent 时必须追问的第一个问题。**

**本地模型这条路已经跨过了可用线。** 12 GB 显卡跑出 Claude Sonnet 级别的能力，意味着「必须用云端大模型」这个前提在个人场景下不再成立。对内部平台的意义更实在：**在信任边界内可以完全离线部署一整套 Agent**，这在数据不出域的要求下是硬需求，不是选项。

风险自己写在那儿：license 是 `NOASSERTION`；桌面版还在 Beta，Windows 安装包**未签名**（会触发 SmartScreen 警告）；**Docker Compose 默认用 `owner@linger.local` / `test1234` 登录**——这个默认值照抄到生产环境就是事故。厂商自标的性能对照表也需要第三方复现才能采信。

## 下一步

- 看模型接入层的另一种解法 → [magpie](./magpie.md)
- 看自带电脑 + 沙箱容器的个人 Agent → [nod](./nod.md)

## 如果你想

- 想看模型选型 → [模型选型决策树](../../model-selection/model-selection-guide.md)
- 想看工程范式 → [AI Native 方法论](../../../ai-harness/index.md)
