---
title: '2026-W49 GitHub 周报：周榜热度回落 37%，接棒的是本地化 Agent 与独立运行时，「免费模型」露出灰产形态'
description: '2026-11-24 ~ 2026-11-30 的 GitHub 热榜与涨星盘点——周榜 15 条满额、总涨星 26,449 较上期回落 37%，但 AI 占比稳在 94.6%；n8n 的 nod 带着自有电脑的个人 Agent 冲进周榜第四，Jane Street 开源单个 skill 拿下 12,317 star，dsh-our-free-model 以月涨 43,076 演示了模型接入的灰色路径'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-11-30
---

# 2026-W49 GitHub 周报

📅 数据窗口：2026-11-24 ~ 2026-11-30 ｜ 来源：GitHub Trending 官方口径

> **TL;DR**：周榜 **15 条满额**（GitHub 官方每页上限），总涨星 **26,449**，比上期 42,050 **回落 37.1%**——但 AI 相关仍占 **25,008 star，94.6%**（上期 94.7%），**结构没变，掉的只是量**。回落全来自上期高星项目：`univer` 6,436 → 1,068、`ag-ui` 3,620 → 1,035。接棒的是三件本地化的事：**n8n 的 `nod`** 带着「自有电脑」的个人 Agent 冲进周榜第四，**`simplexai/linger`** 让 125B 模型跑在 12 GB 显卡上，**`yetone/magpie`** 把所有订阅池成一个本地网关。同时 **Agent 运行时第一次被单独抽成产品**——`nod`、`agent-autoloop`、`exact` 不约而同在做同一件事。最后一个必须记的反面：**`dsh-our-free-model` 月涨 43,076**，靠免密网关免费拿前沿模型，还点名聚合了十个第三方平台的账号额度。

## 一、本周热榜全表（15 个）

> 榜位按 **Trending 页面顺序**，**不等于涨星排名**——涨星排序见第三节。

| 榜位 | 仓库 | 本周涨星 | 总 star | 语言 | 一句话 |
| --- | --- | ---: | ---: | --- | --- |
| 1 | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | +1,370 | 15,720 | TypeScript | 人在环路的评审工作台 |
| 2 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +2,387 | 14,417 | TypeScript | Stitch 技能 |
| 3 | [GoogleChrome/modern-web-guidance-src](https://github.com/GoogleChrome/modern-web-guidance-src) | +1,662 | 11,806 | TypeScript | Web 实践库 |
| 4 | [n8n-io/nod](https://github.com/n8n-io/nod) | **+2,065** | 5,305 | TypeScript | 自有电脑的个人 Agent |
| 5 | [alibaba/open-code-review](https://github.com/alibaba/open-code-review) | +1,958 | 57,286 | Go | 确定性 + Agent 混合评审 |
| 6 | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | **+4,898** | 77,612 | Python | 调研 skill |
| 7 | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | +1,061 | 59,852 | TypeScript | DevTools MCP |
| 8 | [tradermonty/claude-trading-skills](https://github.com/tradermonty/claude-trading-skills) | +1,220 | 9,095 | Python | 交易技能 |
| 9 | [ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui) | +1,035 | 22,179 | TypeScript | Agent-前端协议 |
| 10 | [meta/astryx](https://github.com/meta/astryx) | +1,803 | 33,913 | TypeScript | agent-ready 设计 |
| 11 | [pookjw/HermesEnabler](https://github.com/pookjw/HermesEnabler) | +251 | 2,642 | Objective-C | Watch 表盘（非 AI） |
| 12 | [we-promise/sure](https://github.com/we-promise/sure) | +1,190 | 18,472 | Ruby | 个人财务（非 AI） |
| 13 | [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) | +1,465 | 55,102 | Shell | Obsidian 官方技能 |
| 14 | [dream-num/univer](https://github.com/dream-num/univer) | +1,068 | 32,168 | TypeScript | 办公 SDK |
| 15 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | +3,016 | 12,730 | Python | 本地视频工具集 |

> AI 相关 13 条，占周榜涨星 **94.6%**（上期 94.7%）。**新进榜：`n8n-io/nod`、`obsidianmd/obsidian-skills`。**

## 二、本月热榜（`since=monthly`，按月涨星降序）

| # | 仓库 | 本月涨星 | 总 star | 涨星/存量比 | 方向 |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | [pingdotgg/t3code](https://github.com/pingdotgg/t3code) | **+52,556** | 84,117 | 62.5% | Harness |
| 2 | [Ebony-Vinyl/dsh-our-free-model](https://github.com/Ebony-Vinyl/dsh-our-free-model) | **+43,076** | 90,783 | 47.4% | **免费模型接入（灰色路径）** |
| 3 | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | +27,928 | 80,172 | 34.8% | **审计 Skill（77 天未提交）** |
| 4 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | +24,980 | 119,050 | 21.0% | 设计词表 |
| 5 | [sherlock-project/sherlock](https://github.com/sherlock-project/sherlock) | +24,380 | 119,333 | 20.4% | 查社交账号（非 AI） |
| 6 | [elementalsouls/Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | +22,883 | 28,799 | **79.5%** | 漏洞猎捕 |
| 7 | [milind-soni/OpenMausBot](https://github.com/milind-soni/OpenMausBot) | +22,104 | 29,124 | **75.9%** | 多 Agent |
| 8 | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | +21,544 | 63,070 | 34.2% | 反 AI 味 |
| 9 | [yetone/magpie](https://github.com/yetone/magpie) | +18,389 | 43,339 | 42.4% | 本地模型网关 |
| 10 | [anthropics/skills](https://github.com/anthropics/skills) | +18,120 | 202,410 | 9.0% | 官方 Skills |
| 11 | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | +17,617 | 92,822 | 19.0% | HTML 渲染 |
| 12 | [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | +16,982 | 120,690 | 14.1% | 跨会话记忆 |
| 13 | [HKUDS/DeepTutor](https://github.com/HKUDS/DeepTutor) | +15,346 | 64,346 | 23.9% | 个性化辅导 |
| 14 | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | +9,951 | 54,672 | 18.2% | 浏览器 |
| 15 | [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) | +9,620 | 33,349 | 28.8% | SEO 技能 |
| 16 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | +8,756 | 12,730 | **68.8%** | 本地视频 |
| 17 | [Jakeschincariol/instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) | +6,697 | 10,439 | **64.2%** | Instagram 运营 |
| 18 | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | +5,980 | 15,720 | 38.0% | 人在环路 |
| 19 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +5,529 | 14,417 | 38.3% | Stitch 技能包 |

> 18 条与 Agent 相关，合计 **348,058 star，占月榜涨星 372,438 的 93.5%**。月榜总量比上期 309,790 **涨 20.2%**——**周榜退潮，月榜涨潮，两条线方向相反。**

## 三、本周涨星 TOP10

| # | 仓库 | 本周涨星 | 总 star | 涨星/存量比 | 读法 |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | **+4,898** | 77,612 | 6.3% | 大项目，唯一逆势上涨 |
| 2 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | +3,016 | 12,730 | **23.7%** | 新项目放量 |
| 3 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +2,387 | 14,417 | 16.6% | 稳定放量 |
| 4 | [n8n-io/nod](https://github.com/n8n-io/nod) | +2,065 | 5,305 | **38.9%** | 新项目爆发 |
| 5 | [alibaba/open-code-review](https://github.com/alibaba/open-code-review) | +1,958 | 57,286 | 3.4% | 大项目吸量 |
| 6 | [meta/astryx](https://github.com/meta/astryx) | +1,803 | 33,913 | 5.3% | 大项目吸量 |
| 7 | [GoogleChrome/modern-web-guidance-src](https://github.com/GoogleChrome/modern-web-guidance-src) | +1,662 | 11,806 | 14.1% | 稳定放量 |
| 8 | [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) | +1,465 | 55,102 | 2.7% | 大项目吸量 |
| 9 | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | +1,370 | 15,720 | 8.7% | 持续吸量 |
| 10 | [tradermonty/claude-trading-skills](https://github.com/tradermonty/claude-trading-skills) | +1,220 | 9,095 | 13.4% | 稳定放量 |

## 四、新锐仓库（近 30 天新建，按 star 排序）

| # | 仓库 | star | 存活天数 | 最近提交 | 方向 |
| --- | --- | ---: | ---: | --- | --- |
| 1 | [Marvisak/VIctory](https://github.com/Marvisak/VIctory) | 14,430 | 6 | 2026-11-25 | GTA VI 跑 PC（非 AI） |
| 2 | [libracoder/kiri](https://github.com/libracoder/kiri) | 14,393 | 27 | 2026-11-30 | 容器运行时 |
| 3 | [Minireel/HGhub](https://github.com/Minireel/HGhub) | 12,414 | 26 | 2026-11-28 | 播放器（非 AI） |
| 4 | [janestreet/agent_skills](https://github.com/janestreet/agent_skills) | 12,317 | 26 | 2026-11-17 | **Jane Street 的 skill（仅 1 个）** |
| 5 | [erkamyaman/rust-anything](https://github.com/erkamyaman/rust-anything) | 11,633 | 13 | 2026-11-30 | **逐单元 Rust 迁移 + 行为闸门** |
| 6 | [trustno1-coder/VIctory-NVIDIA](https://github.com/trustno1-coder/VIctory-NVIDIA) | 9,647 | 4 | 2026-11-29 | NVIDIA 移植（非 AI） |
| 8 | [ersinkoc/phonebox](https://github.com/ersinkoc/phonebox) | 9,046 | 22 | 2026-11-30 | 旧手机变控制台 |
| 9 | [xcl-dev/xcl](https://github.com/xcl-dev/xcl) | 8,883 | 9 | 2026-11-30 | 兼容层（非 AI） |
| 11 | [KKKKhazix/agent-autoloop](https://github.com/KKKKhazix/agent-autoloop) | 6,856 | 26 | 2026-11-30 | **后台自主接活的中台** |
| 12 | [XinaTian/MROffice](https://github.com/XinaTian/MROffice) | 5,880 | 19 | 2026-11-26 | **Office 兼容编辑器 + MCP** |
| 13 | [simplexai-labs/linger](https://github.com/simplexai-labs/linger) | 5,451 | 20 | 2026-11-30 | **本地个人 Agent + 递归自改进** |
| 14 | [expo/exact](https://github.com/expo/exact) | 5,351 | 28 | 2026-11-30 | **Agent 原生全平台框架** |
| 15 | [EL4CTEO/fast-anything](https://github.com/EL4CTEO/fast-anything) | 4,956 | 8 | 2026-11-29 | 只重写慢的 5% |
| 17 | [shanselman/gputaskman](https://github.com/shanselman/gputaskman) | 3,927 | 27 | 2026-11-30 | GPU 与 KV cache 观测 |

> 25 条合计 185,922 star，AI 相关约 11 条、76,588 star，**只占 41.2%**——**新锐榜已被「GTA VI 跑在 PC 上」这条非 AI 话题抢走**，VIctory 系三仓占 17.1%。

## 五、本周判断

1. **周榜退潮不等于生态退潮，两个窗口给出相反信号。** 周榜涨星 42,050 → 26,449（**-37.1%**），条目 13 → 15（**已触顶**），月榜总量却 309,790 → 372,438（**+20.2%**）。跌幅几乎全来自上期高星项目：`univer` -83.4%、`ag-ui` -71.4%。**判断：周榜是注意力快照不是趋势**——单周榜位会把「上期被推高」误判成「本期在退」，看趋势得叠周榜或看月榜。

2. **「本地化」从口号变成产品形态，三条路同时被验证。** `n8n-io/nod` 带着「自带电脑」的个人 Agent 进周榜第四（涨星/存量 **38.9%**）；`simplexai/linger` 用 MoE 引擎 PolyStrata 让 **125B 模型跑在 12 GB 显卡 + 64 GB 内存**上；`yetone/magpie` 把订阅和 Key 池进一个本地网关。**判断：模型与工具的部署位置正从云端下沉到用户机器**，动因是成本与数据主权。

3. **Agent 运行时第一次被单独抽成一层产品。** `nod` 是 Pi 运行时 + agent-browser + Composio + MCP + Electron，沙箱与浏览器容器分开跑，**策略写在服务端而不是 prompt 里**；`agent-autoloop` 走极简路线——零外部依赖内核、插件全可替换，对 Agent 只有一条约定：「在最后一条回复里交代结果」；`expo/exact` 把 UI 声明成 `Contract` 语言，让 Agent 用 10 个操作确定性驱动各平台。**判断：Agent 运行时正在变成有独立架构、可替换件的一层**，内部平台还当它是「模型的一个参数」设计，半年后一定重写。

4. **Skill 的竞争从「数量」转向「分发路径」与「可验证性」。** `obsidianmd/obsidian-skills` 官方出品，**只有 7 个 skill** 却铺了十几条安装路径；`janestreet/agent_skills` **全仓只有一个 skill** 却拿 12,317 star；`rust-anything` 把「迁移」做成 skill + CLI + MCP，核心不是生成代码而是 **`gate` 闸门**：行为不一致不算迁完。**判断：skill 的护城河在分发矩阵与验收机制，不在数量**。

5. **模型接入的灰色地带第一次在月榜第二的位置上被完整暴露。** `dsh-our-free-model` 月涨 43,076、存量 90,783，宣称无需登录与 API Key 即可用前沿模型——**实现是直连 OpenCode 免密网关与 Kilo 公共网关**，另聚合 10 个第三方平台账号额度，其中一条通道**要求 GitHub 登录并给仓库点 Star 才给额度**。README 自己承认：npm 同名裸包被第三方改过、macOS 包未签名、license 标 `NOASSERTION`。**判断：合规风险已从「用什么 Key」变成「流量从谁的服务器走」**——引入第三方模型通道前必须先过归属与流量路径审计。

## 六、数据口径与局限

- 涨星一律用 **Trending 官方口径**。
- **`/stargazers` 接口已全量下线**，无法自算任意窗口的精确涨星；本期未采用 OSS Insight（2026-05 起严重降级）。
- Trending 页面**每页只有 15 条**（已从 25 下调），本周周榜正好满额。
- 「涨星/存量比」区分「新项目爆发」与「大项目持续吸量」，对新项目天然偏高；榜位是页面顺序而非涨星排名。
- 周榜与月榜同时在榜的有 9 个；深读数据由 `gh api` 复核。
- **需标注的异常**：`security-audit-skill` 月涨 +27,928 但**提交仍停在 2026-09-14，距今 77 天且无 release**（上期记 70 天）；`janestreet/agent_skills` 12,317 star 但**提交停在 2026-11-17**、仅 1 个 issue；`yetone/magpie` 月榜第九却有 **5,531 issue**；`linger` 与 `dsh-our-free-model` 的 license 均为 `NOASSERTION`。

## 下一步

- 按深读展开，或挑感兴趣的看
- 想看协议侧动向 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
- 想对比上期 → [2026-W48 周报](../2026-W48/index.md)

## 如果你想

- 想知道这些 Agent Skill 怎么组织 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)

## 本期深读

| 仓库 | 方向 |
| --- | --- |
| [n8n-io/nod](./nod.md) | 自有电脑个人 Agent |
| [obsidianmd/obsidian-skills](./obsidian-skills.md) | 官方 Skill 分发 |
| [janestreet/agent_skills](./agent-skills.md) | 单 skill 机构输出 |
| [KKKKhazix/agent-autoloop](./agent-autoloop.md) | 后台接活中台 |
| [yetone/magpie](./magpie.md) | 本地模型网关 |
| [simplexai-labs/linger](./linger.md) | 本地模型自改进 |
| [XinaTian/MROffice](./mroffice.md) | Office 编辑器 + MCP |
| [expo/exact](./exact.md) | Agent 原生框架 |
| [erkamyaman/rust-anything](./rust-anything.md) | 行为闸门迁移 |
| [Ebony-Vinyl/dsh-our-free-model](./dsh-our-free-model.md) | 免费模型灰路径 |
