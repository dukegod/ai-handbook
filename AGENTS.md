# AI Handbook 项目上下文

> 这份文件是 Claude Code 每次会话自动加载的项目级记忆。目标是让任何一次新会话进来都能立刻理解项目定位、约束、常见坑与"下一步该做什么"。
>
> 保持精炼。不重复 [contributing/style-guide.md](./contributing/style-guide.md) 已细写的规范。

## ⚠️ 只改 AGENTS.md，不要动 CLAUDE.md

**项目记忆的唯一真相源是 `AGENTS.md`。** `CLAUDE.md` 只是一个 11 字节的指针文件，内容固定为 `./AGENTS.md`，**永远保持不动**。

无论改动只涉及 CLAUDE.md、只涉及 AGENTS.md，还是两者都涉及——**内容一律写进 AGENTS.md**。

`scripts/hooks/pre-commit` 会校验这条不变量：若 `CLAUDE.md` 被暂存且内容不再是 `./AGENTS.md`，提交会被拒绝并提示 `git restore --staged CLAUDE.md && git restore CLAUDE.md`。

> 旧版 hook 是 `cp CLAUDE.md AGENTS.md`——一旦有人把 CLAUDE.md 一起提交，就会用 11 字节的指针覆盖掉 AGENTS.md 全文且不报错。2026-11-13 已改为校验而非覆盖。

## 项目定位

**AI Handbook** 是一份面向中文读者、长期维护的 **AI 全栈知识库**，覆盖六个方向：

1. **AI 核心技术** —— Transformer / 注意力 / 预训练 / RLHF / MoE / 多模态
2. **AI 工具** —— AI 工具横评（CLI / IDE / 插件 / 框架 / 多平台 Agent 5 种形态）
3. **AI 研发体系** —— AI coding → AI Native → AI 自交付 → AI 研发 Agent 平台（概念与方法；阅读路径不等于成熟度等级）
4. **产品动向** —— 厂商档案（含各产品最新动态）/ 论文速递 / 开源推荐 / 行业趋势
5. **模型与厂商** —— 国外厂商（Anthropic / OpenAI / xAI）+ 国内厂商（DeepSeek / 字节豆包 / Moonshot / MiniMax / Zhipu / Qwen），横向对比与选型决策
6. **Claude 深度** —— Claude Code CLI 精通 + Claude API/SDK/MCP 全能力

当前版本 **v0.2**：Claude 专项 98 篇 published，正在扩展为 AI 全栈知识体系。按 [contributing/roadmap.md](./contributing/roadmap.md) 推进。

- **读者定位**：零基础 → 进阶全覆盖
- **协作模式**：个人主导
- **仓库**：`git@github.com:dukegod/ai-handbook.git`（默认分支 `main`）
- **线上站点**：[https://dukegod.github.io/ai-handbook/](https://dukegod.github.io/ai-handbook/)
- **本站与 Anthropic 无官方关联**

## 技术栈

- Node.js ≥ 20（本机 24），pnpm 10.28.1
- VitePress 1.6.4
- Mermaid 11.17 via `vitepress-plugin-mermaid` 2.0
- 无 TypeScript 检查、无 lint 工具（v0.4+ 再加）

## 常用命令

```bash
pnpm install        # 首次或更新依赖
pnpm dev            # 开发，http://localhost:5173，HMR
pnpm build          # 生成 .vitepress/dist/
pnpm preview        # 预览构建产物
pnpm check-links    # 死链检查（lychee + 站内锚点）
pnpm check-anchors  # 只查站内锚点（fragment），不需要先 build
```

停 dev / preview：`pkill -f 'vitepress'`。

## GitHub Pages 部署

已接入 GitHub Pages，当前线上地址：

- [https://dukegod.github.io/ai-handbook/](https://dukegod.github.io/ai-handbook/)

部署机制：

- GitHub Pages 发布来源是 `GitHub Actions`。
- Workflow 文件：`.github/workflows/deploy-pages.yml`。
- 推送到 `main` 自动触发；也可在 GitHub Actions 页面手动运行 `Deploy GitHub Pages`。
- Workflow 安装依赖后执行 `pnpm build`，发布 `.vitepress/dist/`。
- GitHub 项目站点挂在 `/ai-handbook/` 子路径下，因此 CI 设置 `VITEPRESS_BASE=/ai-handbook/`。
- `.vitepress/config.ts` 通过 `process.env.VITEPRESS_BASE ?? '/'` 设置 `base`，所以本地开发仍是根路径 `/`，不要把 `base` 写死成 `/ai-handbook/`。

GitHub Pages 费用与可见性：

- GitHub Free 可为公开仓库发布 Pages。
- 私有仓库发布 Pages 需要支持私有 Pages 的付费计划。
- 本仓库为了使用免费 Pages，已改为公开仓库。

部署排障记录：

- `pnpm-lock.yaml` 不能锁到私有 registry（例如 `registry.mycompany.example`），否则 GitHub runner 无法下载依赖。
- 如果 Actions 在 `Install dependencies` 卡住或报 socket timeout，先检查 `pnpm-lock.yaml` 是否包含私有 tarball。
- 处理方式：用公网 npm registry 重新生成 lockfile，并确保 workflow 里安装步骤显式使用 `--registry=https://registry.npmjs.org/`。
- Workflow 里的 `node-version` 当前为 `20`；GitHub Actions 可能提示 Node 20 deprecation warning，但当前不影响部署。
- `.github/workflows/lychee.yml` 死链检查与 Pages 部署是两个独立 workflow，互不阻塞。v0.4.3 起 lychee CI 已修好（此前 `restore-keys` 里 `${{.github.ref}}` 缺空格导致 workflow 解析失败、每次 0 job；inputs 也已从 CLI glob 改回 `--files-from`）。**改 lychee 的文件清单逻辑时，`scripts/check-links.sh` 与 CI workflow 两处要一起改。**
- **Vue 会把 Markdown 里的双大括号当模板插值**（仅影响参与站点构建的 .md；`AGENTS.md` / `CLAUDE.md` / `README.md` 在 `srcExclude` 里，不受影响）：GitHub Actions 表达式写进行内代码时要用 `<span v-pre>` 包住。否则裸写会让 VitePress 构建报错——大括号后紧跟 `.` 报 "Error parsing JavaScript expression"，单独的大括号报 "Interpolation end sign was not found"。**写 HTML 实体 `&#123;` 也不行**：行内代码里 markdown-it 会把 `&` 再转义成 `&amp;`，页面上会显示字面量 `&#123;` 而不是 `{`。

## 目录地图

```
.vitepress/         站点配置（config.ts 是 sidebar 的唯一真相源）
index.md            首页（layout: home）
getting-started/    AI 入门（通用 AI 概念 + 工具选型）
ai-core/            AI 核心技术（fundamentals / model-arch / training / eval）
ai-coding/          AI 工具（tools）
ai-trends/          产品动向
├── vendors/           国外厂商（Anthropic / OpenAI / xAI）
│   └── anthropic/     Anthropic · Claude 全系（含最新动态章节）
│   └── openai/        OpenAI · GPT 全系（含最新动态章节）
│   └── grok/          xAI · Grok 全系
├── cn-vendors/        国内厂商（DeepSeek / 字节豆包 / Moonshot / MiniMax / Zhipu / Qwen）
│   └── deepseek/      DeepSeek
│   └── doubao/        字节豆包
│   └── moonshot/      Moonshot · Kimi 全系
│   └── minimax/       MiniMax 全系
│   └── zhipu/         Zhipu · 智谱 GLM 全系
│   └── qwen/          Qwen · 阿里通义千问全系
├── research-highlights/ 技术速递
├── industry/          行业观察
└── github-weekly/     GitHub AI 动向（周报与仓库深读，参与站点构建）
    ├── index.md           按周倒序的历史周报索引
    └── <ISO周次>/         index.md = 榜单全表 + 本周判断；<repo>.md = 重点仓库深读
claude-code/        Claude Code CLI 精通（9 个子章 + reference 速查手册）
claude-capabilities/ Claude 能力全景（8 个子章，含模型 ID 与定价速查）
├── models/            模型家族（model-ids 速查 / overview 选型 / fable / haiku / opus / sonnet——后两页 2026-11-13 已改写为 Opus 5.5 / Sonnet 5.5 当前页，上一代内容保留在各页文末档案节）
ai-harness/         AI 研发体系（保留原有 URL）
├── index.md                 # 四条主线总览与关系图
├── patterns/                # 01 AI coding：编码任务、重构、测试、文档
├── ai-native.md             # 02 AI Native：研发体系设计
├── design-philosophy.md     # 人机分工
├── three-layer-architecture.md # 三层代码架构
├── asset-flywheel.md        # 知识与资产
├── tdd-quality.md           # 质量机制
├── workflows/               # AI Native 下的团队协作
├── ai-delivery/             # 03 AI 自交付：责任与证据闭环（草案）
└── agent-platform/          # 04 AI 研发 Agent 平台：承载与治理（草案）
cookbook/           实战案例
contributing/       写作规范五件套（本文重要参考）
```

> **公开内容边界**：`ai-harness/` 维护通用方法论。组织内部业务规则、私有组件绑定、仓库地址和环境配置不得写入公开文档。按编码任务、研发体系、交付闭环、平台承载组织阅读。AI Native 是其中一条主线；平台不是更高成熟度的证明。具体产品横评仍在 `ai-coding/tools/`。

## GitHub 周报（自动生成）

`ai-trends/github-weekly/` 由**定时任务每周一 12:00（Asia/Shanghai）自动生成**，覆盖刚结束的那一周。

- 数据源：GitHub Trending 官方口径（`since=weekly` / `since=monthly`）+ GitHub Search API 找新仓库
- 采集脚本：外部维护的 `gh_weekly.py`（`bundle` 子命令出全量数据）
- 产出：每周一个目录，含 `index.md`（榜单全表 + 本周判断）+ 8~10 篇重点仓库深读（AI 方向优先）
- **该目录参与站点构建**：产品动向下的「GitHub AI 动向」提供总览，侧栏自动按周目录倒序列出含 `index.md` 的周报；仓库深读从各期周报进入。新增周报需更新总览索引并通过构建，不要再加入 `srcExclude`。
- **人工修改周报前先确认是不是定时任务刚写的**；重跑会覆盖同名文件

任何一次结构调整必须**同步改** [.vitepress/config.ts](./.vitepress/config.ts) 里对应的 `sidebar` 数组，否则新页面显示不出来。

## 调研原始素材不入库

调研过程中产出的原始素材（工具输出转储、带拼接错乱 URL 的中间笔记、可视化报告的 HTML 副本）**不要提交进仓库**：

- 它们常含拼接错乱的 URL、GitHub API 链接与 403/429 限流噪音，会污染死链检查
- 也常含本机绝对路径与真实用户名——这是公开仓库
- 死链检查脚本已预留 `.research/` 排除（`scripts/check-links.sh` 与 CI `lychee.yml` 的 `find`、以及 `check-anchors.py` 的 `SKIP_DIRS`），但**不要依赖它来兜底**

**调研结论直接落成 `ai-trends/industry/` 下的正式文章**（带 frontmatter + 进 sidebar）。原始素材留在本地不入库；确实需要长期归档时，先手工清理掉 URL 噪音与本机路径。

**改 lychee 文件清单逻辑时三处要一起改**：`scripts/check-links.sh` 的 `find`、CI `.github/workflows/lychee.yml` 的 `find`、`scripts/check-anchors.py` 的 `SKIP_DIRS`。

## 写作规范（红线摘要）

完整规范见 [contributing/style-guide.md](./contributing/style-guide.md)。以下是**必须坚守的最少约束**：

**术语规范**
- `Anthropic` = 公司，`Claude` = 模型，`Claude Code` = CLI 工具（三者禁止混用）
- `OpenAI` = 公司，`GPT` = 通用模型系列，`o 系列` = 推理模型
- `xAI` = 公司，`Grok` = 模型
- 国内厂商同理：公司名 ≠ 模型名

术语表见 [contributing/glossary.md](./contributing/glossary.md)。新术语先补表，再写正文。

**Frontmatter 强制字段**
```yaml
---
title: ...
description: ...
audience: beginner | intermediate | advanced
difficulty: 🟢 | 🟡 | 🔴
status: planned | draft | published
lastUpdated: YYYY-MM-DD
verifiedWith:              # published 时必填（Claude 相关页面）
  claudeCode: 2.x.x
  model: claude-opus-4-8
  sdk: '...'
---
```

**中英混排前后加半角空格**：`使用 Claude Code`，不是 `使用ClaudeCode`。

**每篇结尾两组引导**：`## 下一步`（线性）+ `## 如果你想`（横向跳转）。

## 内容开发工作流

**新写一篇 planned 页面**：

1. 决定这是概念文还是操作文
   - 讲"是什么 / 为什么" → 复制 [contributing/template-concept.md](./contributing/template-concept.md)
   - 讲"如何做" → 复制 [contributing/template-howto.md](./contributing/template-howto.md)
2. 覆盖对应的占位 md（保留 URL 路径）
3. 更新 frontmatter：`status: published`、填 `verifiedWith`、更新 `lastUpdated`
4. 术语与 glossary 对齐
5. 在 [.vitepress/config.ts](./.vitepress/config.ts) 的 sidebar 里去掉该条目的 🚧（把 `P('...')` 改为 `'...'` 字符串）
6. 跑 `pnpm build` 确认无报错；**跑 `pnpm check-links` 验死链**（v0.4.1 引入 lychee，详细见 [contributing/link-checking.md](./contributing/link-checking)）
7. 用 [style-guide 的 PR 前 checklist](./contributing/style-guide.md#十、pr-前自检-checklist) 逐项核对

**改老页面**：同步改 `lastUpdated` 与 `verifiedWith`；破坏性变更用引用块标注 `> ⚠️ 已废弃（Since Claude Code 2.x）`。

## 站内锚点：VitePress 与 GFM 的 slug 不一致（2026-11-13）

**写站内锚点不能凭 GFM 习惯。** VitePress 的 slugify 先做 **NFKD 规范化**：

| 标题原文 | VitePress 真实 id | GFM 习惯会写成 |
| --- | --- | --- |
| `二、最小调用示例` | `二、最小调用示例` | `#二最小调用示例` ❌ |
| `二、定价：唯一按 prompt 长度分档的型号` | `二、定价-唯一按-prompt-长度分档的型号` | `#二定价唯一按-…` ❌ |

全角冒号 `：`（U+FF1A）被 NFKD 分解成 ASCII `:` 再替换成 `-`；**顿号 `、`（U+3001）没有兼容分解，原样保留**。所以按 GFM 习惯写的锚点，浏览器**能跳页但不会滚动到对应小节**——比死链更难察觉。

2026-11-13 全站查出 **123 个**这类失效锚点并已全部修好（96 个自动 + 14 个「目标标题已改名」需人工判断 + 其余重复项）。lychee 的 `include_fragments` 一直是关的（当时误以为 VitePress 会丢掉「、」），所以这类问题一直没人发现。

**现在有专门的检查器**：

```bash
pnpm check-anchors                    # 检查，不需要先 build（直接从 .md 算 slug）
python3 scripts/check-anchors.py --fix # 自动修（仅唯一候选时）
```

已接入 `scripts/check-links.sh` 与 `.github/workflows/lychee.yml`（两处要一起改）。

**写锚点的规矩**：直接复制目标页标题旁的 `#` 链接（VitePress 自己生成的就是权威写法），别手敲。

## 已知坑与对策

**YAML frontmatter 里 description 含反引号必须用单引号包裹**

反例（build 会报 `end of the stream or a document separator is expected`）：
```yaml
description: `anthropic` 官方 Python 包
```

正确：
```yaml
description: '`anthropic` 官方 Python 包'
```

只要值里有反引号、冒号、`{}[]#&*!|>%@` 任何 YAML 特殊字符，就用单引号包起来。

**Mermaid + pnpm strict = 页面空白（需 `.npmrc` 里 `shamefully-hoist=true`）**

Mermaid 11.x 的 ESM 通过裸模块名引用间接依赖：`dayjs` / `@braintree/sanitize-url` / `debug` / `cytoscape` / `cytoscape-cose-bilkent`。pnpm 默认严格模式把它们藏在 `node_modules/.pnpm/` 深层，浏览器加载 `dayjs` 时找不到 → Vue 应用 crash → 所有页面显示空白。

修复：项目根目录 `.npmrc` 里保留 `shamefully-hoist=true`。**不要删这行**。

DevTools 里典型现象：Sources 面板能看到 `mermaid.core` 的 chunk 尝试 `import dayjs from "/node_modules/.pnpm/dayjs@x.x.x/..."`，控制台报 module not found。

如果误删 `.npmrc` 后 dev / build 页面变空白，恢复 `.npmrc` 再 `CI=true pnpm install`（`CI=true` 避免 pnpm 因 TTY 交互中止 modules 重建）。

**GitHub Pages 构建不能依赖私有 npm registry**

GitHub Actions runner 访问不到私有 registry。`pnpm-lock.yaml` 里如果出现私有 tarball URL，会导致 Pages workflow 在安装依赖阶段超时或失败。

修复：用公网 npm registry 重新生成 lockfile，并保留 `.github/workflows/deploy-pages.yml` 里的：

```bash
pnpm install --frozen-lockfile --registry=https://registry.npmjs.org/
```

不要把 `.vitepress/config.ts` 的 `base` 写死。线上通过 `VITEPRESS_BASE=/ai-handbook/` 注入，本地默认 `/`。

**页面底部 `最后更新` 需要 git commit 后才显示**

VitePress 的 `lastUpdated` 从 git history 取。项目还没 commit 之前所有页面底部时间会为空——正常行为。

**Sidebar 里的 🚧 是 `P()` 函数加的**

看 [.vitepress/config.ts](./.vitepress/config.ts) 顶部：`const P = (text) => \`${text} 🚧\``。占位页用 `P('xxx')` 包裹，发布后改为 `'xxx'` 直接字符串。

## 模型阵容快照（已核实 · 2026-11-13）

最新一次复核是在 `model-ids.md` / `fable.md` / `model-selection.md` 更新时做的（2026-11-13），基于四个 Anthropic 官方一手来源：

- [code.claude.com/model-config](https://code.claude.com/docs/en/model-config)
- [platform.claude.com/models/overview](https://platform.claude.com/docs/en/about-claude/models/overview)
- [platform.claude.com/model-deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations)
- [platform.claude.com/pricing](https://platform.claude.com/docs/en/about-claude/pricing)

**当前四型号**：

| 模型 | Model ID | 输入/输出（$/MTok） | 缓存读 | Claude Code 最低版本 |
| --- | --- | --- | --- | --- |
| Fable 5.2 | `claude-fable-5-2` | $8 / $40 | $0.20 | v2.1.321 |
| Opus 5.5 | `claude-opus-5-5` | $4 / $20 | $0.20 | v2.1.280 |
| Sonnet 5.5 | `claude-sonnet-5-5` | $2 / $10 | $0.10 | v2.1.284 |
| Haiku 5.5 | `claude-haiku-5-5` | $0.10 / $0.50 | $0.01 | v2.1.293 |

全部 1M context / 128k max output。Haiku 5.5 是**唯一按 prompt 长度分档计费**的型号（> 100k token 输入输出各跳 5 倍）。

**关键事实**：

- 官方比喻：**Fable = the specialist**（顶级专家），Opus = expert，Sonnet = generalist
- Claude Code 侧 `fable` / `opus` / `sonnet` / `haiku` 是**真 alias**，解析结果**随 provider 变**（Bedrock 上 `sonnet` 仍是 4.5 代，Foundry 上 `opus` 是 4.6）；4.6 世代起 dateless Model ID **本身就是 pinned 快照**，不是 alias
- **Fable 不是任何计划或 provider 的默认模型**，需 `/model fable`；cybersecurity / biology 触发自动 fallback；zero data retention 环境不可用
- Mythos 系列（`claude-mythos-5-2` / `5-1` / `5`）状态 Active 但属**受限可用**，需 Anthropic 验证计划认证

**⚠️ 两个易踩的时效雷区**：

- **`claude-sonnet-4-5-20250929` 于 2026-11-30 退役** → 迁移到 `claude-sonnet-5-5`；`claude-opus-4-5-20251101` 的退役承诺是「不早于 2026-11-24」
- **API version `2026-10-21` 起 `temperature` / `top_p` / `top_k` 被移除**（传了返回 400，即使传默认值也报错）——`claude-capabilities/api/*` 9 篇已于 2026-11-13 跟上；**新写 API 示例一律不要带这三个参数**

**不要**再写「定位待核实」——若发现新信息，直接更新引用来源与日期。

> 详细的完整生命周期表与 alias 解析规则见 [claude-capabilities/models/model-ids.md](./claude-capabilities/models/model-ids.md)。

## 内容边界（不做什么）

- **不重复官方 API schema 全表** → 只写"为什么用 / 何时用 / 踩坑"
- **不做纯翻译搬运** → 中文站的差异化在场景化案例、踩坑记录、中文语境技巧
- **Cookbook 案例入选门槛**：别处查不到 + 近 90 天可复现 + 有踩坑 + 有边界
- **每篇 ≤ 1500 汉字**，超过就拆

## 当前阶段的关键任务

- [x] Claude 专项 98 篇 published（v0.1 ~ v0.4.3）
- [x] 项目重命名为 AI Handbook，扩展为 AI 全栈知识体系（v0.2）
- [x] 新模块骨架：ai-core（12 stub）+ ai-coding（14 stub）+ ai-trends（8 stub）
- [x] GitHub Pages 部署
- [x] 阶段 1：建立 AI Native 顶级导航 + 首页 feature 卡 + AGENTS.md 关系说明
- [x] 阶段 2：迁移 `/ai-coding/architecture/` → `/ai-harness/`，建立完整 sidebar
- [x] 阶段 3：迁移 `/ai-coding/workflows/` + `/ai-coding/patterns/` → `/ai-harness/workflows/` + `/ai-harness/patterns/`，建立团队工作量与常见模式两个分组（v0.5）
- [x] 重组为 AI 研发体系：四条主线、总关系图与平台理论草案，保留既有文章地址
- [ ] 后续：完善通用方法论，持续检查公开内容边界
- [ ] 填充 ai-coding/tools/ 横评（最高 ROI）
- [ ] 填充 ai-core/fundamentals/ 基础原理
- [ ] 后续：i18n、Algolia 搜索

## 关键参考

- [contributing/style-guide.md](./contributing/style-guide.md) — 完整写作规范
- [contributing/glossary.md](./contributing/glossary.md) — 中英双语术语锁定
- [contributing/template-concept.md](./contributing/template-concept.md) — 概念文模板
- [contributing/template-howto.md](./contributing/template-howto.md) — 操作文模板
- [contributing/roadmap.md](./contributing/roadmap.md) — 分阶段路线图
- [.vitepress/config.ts](./.vitepress/config.ts) — sidebar 唯一真相源
- [Anthropic 官方文档](https://docs.claude.com/)
- [OpenAI 官方文档](https://platform.openai.com/docs)
- [AI 核心技术](/ai-core/) — Transformer / 注意力 / 预训练等基础知识
- [AI 工具](/ai-coding/) — 工具横评与工作流
