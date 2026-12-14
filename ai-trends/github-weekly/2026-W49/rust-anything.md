---
title: 'erkamyaman/rust-anything：迁移完成的定义不是测试过了，是行为一模一样'
description: 'rust-anything 的深度解读——把完成的定义做成可执行的 gate 闸门、录制原始实现的行为当基线、副作用也算数、整应用迁移要求 replay 保持 100% 同时回退率归零、报告阶段零 token，以及 README 自评的 Verified 与 Tested 分级'
audience: advanced
difficulty: 🟡
status: published
lastUpdated: 2026-11-30
---

# erkamyaman/rust-anything：迁移完成的定义不是测试过了，是行为一模一样

> **TL;DR**：11,633 star、964 fork，**建仓才 13 天**（2026-11-16），Apache-2.0 或 MIT 双许可，Rust，最新 release **v5.0.2（2026-11-28）**，最近提交 2026-11-30，36 个 open issues。**13 天 11,633 star，是本期新锐榜里增速最高的 AI 项目。**

## 是什么

把一个应用**逐单元**迁到 Rust，并且保证迁完之后**行为和原来一模一样**。它不生成代码就完事——它生成的是**一套可执行的验收机制**。

## 技术亮点

1. **完成的定义是行为，不是测试。** `record` 在给定和生成的输入上跑原始实现，记下每次调用**返回什么、抛什么、打印什么**。端口做完了的标准是 **`gate` 通过**：每个录制用例都对得上（错误只比类型、不比消息文本），外加 fmt、clippy、`cargo test`、unsafe 检查、stub 检查，以及一项专门防止「把录制答案直接粘进端口」的检查。

2. **你自己的测试会变成用例。** `record --from-tests -- npx jest`（或 pytest）跑原始实现自己的测试套件，录下它对被迁单元的调用。`--pin-clock` 把时钟和随机数在两边都固定，**日期相关的代码也能对上**。参数里含函数、符号、循环、RegExp 或 Error 的调用不录。

3. **副作用也算数。** 忘了发 webhook 或邮件的端口**必须失败**。`app record --effects http,smtp` 把应用指向本地替身，录下每一次外发调用和每一封邮件；`--db-dump` 录下每次请求后的数据库状态；replay 会检查端口是否做了同样的事。

4. **整应用迁移有明确的收敛条件。** `app record` 录 CLI 的退出码、stdout、stderr 和写出的文件（或用 `--http` 录服务端每个请求的应答）；`app front-door` 搭一个 `rust/app` 二进制持有入口、没迁的部分暂时回退给原始实现；`app wire` 一次搬一个单元；**`app replay` 必须保持 100% 一致，同时回退率降到 0**；`app lift` 最后留下纯 Rust 应用。

5. **原始实现还在变怎么办。** `app drift` 用录制回放原始实现，列出现在答案不一样的地方；GitHub Action 每次 push 都跑 `gate`。

6. **你纠正过的行为会被保留下来。** `rules --add ""` 存下它，之后**每一次 agent prompt 都带上这条**。这是把人的纠正从一次性对话变成可传递的规范。

7. **模型只在最后一步用。** `analyze` 和 `profile` **只出报告**——排好序的迁移计划、真实负载下什么最热——README 说得很清楚：**这些是普通命令，不花 token**。真正迁移的 `go` 只做一个单元：桥接最热的函数 → 录制 → 交给你的 agent → 构建 → diff → gate → **全对才切换**，默认最多 3 轮 agent 交互。便宜的模型出计划，强模型做移植。

8. **沙箱有，但作者自己标了边界。** `record --sandbox` 无网络、仓库只读、CPU 限额（macOS 用 sandbox-exec，Linux 用 bubblewrap）。README 明确写着：**macOS 没有内存限额，Linux 那条路径还没跑过。**

9. **语言覆盖自己分了级。** TypeScript/JavaScript、Python、Go、Ruby、Java、C、C#、PHP 标 **Verified**（在真实第三方代码上端到端迁过）；Kotlin、PowerShell、Swift 标 **Tested**（只在本仓 fixture 上测过，且 Kotlin 只对了 279/291）。每个 run 的日期和验证方式记在 `docs/STATUS.md`。

## 后续发展建议

**这是本期工程成熟度最高的项目**，原因只有一个：**它把「完成」定义成一个可执行、可失败的命令（gate），而不是一句描述。** 大量号称能自动迁移的工具，失败模式是「Agent 说迁完了，你只能信它」；这里不通过就是没迁完。

最值得内部平台直接抄的是三条：

1. **闸门式的完成定义**——一个命令能 pass / fail，且失败信息能定位到用例。
2. **用录制原始行为当基线，而不是靠人写测试。** 人写测试覆盖不到的边界，录制能覆盖到，因为录的是真实行为。
3. **让模型只做最后一步，报告阶段零 token。** 前面全是确定性命令，这既省钱又让结果可复现。

风险作者自己写在 README 里了：macOS 无内存限额、Linux bubblewrap 路径还没跑过、Kotlin 只对 279/291、PowerShell 只能手工走完整流程。**「Verified / Tested」这个自评分级是本 README 里最诚实的设计**——选型时应该按它分级，而不是按 star。

还值得和同期竞品 `EL4CTEO/fast-anything` 对照：一个追求「完整迁移并彻底丢弃原始实现」，一个追求「只重写慢的 5%，长期共存」。**对绝大多数业务系统，后者更现实**——留一个随时能回退的原始实现，比追求 0% 回退率安全得多。

## 下一步

- 看另一个「Agent 改代码」类项目 → [MROffice 的编辑冲突处理](./mroffice.md)
- 看本地 Agent 的自改进机制 → [linger](./linger.md)

## 如果你想

- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
- 想看工程范式 → [AI Native 方法论](../../../ai-harness/index.md)
