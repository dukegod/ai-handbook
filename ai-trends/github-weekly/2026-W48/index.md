---
title: '2026-W48 GitHub 周报：AG-UI 1.0 冻结规范，阿里把「不能错的环节」交还工程代码，工具接入拼能力探测三件套'
description: '2026-11-17 ~ 2026-11-23 的 GitHub 热榜与涨星盘点——13 个周榜条目里 11 个面向 Agent 工具链，吸走 39,818 star 占周榜总涨星 42,050 的 94.7%；AG-UI 1.0 发布冻结规范与生成式 SDK，阿里 open-code-review 把文件选择与注释定位交还工程代码，月榜第二的安全审计 skill 已 70 天没提交'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-11-23
---

# 2026-W48 GitHub 周报

📅 数据窗口：2026-11-17 ~ 2026-11-23 ｜ 来源：GitHub Trending 官方口径

> **TL;DR**：周榜 **13 条**，**11 条面向 Agent 工具链**，吸走 **39,818 star，占总涨星 42,050 的 94.7%**（上期 75.6%）。四条值得记：**AG-UI 1.0 发布冻结规范与生成式 SDK**；**阿里 `open-code-review` 把「文件选择」和「注释定位」从模型手里拿走**；**工具接入层同时冒出三种解法**——能力探测、检索式知识库、办公工作面；**上期点名的反例被坐实**：`cloudflare/security-audit-skill` 稳居月榜第二，最近提交仍停在 2026-09-14，已 70 天未提交。

## 一、本周热榜全表（13 个）

> 榜位按 **Trending 页面顺序**（趋势分排名），**不等于涨星排名**——涨星排序见第三节。

| 榜位 | 仓库 | 本周涨星 | 总 star | 语言 | 一句话 |
| --- | --- | ---: | ---: | --- | --- |
| 1 | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | +2,815 | 14,481 | TypeScript | 本地评审面 |
| 2 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +2,683 | 11,980 | TypeScript | Stitch 技能 |
| 3 | [GoogleChrome/modern-web-guidance-src](https://github.com/GoogleChrome/modern-web-guidance-src) | +3,575 | 10,266 | TypeScript | Web 实践库 |
| 4 | [alibaba/open-code-review](https://github.com/alibaba/open-code-review) | +3,700 | 55,464 | Go | 确定性 + Agent |
| 5 | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | +4,731 | 72,855 | Python | 多源调研 skill |
| 6 | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | +2,268 | 58,880 | TypeScript | DevTools MCP |
| 7 | [tradermonty/claude-trading-skills](https://github.com/tradermonty/claude-trading-skills) | +2,616 | 7,815 | Python | 交易者技能 |
| 8 | [ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui) | +3,620 | 21,233 | TypeScript | Agent 协议 |
| 9 | [meta/astryx](https://github.com/meta/astryx) | +3,626 | 32,285 | TypeScript | agent-ready 设计 |
| 10 | [pookjw/HermesEnabler](https://github.com/pookjw/HermesEnabler) | +461 | 2,408 | Objective-C | Watch 表盘 |
| 11 | [we-promise/sure](https://github.com/we-promise/sure) | +1,771 | 17,379 | Ruby | 个人财务 |
| 12 | [dream-num/univer](https://github.com/dream-num/univer) | **+6,436** | 31,307 | TypeScript | 办公 SDK |
| 13 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | +3,748 | 9,820 | Python | FFmpeg 工具 |

> AI 相关 11 条，占周榜涨星 **94.7%**（上期 75.6%）。

## 二、本月热榜（`since=monthly`，按月涨星降序）

| # | 仓库 | 本月涨星 | 总 star | 涨星/存量比 | 方向 |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | [pingdotgg/t3code](https://github.com/pingdotgg/t3code) | **+41,514** | 72,183 | 57.5% | Harness 控制 |
| 2 | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | +39,307 | 77,156 | 50.9% | **审计 Skill（70 天未提交）** |
| 3 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | +30,634 | 115,111 | 26.6% | 设计词汇表 |
| 4 | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | +29,000 | 59,615 | 48.6% | 反 AI 味设计 |
| 5 | [milind-soni/OpenMausBot](https://github.com/milind-soni/OpenMausBot) | +21,485 | 26,898 | **79.9%** | 多 Agent 团队 |
| 6 | [sherlock-project/sherlock](https://github.com/sherlock-project/sherlock) | +21,408 | 115,934 | 18.5% | 查社交账号（非 AI） |
| 7 | [HKUDS/DeepTutor](https://github.com/HKUDS/DeepTutor) | +19,718 | 61,669 | 32.0% | 个性化辅导 |
| 8 | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | +18,847 | 88,368 | 21.3% | HTML 渲染 |
| 9 | [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | +17,416 | 119,121 | 14.6% | 跨会话记忆 |
| 10 | [anthropics/skills](https://github.com/anthropics/skills) | +16,473 | 199,081 | 8.3% | 官方 Skills |
| 11 | [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) | +12,006 | 31,683 | 37.9% | SEO skill |
| 12 | [elementalsouls/Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | +11,667 | 18,106 | 64.4% | 漏洞猎捕 |
| 13 | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | +9,083 | 53,451 | 17.0% | 浏览器自动化 |
| 14 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | +7,477 | 9,820 | **76.1%** | FFmpeg 工具 |
| 15 | [Jakeschincariol/instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) | +5,773 | 8,352 | 69.1% | Instagram 运营 |
| 16 | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | +4,793 | 14,481 | 33.1% | 人在环路 |
| 17 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +3,189 | 11,980 | 26.6% | Stitch 技能 |

> 16 条与 Agent 相关，合计 **288,382 star，占月榜涨星 309,790 的 93.1%**。

## 三、本周涨星 TOP 10

| 排名 | 仓库 | 本周涨星 | 涨星/存量比 | 判读 |
| ---: | --- | ---: | ---: | --- |
| 1 | [dream-num/univer](https://github.com/dream-num/univer) | **+6,436** | 20.6% | 2022 老仓焕新，独吞周榜 15.3% 涨星 |
| 2 | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | +4,731 | 6.5% | 存量走量，仅 23 issue |
| 3 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | +3,748 | **38.2%** | 建仓 81 天，新项目爆发 |
| 4 | [alibaba/open-code-review](https://github.com/alibaba/open-code-review) | +3,700 | 6.7% | 大厂工具持续吸量 |
| 5 | [meta/astryx](https://github.com/meta/astryx) | +3,626 | 11.2% | 上期冠军降温仍留榜 |
| 6 | [ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui) | +3,620 | 17.0% | 协议层，1.0 冻结规范 |
| 7 | [GoogleChrome/modern-web-guidance-src](https://github.com/GoogleChrome/modern-web-guidance-src) | +3,575 | 34.8% | 新项目爆发，无 release |
| 8 | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | +2,815 | 19.4% | 上期深读项目在榜 |
| 9 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +2,683 | 22.4% | 官方标准落地 |
| 10 | [tradermonty/claude-trading-skills](https://github.com/tradermonty/claude-trading-skills) | +2,616 | 33.5% | 垂直 skill，无 release |
> 周榜与月榜同时在榜只有 3 个：`plannotator`、`stitch-skills`、`ffmpeg-skill`。

## 四、新锐仓库（近 30 天新建）

> GitHub Search API 按 `created:>2026-10-24 stars:>300` 过滤，命中 **1,133** 个仓库，取前 10。

| 仓库 | star | 建仓日期 | 方向 |
| --- | ---: | --- | --- |
| [storytold/craft-anything](https://github.com/storytold/craft-anything) | 41,363 | 2026-10-31 | 理解任何软件（上期出现） |
| [ccch1mneyyy/dsh-Go](https://github.com/ccch1mneyyy/dsh-Go) | 30,296 | 2026-10-25 | Harness 进手机 |
| [deepseek-ai/dsh-superagent-prototype](https://github.com/deepseek-ai/dsh-superagent-prototype) | 24,260 | 2026-10-31 | Agent 原型 |
| [heydamir/unslop](https://github.com/heydamir/unslop) | 20,353 | 2026-10-29 | 反 AI 味 UI |
| [anefzaoui/misterdownloadmanager](https://github.com/anefzaoui/misterdownloadmanager) | 16,726 | 2026-10-29 | 下载管理器 |
| [ItsNotRexed/Leonida](https://github.com/ItsNotRexed/Leonida) | 16,164 | **2026-11-20** | **建仓 2 天的 GTA 6 重编译** |
| [libracoder/kiri](https://github.com/libracoder/kiri) | 12,392 | 2026-11-02 | 容器运行时 |
| [JuneYaooo/rea-video](https://github.com/JuneYaooo/rea-video) | 12,301 | 2026-10-29 | 视频逆向 |
| [Minireel/HGhub](https://github.com/Minireel/HGhub) | 11,554 | 2026-11-03 | 媒体播放器 |
| [janestreet/agent_skills](https://github.com/janestreet/agent_skills) | 10,688 | 2026-11-03 | Jane Street 官方 skill |

**新信号：前十里 7 个是上期面孔，榜单在固化非换代。** 唯一新面孔 `Leonida` 建仓 2 天即 16,164 star——**注意力对「成熟可验证的产物」极度宽容**。另一支新队伍 `Mika`（9,659）、`Claude-Cage`（7,772）、`SoduWork`（6,829）、`agent-autoloop`（6,318）**建仓均 25 天内且全在 Agent 方向**。

## 五、本周判断

1. **Agent 协议栈正式分层，出现了第一个「冻结的 spec」。** `AG-UI 1.0` 给出冻结的规范与 JSON Schema，多语言 SDK 由规范生成，与 0.x 双向兼容；README 划清三层——MCP 给工具与上下文，A2A 让 Agent 协作，AG-UI 把 Agent 带到人前。**判断：按层选型比一套协议打通更现实**；标准可定成「有没有冻结的 spec 与生成的 SDK」。

2. **大厂把「哪些环节不能交给模型」写成了工程代码。** 阿里 `open-code-review` 把评审拆成两半：确定性工程负责绝不能错的步骤（文件选择、注释定位），Agent 只做动态决策。README 直指通用 Agent 三个病根——覆盖不全、位置漂移、质量不稳，根因是纯语言驱动缺硬约束。**判断：框架应改成「这一步错了后果能否被自动检出」——检不出的必须确定性化**。

3. **工具接入层的分水岭是「Agent 知道自己有什么」。** `ffmpeg-skill` 给机器可读契约与能力探测；`chrome-devtools-mcp` 给的不是截图而是完整 DevTools 能力面；`modern-web-guidance-src` 给可检索的知识条目与 eval 快照。**判断：工具接入至少要配三件套——能力探测、机器可读契约、渐进式检索**；缺探测会盲调。

4. **Skill 生态开始分层与标准化，不只是堆数量。** Google 的 `stitch-skills` 按 Design / Build / Utilities 分包 skill；`last30days-skill` 一条 skill 铺出七条分发路径、覆盖 50+ host，单周 +4,731，**72,855 star 只有 23 个 issue**，本期最健康。**但它最新 release 停在 2026-05-18，最近提交却是 2026-11-20**。**判断：skill 已是跨 harness 可移植的能力单元；选型要把维护节奏与内容质量分开评估**。

5. **安全这条线在分化：一端把隔离做到虚拟机级，另一端停了 70 天。** `Claude-Cage` 做轻量 Debian 13 隔离环境，自己接管全部网络流量，检查不通过就离线；建仓 23 天拿 7,772 star，**代价是启动延迟、资源占用与运维复杂度**。对照 `cloudflare/security-audit-skill` 稳居月榜第二，**最近提交仍停在 2026-09-14，距今 70 天且无 release**。**一个卖「机器独立验证」的项目，两个多月没维护**。

## 六、数据口径与局限

- 涨星一律用 Trending 页面自带官方口径，不二次推算；已用独立 `curl` 复核原始 HTML，**周榜 13 条、月榜 17 条与脚本逐条一致**。
- `/stargazers` 接口已全量下线，无法自算任意窗口的精确涨星；本期未采用 OSS Insight（2026-05 起严重降级，仅作下界）。
- Trending 页面有条目上限（官方口径每页最多 15 条）——**不等于该窗口只有这些仓库进榜**。
- 「涨星/存量比」区分「新项目爆发」与「大项目持续吸量」，对新项目天然偏高；「榜位」是页面顺序，**不是涨星排名**。
- 周榜与月榜同时在榜只有 3 个，**周榜是当周注意力快照不等于趋势**——趋势须看月榜与是否连续两周在榜。
- 采集链路本期**未降级**：`metadata` 27 条取到、0 条报错，`rising_new_repos` 返回 25 条非空；release 日期取自 `releases/latest`。
- **需标注的异常**：`security-audit-skill` 月涨 +39,307 但 70 天未提交且无 release；`stitch-skills` 最新 release 停在 2026-05-18；`modern-web-guidance-src` 与 `claude-trading-skills` **至今无 release**；`t3code` 月榜第一却有 3,772 issue。

## 下一步

- 按深读逐个展开，或挑感兴趣的看
- 想看这轮升温背后的协议动向 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)

## 如果你想

- 想知道这些 Agent Skill 怎么组织 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)

## 本期深读

| 仓库 | 方向 |
| --- | --- |
| [ag-ui-protocol/ag-ui](./ag-ui.md) | 冻结协议 |
| [alibaba/open-code-review](./open-code-review.md) | 混合评审 |
| [ChromeDevTools/chrome-devtools-mcp](./chrome-devtools-mcp.md) | DevTools 接入 |
| [dream-num/univer](./univer.md) | 办公 SDK |
| [kajisho5/ffmpeg-skill](./ffmpeg-skill.md) | 能力探测 |
| [mvanhorn/last30days-skill](./last30days-skill.md) | 调研 skill |
| [Lee-xeo/Claude-Cage](./claude-cage.md) | 虚拟机隔离 |
| [mdiri-ai/SoduWork](./soduwork.md) | 多 harness |
| [google-labs-code/stitch-skills](./stitch-skills.md) | skill 分包 |
| [GoogleChrome/modern-web-guidance-src](./modern-web-guidance-src.md) | 检索式知识 |
