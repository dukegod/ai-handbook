---
title: 'agy-fast 深读：把 Antigravity 的上下文开销砍三成，5 个批量 MCP 工具就够'
description: 'INK-Q/agy-fast 是 Google Antigravity 的零依赖 MCP 插件，用 batch_search、quick_outline、apply_edits、run_checks 等 5 个批量工具替代高频单次调用，官方口径每 10 次动作 LLM 轮次降 33.7%、计费配额降 31.5%、工具返回上传降 39.7%'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-14
---

# agy-fast 深读

> **TL;DR**：一个**只服务 Google Antigravity** 的 MCP 插件，TypeScript，MIT，24 天 5,584 star。它的命题很具体：Agent 在编码场景里的大部分开销不是模型慢，而是**工具调用太碎**——一次搜一次、读一次、改一次、跑一次测试一次，轮次与配额就这么堆上去了。`agy-fast` 把这些高频动作**合并成 5 个批量本地 MCP 工具**，官方口径是每 10 次动作 **LLM 轮次 -33.7%、计费配额 -31.5%、工具返回上传 -39.7%**，且**不打补丁、不绕过 Antigravity 自带的安全评估**。

## 是什么

面向 Antigravity（CLI `agy`、Desktop 2.0、IDE）的**零运行时依赖**本地 MCP 插件，Node.js ≥ 20，`dist/` 里直接放预构建、未压缩的 ESM 包，不需要 `npm install`。

它的四条能力线：把高频搜索合并、把大文件映射成符号大纲、把多文件编辑做成原子操作、把构建与测试并发跑——再加一个**每会话注入一次、耗时低于 50 ms 的工作区快照**。

安装是 `curl ... | sh` 一条命令，装到 `~/.gemini/config/plugins/agy-fast`，并跑 `agy plugin validate --strict` 与 `agy plugin enable agy-fast`；也支持 `npx -y agy-fast install`。**更新默认是手动**（只在后台检查到新版本时提示一次，不静默覆盖本地文件），可以显式打开后台自动更新。

它也能作为标准 MCP server 挂到 Codex、Claude Code 等宿主上，用 `npx -y agy-fast mcp` 起服务，再用 `npx -y agy-fast mcp-config --rules` 打印与宿主无关的路由规则；还支持 `--tools` 限定工具子集、`--schema-compat=minimal` 适配只接受严格 JSON Schema 子集的宿主。

## 技术亮点

**一、5 个工具对应 5 种真实动作模式。** README 给的路由表很清楚：

| 场景 | 用哪个 | 效果 |
| --- | --- | --- |
| ≥2 个文本 / 正则 / glob / 模糊 / 只读 git 查询 | `batch_search` | 1 次调用最多 20 个并发查询，本地 < 70 ms |
| 映射未知大文件（>800 行，或 ≥3 个 >300 行文件） | `quick_outline` 或 `read_slices` | 最多 40 个文件的扁平 `paths` 级符号大纲，不做全文倾倒 |
| 读 1–2 个 ≤800 行的文件 | 内置 `read_file` | 本地白名单，约 7 ms、46 KB / 800 行、0 次安全检查 |
| 一次改 ≥2 个 hunk / 文件，或改完要验 | `apply_edits` | 原子或 `bestEffort` 多文件编辑 + 可选内联 `verify` |
| ≥2 条独立的构建 / lint / 测试 / 诊断命令 | `run_checks` | 并发执行，输出做 head-tail 折叠 |

**关键设计是它不取代快速原生读取**——README 称之为「Hybrid Execution Architecture」：1–2 个小文件仍走 Antigravity 自带的 `read_file`，只有真正批量时才用 MCP 工具。

**二、`run_checks` 的输出折叠是对 agent 友好的正确抽象。** 成功命令折叠成一行；大失败输出做 **head-tail 折叠**，让**开头的根因错误和结尾的栈尾都能在 ≤8.8 KB 的内联上限内存活**。还处理了两个细节：`CI=1` 默认（让 Vitest / Jest 干净退出而不进 watch 模式），以及对 Windows 上 `powershell -Command "..."` 这类薄包装的透明解包，绕过 PowerShell 冷启动开销，但**不动 PowerShell 的 cmdlet 与 alias**。

**三、它把「不改客户端」当成硬约束。** README 反复强调不 patch 客户端二进制、不绕过内置安全评估，内联内容上限 ≤8.8 KB、溢出落盘为零。**对一个装在别人 IDE 里的插件来说，「不侵入宿主」比「优化得多一点」更重要**——否则一次宿主升级就全线报废。

**四、Antigravity 的「eager loading」要求被写进了文档细节。** 宿主会给每个 `mcp_agy-fast_fast_*` 调用注入一个必填的 `toolSummary` 参数，**不带上它第一次调用就会失败**（报 `missing property 'toolSummary'`）。这是宿主行为而非插件自身要求，但作者把它写清楚了——**这类「宿主怪癖」通常是插件生态真正的摩擦点**。

## 后续发展建议

**技术判断：这是「上下文预算」从口号变成产品指标的一个可复制样板，但它也暴露了插件层的天花板。**

- **可抄的核心是「按调用次数省钱」这个度量口径。** README 的三个数字（轮次、计费配额、上传流量）都是**按每 10 次动作**归一的，而且给了分档（≥150k 上下文时 -38.2%，subagent 场景 -58.8%，未命中缓存的新输入 -53.7%）。**内部平台如果要统计 Agent 成本，就该按「动作次数」而不是「会话数」或「token 总数」来算**——前两个口径都会掩盖掉「工具太碎」这个问题。
- **「批量工具」和「窄工具」是一对同源的手段。** [sculta](./sculta.md) 是把整个领域压成 4 个工具、900 token schema；`agy-fast` 是把 5 类高频动作各压成一个批量入口。**两者都在做同一件事：把「一次工具调用能做多少事」变成设计目标。** 这条可以直接搬进内部 MCP 网关的路由层。
- **宿主适配的坑比算法更难。** `toolSummary` 注入、`--schema-compat=minimal`、`CI=1` 语义差异、Windows PowerShell 冷启动——**这些细节才是插件能不能活过宿主下一个大版本的关键**。做平台侧集成时，应该把这类兼容层单独抽出来，而不是混在业务逻辑里。
- **它的覆盖面是明确的短板。** 只服务 Antigravity，对 Codex / Claude Code 只能作为通用 MCP server 挂载，能力会退化（拿不到宿主的白名单快速路径）。**这也说明「为单一宿主做深度优化」和「做通用 MCP 插件」是两个生意**，这个项目选了前者。

**需要标注的信号**：官方口径的 -33.7% / -31.5% / -39.7% 是**作者自测**，README 另附 `docs/ANALYSIS_REPORT.md` 与 `docs/SAFETY_MONITOR_ANALYSIS.md`；仓库标签里有 `hol.org` 的 Guard Verified 徽章，但这是**第三方注册表徽章，不等于独立审计结论**。发布节奏正常（最新 release `v0.3.5`，2026-12-08），open issue 仅 17，仓库仍在 push（2026-12-13）。**24 天 5,584 star 属于爆发期**，数字应按「宣称」而非「已验证」对待。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看同一目标的另一种解法 → [freehand 深读：微软把 harness 砍成一个 bash 工具](./freehand.md)

## 如果你想

- 想理解上下文成本从哪来 → [上下文与记忆基础](../../../getting-started/tokens-context-memory.md)
- 想看插件生态怎么分层 → [AI 工具全景](../../../ai-coding/tools/overview.md)
