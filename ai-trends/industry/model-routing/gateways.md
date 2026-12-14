---
title: 网关层与供应链
description: Top 5 AI 网关对比、路由深度 L0–L5 分级、LiteLLM 一年内两次供应链投毒的完整根因链，以及给使用者的六条硬规则
audience: advanced
difficulty: 🔴
status: published
lastUpdated: 2026-12-14
verifiedWith:
  sources:
    - name: LiteLLM Blog · Security Update, Suspected Supply Chain Incident
      url: https://litellm.vercel.app/blog/security-update-march-2026
      accessedAt: 2026-11-27
    - name: LiteLLM Blog · The attack chain behind the v1.107.0 release
      url: https://litellm.vercel.app/blog/security-incident-oct-21-2026-attack-chain
      accessedAt: 2026-11-27
    - name: Palo Alto Networks · Completes Acquisition of Portkey
      url: https://paloaltonetworks.com/company/press/2026/palo-alto-networks-completes-acquisition-of-portkey-to-secure-ai-agents
      accessedAt: 2026-11-27
    - name: OpenRouter Blog · OpenRouter Raises $113M Series B
      url: https://openrouter.ai/announcements/series-b
      accessedAt: 2026-11-27
    - name: vLLM Semantic Router 官方文档站
      url: https://vllm-sr.ai/
      accessedAt: 2026-11-27
---

# 网关层与供应链

> **TL;DR**：网关是整个 AI 栈里攻击收益最高的一环——它持有全部模型供应商的密钥。LiteLLM 一年之内被投毒**两次，性质完全不同**，第二次证明「签名有效」也不代表「源码干净」。如果你要自托管网关，供应链准入标准必须包含锁版本 + pin digest + 私有镜像 + 独立校验器。

⏱ 预计阅读时间：10 分钟

## 你能在这里学到

- Top 5 网关的许可、部署、定价与路由能力对比
- 「路由深度 L0–L5」分级：为什么网关层无人做到 L5
- 厂商 benchmark 数字的可信度分级，以及一个至今未被裁决的矛盾
- LiteLLM 两次投毒的完整根因链与六条硬规则

## 前置知识

- 先读 [模型路由行业深度调研](../model-routing) 的「七层地图」，理解接入层与上下层的关系
- 建议先读 [语义路由与 provider 切换](./routing) 的「结论」一节，本篇是该结论在接入层的落地前提

---

## 一、Top 5 网关对比

| 产品 | 许可证 | 部署 | 定价 | 公开延迟数据（测量条件） |
| --- | --- | --- | --- | --- |
| **LiteLLM** | MIT（`enterprise/` 目录外）；企业版需 license key | 自托管 + Cloud + Enterprise 本地/气隙 | OSS 免费；Enterprise 约 $250/月起 → 约 $30k/年 | **8ms P95 @ 1,000 RPS**，mock OpenAI 上游、2–4 实例、4 vCPU/8GB、PostgreSQL、无 Redis |
| **Bifrost** | Apache-2.0 | 自托管 / VPC / 离线 | OSS 免费 | **11µs @ 5,000 RPS**，t3.xlarge，下游 mock |
| **OpenRouter** | 专有 | 托管 | token 零加价，**充值收 5.5%**；BYOK 每月前 100 万请求免费，超出后收 5% | 未公布 |
| **Portkey** | OSS 核心 + PANW 商业版 | 自托管 / 托管 / 私有云 | 托管 $49/月起 | 未找到一手出处 |
| **Cloudflare / Vercel AI Gateway** | 专有 | 托管边缘 | Cloudflare 核心功能免费；Vercel token 零加价零平台费 | 未公布 |

补充：**Higress**（阿里，Apache-2.0，CNCF Sandbox）是唯一有国际影响力的开源对标物，但商业版定价未公开。

**Gateway ≠ Router。** 网关解决「接得上、稳得住」，语义路由解决「选得对、花得省」。2026 年两者已经普遍融合——每个网关都自带基础路由能力。

---

## 二、路由深度 L0–L5

把网关按「路由决策实际用了多少信号」排序：

| 档位 | 能力 | 谁做到了 |
| --- | --- | --- |
| **L5** | per-prompt 质量预测（该选哪个模型） | **网关层无人做到** |
| **L4** | 信号驱动的质量重排 | 只有 OpenRouter Auto Exacto——但它重排的是**同一模型的不同 provider**，不是「该用哪个模型」 |
| **L3** | 复杂度路由（分类器） | 只有 Bifrost（分类器实现，非学习模型） |
| **L2** | 规则式条件路由 | Portkey、Cloudflare Dynamic Routing、Bifrost CEL、LiteLLM router、Vercel 有序 fallback chain |
| **L1** | 成本 / 延迟加权 | OpenRouter、Bifrost、Requesty、Cloudflare、LiteLLM、Higress |
| **L0** | Table stakes（fallback / 重试 / 超时 / 限流 / 统一接口） | **全部 14 家，无一例外** |

**L5 不是「网关做得不够好」，而是「网关做不了」**——它缺少判定「便宜模型够不够好」的标签数据。能做到 L5 的 Cursor Router 是在自家 IDE 的 harness 内部做的，靠的是别家网关拿不到的东西：几十万条带反馈标签的线上请求。

> **推论：想要 L5，就得自己拥有流量与反馈，而不是买一个网关。**

---

## 三、厂商 benchmark 数字的可信度分级

| 等级 | 典型数字 | 判断依据 |
| --- | --- | --- |
| **A** 第三方统一条件复现 | **基本不存在** | 全网没有一个「同一台机器、同一 mock 上游、同时测 3 个以上网关」的公开独立横评 |
| **B** 方法透明、利益相关可标注 | TrueFoundry 测 Kong / Bifrost（1 vCPU、mock 上游、k6、轮次全披露） | 目前最值得采信；但作者自己也是网关厂商，且明确声明两篇测试条件不同不可互比 |
| **C** 厂商自测、条件披露中等 | LiteLLM 8ms、Bifrost 11µs、Helicone <1ms、Requesty sub-50ms | 数量级可参考；第三方在同条件跑出的结果比厂商自报差一个量级——因为测的是饱和点而非受控吞吐 |
| **D** 不可采信 | Kong「比 LiteLLM 快 859%」、Portkey 20–40ms、Cloudflare / Vercel 边缘 1–3ms | Kong 官方页面现已不展示该数字；后两者未找到任何官方出处 |

**一个至今未被裁决的矛盾**：Kong 自家 benchmark 称 LiteLLM 在约 2,000 RPS 时崩溃（8GB 内存、级联失败），而 LiteLLM 自称 2026 Q1 已达单实例 5,000 QPS 无失败。**两家都用自己的数据讲对方不行。**

---

## 四、供应链：LiteLLM 一年内两次被投毒

网关持有全部模型供应商的密钥，是整个 AI 栈里攻击收益最高的一环。两次事件的**性质完全不同**。

### 4.1 事件 A · 2026-03-24 · 供应链攻击

| 时间 | 事件 |
| --- | --- |
| 10:39 UTC | 恶意版本 `litellm==1.82.7` 发布到 PyPI，payload 藏在 `litellm/proxy/proxy_server.py`，**import 时即执行** |
| 10:52 UTC | 恶意版本 `1.82.8` 发布，新增 `litellm_init.pth` —— **Python 解释器每次启动都执行，无需 import** |
| 约 40 分钟后 | PyPI 隔离下架两个版本 |
| 2026-03-26 | Trivy 生态漏洞 CVE-2026-33634 进入 CISA KEV |
| 2026-03-30 | 发布干净版本 `v1.83.0`，由全新 CI/CD v2 流水线产出 |
| 2026-08 | 事后分析：153 GB 窃取材料、433,909 个文件、2,488 个企业域名 |

**入侵路径**：攻击者**没有**攻破 LiteLLM 代码仓库。CI 里**未固定版本的 Trivy 扫描器**被投毒，读走了静态 `PYPI_PUBLISH` token，直接向 PyPI 推包、绕过正常发布流程。

**payload**：收集环境变量、SSH 私钥、AWS / GCP / Azure 凭据、K8s secret、CI 配置、shell history，以及 `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` 等 LLM 密钥；AES-256 会话密钥 + 硬编码 RSA-4096 公钥加密后外传至仿冒域名 `models.litellm.cloud`；安装 `sysmon.py` 作为 systemd user service 拉取二阶段；K8s 环境下枚举节点并尝试部署特权 Pod。

**攻击方**：TeamPCP（Google Threat Intelligence 编号 UNC6780 / SANDCLOCK），同期还攻击了 Trivy 本身、Checkmarx KICS、Telnyx SDK。FBI 于 2026-07-02 发布 FLASH 警告。

### 4.2 事件 B · 2026-10-21 · 基础设施入侵

| 时间 | 事件 |
| --- | --- |
| 2026-05-27 | **根因起点**：公共仓库 `lite-harness` 的一次提交中意外包含内部 Agent Platform 的管理密钥。3 小时后用后续提交删了文件，但**原始提交一直留在公开历史里直到 10 月 22 日**，且该密钥**四个多月从未被吊销** |
| 2026-10-10 | 攻击者用该密钥控制平台，**提取到 GitHub 组织 owner 的 CLI OAuth token**（该 token 未做仓库与能力范围限制） |
| 2026-10-21 11:39–13:23 UTC | 恶意 `litellm==1.107.0` 发布到 PyPI，**全部 7 个 wheel 受影响** |
| 2026-10-21 至 14:20 UTC | 污染容器 tag 发布到 Docker Hub / GHCR：**`v1.107.0`、`latest`、`main-latest`、`main-stable`** |
| 2026-10-23 | 发布完整攻击链报告 + 更换 cosign 签名密钥 |
| 2026-10-27 | 引入 LiteLLM Private Registry（严重漏洞先私下分发） |
| 2026-10-30 | 发布 **25 项整改清单**（Trusted Publishing、keyless 签名、外部发布校验器、异常检测等） |
| 2026-11-15 起 | 从 `v1.111.0-dev.3` 改为 **keyless cosign 签名**（短时证书绑定 workflow 身份 + Rekor 透明日志） |

**入侵路径**：**没有任何依赖被投毒——攻击者从未进入 CI。** 他们拿到 org owner 权限后直接改写 release workflow，从仿冒 fork 构建产物。

> **最关键的教训：3 月之后的加固没有防住 10 月，因为攻击面完全不同。** 一个把「CI 依赖固定」做到位、签了 keyless 签名的项目，照样能被从凭证管理侧打穿。

### 4.3 签名陷阱

10 月被污染的镜像**携带旧 cosign 密钥的有效签名**。

**签名只能证明「哪个流水线构建的」，不能证明「源码是干净的」。** 如果供应链准入只校验签名，这道防线在 2026 年 10 月是被实际穿过的。

### 4.4 给使用者的六条硬规则

1. **精确 pin 版本 + pin 镜像 digest**，不要用 `:latest` / `:main-latest`
2. **走内部私有镜像仓库**，从源头阻断公共 registry 投毒
3. **发现任何 `1.107.0` 暴露 → 立即轮换所有可达凭证**（云、CI/CD、K8s、LLM provider key）。**卸载包不等于止血**
4. **不要只依赖签名校验**，用 GitHub 之外的独立校验器比对 PyPI wheel 与 tag
5. **网关视为 tier-zero 基础设施**：隔离网络、收紧 egress、provider key 放 vault、admin UI 加固、限制 prompt 日志
6. **重新评估信任边界**：任何从公共 registry 拉取的**自托管网关**都承担同类风险，不只是 LiteLLM

审计时排查：`cook.pth` / `cook.py` / `sitecustomize.py` / `litellm_init.pth` / `~/.config/sysmon/sysmon.py` / `node-setup-*` Pod。

> **一句话：「把网关放在公司内网」不等于「网关是安全的」**——10 月那次事件的攻击者拿到的正是内部密钥。

---

## 五、观测性：Helicone 之后谁接盘

| 玩家 | 定位 | 许可证 | 状态 |
| --- | --- | --- | --- |
| **Portkey** | 网关 + 观测 + 护栏 + 审计一体；PANW 旗下 Prisma AIRS AI Gateway | OSS 核心 MIT | 活跃 |
| **Braintrust** | Eval-first；Gateway 是 beta，**免费公测、GA 前定价未公布** | 独立 proxy MIT + 平台 open core | 活跃 |
| **Langfuse** | 可免费自托管，托管版约 $101/mo @1M events | MIT | 活跃 |
| **Comet Opik** | ClickHouse 自托管免费 | Apache-2.0 | 活跃 |
| **Helicone（OSS）** | 仍可无限期自托管 | Apache-2.0 | **维护模式，归属待定** |

**Helicone 的三段归属**：独立 → 2026-03-03 被 Mintlify 收购并转维护模式 → 2026-11-27 官网横幅已变为「Helicone is now part of Experiential Labs. Details to come soon.」

**结论**：Helicone 让出位置后，市场分化成三条路——网关自带观测、Eval 平台自带网关、纯观测。**没有一家同时具备「强请求分析 + 独立网关」的组合。** 选型时按「我更缺网关还是更缺 eval 工作流」来定。

---

## 参考

- [LiteLLM · Security Update, Suspected Supply Chain Incident](https://litellm.vercel.app/blog/security-update-march-2026)（访问于 2026-11-27）
- [LiteLLM · The attack chain behind the v1.107.0 release](https://litellm.vercel.app/blog/security-incident-oct-21-2026-attack-chain)（访问于 2026-11-27）
- [LiteLLM · Contained: Oct 21, 2026 release v1.107.0 compromised](https://litellm.vercel.app/blog/tags/incident-report)（访问于 2026-11-27）
- [Palo Alto Networks · Completes Acquisition of Portkey](https://paloaltonetworks.com/company/press/2026/palo-alto-networks-completes-acquisition-of-portkey-to-secure-ai-agents)（访问于 2026-11-27）
- [OpenRouter · OpenRouter Raises $113M Series B](https://openrouter.ai/announcements/series-b)（访问于 2026-11-27）
- [Mintlify · Mintlify acquires Helicone](https://www.mintlify.com/blog/mintlify-acquires-helicone)（访问于 2026-11-27）
- [HiddenLayer · LiteLLM Supply Chain Attack](https://hiddenlayer.com/research/litellm-supply-chain-attack)（访问于 2026-11-27）

## 下一步

- 要落成内部平台的方案 → [选型与落地路径](./adoption)
- 想知道「按请求自动选模型到底有没有用」 → [语义路由与 provider 切换](./routing)

## 如果你想

- 理解治理对象从模型扩展到智能体意味着什么 → [A2A 协议行业深度调研](../a2a-protocol)
- 理解 Agent 平台要承载什么 → [AI 研发体系总览](/ai-harness/)
