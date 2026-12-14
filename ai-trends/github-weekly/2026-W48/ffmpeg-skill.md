---
title: 'kajisho5/ffmpeg-skill：把 FFmpeg 从命令字符串变成可验证的工具契约'
description: 'ffmpeg-skill 深度解读——42 个结构化视频工具、SPEC 派生的机器可读契约、契约推导的 MCP server、doctor 的三态能力探测'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-11-23
---

# kajisho5/ffmpeg-skill：把 FFmpeg 从命令字符串变成可验证的工具契约

> **TL;DR**：9,820 star、871 fork，**本周涨星 +3,748，涨星占存量 38.2%**，建仓不到 3 个月，最新版本 **v4.7.0（2026-11-22）**，最近提交 2026-11-23。Python + MIT，把 FFmpeg 封装成 **42 个结构化工具**，用一份**从代码里派生出来的机器可读契约**驱动 MCP server 与文档。核心是 SPEC——契约的 `input_schema` 由脚本 `argparse` 运行时派生；以及 `doctor` 的能力探测：**同一份 skill 在不同机器上能力不同，Agent 得先知道自己有什么**。

📅 数据窗口：2026-11-17 ~ 2026-11-23 ｜ 🏷️ Skill 生态 / MCP 工具接入 / 视频 ｜ 本周涨星 +3,748 ｜ 总 star 9,820

## 是什么

[kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) 是给编码 Agent 用的**本地 FFmpeg 引擎**：探针 → 编辑 → 验证。无需 API key、账号或云端，README 的说法是「只要 `ffmpeg` 和 `python3` 在 PATH 上就能跑」。

它解决的不是「Agent 不会剪视频」，而是「Agent 调 FFmpeg 就是在拼 filter graph」。README 的原话是：一个「懂 FFmpeg」的 Agent 仍然在猜——它假设帧率、挑容器装不下的编码器、给本可流拷贝的文件重新编码，然后不打开结果就报告「完成」。

三层结构：**42 个语义化工具**（每个操作一个脚本，参数是类型化 argparse，不接受调用方传入的 filter graph）、**机器可读契约**（`contract --json` 说明每个工具要什么、写什么、需要哪些 FFmpeg 组件、如何验证）、**MCP server**（`mcp/server.py` 自己不带工具表）。

## 技术亮点

**第一，SPEC 的核心不是「有契约」，而是「契约不能手写」。** 每个工具的 `input_schema` 不手写，而是运行时从脚本自己的 `argparse` parser 派生：`_capture_parser()` 拦截 `parse_args()`，拿到带 flag、类型、默认值、互斥组的活对象。MCP 的 `tools/list` 从这个契约翻译，**server 自身不持有任何 schema**。加一个 flag，契约与 MCP 工具定义同时更新；文档掉队则 CI 直接失败。

**第二，`doctor` 把能力探测做成了三态语义，而不是一个布尔。** 它读 `ffmpeg -encoders / -decoders / -filters / -bsfs`，把每个能力判成 `available` / `missing` / `unknown`；设计原则第 7 条是「**unknown 不等于 missing**」——解析不了就报 unknown，绝不报 missing，也绝不静默当 available。`doctor --json` 还把结果收敛到**每个工具一条答案**（`{"caption": {"usable": "no", "missing": ["filter:subtitles"]}}`），README 强调「doctor 整体 ok」和「这台机器能不能跑 caption.py」是两个问题。它还按书写系统逐个报字体可用性。

**第三，MCP 的默认工具面按上下文成本设计，不按功能完整度。** 默认只 advertise **核心 12 个**，README 给了实测字节数：默认 12 个 **71.0 kB（约 18,000 token）**，全量 42 个 **190.9 kB（约 48,000 token）**，五条工具的最小编辑列表 **24.0 kB（约 6,000 token）**。剩下 30 个仍可按名 `tools/call`。

**第四，验证语义被写死了：能量到的才算，量不到的不能算过。** `verified` 只覆盖能从文件里测出来的东西；测不出来的值记为 `not_measured`，**该步失败而不是通过**。画面内容、reframe 后的主体取景、字幕可读性、调色观感、删掉的片段里有没有说话等一律列在 `unverified` 里，并指向 `look.py` 出一张联系表让 Agent 自己看。README 还有一句克制的话：「Inspect 指的是调用方 Agent 自己的视觉能力，不是这个 skill 的功能」。

## 后续发展建议

- **判断一：工具接入的第一性问题已经变成「契约能不能自动派生」，而不是「有没有契约」。** 手写的 schema 必然和实现漂移。**内部平台应要求工具方提供可派生的 schema 来源，让漂移挂 CI**，而不是在平台侧人工维护字段表。
- **判断二：能力探测应该是协议层的一等公民，而不是工具自己的报错。** README 明说 Homebrew 的 bottle 会缺 `libass` / `libfreetype` / `libzimg`，**同一份 skill 在不同机器上能力不同**。平台若把工具清单按「机器无关」硬编码下发，Agent 就会在任务中途撞墙。`unknown` 与 `missing` 分开尤其值得抄：**探测失败不能当通过，也不能当缺失**。
- **判断三：工具型 skill 的价值在「可验证」，而不在「会做」。** 本期同周还有 [stitch-skills](./stitch-skills.md) 那类契约化 skill，往期 [hyperframes](../2026-W47/hyperframes.md) 走 HTML 渲染、[video-shotcraft](../2026-W47/video-shotcraft.md) 走素材库路线。**CLI 路线最大的短板恰恰是执行后验证**——手工拼 ffmpeg 常常 exit 0 但画面是错的。
- **判断四：能力边界应该被明说，而不是被包装。** 它反复写「Inspect 指 Agent 自己的视觉」「highlight 只按响度或时长排序，不是内容判断」。**这种「工具不做判断、判断交给上层」的分工声明，是多个 skill 能叠成系统的前提。**

**风险与局限**：**47 个 open issue** 对建仓不到 3 个月的新项目不算低，说明兼容矩阵宽（三大系统 × FFmpeg 6/7/8/9 × 各家包管理器构建）；**42 个工具里只有 12 个标 `stable`，另外 30 个是 `beta`**，可能在某个小版本删参数或改输出键，只有一个小版本的 `deprecated` 通知期；**4.x 已历 2.0.0、3.0.0、4.0.0 三次破坏性变更**，接入方必须锁版本而非跟 `main`；README 写明 **ffmpeg-skill 不自带 FFmpeg**，解码器漏洞要自己升级——它只做版本对照提醒（对照表日期为 2026-10-22，如 CVE-2026-8461）。

## 下一步

- 想看同一条 AI 视频赛道的另外两条路线 → [hyperframes（HTML 渲染视频）](../2026-W47/hyperframes.md)、[video-shotcraft（短片 shot 库）](../2026-W47/video-shotcraft.md)
- 想看另一种「生产级 skill 合集」的组织方式 → [agent-skills（往期深读）](../2026-W47/agent-skills.md)
- 想看官方怎么把产品能力打包成 skill → [stitch-skills（本期同期）](./stitch-skills.md)

## 如果你想

- 想理解 Agent 平台的工具接入该怎么分层 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看各家 Agent 工具形态的横向对比 → [AI 工具全景](../../../ai-coding/tools/overview.md)
- 想看协议层怎么设计可信传递 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
