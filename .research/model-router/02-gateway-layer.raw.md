<task_output status="succeeded">
<task_output_cursor next_offset="65536" truncated="true" />
I'll start by checking the workspace and kicking off the first wave of searches in parallel.
Three events confirmed with primary sources — plus I found a **second** LiteLLM compromise (October 2026) the brief didn't mention. Continuing with the funding, benchmark, and pricing waves.
Strong signal so far — including a **Stripe acquisition of OpenRouter (Aug 2026)** that wasn't in the brief. Now chasing the benchmark origins and pricing pages.
Now the Kong benchmark origin, plus the remaining product specs (TrueFoundry, Orq, Requesty, Braintrust).
Two more waves: Kong's primary benchmark page, Braintrust, Chinese vendors, and the routing-depth question.
Last verification round: Helicone's current status, the October LiteLLM incident primary source, and the "learned routing" question.
Two final gaps to close (Portkey's license, the Stripe/OpenRouter deal date) plus repo conventions for the note format.
研究完成，证据链已闭合。有一件事必须先说明：

---

# ⚠️ ROLE_MISMATCH（文件写入部分）

**我无法创建 `~/github-projects/ai-handbook/.research/model-router/02-gateway-layer.md`。** 我的角色是 Explore，严格只读，任何文件写入都属于 `ROLE_MISMATCH`。

**建议二选一：**
1. 把任务改派给 `worker`，附上下面这份完整 Markdown（可直接落盘）；
2. 或你直接把下面 `final_text` 里的内容存成该文件。

**补充的环境事实（供写文件的人参考）：**
- `.research/` 目录**不存在**，`model-router/` 也不存在，需要新建。
- 仓库当前分支 `main`，工作区有未提交改动：`ai-trends/github-weekly/index.md` 已修改、`ai-trends/github-weekly/2026-W48/` 未跟踪。**与本次调研无关，不要碰。**
- `AGENTS.md` 的 frontmatter 强制字段（`title/description/audience/difficulty/status/lastUpdated/verifiedWith`）针对的是进入 `.vitepress/config.ts` sidebar 的**发布页**。`.research/` 不在 sidebar 里，**大概率不需要**加 frontmatter——但如果你打算把它接入站点，就必须加并同步 sidebar。
- 术语红线：公司名 ≠ 模型名（`Anthropic` ≠ `Claude` ≠ `Claude Code`）。中文正文中中英混排前后要加半角空格。

---

# 完整调研笔记（可直接落盘）

## AI 网关 / LLM 接入聚合层竞品图谱

> 调研日期：2026-11-27 · 范围限定在「接入聚合层」，不含语义路由算法层（RouteLLM 等）与 Agent 编排层
> 标记约定：`[已确认]` 多源交叉 · `[单一来源]` 仅一处 · `[厂商自报]` 厂商自己发布的数据 · `[信息缺失]` 未核到

---

## 0. 先给结论：这一层在 2026 年发生了什么

1. **这一层从「百花齐放」进入「能力沉淀」**：一年内 Portkey 被 Palo Alto Networks 收购、OpenRouter 被 Stripe 收购、Helicone 被 Mintlify 收购后转维护模式又转到 Experiential Labs、LiteLLM 两次供应链投毒、TensorZero 宣布归档。**能活得下来的独立厂商在减少**。
2. **「路由深度」是全行业最大的营销泡沫**：14家里只有 OpenRouter 的 Auto Exacto 接近「用实时信号驱动决策」，而它重排的是**同一个模型的 provider**，不是「选哪个模型」。**没有任何一家网关做到 per-prompt 的质量预测**。
3. **厂商 benchmark 数字基本不可横向比较**：LiteLLM 8ms P95、Bifrost 11µs、Kong 228%/859%、Portkey 20-40ms —— 这四个数字**测量对象、硬件、RPS、是否 mock 上游全都不同**，唯一有第三方在统一条件下复现的是 TrueFoundry 对 Kong 的测试。
4. **中国厂商在这一层是「云厂商产品线」而非「独立开源项目」**：Higress 是唯一有国际影响力的开源对标物（Apache-2.0，CNCF Sandbox）；腾讯云有官方 AI 网关产品；火山/百度更多是 MaaS 平台而非网关。
5. **最被低估的风险不是延迟，是供应链**：LiteLLM 一年内两次被投毒，第二次（10 月）**由自家流水线构建、签名并发布**，签名有效也不代表安全。

---

## 1. 关键事件时间线

### 1.1 Palo Alto Networks 收购 Portkey `[已确认]`

| 时间 | 事件 | 来源 |
|---|---|---|
| 2026-04-30 | 宣布**意向收购** Portkey，预计在 FY2026 Q4 完成 | [来源: Palo Alto Networks to Acquire Portkey to Secure the Rise of AI Agents \| Palo Alto Networks IR \| https://investors.paloaltonetworks.com/news-releases/news-release-details/palo-alto-networks-acquire-portkey-secure-rise-ai-agents \| 2026-04-30] |
| 2026-05-29 | **交易完成交割**，Portkey 成为 Prisma AIRS 的 AI Gateway | [来源: Palo Alto Networks Completes Acquisition of Portkey to Secure AI Agents \| Palo Alto Networks \| https://paloaltonetworks.com/company/press/2026/palo-alto-networks-completes-acquisition-of-portkey-to-secure-ai-agents \| 2026-05-29] |
| 2026-05 | PANW 官方博客确认整合路径：AI Runtime Security（运行时检查所有 AI 流量）+ Idira（Agent 身份）+ Chronosphere（可观测性） | [来源: Securing and Governing AI Agents At Scale Through A Unified AI Gateway \| Palo Alto Networks \| https://www.paloaltonetworks.in/blog/2026/05/securing-and-governing-ai-agents-at-scale-through-a-unified-ai-gateway/ \| 2026-05] |

**交易细节** `[信息缺失]`：官方新闻稿**未披露交易金额**，也未披露 Portkey 独立营收/ARR。收购前 Portkey 完成过 $15M Series A `[单一来源]`（[来源: Portkey Alternative (2026) \| Parity Layer \| https://paritylayer.com/blog/portkey-alternative \| 2026]）。

**战略解读** `[推断]`：PANW 买的不是网关功能，是**企业 AI 安全控制点**。Portkey 由此从「开发工具」变成「Prisma AIRS 的运行时执行层」，其网关客户仍会继续存在，但产品路线将由安全需求主导。

---

### 1.2 Mintlify 收购 Helicone —— 以及第三种归属 `[已确认]`

| 时间 | 事件 | 来源 |
|---|---|---|
| 2026-03-03 | **Mintlify 宣布收购 Helicone**（closed acquisition，非合并/合作）。创始人 Justin Torre、Cole Gottdank 加入 Mintlify 旧金山办公室。条款未披露 | [来源: Mintlify acquires Helicone to redefine AI knowledge infrastructure \| Mintlify \| https://www.mintlify.com/blog/mintlify-acquires-helicone \| 2026-03-03] |
| 2026-03-03 当日 | Helicone 官方即以完成时态表述「has been acquired by Mintlify」，产品**转入维护模式**：继续安全更新、bug修复、新模型支持，Mintlify 协助客户迁移 | [来源: 同上 \| Mintlify \| 2026-03-03] + [来源: Helicone 厂商档案 \| Druce.ai \| https://druce.ai/governance/wiki/vendors/helicone \| 2026-06-28 研究 / 2026-07-27 复核] |
| 2026-11-27（本次核实） | **Helicone 官网顶部横幅现为：「Helicone is now part of Experiential Labs. Details to come soon.」** —— 品牌仍在售卖（pricing / models / stats 页可访问），GitHub 6.3K star，站点未跳转 | [来源: Helicone 官网首页 \| Helicone \| https://www.helicone.ai/ \| 访问 2026-11-27] |

> **这是本次调研超出原 brief 的重要发现**：Helicone 经历了「独立 → Mintlify 收购 + 维护模式 → 转至 Experiential Labs」三段归属。**[信息缺失]**：从 Mintlify 到 Experiential Labs 的具体时间、是否伴随资产/团队转移、Helicone 与 Mintlify 的关系是分拆、剥离还是二次出售 ——官方只写了「Details to come soon」，无任何一手说明。

**Helicone 是否转维护模式？→ 是，且至今仍是** `[已确认]`。但维护模式不等于停服：托管服务与 OSS 仓库仍可用，官方 FAQ 仍挂 Rust 自托管网关 <1ms 的 benchmark。

---

### 1.3 LiteLLM 两次供应链投毒 `[已确认]` —— 本节是全文最重要的部分

#### 事件 A：2026-03-24 PyPI 投毒

| 时间 | 事件 | 来源 |
|---|---|---|
| 2026-03-24 10:39 UTC | 恶意版本 `litellm==1.82.7` 发布到 PyPI。payload 藏在 `litellm/proxy/proxy_server.py`，**import 时即执行** | [来源: LiteLLM Supply Chain Attack \| HiddenLayer \| https://hiddenlayer.com/research/litellm-supply-chain-attack \| 2026-03] + [来源: LiteLLM PyPI Package Breach 2026 \| NHI Mgmt Group \| https://nhimg.org/liteLLM-pypi-package-breach-credentials-stolen-from-users \| 2026-08] |
| 2026-03-24 10:52 UTC |恶意版本 `1.82.8` 发布，新增 `litellm_init.pth` —— **Python 解释器每次启动都执行，无需 import** | 同上 |
| 约 40 分钟后 | PyPI 隔离下架两个版本 | [来源: Security Update: Suspected Supply Chain Incident \| LiteLLM/BerriAI \| https://litellm.vercel.app/blog/security-update-march-2026 \| 2026-03-24，更新至 2026-03-30] |
| 2026-03-25 | GitHub Advisory 发布 GHSA-5mg7-485q-xm76 | [来源: 同 NHI Mgmt Group 引用的 GitHub Advisory Database 条目 \| 2026-03-25 / 2026-03-27 更新] |
| 2026-03-26 | Trivy 生态漏洞 CVE-2026-33634 进入 CISA KEV | [来源: LiteLLM AI Supply Chain Attack Explained \| SOCRadar \| https://socradar.io/blog/litellm-supply-chain-attack/ \| 2026-08] |
| 2026-03-27 | LiteLLM 举办 Townhall 发布处置说明 | [来源: Security Townhall Updates \| LiteLLM \| https://docs.litellm.ai/blog/tags/security \| 2026-03-27] |
| 2026-03-30 | 发布干净版本 **v1.83.0**，由全新 CI/CD v2 流水线产出 | [来源: Security Update: Suspected Supply Chain Incident \| LiteLLM \| 2026-03-30] |
| 2026-08 | 事后分析：153 GB 窃取材料、433,909 个文件、2,488 个企业域名 | [来源: LiteLLM Supply Chain Attack: 153 GB of Stolen Credentials Surfaced Five Months After the Breach \| ScruteX \| http://scrutex.ai/blogs/litellm-supply-chain-attack \| 2026-08] |

**入侵路径** `[已确认]`：**不是**攻破 LiteLLM 代码仓库。攻击者利用项目 CI 里**未固定版本的 Trivy 扫描器**被投毒，读取了 CI 环境变量中的静态 `PYPI_PUBLISH` / GHCR / Docker 凭据，直接向 PyPI 推包，绕过正常发布流程。
→ 来源：[来源: Security Update: Suspected Supply Chain Incident \| LiteLLM \| 2026-03-24]（LiteLLM 自述）+ [来源: How a Poisoned Security Scanner Became the Key to Backdooring LiteLLM \| Snyk \| 2026-03-24，经 NHI Mgmt Group 转引]

**payload 行为** `[已确认]`：双层 base64 编码，收集环境变量、SSH 私钥、AWS/GCP/Azure 凭证、Kubernetes secret、crypto 钱包、CI/CD 配置、shell history、`OPENAI_API_KEY` / `ANTHROPIC_API_KEY` 等 LLM 密钥；AES-256 会话密钥 + 硬编码 RSA-4096 公钥加密后外传至 **`models.litellm.cloud`**（2026-03-23 注册，仿冒 litellm.ai）；安装 `sysmon.py` 作为 systemd user service 拉取二阶段；K8s 环境下枚举节点并尝试部署特权 Pod。
→ 来源：[来源: LiteLLM Supply Chain Attack \| HiddenLayer \| https://hiddenlayer.com/research/litellm-supply-chain-attack | 2026-03]

**攻击者归属** `[已确认]`：**TeamPCP**（Google Threat Intelligence Group 编号 UNC6780 / SANDCLOCK）。同期还攻击了 Aqua Security 的 Trivy（2026-03-19）、Checkmarx 的 KICS GitHub Action（2026-03-23）、Telnyx Python SDK。FBI 于 2026-07-02 发布 FLASH-20260702-01 警告。
→ 来源：[来源: LiteLLM AI Supply Chain Attack Explained \| SOCRadar \| 2026-08]（引 Unit 42 / Snyk / GTIG / FBI FLASH）

**影响范围（下载量口径）** `[单一来源]`：按 PyPI BigQuery 公共数据集，`1.82.8` 约 102,293 次下载、`1.82.7` 约 16,846 次（窗口期内）。→ [来源: LiteLLM Supply Chain Attack | HiddenLayer | 2026-03]

**官方 Docker 镜像是否受影响？→ 未受影响** `[厂商自报]`：官方 Proxy Docker 镜像固定了 requirements.txt 依赖，不依赖被投毒的 PyPI 包。→ [来源: Security Update: Suspected Supply Chain Incident | LiteLLM | 2026-03-24]

#### 事件 B：2026-10-21 第二次投毒 —— 本次调研新发现，brief 中未提及

| 时间 | 事件 | 来源 |
|---|---|---|
| 2026-05-27 | **根因起点**：LiteLLM-Labs/lite-harness 公共仓库的一次提交中意外包含了内部 LiteLLM Agent Platform 的管理密钥。3 小时后用后续提交删除了文件，但**原始提交一直留在公开历史里直到 10 月 22 日**；且因人为疏忽**该密钥四个多月从未被吊销** | [来源: The attack chain behind the v1.107.0 LiteLLM release \| LiteLLM \| https://litellm.vercel.app/blog/security-incident-oct-21-2026-attack-chain \| 2026-10-23] |
| 2026-10-10 | 攻击者用该密钥控制 Agent Platform，**从平台提取到 GitHub 组织 owner 的 CLI OAuth token**（该 token 未做仓库/能力范围限制） | 同上 |
| 2026-10-21 11:39:51–13:23 UTC | 恶意 `litellm==1.107.0` 发布到 PyPI，**全部 7 个 wheel 受影响** | [来源: Contained: Oct 21, 2026 LiteLLM release v1.107.0 Compromised \| LiteLLM \| https://litellm.vercel.app/blog/tags/incident-report \| 2026-10-21] + [来源: LiteLLM October release-pipeline compromise \| Ally Security \| https://www.ally.security/incidents/litellm-october-release-pipeline-compromise-2026 \| 2026-11-16 复核] |
| 2026-10-21 至 14:20 UTC | 污染的容器 tag 发布到 Docker Hub / GHCR：**`v1.107.0`、`latest`、`main-latest`、`main-stable`** | [来源: LiteLLM 1.107.0 compromised: IOCs, key rotation and AI gateway controls \| eCorpIT \| https://ecorpit.com/litellm-backdoor-cert-in-ai-gateway-fix \| 2026-11-21] |
| 2026-10-23 | 发布完整攻击链报告 + 更换 cosign 签名密钥 | [来源: The attack chain behind the v1.107.0 LiteLLM release \| LiteLLM \| 2026-10-23] |
| 2026-10-27 | 宣布引入 LiteLLM Private Registry（严重漏洞先私下分发） | [来源: Introducing the LiteLLM Private Registry \| LiteLLM \| https://docs.litellm.ai/blog/tags/security \| 2026-10-27] |
| 2026-10-30 | 发布 **25 项整改清单**（Trusted Publishing、keyless 签名、外部发布校验器、异常检测、两条安全招聘等） | [来源: What we are changing after October 21 \| LiteLLM \| https://litellm.vercel.app/blog/security-changes-after-oct-21-2026 \| 2026-10-30] |
| 2026-11-15 | 起从 `v1.111.0-dev.3` 改为 **keyless cosign 签名**（短时证书绑定 workflow 身份 + Rekor 透明日志） | [来源: 同 Ally Security 条目 \| 2026-11-16 复核] |

**关键差异（LiteLLM 官方自己强调的）** `[厂商自报]`：3 月是**供应链攻击**（第三方依赖 Trivy 被投毒）；10 月是**基础设施入侵**（无依赖被投毒，攻击者从未进入 CI，而是直接拿到 GitHub org owner 权限后改写 release workflow，从仿冒 fork `Berri-AI/litellm`（commit `20535d8f`）构建）。**3 月后的加固没有防住 10 月，因为攻击面完全不同。**
→ 来源：[来源: What we are changing after October 21 | LiteLLM | 2026-10-30]

**投毒产物** `[已确认]`：wheel 内植入 `cook.pth`、`cook.py`、`sitecustomize.py` → 每个 Python 进程启动即运行凭证窃取器 + 远程代码加载器；若 proxy 配置了 `DATABASE_URL`，会尝试导出全部已存 provider key。
→ 来源：[来源: LiteLLM 1.107.0 compromised: IOCs, key rotation and AI gateway controls | eCorpIT | 2026-11-21]

**签名陷阱** `[已确认]`：污染镜像**携带旧 cosign 密钥的有效签名**。→ 签名只能证明「哪个流水线构建的」，不能证明「源码是干净的」。
→ 来源：[来源: 同 eCorpIT | 2026-11-21] + [来源: 同 Ally Security | 2026-11-16]

**攻击者归属** `[信息缺失]`：截至 2026-11-16 复核，**没有任何威胁组织被公开识别**。与3 月的 TeamPCP **未能确认为同一组织**。

#### 给使用者的建议（综合多源）

| # | 建议 | 依据 |
|---|---|---|
| 1 | **精确 pin 版本 + pin 镜像 digest**，不要用 `:latest` / `:main-latest` | LiteLLM 官方 + 多方安全通告 |
| 2 | **走内部私有镜像仓库**，从源头阻断公共 registry 投毒 | [来源: LiteLLM: What It Is, the 2026 Supply Chain Attacks and How to Secure It \| SysArt Consulting \| https://sysart.consulting/insights/litellm-security \| 2026-11-23 核查] |
| 3 | **发现任何 1.107.0 暴露 → 立即轮换所有可达凭证**（云、CI/CD、K8s、LLM provider key），**卸载包不等于止血** | [来源: LiteLLM Supply Chain Attack: 153 GB… \| ScruteX \| 2026-08] |
| 4 | **不要只依赖签名校验**；用 GitHub 外的独立校验器比对 PyPI wheel 与 tag | [来源: What we are changing after October 21 \| LiteLLM \| 2026-10-30] |
| 5 | 网关视为 **tier-zero 基础设施**：隔离网络、收紧 egress、provider key 放 vault、admin UI 加固、限制 prompt 日志 | [来源: 同 SysArt Consulting \| 2026-11-23] |
| 6 | 审计时排查 `cook.pth` / `cook.py` / `sitecustomize.py` / `litellm_init.pth` / `~/.config/sysmon/sysmon.py` / `node-setup-*` Pod | [来源: HiddenLayer \| 2026-03] + [来源: eCorpIT \| 2026-11-21] |
| 7 | **信任边界重新评估**：任何从公共 registry 拉取的**自托管网关**都承担同类风险，不只是 LiteLLM | [来源: LiteLLM 1.107.0 compromised… \| eCorpIT \| 2026-11-21] |

**其他相关 CVE（与投毒事件独立）** `[单一来源]`：CVE-2026-42208 / CVE-2026-42271 / CVE-2026-49468（NVD）；CVE-2026-48710（CVE-2026-42271 相关的 Starlette Host Header 绕过导致未认证 RCE）；CVE-2026-40217（custom-code guardrail 测试端点沙箱逃逸，2026-11-18 进入 CISA KEV）。
→ 来源：[来源: SysArt Consulting | 2026-11-23] + [来源: eCorpIT | 2026-11-21] + [来源: SOCRadar | 2026-08]

---

### 1.4 OpenRouter：$113M Series B → $1.3B → 被 Stripe 以 ~$7.5B 收购 `[已确认]`

| 时间 | 事件 | 来源 |
|---|---|---|
| 2026-05-26 | **$113M Series B**，CapitalG（Alphabet 独立成长基金）领投；参投 NVentures、ServiceNow Ventures、MongoDB Ventures、Snowflake Ventures、Databricks Ventures、AMP PBC、Pace Capital；老股东 a16z、Menlo 跟投。**投后估值 ~$1.3B** | [来源: OpenRouter Raises $113M Series B \| OpenRouter \| https://openrouter.ai/announcements/series-b \| 2026-05-26] |
| 2026-05-26 同日 | **周处理量 5T → 25T tokens**（半年 5 倍）；**8M+ 开发者**；**400+ 模型**；预计全年处理超 1 quadrillion tokens | 同上 |
| 2026-07-23 | WSJ 独家：Stripe 洽谈收购，估值 ~$1.3B | [来源: Exclusive: Stripe in Talks to Buy Buzzy AI-Model Marketplace OpenRouter \| The Wall Street Journal \| 2026-07-23] |
| 2026-08-16 | Bloomberg 率先报道交易已敲定，**逾 $7B** | [来源: Stripe Clinches Over $7 Billion Deal to Buy AI Firm OpenRouter \| Bloomberg \| 2026-08-16] |
| 2026-08-19 | **Stripe 与 OpenRouter 双方正式宣布**。Stripe 称 OpenRouter 在 **80+ 供应商、400+ 模型**间路由；客户含 NVIDIA、Zoom、Lovable。OpenRouter 保留品牌、产品、路线图独立运营 | [来源: Stripe agrees to acquire OpenRouter to help businesses optimize token routing and usage \| Stripe \| https://stripe.com/newsroom/news/stripe-to-acquire-openrouter \| 2026-08-19] + [来源: OpenRouter is Joining Stripe \| OpenRouter Blog \| 2026-08-19] |
| 2026-10-11 | 交易交割完成，OpenRouter 成为 Stripe 旗下 | [来源: OpenRouter \| Wikipedia \| 访问 2026-11-27（引 Bloomberg / WSJ / NYT）] |

**价格口径冲突** `[单一来源, 有冲突]`：
- NYT：**$7.5B**，其中约 $1.5B 分配给创始人（Erin Griffith，2026-08-19）→ [来源: Stripe Buys A.I. Start-Up OpenRouter for $7.5 Billion \| The New York Times \| 2026-08-19]
- Axios：**逾 $80 亿**，主要以股票支付 → [来源: Stripe宣布收购OpenRouter:价格约80亿美元 \| 中华网科技（引 Axios） \| https://m.tech.china.com/article/20260820/202608201945280.html \| 2026-08-20]
- The Information 引多方信源：**$70–75 亿区间** → [来源: Stripe收购OpenRouter:估值三个月暴涨4倍 \| 华尔街见闻/网易 \| https://www.163.com/dy/article/L4P7NA3F05198NMR.html \| 2026-08-20]
- **Stripe 官方未披露金额** `[已确认]`

**运营数据**：收购前 OpenRouter 月收入自 2026 年 4 月以来增长逾 3 倍至 ~$13M `[单一来源]`（华尔街见闻）。另有报道称 2026 年初年化收入约 $5000 万 `[单一来源]`（腾讯新闻转环球网，2026-07-19）。**OpenRouter 官方在 2026-11 的 Wikipedia 修订中自报600 万亿月度 tokens / 1000 万 MAU** `[厂商自报]`（[来源: OpenRouter | Wikipedia | 2026-11]）—— 与 5 月 Series B 公告的 25T/周（约 100T/月）差 6 倍，说明该数字口径已变或不可比，**引用时须标口径不明**。

**结构性风险提示** `[单一来源]`：CNBC 收购后调查称，来自中国的模型（主要是 DeepSeek 与 Z.ai）在 OpenRouter 上占美国企业 token 使用量的 **46%**。
→ [来源: OpenRouter賦予AI模型選擇自由，Stripe拿走了鑰匙 \| 馬丁西德雜誌 \| https://zh-hant.martincid.com/technology-zh-hant/ \| 2026-08]

---

### 1.5 Helicone 之后，观测性这块还剩谁| 玩家 | 定位 | 许可证 | 状态 |
|---|---|---|---|
| **Portkey** | 网关 + 观测 + 护栏 + 审计一体；PANW 旗下 Prisma AIRS AI Gateway | OSS 核心 MIT（见 §2 许可证冲突说明） | 活跃开发 `[已确认]` |
| **Braintrust** | Eval-first；Gateway 是 beta，**免费公测、GA 前定价未公布**；独立 proxy MIT，平台 open core | MIT（proxy）+ open core（平台） | 活跃 `[已确认]` |
| **Langfuse** | MIT 核心，可免费自托管，托管版 ~$101/mo @1M events | MIT | 活跃 `[单一来源]` |
| **Comet Opik** | Apache-2.0，ClickHouse 自托管免费 | Apache-2.0 | 活跃 `[单一来源]` |
| **Helicone（OSS）** | Apache-2.0，仍可无限期自托管 | Apache-2.0 | **维护模式 / 归属待定** `[已确认]` |
| **MLflow AI Gateway** | Apache-2.0，无 token 加价、无充值费、无席位费；**唯一能在请求到达模型前阻断/脱敏**（且非流式时有效） | Apache-2.0 | 活跃 `[单一来源]` |

→ 来源：[来源: Braintrust Alternatives (2026) \| Morph \| https://www.morphllm.com/comparisons/braintrust-alternatives \| 2026-06] + [来源: MLflow AI Gateway vs Braintrust Gateway \| GatewayScore \| https://gatewayscore.com/compare/mlflow-ai-gateway-vs-braintrust-gateway \| 2026-08-26] + [来源: Portkey vs Helicone \| GatewayScore \| https://gatewayscore.com/compare/portkey-vs-helicone \| 2026-08-29 核验] + [来源: Braintrust vs Opik \| Prefactor \| https://prefactor.tech/compare/braintrust-vs-opik \| 2026-10-20]

**结论** `[推断]`：Helicone 让出位置后，**观测性这块没有一个明确的接盘者**。市场分化成三条路：(a) 网关自带观测（Portkey、Cloudflare、Vercel）—— 但那是「网关视角」的日志，不是 eval 工作流；(b) Eval 平台自带网关（Braintrust、Opik、MLflow）—— 观测深度更高但路由能力弱；(c) 纯观测（Langfuse、Opik）—— 没有网关。**没有任何一家同时具备 Helicone 当年的「一行代码接入 + 强请求分析 + 独立网关」组合。**

---

## 2. 特征对比表（核心）

> 「覆盖」列标注数据来源性质。⚠️ = 不同来源数字冲突。

| 产品 | 许可证 | 部署形态 | 模型/供应商覆盖 | 定价模式 | 路由深度 | 公开延迟数据（测量条件） | 开源状态 |
|---|---|---|---|---|---|---|---|
| **LiteLLM** (BerriAI) | MIT（`enterprise/` 目录外）；Enterprise 需 license key `[厂商自报]` | 自托管（Docker/K8s）+ LiteLLM Cloud 托管 + Enterprise 本地/气隙 | 100+ providers `[厂商自报, README]`；140+ `[单一来源]` | OSS 免费自托管；Enterprise 约 $250/mo 起（Basic）→ 约 $30k/yr（Premium）`[单一来源, 第三方转述]`，官方按报价 | 静态 fallback ✅ / 延迟路由 ✅ / 用量预算路由 ✅ / 复杂度路由 ❌ / 质量预测 ❌ | **8ms P95 @ 1,000 RPS**，mock OpenAI 上游、2–4 实例、4 vCPU/8GB、PostgreSQL、无 Redis `[厂商自报]`；Python 路径 ~7.5ms/请求；Rust 热路径 ~0.05ms、峰值内存 31.7MB（内部基准，分阶段至 2026-12-01）`[厂商自报]` | ✅ 开源，⚠️ 两次供应链投毒 |
| **Portkey** | GitHub `Portkey-AI/gateway` LICENSE 为 **MIT**（2024 Portkey, Inc）`[已确认, 一手]` ⚠️ 多个二手源称 Apache-2.0 | OSS 自托管（`npx @portkey-ai/gateway`）+托管 SaaS + 混合（数据面本地 / 控制面 SaaS）+ On-Prem Enterprise | 1,600+ 模型 / 250+ providers `[厂商自报]` | 免费档 ~10k 日志/月、3 天留存；生产档 ~$49/月（~100k 日志、30 天）；Enterprise 定制，第三方估 $5k–10k+/月 `[单一来源]` | 静态 fallback ✅ / **conditional routing（规则式：成本、延迟、权重、metadata、fallback 顺序）** ✅ / 复杂度路由 ❌（无内建分类器）/ 质量预测 ❌ | 20–40ms 开销 `[单一来源, 二手]`；官方自称网关体量 ~122KB、启动 <1ms `[厂商自报]` —— **与前者口径不一致** | ✅ 开源（2026-03 起开放 Production Gateway） |
| **Bifrost** (Maxim AI) | **Apache-2.0** `[已确认, 多源]` | 自托管单 Go 二进制（默认 SQLite）/ in-VPC / 气隙 / on-prem + Maxim 托管 | **23+/25+ providers `[厂商自报]`**；第三方实测 v1.5.7 为 **3,020 模型 / 89 providers** `[第三方实测]` —— ⚠️ 口径不同（vendor vs endpoint operator） | Apache-2.0 免费自托管；Bifrost Enterprise 付费（clustering、guardrails、RBAC、SSO、审计） |静态 fallback ✅ / 加权多 provider ✅ / **自适应负载均衡** ✅ / **CEL 表达式路由规则** ✅ / **complexity router（分类器）** ✅ / 质量预测 ❌ | **11µs/请求 @ 5,000 RPS**，AWS t3.xlarge `[厂商自报]` | ✅ 开源 |
| **Kong AI Gateway** | **open-core**；Kong Gateway OSS 许可证本次未直接核验 `[信息缺失]` | Konnect 托管控制面 / 自管数据面 / 混合 / 完全自托管 | 未公开汇总数字 `[信息缺失]` | $100/模型/月（Plus 层最多 5 个）`[单一来源, 课程教材转述，未核到官方价目页]` | 静态 fallback ✅ / 规则式路由 ✅ / 语义缓存（Enterprise）✅ / 复杂度路由 ❌ / 质量预测 ❌ | Kong 自家基准：同 12 CPU 上**比 Portkey 快 228%、比 LiteLLM 快 859%** `[厂商自报]`。第三方复现（TrueFoundry）：Kong 3.9.4 + ai-proxy，1 vCPU / 2GB、Azure AKS、k6，+1ms 中位（≤2,000 token）、+3.5–5ms（20,000 token）、p99<3ms @1,000 RPS、单核上限 3,000+ RPS(200 tok)/300 RPS(20k tok) `[第三方实测]` | ✅ 部分开源（AI 插件部分 Enterprise-only） |
| **Cloudflare AI Gateway** | **专有**（托管服务，无自托管选项） | 仅托管边缘 |20+ providers `[单一来源]` | 核心功能免费（分析/缓存/限流/DLP）；**Unified Billing 充值 5% 手续费**（$100 额度→$105 扣款）；日志 Workers Free 100,000 条/账号、Workers Paid 10,000,000 条/网关；Guardrails 按 Workers AI token 计费 | 静态 fallback ✅ / **Dynamic Routing（条件分支 + 预算节点 + 百分比分流，版本化路由流）** ✅ / 复杂度路由 ❌ / 质量预测 ❌ | 1–3ms 边缘开销 `[单一来源, 课程教材]`；官方未公布 | ❌ 闭源 |
| **Vercel AI Gateway** | **专有** | 仅托管 |200+ 模型 / 35+ providers `[厂商自报]`；另一处口径40+ provider 组织 | **token 零加价**（含 BYOK）；每团队每月 $5 免费额度（限部分模型）；可选项：团队级 ZDR + provider allowlist $0.10/1,000 成功请求、Custom Reporting 写入 $0.075/1,000 次 | 静态 fallback ✅（**同模型换 provider 自动 failover**）/ 成本感知排序 ✅ / 复杂度路由 ❌ / 质量预测 ❌ | **路由开销 <20ms**（未公布 RPS）`[厂商自报]`；第三方（Cline）A/B：P99 流式延迟改善 10–14%、API 错误率降 43.8% `[第三方实测]` | ❌ 闭源 |
| **OpenRouter** | **专有** | 仅托管 | **400+ 模型 / 80+ providers**（Stripe 公告口径）`[厂商自报]` | token 零加价；**充值手续费 Standard 5.5% / Business 8%**；BYOK 每月按公开价计算的前 $25,000 推理用量免手续费，超出部分收 5%；免费模型每天 50 次请求 | 静态 fallback ✅（provider 级 + model 级）/ **价格平方反比加权**（$1/M权重 = $3/M 的 9 倍）/ 30 秒内大故障 provider 降权 / **Auto Router（模型选择）** ✅ / **Auto Exacto（每 5 分钟用吞吐 + tool-call 遥测 + 基准分重排 provider）** ✅ / 复杂度路由 ❌ / per-prompt 质量预测 ❌ | 未公布 | ❌ 闭源（2026-10-11 起属 Stripe） |
| **TrueFoundry** | **专有 / 商业平台** | SaaS / VPC / on-prem / 气隙（Enterprise） | 1,000+ LLM / 35+ 平台 `[厂商自报]` | Developer 免费（3 用户）；Pro $499/月；Pro Plus $2,999/月（SSO、GDPR/HIPAA、VPC+气隙）；AWS Marketplace：Pro $6,250/月、Enterprise $12,500/月、On-Prem $16,666.66/月 `[单一来源, g2/AWS Marketplace]` | 静态 fallback ✅ / configurable routing ✅ / 复杂度路由 ❌ / 质量预测 ❌ | ~3–4ms、350+ RPS @1 vCPU `[厂商自报]` | ❌ 闭源 |
| **Helicone** | **Apache-2.0** | OSS 自托管（Helm/Docker）+ 托管云 | 100+ 模型（历史口径）`[厂商自报]` | Hobby 免费（10k 请求、1GB、7 天留存）；Pro $79/月；Team $799/月；Enterprise 定制（含 on-prem）`[单一来源]` | 静态 fallback ✅ / 缓存/限流 ✅ / 规则式 ✅ / 质量预测 ❌ | 自托管 Rust 网关 **<1ms** 计算开销（零网络开销）；云端 <1ms + 1 次网络跳转 `[厂商自报]` | ✅ 开源，但**维护模式 + 归属待定** |
| **Orq.ai** | **专有** | EU SaaS / VPC / on-prem | 500+ 模型 / 30+ providers `[厂商自报]` | 无固定平台费；**4.5% Orq 额度费**；BYOK 每月前 100 万请求免费，超出 4%；€7/100k spans、€3/GB、€0.01/agent run；AI Studio 席位 €35/月；Enterprise 定制 `[单一来源]` | 静态 fallback ✅ / 加权 ✅ / round-robin ✅ / **延迟路由** ✅ / **Smart Router（成本与质量策略）** ✅ —— 但**质量策略方法未公开** `[信息缺失]` | Smart Router **<40ms** `[厂商自报]` | ❌ 闭源 |
| **Braintrust** | 独立 proxy **MIT**；平台 **open core** `[单一来源]` | 托管 Gateway（公测 beta）+ 自托管数据面（仅 Enterprise 控制面不可自托管） | OpenAI / Anthropic / Google / Bedrock / Vertex / Azure / Mistral 等 `[厂商自报]` | Gateway **公测期免费，GA 定价未公布**；平台 Starter $0（1GB、10k scores、14 天）、Pro $249/月（5GB、50k scores）、Enterprise 定制 `[单一来源]` | 静态 fallback ✅ / 路由深度弱（主要卖点是「接进 tracing + eval + release check」）/ 质量预测 ❌ | 旧 AI Proxy 加 ~10–20ms `[单一来源]`；Gateway 无公开延迟数据 `[信息缺失]` | 部分开源 |
| **Requesty** | **专有**，仅托管（无自托管） | 托管，美国/欧洲（法兰克福）/亚太多区域 | **600+ 模型 / 30+ providers**（官网口径）；同站旧文写 400+/30+ —— ⚠️ 口径随时间变化 | **5% 加价**（充值口径），自带 key 则 0%；无席位费、无最低消费；免费档 200 请求/天；Guardrails 按扫描 token 计费 `[厂商自报]` | 静态 fallback ✅ / 加权负载均衡 ✅ / **延迟路由** ✅ / 策略可嵌套 ✅ / Auto Routing beta（读首条消息选路并锁定 60 分钟）`[厂商自报, beta]` / 质量预测 ❌ | **sub-50ms 开销** `[厂商自报]`；Eventual success 99.25%（2026-04 fallback policies）`[厂商自报]` | ❌ 闭源 |
| **Higress** (阿里) | **Apache-2.0** `[已确认]` | 自托管（Docker / K8s Ingress / Gateway API）+ 阿里云 AI 网关商业版 | **100+ LLM provider** 协议转换 `[厂商自报]` | OSS 免费；商业版按阿里云官网定价 `[信息缺失]` | 静态 fallback ✅ / 多模型负载均衡 ✅ / Token 级限流 ✅ / 语义缓存 ✅ / 复杂度路由 ❌ / 质量预测 ❌ | 未公布 `[信息缺失]` | ✅ 开源，CNCF Sandbox |

---

## 3. 厂商 benchmark 数字的可信度分级表

| 数字 | 谁测的 | 测的是谁 | 测量条件 | 利益相关 | 可信度 | 第三方复现 |
|---|---|---|---|---|---|---|
| **Kong 比 Portkey 快 228%、比 LiteLLM 快 859%** | Kong | Kong 自己 vs 竞品 | 同 12 CPU；具体 payload/上游未公开；Kong 官方页面现已不展示数字，只留「Explore how Kong, Portkey, and LiteLLM stack up on all things performance」 | 🔴 **厂商跑自家对比竞品，最高利益相关** | **D — 最低**。原始页面正文未复核到数字，仅在课程教材与厂商营销页反复出现。数字未定义「快」是吞吐还是延迟 | ❌ 无。TrueFoundry 测了 Kong，但用 1 vCPU、mock 上游、与其自有 Bifrost 测试不同条件，**不能用来验证 228%/859%** |
| **Bifrost 11µs @ 5,000 RPS** | Maxim AI | Bifrost 自己 | AWS t3.xlarge；下游为 mock | 🔴 厂商自测自家 | **C — 可信但未独立验证**。量级合理（Go 单二进制、内存态路由）；测试条件披露较完整 | ⚠️ TrueFoundry 跑了 Bifrost v1.5.7 本体，但未复现 5,000 RPS 压测；同源的 Bifrost-vs-LiteLLM 对比文由竞品撰写 |
| **LiteLLM 8ms P95 @ 1,000 RPS** | LiteLLM | LiteLLM 自己 | mock OpenAI 上游、2–4 实例、4 vCPU/8GB、PostgreSQL、无 Redis | 🟡 自测自家，但**测量条件披露最完整**，且第三方反复引用 | **B — 中等偏高**。条件明确，可自行复现 | ✅ 有第三方在同一条件下跑出 p50 7.1ms / p99 32.2ms / 内存 ~11.8GB（18 workers，2026-06）；另有独立 Fortio 测得 ~3,198 QPS（18 workers）。**注意这些第三方数字比 LiteLLM 自报的差一个量级** —— 因为它们测的是饱和点而非受控吞吐 |
| **LiteLLM Rust 热路径 ~0.05ms / 31.7MB 内存** | LiteLLM | LiteLLM 自己 | 内部基准（自建 AIGateWayBench） | 🔴 厂商自测自家 | **C**。尚未 GA（分阶段至 2026-12-01），当前生产仍以 Python 路径为主 | ❌ 无 |
| **Portkey 20–40ms 开销** | 未署名 | 未署名 | 未知 | 🟠 来源不可考 | **D — 最低**。仅见于二手课程教材与比较文，**未找到 Portkey 或 Kong 的原始 benchmark 页**；与 Portkey 官方「<1ms 启动」的表述冲突 | ❌ 无 |
| **Kong +1ms 中位 / p99 <3ms @1,000 RPS / 单核 3,000+ RPS** | **TrueFoundry**（竞品） | Kong OSS3.9.4 + ai-proxy | 1 vCPU / 2GiB、Azure AKS East US (D4ds v5)、k6 1.0.0、**mock 上游**、2026-11-10~12、两轮全测 + 第三轮中测 | 🟡 **竞品测竞品**（TrueFoundry 自家也卖网关，且文末反复推自家产品） | **B+ — 本类最好的**。方法学最透明（硬件、区域、轮次、边界、失败用例全披露），但**利益相关明确**，且作者自己声明「两次测试负载台阶与集群不同，不可与 Bifrost 那篇直接对比」 | ➖ 由第三方执行（非被测厂商） |
| **Vercel 3.5% 请求 / 5.1% tokens 由 fallback 救回；7 个月、200,000+ 团队；月超 1 万亿 tokens** | **Vercel** | Vercel 自己 | 7 个月内流经 AI Gateway 的真实生产流量；分母 = 流经网关的全部请求/ tokens | 🔴 厂商自报，**无方法学披露** | **C — 数字可信但口径不明**。见 §5专节 | ⚠️ 部分佐证：Vercel Academy 另一篇独立文章重复同一组数字（口径同为「fleet」），说明内部一致，但**仍无第三方审计** |
| **Vercel 路由开销 <20ms** | Vercel | Vercel 自己 | 未公布 RPS / 硬件 | 🔴 | **C**。属「架构设计目标」性质，非实测 | ✅ Cline 的线上 A/B（P99 流式延迟改善 10–14%、错误率降 43.8%）是**真实第三方**，但它测的是端到端效果而非网关纯开销 |
| **Requesty sub-50ms 开销 / 99.25% eventual success** | Requesty | Requesty 自己 | 未公布 | 🔴 | **C**。99.25% 与「单 provider 基线 ~95.5%」的对比是厂商自建对照 | ❌ 无 |
| **Helicone <1ms 计算开销** | Helicone | Helicone 自己 | 自托管 Rust 网关，零网络开销 | 🔴 | **C**。但因产品已在维护模式，**这个数字的实际意义在下降** | ❌ 无 |
| **Cloudflare / Vercel 边缘 1–3ms** | 未知 | 未知 | 未知 | 🟠 | **D**。只见于课程教材，**两家官方均未发布该数字** | ❌ 无 |
| **TrueFoundry ~3–4ms、350+ RPS @1 vCPU** | TrueFoundry | TrueFoundry 自己 | 1 vCPU | 🔴 | **C**。同上 | ❌ 无 |

**分级结论**

- **A 级（第三方在统一条件下复现）**：**基本不存在**。全网没有一个「同一台机器、同一 mock 上游、同一 prompt长度、同时测 3 个以上网关」的公开独立横评。
- **B 级（方法透明、利益相关可标注）**：**仅 TrueFoundry 的 Kong / Bifrost 1 vCPU 系列**。这是目前最值得采信的一组。
- **C 级（厂商自测，条件披露中等）**：LiteLLM 8ms、Bifrost 11µs、Helicone <1ms、Requesty sub-50ms。
- **D 级（不可采信）**：**Kong 228%/859%**（原始页已无数字）、**Portkey 20–40ms**（无一手出处）、**Cloudflare/Vercel 1–3ms**（无官方出处）。
- **⚠️ 反直觉发现**：Kong 自家 benchmark 称 LiteLLM 在 ~2,000 RPS 崩溃（8GB 内存、级联失败），而 LiteLLM 自称 Q1 2026 已达单实例 5,000 QPS 无失败。**两家都用自己的数据讲对方不行，这个矛盾没有被第三方裁决过。**

---

## 4. 能力对比：路由到底做到了什么程度

### 4.1 五档分层（这是本节的核心结论）

| 档位 | 能力定义 | 谁做到了 |
|---|---|---|
| **L0 · Table stakes** | 静态 fallback / 重试 / 超时 / 限流 / 统一 OpenAI 兼容接口 | **全部 14 家**（无一例外） |
| **L1 · 成本/延迟加权** | 按价格、延迟、权重、可用性分流量 | OpenRouter（价格平方反比）、Bifrost（加权 + 自适应）、Requesty（latency policy）、Cloudflare（预算节点可把流量切到备用模型）、LiteLLM（延迟路由 / 用量预算路由）、Higress（多模型负载均衡） |
| **L2 · 规则式条件路由** | 按 metadata / header / 请求体字段 / CEL 表达式分支 | Portkey（conditional routing）、Cloudflare（Dynamic Routing 条件分支）、Bifrost（CEL 规则 + 模型别名）、LiteLLM（router 配置）、Vercel（有序 fallback chain） |
| **L3 · 复杂度路由（分类器）** | 按请求「难度」把简单请求压到便宜模型 | **只有 Bifrost**（complexity router，分类器实现，非学习模型）；Orq.ai 的 Smart Router 声称按质量策略但**方法未公开** `[信息缺失]` |
| **L4 · 信号驱动的质量重排** | 用持续采集的线上信号自动重排 | **只有 OpenRouter Auto Exacto**：每 5 分钟用「吞吐 + tool-call 遥测 + 自身 benchmark harness（GPQA Diamond / Tau2-Bench Airline）」重评全部 provider，含 tools 的请求默认启用。声称效果：GLM-5 工具调用错误率 −88%（约 8%→1%）、gpt-oss-120b 错误率 −36%（5.6%→3.5%，TauBench 53%→55%）、DeepSeek V3.2 错误率 −16% 且 TauBench 69%→74% `[厂商自报]` |
| **L5 · per-prompt 质量预测（该选哪个模型）** | 按每条 prompt实时预测「便宜模型够不够好」 | **❌ 网关层无人做到。** Maxim AI 自己的横评承认：RouteLLM、NVIDIA LLM Router blueprint 这类 learned router「选模选得好，但把 failover、budgets、audit 留给别的基础设施」 |

### 4.2 关键分歧点：Auto Exacto 不是「模型质量路由」

这是最容易被误读的一点。**OpenRouter Auto Exacto 重排的是「同一个模型的不同 provider」**，不是「该用哪个模型」。
→ [来源: How OpenRouter Chooses a Provider: Routing and Fallbacks \| Agent.Space \| https://agent.space/blog/openrouter-provider-routing \| 核验 2026-08-27]（明确写「Auto Exacto 不执行工具，只改变推理请求的 provider 顺序」）

它的价值场景是**同一开源模型挂在不同推理服务商上，工具调用可靠性差一个数量级**。OpenRouter 自述的两点反直觉发现也值得记：(1) 量化精度不是主因，**tool-call 解析器**才是元凶；(2) 新服务商先进「数据不足」中间层，攒够流量才参与评级。

→ [来源: OpenRouter Auto Exacto 上线：工具调用错误率直降 88%，质量路由全默认开启 \| 觉醒学院 \| https://www.jxxy.net/ai/articles/openrouter-auto-exacto-tool-calling-routing \| 2026-03]

### 4.3 「learned routing」到底有没有？——逐家判定

| 产品 | 是 learned routing 吗 | 判定依据 |
|---|---|---|
| OpenRouter | **半个**。Auto Exacto 是**批量、周期性、基于聚合线上遥测**的 provider 重排，不是 per-request 预测；Auto Router 是模型选择，但机制未完全公开 `[信息缺失]` | Agent.Space /觉醒学院 / Latent Space |
| Bifrost | **不是**。complexity router 是分类器（规则/启发式），CEL 路由是表达式 | Maxim AI 自家横评 |
| Portkey | **不是**。conditional routing 是「成本、延迟、权重、metadata、fallback 顺序」的静态规则；第三方明确指出「模型 B 等于模型 A 的决定留给你在配置里」 | [来源: Portkey Alternative (2026) \| Parity Layer \| https://paritylayer.com/blog/portkey-alternative \| 2026]（竞品视角，但描述与 Portkey 官方文档一致） |
| Cloudflare | **不是**。Dynamic Routing 是版本化的条件分支 + 预算节点 + 百分比节点，全规则；Cloudflare 自己在文档里说「团队自己负责决定要送哪些延迟和可用性信号、设什么阈值、怎么测 fallback」 | [来源: Which Service Supports AI Routing Rules… \| Cloudflare \| https://www.cloudflare.com/perspectives/which-service-supports-ai-routing-rules-for-cost-latency-region-or-availability \| 2026] |
| Vercel | **不是**（公开可见部分）。有序 fallback chain + 成本感知排序 | Vercel 官方文档 |
| Requesty | **不是**。failover / 加权 / 延迟三类策略；Auto Routing 处于 beta，机制为「读首条消息 → 选路 → 锁定 60 分钟」，属启发式 | Requesty 官方 + [来源: Requesty \| Tom Rochette \| https://www.tomrochette.com/agents/model-access/requesty \| 2026-11-17 最后核验] |
| Orq.ai | **声称是，未证实**。Smart Router 支持成本与质量策略，但质量策略算法未公开 | [来源: Orq.ai Pricing in 2026 \| TechYorker \| https://techyorker.com/products/orq-ai/pricing \| 2026-10-08] |
| LiteLLM / Kong / TrueFoundry / Helicone / Higress | **不是**，均为规则式 | 各家文档 |

### 4.4 一个必须点破的结构性问题

**网关层没有「质量反馈闭环」。** 网关做选模决策，但「便宜模型在**我的** prompt 上够不够好」这个判断，需要 eval 数据流，而这正是 Braintrust / Opik / Langfuse 的地盘，也是 Bifrost 母公司 Maxim AI 同时卖 eval 的原因。**这层能力天然横跨两个产品边界，没有单家做全。** 这也解释了为什么 Parity Layer 这类小厂能以「proof-based routing」切入 —— 它做的是「先用你自己的 prompt 证明便宜模型达标再切」，正好补的就是网关不做的那个缺口 `[推断]`。

---

## 5. 可靠性事实核查：Vercel 的 3.5% / 5.1%

### 5.1 出处与口径

**原始出处** `[厂商自报]`：
> "Across seven months of AI Gateway traffic and over 200,000 teams, fallback routing rescued 3.5% of all requests and 5.1% of all tokens that crossed the gateway."

→ [来源: Vercel AI Gateway vs. Cloudflare AI Gateway \| Vercel \| https://vercel.com/i/vercel-ai-gateway-vs-cloudflare-ai-gateway \| 访问 2026-11-27]

**同源佐证**（独立文章、同一组数字）：
> "Across the fleet, 3.5% of requests and 5.1% of tokens complete only after failing over to another provider."

→ [来源: LLM cost management: how to track and control model spend in production \| Vercel Academy \| https://academy-front.vercel.sh/i/llm-cost-management-track-control-model-spend \| 2026-05 数据引用]

**关于「月超 1 万亿 tokens」** `[厂商自报]`：中文二手转述为「在其规模上是每月超过一万亿 token」（原文："at their scale this is over a trillion tokens a month"）。Vercel 官方对比文中**没有**这个绝对值，只有3.5% / 5.1% 两个比率和「200,000+ teams / 7 个月」的规模描述。
→ [来源: Tool Highlight: Vercel AI Gateway \| Dreaming Press \| https://dreaming.press/posts/tool-highlight-vercel-ai-gateway-one-key-failover-zero-markup.html | 2026]

### 5.2 口径分析 —— 这个数字**不能**按字面理解

| 维度 | 事实 |
|---|---|
| 分母 | 「流经网关的全部请求 / tokens」，**不是**「所有被网关处理的业务请求」 |
| 分子定义 | 「只有经过 fallback 才成功」的请求/ tokens —— 即**原始 provider 失败**的量 |
| 观测窗口 | 7 个月，200,000+ 团队（Vercel 自报活跃团队数） |
| 绝对量级 | 未披露推算方法；「超 1 万亿 tokens/月」是二手转述，非官方数字 |
| 披露缺失 | **未披露**：原始失败率、错误类型分布、重试与 fallback 的归因边界、是否含超时、是否含用户级 4xx、fallback 后的质量是否下降 |
| 审计 | **无第三方复现** |
| 利益相关 | 🔴 Vercel 在自家对比文中用它证明自家 failover 优于 Cloudflare |

**结论** `[推断]`：3.5% 反映的是 **Vercel 2026 年 4 月上线自动 failover 以来、其自身网关流量中的上游失败率**，它同时受 (a) 上游供应商真实质量、(b) Vercel 接入的 provider 组合、(c) 客户自选模型分布 影响。**它衡量的是 Vercel 的 provider 组合质量，不是「Vercel 的 failover 有多强」**。横向比较时，这三个变量都无法标准化。

**可以合理引用的方式**：
> Vercel 自报（2026 年，7 个月、200,000+ 团队的真实网关流量），fallback 救回了 3.5% 的请求和 5.1% 的 tokens；该数字为厂商自报、无第三方审计、且高度依赖其 provider 组合与客户模型分布。

**不可引用的方式**：把它当成「用了 Vercel 就有 3.5% 可用性提升」或「Cloudflare 没有 failover 所以救不回」。

### 5.3 同篇对比里的其他可核事实

| 事实 | 来源 |
|---|---|
| Vercel failover 是「同模型换 provider」；Cloudflare 需要手工配置有序 fallback 数组，且可换模型 | Vercel 对比文 |
| Cloudflare Unified Billing 收 5%；Vercel token 零加价（含 BYOK） | Vercel 对比文 + Cloudflare 官方定价页（互相印证） |
| Cloudflare 免费档 100,000 条日志/账号（全网关共享），日请求 1,000 的网关不到 4 个月耗尽 | Vercel 对比文 `[单一来源]`；与 Cloudflare 官方 Limits 页一致 |
| Cloudflare 免费 DLP 只有 2 个预定义 profile；Guardrails 仍是 Beta | Vercel 对比文 |
| Cloudflare 缓存只支持**完全匹配**（按整个请求体），**两家都不支持语义缓存** | Vercel 对比文 `[厂商互评]`，与 Cloudflare 官方文档不冲突 |
| **Vercel BYOK 请求失败时会用 Vercel 系统凭据重试，并计入用户 credits —— 该行为目前无法关闭** | Vercel 官方 FAQ `[厂商自报]`，这是个重要的 BYOK 成本模型陷阱 |
| Vercel 按 key 预算超限返回 **HTTP 402** | Vercel Academy `[厂商自报]` |
| 2026 年 5 月 Vercel 网关网络上的支出环比 **+43%**，同期单 token 价格不变（因为负载转向更重/更高质量的模型） | Vercel Academy `[厂商自报]` |
| 2026-04 起 Vercel 自动重试瞬时上游错误，最多 5 次、可配 backoff | 二手转述 + Vercel 官方对比文 |

---

## 6. 中国厂商在这一层的位置

### 6.1 阿里 Higress —— 唯一的开源对标物

| 维度 | 事实 | 来源 |
|---|---|---|
| 许可证 | **Apache-2.0** | [来源: Higress — open-source Integration Orchestration \| GTM Stacker \| https://gtmstacker.com/registry/tool/higress \| 2026-10-13] + [来源: Higress \| ThirdBrAIn KB \| https://thirdbrain.tech/KB-AI/ai-infrastructure/higress \| 2026-10-08] |
| 架构 | Envoy + Istio 内核，Go 实现，Wasm 插件（Go/Rust/JS）热加载 | 同上 |
| 定位 | AI 原生 API 网关，兼具 K8s Ingress控制器（兼容 Gateway API） | 同上 |
| 覆盖 | **100+ LLM provider** 协议转换；MCP 网关（可把 REST API 转成 MCP Server）；openapi-to-mcp 工具 | [来源: Higress 深度解析 \| 程序员茄子 \| https://chenxutan.com/d/4386.html \| 2026] |
| 能力 | Token 级限流、语义缓存、多模型负载均衡与 fallback、内容安全、灰度发布 | 同上 |
| 商业版 | 阿里云 AI 网关（商业托管） | [来源: ThirdBrAIn KB \| 2026-10-08] |
| 仓库迁移 | `alibaba/higress` → **`higress-group/higress`**（硬编码旧路径的自动化需更新） | [来源: Higress — the AI-native gateway with a plugin habit \| shivam2003.com \| https://shivam2003.com/posts/ain-higress \| 2026-09-27] |
| 版本 | v2.2.4 (2026-08-13) → v2.2.5 (2026-10-04) → **v2.2.6 (2026-11-10)**；发布节奏约 6–8 周 | [来源: 同上] + [来源: NAS 应用商店 Higress 页 \| nasapp.store \| https://nasapp.store/higress \| 2026-11] |
| CNCF Sandbox 入选时间 | ⚠️ **冲突**：一源称 **2026-03-15** 入选；另一源称 **2026-06-30** 随 v2.2.3 宣布入选 `[信息缺失，待官方确认]` | [来源: Learn AI Wiki \| https://ai.miraheze.org/wiki/Higress \| 截至 2026-09] vs [来源: 程序员茄子 \| 2026] |
| Gateway API Inference Extension | v2.2.4 起支持（按 model identity、请求关键性、GPU 利用率、推理队列深度路由） | 同上 |
| 生产规模 | 支撑阿里云内部（通义百炼、机器学习平台）；携程、阿里内部使用 | [来源: 程序员茄子 \| 2026] |
| 延迟数据 | **未公布** `[信息缺失]` | — |

### 6.2 腾讯云 AI 网关 —— 有正式产品线 `[已确认]`

→ [来源: 模型服务 \| 腾讯云官方文档 \| https://cloud.tencent.com/document/api/1093/134817 \| 访问 2026-11-27]

- **标准供应商**：混元、OpenAI、Anthropic、Google-Gemini、DeepSeek、Qwen、月之暗面、智谱、**百度千帆**、腾讯云 TI-ONE MaaS
- **MaaS 供应商**：TokenHub、AWS Bedrock、Azure OpenAI、**火山方舟**、Google Vertex AI
- **自定义供应商**：可手动填服务地址或关联服务来源
- **模型协议**：支持 OpenAI 兼容 + Anthropic 兼容
- **生命周期管理**：三态管理、手动下线控制流量、按供应商协议分类健康检查、异常自动摘除流量、恢复后自动回归；状态变更记入操作记录与事件中心
- **健康检查默认值**：检查间隔 30s、超时 5s、失败阈值 3 次、恢复阈值 1 次、探测路径 `/v1/models`
- **调度**：负载均衡算法可选（加权轮询权重参与流量分配）；实例从注册中心/容器集群同步
- **另有独立的「模型路由产品概述」文档（2026-09-22）** → [来源: 2026 国内 MaaS 平台有哪些 \|51ima.com \| https://www.51ima.com/news/13822.html \| 2026-10]

### 6.3 火山引擎 / 百度 / 其他

| 厂商 | 状态 |
|---|---|
| **火山引擎** | 火山方舟主要是**模型广场 / MaaS**（豆包系列为主）；在腾讯云 AI 网关中作为「MaaS 供应商」被接入。**本次未核到独立的火山「AI 网关」官方产品页与定价** `[信息缺失]` |
| **百度** | 百度千帆同样是 **MaaS 平台**（文心系列为主），在腾讯云 AI 网关中作为标准供应商出现。**本次未核到百度独立的「AI 网关」产品** `[信息缺失]` |
| **华为云** | 出现在 MaaS 平台对比清单中，未核到独立网关产品 `[信息缺失]` |
| **网宿科技** | **网宿边缘 AI 网关**，定位企业级多模型统一接入、智能调度、边缘加速、安全治理；内置 Auto 智能路由 / AI 缓存 / 模型回退与限流 `[厂商自报]` → [来源: 企业多模型调用成常态，国内大模型网关服务商盘点 \| 网宿科技 \| https://www.wangsu.com/news/content/blog/4305 \| 2026] |
| **运营商系** | 中国移动移动云（中国联通元景聚合 200+ 模型、中国电信 50+ 余款）、共绩算力（聚合型统一网关，2026-11 完成数亿元新一轮融资）`[单一来源]` → [来源: 国内 MaaS 平台有哪些 \| IT之家 \| https://www.ithome.com/1/032/623.htm \| 2026] |
| **安全厂商 / 集成商** | 普元信息、API7、AISIX、New API、东方通 AI 网关（目前仍以 POC 试点为主）、快快云安全、奇安信等 → [来源: 企业级AI网关厂商全景 \| 腾讯云开发者社区 \| https://cloud.tencent.com/developer/article/2791629 \| 2026] |

### 6.4 国内市场格局（口径均为二手聚合，需谨慎引用）

| 数字 | 口径 | 来源 |
|---|---|---|
| 2026 年中国大模型网关市场规模预计**突破 120 亿元**，双位数增长 | 多家市场研究机构聚合，`[单一来源]` | [来源: 企业级AI网关怎么选 \| 腾讯云开发者社区 \| https://cloud.tencent.com/developer/article/2781362 \| 2026] + [来源: IT之家 \|2026] |
| 国内 LLM AI 网关细分市场**年复合增速 ~40%+** | 恒州诚思《LLM AI 网关市场研究报告》`[单一来源]` | 同上 |
| 2026 年**全球** AI 网关市场约 **$27.6 亿**，CAGR ~27% | The Business Research Company测算 `[单一来源]` | 同上 |
| 到2028 年 **70%** 多模型应用团队将通过网关运作；市场 24 个月内从 **<$2.5 亿 → $10 亿** | **Gartner**（2025 年预测）`[单一来源, 未见原报告]` | [来源: 企业级AI网关厂商全景 \| 腾讯云开发者社区 \| 2026] |
| 中国信通院 2026 年将 AI 网关纳入**可信云评估体系**：7 大能力板块 / 24 个子能力 | `[单一来源]` | 同上 |
| 企业级用户平均接入的大模型供应商**已达 3 家以上** | 多家 2025–2026 调研聚合 `[单一来源]` | [来源: 网宿科技 \| 2026] |
| 生产环境平均接入模型数 ≥5 的团队占比从 **29% → 37%** | `[单一来源]` | [来源: Jannik Hansen（转述 Vercel 对比文）\| https://jannikhansen.com/en/news/vercel-vs-cloudflare-ai-gateways-production-trade-offs-compared \| 2026] |
| 94% 的企业至少使用一个 AI 网关 | Gartner 通过 Cloudflare 引用 `[单一来源]` | [来源: Cloudflare 博客 \| https://blog.cloudflare.com/ai-gateway-2026/ \| 2026] |

**格局判断** `[推断]`：国内这一层的**形态与海外完全不同** —— 海外是「独立创业公司 + 开源项目」，国内是「云厂商产品线 + 安全厂商转型 + 运营商 MaaS」。开源侧只有 Higress 一个能对标 LiteLLM/Bifrost 的项目。这对选型的直接含义是：**国内企业如果已有云厂商合同，AI 网关大概率是云厂商的一个模块而不是独立采购项；只有私有化/信创/数据不出境场景才必须看独立开源方案。**

---

## 7. 选型决策树

```
起点：你要在应用和模型厂商之间放一层网关
│
├─ Q1. 数据能不能出你的网络 / 有数据驻留或信创硬要求？
│   ├─ 是 → 【必须自托管】
│   │   ├─ 已有 Envoy/Istio/K8s Ingress，或想要一个网关同时管 API 与 AI
│   │   │   → **Higress**（Apache-2.0，CNCF Sandbox，Wasm 生态，最省事）
│   │   ├─ 已有 Kong Gateway存量，想加 AI 能力而不换栈
│   │   │   → **Kong AI Gateway**（open-core，注意 AI 插件部分是 Enterprise-only）
│   │   ├─ Python 团队，要最广 provider 覆盖、预算/审计/Spend tracking
│   │   │   → **LiteLLM**（MIT）。⚠️ 必须做供应链加固（私有镜像 + digest pin + 凭证轮换）
│   │   ├─ 追求最低请求开销 + 强治理（RBAC/SSO/审计/VPC/气隙）
│   │   │   → **Bifrost**（Apache-2.0，Go 单二进制，11µs@5k RPS）
│   │   ├─ 要 guardrails + PII 脱敏 + 审计 + MCP 治理一体，且能接受 PANW 路线
│   │   │   → **Portkey OSS**（MIT）或等 **Prisma AIRS AI Gateway** 正式 GA
│   │   └─ 需要 eval / tracing 与网关同一条数据流
│   │       → **Braintrust**（proxy MIT，平台 open core）or **MLflow AI Gateway**（Apache-2.0，零加价）
│   └─ 否（可上云）→ 走 Q2
│
├─ Q2. 团队有没有专职平台/运维能力去养一个网关？
│   ├─ 没有，量小（<500 RPS）→ 【托管，零运维】
│   │   ├─ 已在 Next.js/AI SDK/TypeScript 栈
│   │   │   → **Vercel AI Gateway**（token 零加价、自动 failover、sub-20ms）
│   │   ├─ 已在 Cloudflare Workers 栈，要缓存 + DLP + Guardrails
│   │   │   → **Cloudflare AI Gateway**（核心免费，但注意 5% 充值费 + 日志上限 + 无自动 failover）
│   │   ├─团队用 Python 且想要「网关 + eval + prompt 管理 + agent 编排」一套
│   │   │   → **Orq.ai**（EU 数据驻留、VPC/on-prem、Smart Router，但质量策略不透明）
│   │   ├─ 需要硬性 EU/GDPR 数据驻留 + 托管
│   │   │   → **Requesty**（法兰克福网关，5% 加价）
│   │   └─ 主要是选模探索、要400+ 模型和最多 provider
│   │       → **OpenRouter**（现已属 Stripe；注意 5.5%/8% 充值费）
│   └─ 有，但不想自己写路由逻辑 → 同样走上面的托管选项，只是可以更激进地用 BYOK
│
├─ Q3. 【关键】你需不需要「按质量选模型」？
│   ├─ 不需要，只要 fallback + 成本可见 → 上面的选择全都够用，**别为不存在的功能付钱**
│   ├─ 需要「同一个模型跨 provider 的可靠性排序」（Agent 工具调用场景）
│   │   → **只有 OpenRouter Auto Exacto 做这个**（每 5 分钟重评 provider）
│   │      ⚠️ 自托管网关里没有等价物 —— 得自己搭
│   └─ 需要「这条 prompt 用便宜模型够不够好」（L5 真实质量预测）
│       → **网关层没有现成方案。** 路径：网关负责 fallback/预算/审计，
│         质量判断外挂 eval（Braintrust / Opik / MLflow）自建闭环，
│         或直接买「proof-based routing」这类专门产品
│
├─ Q4. 已在某个 API 管理栈上？（成本最低的约束，优先级最高）
│   ├─ Kong → Kong AI Gateway
│   ├─ Envoy/Istio/K8s → Higress
│   ├─ Cloudflare Workers → Cloudflare AI Gateway
│   ├─ Next.js + AI SDK → Vercel AI Gateway
│   ├─ MLflow / Langfuse / Braintrust / Opik 已在用 → 对应平台的 AI Gateway
│   └─ 什么都没有 → 从 LiteLLM（自托管）或 OpenRouter（托管）起步
│
└─ Q5. 规模？
    ├─ <500 RPS、预算敏感 → 托管零加价（Vercel）或自托管 LiteLLM
    ├─ 500–2,000 RPS、要 TTFT P99 < 100ms → **Kong**（第三方实测 +1ms 中位）或 **Cloudflare/Vercel 边缘**；避开 Portkey
    ├─ >2,000 RPS / 高并发 → **Bifrost**（Go，单核 3,000+ RPS 量级）或 LiteLLM 的 Rust 路径（GA 后）
    └─ 长时 Agent 流式、MCP 高并发 → 需单独压测；注意默认 streaming 首 token 延迟
        （Kong 默认 58–136ms，需 response_buffering:false 才能降到 1–5ms）
```

**三条硬规则**（无论选谁）：
1. **先定数据边界，再定产品形态。** 数据驻留一票否决。
2. **把网关当 tier-zero 基础设施运维**：私有镜像、digest pin、独立校验、凭证隔离、egress 限制。LiteLLM 一年内被投毒两次、且第二次带有效签名，说明**签名不是安全证明**。
3. **不要用「厂商 benchmark」做选型依据。** 用 §3 的分级表：这个数字是厂商自测还是第三方测？条件是什么？绝大多数不可横向比较。要比，就自己用同一 mock 上游、同一 prompt 长度、同一硬件跑一遍。

---

## 8. 信息缺口

### 8.1 高优先级（影响选型结论）

| # | 缺口 | 为什么重要 | 建议动作 |
|---|---|---|---|
| 1 | **Kong 自家 benchmark 的原始页面已无数字**（`konghq.com/performance-comparison/kong-vs-litellm` 现在只剩营销文案） | 228%/859% 是全网流传最广的网关性能结论，但目前无法回溯到 Kong 的一手出处、测试方法与 payload | 查 Kong 2026 年 archive.org快照；或直接放弃这个数字 |
| 2 | **Portkey 20–40ms 开销无一手出处**，且与官方「<1ms 启动」表述冲突 | 直接影响「Kong vs Portkey」的成本对比 | 查 Kong 原始 benchmark 或 Portkey 官方 benchmark 页 |
| 3 | **Portkey 许可证冲突**：GitHub `Portkey-AI/gateway` 的 LICENSE 是 **MIT**，但多个二手源（含百度百科、竞品文）称 **Apache-2.0** | 合规审查要看准确许可证 | 直接读仓库 LICENSE + 确认 enterprise 目录是否有独立许可证（本次只看了 `main` 分支根目录） |
| 4 | **Bifrost「provider 数」口径冲突**：Maxim 自称 23+/25+，TrueFoundry 实测 v1.5.7 为 89 providers / 3,020 models | 不知道哪个是「厂商」哪个是「endpoint operator」，就无法与 OpenRouter 的「80 providers」对比 | 读 Bifrost 官方 model catalog 文档确认定义 |
| 5 | **Higress 入选 CNCF Sandbox 的确切日期**（2026-03-15 vs 2026-06-30 两说） | 引用官方 CNCF 页面即可解决 | 查 cncf.io 的 Sandbox 项目页 |
| 6 | **Helicone 从 Mintlify 到 Experiential Labs 的时间与性质**（分拆？二次出售？团队是否转移？） | 决定「Helicone 还能不能用多久」的判断 | 只有 helicone.ai 横幅「Details to come soon」，需等官方公告 |
| 7 | **LiteLLM 的 Rust 热路径何时 GA、当前生产实际开销** | 官方数字（0.05ms）与现状（7.5ms Python 路径）差 100 倍，选型时按哪个算 | 跟踪 v1.110.x / 1.111.x release note，确认 rollout 到 2026-12-01 的完成度 |
| 8 | **LiteLLM 10 月事件的攻击者归属** | 判断是否会再次发生、是否有缓解措施可依赖 | 目前无任何组织被识别；等 LiteLLM 或第三方后续披露 |

### 8.2 中优先级

| # | 缺口 |
|---|---|
| 9 | **Vercel 3.5%/5.1% 的原始失败率与错误类型分布**未披露，无法判断是上游质量问题还是自身 failover 强度 |
| 10 | **Kong AI Gateway 官方定价页未核到**（$100/模型/月、Plus 层5 个上限来自课程教材转述） |
| 11 | **Kong Gateway OSS 许可证未直接核验**（业界普遍为 Apache-2.0，本次无一手证据） |
| 12 | **Orq.ai Smart Router 的「质量策略」算法未公开** —— 声称有质量路由但无法验证 |
| 13 | **OpenRouter Auto Router 的选模机制未完全公开**（是否 learned、是否 per-request） |
| 14 | **火山引擎是否有独立「AI 网关」产品线**、百度是否有对应产品 —— 本次只核到它们作为 MaaS 供应商/平台 |
| 15 | **百度千帆 / 火山方舟 / 腾讯云 AI 网关的官方定价页**未核到（国内三家的价格对比做不了） |
| 16 | **中国大模型网关市场规模 120 亿元 / CAGR 40%** 等数字全部来自二手聚合，未见原始报告；The Business Research Company 的 $27.6 亿同理 |
| 17 | **Gartner「2028 年 70% 团队用网关」与「市场 24 个月内 $2.5 亿→$10 亿」** 未见原报告，只在腾讯云转载文中出现 |
| 18 | **LiteLLM 当前稳定版本与 LTS 线**：核查到 1.110.2 稳定、1.108.x LTS（2026-11），需确认当前最新 |
| 19 | **Braintrust Gateway GA 定价未公布**（公测免费），无法做 TCO 对比 |
| 20 | **Helicone pricing 页口径与实际可能已变**（第三方2026-11 观察与官方 pricing 页存在细微出入） |

### 8.3 低优先级 / 边界说明

| # | 缺口 |
|---|---|
| 21 | 多个二手横评（Gatewayscore、TechYorker、iTechGuides、vioscale、flatkey）都是**编辑评分/营销内容**，本笔记只采信其「引用一手来源」的部分，未采信评分 |
| 22 | TrueFoundry 发布的 Kong / Bifrost / LiteLLM / Requesty 横评虽然方法透明，但 **TrueFoundry 本身是竞品**，文中有明显的自家导流倾向，读者需自行折扣 |
| 23 | 本次调研**未覆盖**：Envoy AI Gateway / Agent Router、agentgateway、kagent、TensorZero（据称已归档）、Manifest、Polyrouter、Eden AI、IBM ContextForge、MLflow AI Gateway 的完整细节 —— 按 brief 边界，Agent 网关属编排层 |
| 24 | 本次调研**未覆盖**：语义路由算法层（RouteLLM、NVIDIA LLM Router blueprint）与 Agent 编排层（按 brief 边界排除） |
| 25 | 绝大多数厂商的**模型覆盖数字是自报且口径不明**（模型 vs endpoint vs provider），本笔记已逐条标注，但无法统一校准 |

---

## 9. 来源清单（28 个独立一手/高质量来源，另有 ~35 个二手用于交叉验证）

**一手（厂商官方 / 官方文档 / GitHub）**
1. PANW Completes Acquisition of Portkey — paloaltonetworks.com — 2026-05-29
2. PANW to Acquire Portkey — investors.paloaltonetworks.com — 2026-04-30
3. PANW Blog: Securing and Governing AI Agents At Scale — 2026-05
4. Portkey Changelog 2026 April — portkey.ai/docs/changelog — 2026-04
5. Portkey Blog: The Gateway Grew Up（Gateway 2.0 开源）— portkey.ai — 2026-03
6. Portkey-AI/gateway LICENSE（MIT）— raw.githubusercontent.com — 访问 2026-11-27
7. Mintlify acquires Helicone — mintlify.com/blog — 2026-03-03
8. Helicone 官网首页（Experiential Labs 横幅）— helicone.ai — 访问 2026-11-27
9. LiteLLM: Security Update: Suspected Supply Chain Incident — litellm.vercel.app/blog — 2026-03-24→03-30
10. LiteLLM: Security Townhall Updates — docs.litellm
</task_output>