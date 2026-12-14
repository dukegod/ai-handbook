---
title: 'Lee-xeo/Claude-Cage：把 Claude 关进一台独立虚拟机'
description: 'Claude-Cage 深度解读——Debian 13 轻量虚拟机、Mihomo 接管出网、MCP 插件市场与权限边界、多账号额度管理，以及「项目之间没有独立隔离」这条必须照抄的边界'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-11-23
---

# Lee-xeo/Claude-Cage：把 Claude 关进一台独立虚拟机

> **TL;DR**：7,772 star、894 fork，Go + MIT，**建仓仅 23 天（2026-10-31）**，最新 release **v0.2.0（2026-11-22）**，97 个 open issue。路线很特别：**不是容器、不是 WASM，而是给 Claude 一台真实的 Debian 13 轻量虚拟机，由内置代理（Mihomo）统一接管出网**，再通过标准 MCP 插件把本机能力「一只手」伸出来。作者立场很硬，有一节标题就叫「受够了 Anthropic」。

📅 数据窗口：2026-11-17 ~ 2026-11-23 ｜ 🏷️ Agent 运行时安全 / 沙箱隔离 ｜ 本周涨星 未进周榜 ｜ 总 star 7,772

## 是什么

[Lee-xeo/Claude-Cage](https://github.com/Lee-xeo/Claude-Cage) 是一个桌面程序，把官方 Claude Code 和 Claude Desktop 跑在一台轻量化 Debian 13 环境里，macOS、Windows、Linux 共用同一套环境。底层基于 [agent-vm](https://github.com/sylvinus/agent-vm) 二次开发：Lima 管虚拟机，gvisor-tap-vsock 提供虚机网络，noVNC 提供浏览器画面，代理核心是 Mihomo。

作者的动机是 README 原话，写在一节叫「受够了 Anthropic」的标题下：**「作为一个只是想和 Claude 对话与合作的正常用户，受够了折腾各种 VPS，指纹浏览器，环境检测，面对封号的担惊受怕和财产损失。」**「设计理念」第 1 条给出更精确的前提：**Claude 本身是安全的，但它的运行外壳（harness）及相关程序不是**，包括 Claude Code、Claude Desktop，以及浏览器里接触到的邮件、网页与环境信号。

功能面上：网络与指纹（时区、语言）和主机隔离并可与代理 IP 同步；可查看额度、为会话分配与切换账号；手机扫码接续电脑上的对话与工具审批；也可 SSH 部署到自己的 Linux VPS。

## 技术亮点

**第一，隔离层级选在真虚拟机，不是容器也不是 WASM。** 完整 Linux 用户态跑在 Lima 上，网络栈由 gvisor-tap-vsock 提供。代价是首次创建环境要下载 Debian 13 镜像和开发工具；收益是**进程、文件系统、网络是三层独立边界，而不是同内核上的 namespace**。

**第二，「默认断网」是产品级规则，不是开关。** README 写明：关键检查未通过时环境保持离线；**代理不可用时没有直连回退**。出网路径由宿主统一裁决，Agent 侧拿不到旁路。

**第三，能力外放走标准 MCP 加权限声明，而不是暴露 SSH。** 「设计理念」第 3 条原话：让 Claude 通过标准 MCP 插件安全、受控地使用本机能力，**每一次越出环境的调用都有明确的权限边界与用户确认，比直接暴露 SSH 更安全**。插件市场 cage-plugins 与主仓库解耦，「插件 = MCP + 扩展」。

**第四，凭据边界划得比较细。** 只共享默认工作区和明确打开的项目文件夹，**主机的 Claude 登录、浏览器配置和 SSH 密钥不会自动导入**；工具、文件与登录状态存在虚拟磁盘里，关窗可保留后台任务。

## 后续发展建议

**第一，「Agent 运行时安全」正在从审代码升级到换运行位置。** 这条线值得拉直：W44 的 [security-audit-skill](../2026-W44/security-audit-skill.md) 在代码层审、W46 的 [OpenMausBot](../2026-W46/openmausbot.md) 在审批层挡，Claude-Cage 直接换掉执行位置——**隔离强度逐级上升，成本也逐级上升**。内部平台要先决定落在哪一层：**审批层最便宜但可被绕过，虚机层最贵但边界可观察**。

**第二，README 里其实存在两套威胁模型，作者没有把它们对齐。** 「受够了 Anthropic」那节讲账号侧风险（封号、财产损失），指向指纹、代理、时区语言这套配置；「设计理念」讲的却是 harness 本身不安全，指向隔离加 MCP 权限边界，**两者技术选型并不相同**。内部平台评估这类项目时，第一问应该是「它防的是账号封禁，还是防 Agent 越权取数」，而不是笼统地问「它安全吗」。

**第三，最值得抄的是「网络出口由宿主裁决、无直连回退」这条不变式。** 几乎零成本：把「Agent 出网必须经过统一代理或网关，代理不可用就失败而不是绕过」写进运行时，就拿到了这个项目里最值钱的一条。**它的检查机制本质是持续断言，把「哪些检查没过就不能继续」写成状态机，比开笼统沙箱更好落地。**

**风险与局限**：README 自列的边界必须照单全收——共享项目中的修改和删除**直接影响本机原文件，包括 Git 操作**；**同一份 Cage 配置中的项目共用同一个 Debian 环境及其中的工具、账户与文件系统，项目之间没有独立隔离**；默认公网出站支持 IPv4 TCP，DNS 走同一代理，**公网 UDP、IPv6、ICMP 及主机和局域网直连受限**；网络检查只展示当前配置和采样证据，**无法保证账户不会受到平台限制，也不能代替完整的虚拟化安全审计**。工程侧的账也要算：**v0.2.0 仍是早期版本**，**97 个 open issue 对 7,772 star 约 1.2%**，**建仓仅 23 天**。

## 下一步

- 想看多 harness 怎么聚合成一层 → [SoduWork 深度解读（本期同期）](./soduwork.md)
- 想看 Agent 的知识供给怎么做 → [Modern Web Guidance 深度解读（本期同期）](./modern-web-guidance-src.md)

## 如果你想

- 想理解 Agent 运行时的信任边界怎么划 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看协议层的可信传递问题 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
- 想看 Agent 工具全景 → [AI 工具全景](../../../ai-coding/tools/overview.md)
