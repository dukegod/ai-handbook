import { existsSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// ============================================================================
// Claude Handbook — VitePress 配置
//
// 目录结构见 AGENTS.md
// 写作规范见 contributing/style-guide.md
// 路线图见 contributing/roadmap.md
// ============================================================================

// 占位页面用 🚧 标注；已发布内容不加标注。
// 后续每篇上线后，把对应条目的 🚧 去掉即可。
const P = (text: string) => `${text} 🚧`
const base = process.env.VITEPRESS_BASE ?? '/'

// 周报按目录名倒序生成菜单，新一期无需手工添加侧栏。
const weeklyRoot = new URL('../ai-trends/github-weekly/', import.meta.url)
const weeklyItems = readdirSync(weeklyRoot, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && /^\d{4}-W\d{2}$/.test(entry.name)
    && existsSync(new URL(`${entry.name}/index.md`, weeklyRoot)))
  .map(entry => entry.name)
  .sort((a, b) => b.localeCompare(a))
  .map(week => ({ text: `${week} 周报`, link: `/ai-trends/github-weekly/${week}/` }))

export default withMermaid(defineConfig({
  lang: 'zh-CN',
  title: 'AI Handbook',
  description: 'AI 知识体系、技术核心、产品动向与 Coding 落地（中文）',
  base,

  cleanUrls: true,
  lastUpdated: true,
  metaChunk: true,

  // 仓库根级元文档，不作为 wiki 页面
  srcExclude: ['README.md', 'CLAUDE.md', 'AGENTS.md'],

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['meta', { name: 'theme-color', content: '#c96442' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'og:site_name', content: 'Claude Handbook' }],
  ],

  markdown: {
    lineNumbers: true,

    // Vue 会把 `{{ }}` 当模板插值。VitePress 1.6 默认**不给代码块加 v-pre**
    // （实测：全站 dist 里 v-pre 计数为 0），于是代码块里的 `{{role}}`、
    // YAML 里的 `${{ secrets.X }}` 在页面上会被求值成空白——`${{ secrets.X }}`
    // 还会因为 `secrets` 未定义而抛运行时错误。
    //
    // 给所有代码块补 v-pre：代码块内容本就是静态文本，不需要编译。
    // 代价是「代码块里演示 Vue 插值」这种用法会失效——本站没有这种内容。
    //
    // 2026-11-13 引入。注意：必须包 `md.renderer.rules.fence`——
    // 代码块在 markdown-it 里是 `fence` token，不是 `html` token，
    // 所以 core.ruler 里遍历 html token 是碰不到 <pre> 的（试过，无效）。
    config: (md) => {
      const origFence = md.renderer.rules.fence!
      md.renderer.rules.fence = (...args: any[]) => {
        const html = origFence(...args)
        return html.replace('<pre', '<pre v-pre')
      }
    },
  },

  // 强制 esbuild 预打包 mermaid 的 CJS 子依赖，避免 dev 阶段
  // 「does not provide an export named 'default'」报错（fastdom / dayjs 等）。
  // 参见 https://github.com/emersonbottero/vitepress-plugin-mermaid/issues/33
  vite: {
    optimizeDeps: {
      include: [
        'mermaid',
        'fastdom',
        'dayjs',
        '@braintree/sanitize-url',
        'dagre',
        'd3',
        'elkjs',
      ],
    },
    // vitepress-plugin-sidebar-toggle 默认 external 化 SSR，
    // 加 noExternal 让 SSR 时也走 Vite 转译，避免报 undefined exports。
    ssr: {
      noExternal: ['vitepress-plugin-sidebar-toggle'],
    },
  },

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'AI Handbook',

    nav: [
      { text: 'AI 入门', link: '/getting-started/', activeMatch: '/getting-started/' },
      { text: 'AI 核心技术', link: '/ai-core/', activeMatch: '/ai-core/' },
      { text: 'AI 工具', link: '/ai-coding/', activeMatch: '/ai-coding/' },
      { text: 'AI 研发体系', link: '/ai-harness/', activeMatch: '/ai-harness/' },
      {
        text: 'Claude',
        items: [
          { text: 'Claude 能力全景', link: '/claude-capabilities/', activeMatch: '/claude-capabilities/' },
          { text: 'Claude Code 精通', link: '/claude-code/', activeMatch: '/claude-code/' },
          { text: 'Cookbook 实战', link: '/cookbook/', activeMatch: '/cookbook/' },
        ],
      },
      { text: '产品动向', link: '/ai-trends/', activeMatch: '/ai-trends/' },
      { text: '贡献', link: '/contributing/style-guide', activeMatch: '/contributing/' },
    ],

    sidebar: {
      // ----------------------------------------------------------------------
      // AI 入门
      // ----------------------------------------------------------------------
      '/getting-started/': [
        {
          text: 'AI 入门',
          items: [
            { text: '总览', link: '/getting-started/' },
            { text: '什么是 AI', link: '/getting-started/what-is-ai' },
            { text: '什么是大语言模型', link: '/getting-started/what-is-llm' },
            { text: '能力与边界', link: '/getting-started/capabilities-and-limits' },
            { text: '主流 AI 产品全景', link: '/getting-started/ai-tools-landscape' },
            { text: '如何选择 AI 工具', link: '/getting-started/choosing-ai-tool' },
            { text: '提示词入门', link: '/getting-started/prompting-basics' },
          ],
        },
        {
          text: '理解 AI 应用',
          items: [
            { text: 'Token、上下文与记忆', link: '/getting-started/tokens-context-memory' },
            { text: '工具调用', link: '/getting-started/tool-calling' },
            { text: 'RAG 与知识库', link: '/getting-started/rag-and-knowledge-bases' },
            { text: 'Agent 与 Workflow', link: '/getting-started/agents-and-workflows' },
            { text: '如何判断 AI 应用是否有效', link: '/getting-started/evaluating-ai' },
          ],
        },
      ],

      // ----------------------------------------------------------------------
      // Claude Code
      // ----------------------------------------------------------------------
      '/claude-code/': [
        {
          text: 'Claude Code',
          items: [{ text: '总览', link: '/claude-code/' }],
        },
        {
          text: '快速上手',
          collapsed: true,
          items: [
            { text: '什么是 Claude Code', link: '/claude-code/getting-started/what-is-claude-code' },
            { text: '安装与认证', link: '/claude-code/getting-started/installation' },
            { text: '第一次对话', link: '/claude-code/getting-started/first-conversation' },
            { text: '心智模型', link: '/claude-code/getting-started/mental-model' },
            { text: '对比 Cursor / Copilot / Codex CLI', link: '/claude-code/getting-started/comparisons' },
          ],
        },
        {
          text: '基础',
          collapsed: true,
          items: [
            { text: '会话 Session', link: '/claude-code/basics/sessions' },
            { text: '上下文窗口', link: '/claude-code/basics/context-window' },
            { text: 'CLAUDE.md 项目记忆', link: '/claude-code/basics/claude-md' },
            { text: '权限系统', link: '/claude-code/basics/permissions' },
            { text: '成本与 Token 管理', link: '/claude-code/basics/cost-and-tokens' },
            { text: '模型选择', link: '/claude-code/basics/model-selection' },
            { text: 'Plan Mode', link: '/claude-code/basics/plan-mode' },
          ],
        },
        {
          text: '内置工具',
          collapsed: true,
          items: [
            { text: '工具总览', link: '/claude-code/tools/overview' },
            { text: 'Read 读文件', link: '/claude-code/tools/read' },
            { text: 'Edit / Write 改文件', link: '/claude-code/tools/edit-and-write' },
            { text: 'Bash 执行命令', link: '/claude-code/tools/shell' },
            { text: 'Grep / Glob 搜索', link: '/claude-code/tools/search' },
            { text: 'WebFetch / WebSearch', link: '/claude-code/tools/web' },
            { text: 'TodoWrite 任务列表', link: '/claude-code/tools/todo' },
            { text: 'Task 派生子代理', link: '/claude-code/tools/dispatch-subagent' },
            { text: 'Notebook 编辑', link: '/claude-code/tools/notebook' },
          ],
        },
        {
          text: '定制化',
          collapsed: true,
          items: [
            { text: 'Slash Commands', link: '/claude-code/customization/slash-commands' },
            { text: 'Hooks', link: '/claude-code/customization/hooks' },
            { text: 'Settings 配置文件', link: '/claude-code/customization/settings' },
            { text: '键位配置', link: '/claude-code/customization/keybindings' },
          ],
        },
        {
          text: 'Skills',
          collapsed: true,
          items: [
            { text: '什么是 Skill', link: '/claude-code/skills/what-is-a-skill' },
            { text: 'SKILL.md 规范', link: '/claude-code/skills/skill-md-spec' },
            { text: '写好触发描述', link: '/claude-code/skills/writing-triggers' },
            { text: 'Skill vs Command vs Agent', link: '/claude-code/skills/skills-vs-commands-vs-agents' },
            { text: '内置 Skills 一览', link: '/claude-code/skills/built-in-skills' },
            { text: '写你的第一个 Skill', link: '/claude-code/skills/custom-skill' },
            { text: 'Plugins 与 Marketplace', link: '/claude-code/skills/plugins-marketplace' },
          ],
        },
        {
          text: 'MCP（使用层）',
          collapsed: true,
          items: [
            { text: '什么是 MCP', link: '/claude-code/mcp/what-is-mcp' },
            { text: '传输：stdio / SSE / HTTP', link: '/claude-code/mcp/transports' },
            { text: '官方常用 Server', link: '/claude-code/mcp/official-servers' },
            { text: '写你自己的 MCP Server', link: '/claude-code/mcp/build-your-own' },
            { text: '鉴权与调试', link: '/claude-code/mcp/auth-and-debug' },
            { text: '.mcp.json 项目配置', link: '/claude-code/mcp/mcp-json-config' },
          ],
        },
        {
          text: '子代理与编排',
          collapsed: true,
          items: [
            { text: '什么是 Subagent', link: '/claude-code/subagents-and-workflows/what-is-a-subagent' },
            { text: 'Agent 类型清单', link: '/claude-code/subagents-and-workflows/agent-types' },
            { text: 'Workflow 编排', link: '/claude-code/subagents-and-workflows/workflow-orchestration' },
            { text: '多 Agent 常见模式', link: '/claude-code/subagents-and-workflows/multi-agent-patterns' },
          ],
        },
        {
          text: '进阶',
          collapsed: true,
          items: [
            { text: 'Worktree 隔离', link: '/claude-code/advanced/worktree' },
            { text: 'Headless / CI 模式', link: '/claude-code/advanced/headless' },
            { text: '后台与定时任务', link: '/claude-code/advanced/automation' },
            { text: 'Git 与 PR 工作流', link: '/claude-code/advanced/git-workflow' },
            { text: '全局记忆', link: '/claude-code/advanced/memory' },
          ],
        },
        {
          text: '生态',
          collapsed: true,
          items: [
            { text: P('VS Code 集成'), link: '/claude-code/ecosystem/vscode' },
            { text: P('JetBrains 集成'), link: '/claude-code/ecosystem/jetbrains' },
            { text: P('Neovim 集成'), link: '/claude-code/ecosystem/neovim' },
            { text: P('企业部署 SSO / Bedrock / Vertex'), link: '/claude-code/ecosystem/enterprise' },
            { text: '接入非 Claude 模型（国内主流方案）', link: '/claude-code/ecosystem/third-party-models' },
          ],
        },
        {
          text: '速查手册',
          collapsed: true,
          items: [
            { text: 'CLI Flags', link: '/claude-code/reference/cli-flags' },
            { text: P('环境变量'), link: '/claude-code/reference/env-vars' },
          ],
        },
      ],

      // ----------------------------------------------------------------------
      // Claude 能力
      // ----------------------------------------------------------------------
      '/claude-capabilities/': [
        {
          text: 'Claude 能力',
          items: [{ text: '总览', link: '/claude-capabilities/' }],
        },
        {
          text: '模型家族',
          collapsed: true,
          items: [
            { text: '模型概览', link: '/claude-capabilities/models/overview' },
            { text: '模型 ID 与定价', link: '/claude-capabilities/models/model-ids' },
            { text: '模型选型（API 视角）', link: '/claude-capabilities/models/choosing-model' },
            { text: 'Fable 5.2', link: '/claude-capabilities/models/fable' },
            { text: 'Haiku 5.5', link: '/claude-capabilities/models/haiku' },
            { text: 'Opus 5.5', link: '/claude-capabilities/models/opus' },
            { text: 'Sonnet 5.5', link: '/claude-capabilities/models/sonnet' },
          ],
        },
        {
          text: '核心能力',
          collapsed: true,
          items: [
            { text: '推理', link: '/claude-capabilities/core/reasoning' },
            { text: 'Extended Thinking', link: '/claude-capabilities/core/extended-thinking' },
            { text: '代码', link: '/claude-capabilities/core/coding' },
            { text: '多模态 Vision', link: '/claude-capabilities/core/vision' },
            { text: '长上下文', link: '/claude-capabilities/core/long-context' },
            { text: '工具使用', link: '/claude-capabilities/core/tool-use' },
          ],
        },
        {
          text: '深度提示工程',
          collapsed: true,
          items: [
            { text: '最佳实践', link: '/claude-capabilities/prompting/best-practices' },
            { text: 'System Prompt', link: '/claude-capabilities/prompting/system-prompts' },
            { text: '思维链', link: '/claude-capabilities/prompting/chain-of-thought' },
            { text: 'Few-shot 示例', link: '/claude-capabilities/prompting/few-shot' },
            { text: 'Prefill 与 XML 标签', link: '/claude-capabilities/prompting/prefill-and-xml' },
            { text: '常用模板', link: '/claude-capabilities/prompting/templates' },
          ],
        },
        {
          text: 'API',
          collapsed: true,
          items: [
            { text: 'Messages API', link: '/claude-capabilities/api/messages' },
            { text: 'Tool Use', link: '/claude-capabilities/api/tool-use' },
            { text: '流式响应', link: '/claude-capabilities/api/streaming' },
            { text: '结构化输出', link: '/claude-capabilities/api/structured-outputs' },
            { text: 'Prompt Caching', link: '/claude-capabilities/api/prompt-caching' },
            { text: 'Message Batches', link: '/claude-capabilities/api/message-batches' },
            { text: 'Files API', link: '/claude-capabilities/api/files' },
            { text: 'Token Counting', link: '/claude-capabilities/api/token-counting' },
            { text: 'Admin & Usage', link: '/claude-capabilities/api/admin-usage' },
          ],
        },
        {
          text: 'SDK',
          collapsed: true,
          items: [
            { text: 'SDK 概览', link: '/claude-capabilities/sdk/overview' },
            { text: 'Python SDK', link: '/claude-capabilities/sdk/python-sdk' },
            { text: 'TypeScript SDK', link: '/claude-capabilities/sdk/typescript-sdk' },
            { text: 'Agent SDK', link: '/claude-capabilities/sdk/agent-sdk' },
            { text: 'Tool Runner', link: '/claude-capabilities/sdk/tool-runner' },
            { text: 'Managed Agents', link: '/claude-capabilities/sdk/managed-agents' },
            { text: 'Claude Code SDK', link: '/claude-capabilities/sdk/claude-code-sdk' },
          ],
        },
        {
          text: 'MCP 协议层',
          collapsed: true,
          items: [
            { text: '协议规范', link: '/claude-capabilities/mcp-protocol/protocol-spec' },
            { text: 'Server 作者指南', link: '/claude-capabilities/mcp-protocol/server-authoring' },
            { text: 'Client 实现要点', link: '/claude-capabilities/mcp-protocol/client-implementation' },
          ],
        },
        {
          text: 'Agentic 能力',
          collapsed: true,
          items: [
            { text: 'Computer Use', link: '/claude-capabilities/agentic/computer-use' },
            { text: '多 Agent 模式', link: '/claude-capabilities/agentic/multi-agent-patterns' },
            { text: '安全 Safety', link: '/claude-capabilities/agentic/safety' },
          ],
        },
        {
          text: '产品面 Surfaces',
          collapsed: true,
          items: [
            { text: 'Claude.ai', link: '/claude-capabilities/surfaces/claude-ai' },
            { text: 'Artifacts', link: '/claude-capabilities/surfaces/artifacts' },
            { text: '桌面应用', link: '/claude-capabilities/surfaces/desktop-app' },
            { text: '网页版', link: '/claude-capabilities/surfaces/web-app' },
            { text: '移动端', link: '/claude-capabilities/surfaces/mobile' },
            { text: 'Claude in Slack', link: '/claude-capabilities/surfaces/claude-in-slack' },
          ],
        },
      ],

      // ----------------------------------------------------------------------
      // AI 核心技术
      // ----------------------------------------------------------------------
      '/ai-core/': [
        {
          text: 'AI 核心技术',
          items: [{ text: '总览', link: '/ai-core/' }],
        },
        {
          text: '基础原理',
          collapsed: true,
          items: [
            { text: 'Transformer 架构', link: '/ai-core/fundamentals/transformer' },
            { text: '注意力机制', link: '/ai-core/fundamentals/attention' },
            { text: '预训练与微调', link: '/ai-core/fundamentals/pretraining' },
            { text: 'RLHF 与对齐', link: '/ai-core/fundamentals/alignment' },
          ],
        },
        {
          text: '模型架构',
          collapsed: true,
          items: [
            { text: '跨厂商架构路线', link: '/ai-core/model-arch/architecture-landscape' },
            { text: 'Dense vs MoE', link: '/ai-core/model-arch/dense-vs-moe' },
            { text: '长上下文技术', link: '/ai-core/model-arch/long-context' },
            { text: '多模态架构', link: '/ai-core/model-arch/multimodal' },
          ],
        },
        {
          text: '训练与优化',
          collapsed: true,
          items: [
            { text: '数据工程', link: '/ai-core/training/data-engineering' },
            { text: '推理优化', link: '/ai-core/training/inference-optimization' },
            { text: '量化与蒸馏', link: '/ai-core/training/quantization' },
          ],
        },
        {
          text: '评估方法',
          collapsed: true,
          items: [
            { text: '基准测试', link: '/ai-core/eval/benchmarks' },
            { text: '评估方法论', link: '/ai-core/eval/methodology' },
          ],
        },
      ],

      // ----------------------------------------------------------------------
      // AI 产品动向
      // ----------------------------------------------------------------------
      '/ai-trends/': [
        {
          text: 'AI 产品动向',
          items: [{ text: '总览', link: '/ai-trends/' }],
        },
        {
          text: '模型选型',
          collapsed: true,
          items: [
            { text: '8 厂商横向对比', link: '/ai-trends/model-selection/model-comparison' },
            { text: '模型选型决策树', link: '/ai-trends/model-selection/model-selection-guide' },
            { text: '视频生成模型对比', link: '/ai-trends/model-selection/video-model-comparison' },
            { text: '图片生成模型对比', link: '/ai-trends/model-selection/image-model-comparison' },
          ],
        },
        {
          text: '国外厂商',
          collapsed: true,
          items: [
            { text: '总览', link: '/ai-trends/vendors/' },
            { text: 'Anthropic · Claude 全系', link: '/ai-trends/vendors/anthropic/' },
            { text: 'OpenAI · GPT 全系', link: '/ai-trends/vendors/openai/' },
            { text: 'xAI · Grok 全系', link: '/ai-trends/vendors/grok/' },
          ],
        },
        {
          text: '国内厂商',
          collapsed: true,
          items: [
            { text: '总览', link: '/ai-trends/cn-vendors/' },
            { text: 'DeepSeek', link: '/ai-trends/cn-vendors/deepseek/' },
            { text: '字节豆包', link: '/ai-trends/cn-vendors/doubao/' },
            { text: 'Moonshot · Kimi 全系', link: '/ai-trends/cn-vendors/moonshot/' },
            { text: 'MiniMax 全系', link: '/ai-trends/cn-vendors/minimax/' },
            { text: 'Zhipu · 智谱 GLM 全系', link: '/ai-trends/cn-vendors/zhipu/' },
            { text: 'Qwen · 阿里通义千问全系', link: '/ai-trends/cn-vendors/qwen/' },
          ],
        },
        {
          text: '技术速递',
          collapsed: true,
          items: [
            { text: '重要论文速递', link: '/ai-trends/research-highlights/papers' },
            { text: '开源项目推荐', link: '/ai-trends/research-highlights/open-source' },
          ],
        },
        {
          text: 'GitHub AI 动向',
          collapsed: false,
          items: [
            { text: '周报总览', link: '/ai-trends/github-weekly/' },
            ...weeklyItems,
          ],
        },
        {
          text: '行业观察',
          collapsed: false,
          items: [
            { text: '行业趋势', link: '/ai-trends/industry/trends' },
            { text: '投融资动态', link: '/ai-trends/industry/funding' },
            { text: '模型路由行业深度调研', link: '/ai-trends/industry/model-routing' },
            {
              text: '模型路由 · 子主题',
              link: '/ai-trends/industry/model-routing/orchestration',
              collapsed: false,
              items: [
                { text: '编排层：Top 5 深潜', link: '/ai-trends/industry/model-routing/orchestration' },
                { text: '语义路由与 provider 切换', link: '/ai-trends/industry/model-routing/routing' },
                { text: '网关层与供应链', link: '/ai-trends/industry/model-routing/gateways' },
                { text: '选型与落地路径', link: '/ai-trends/industry/model-routing/adoption' },
              ],
            },
            { text: 'A2A 协议行业深度调研', link: '/ai-trends/industry/a2a-protocol' },
          ],
        },
      ],

      // ----------------------------------------------------------------------
      // AI 工具
      // ----------------------------------------------------------------------
      '/ai-coding/': [
        {
          text: 'AI 工具',
          items: [{ text: '总览', link: '/ai-coding/' }],
        },
        {
          text: '工具横评',
          collapsed: true,
          items: [
            { text: 'AI 工具全景', link: '/ai-coding/tools/overview' },
            { text: 'Agent 工作台的产品形态与设计取舍', link: '/ai-coding/tools/agent-workspace' },
            { text: '跨角色交付：产品、业务、研发', link: '/ai-coding/tools/cross-role-delivery' },
            { text: '四个开源 Harness 对比', link: '/ai-coding/tools/open-harness-comparison' },
          ],
        },
        {
          text: '📦 产品',
          collapsed: true,
          items: [
            { text: 'Claude Code 深度评测', link: '/ai-coding/tools/claude-code' },
            { text: 'Cursor 深度评测', link: '/ai-coding/tools/cursor' },
            { text: 'GitHub Copilot 评测', link: '/ai-coding/tools/copilot' },
            { text: P('Codex CLI 深度评测'), link: '/ai-coding/tools/codex-cli' },
            { text: 'Trae 深度评测', link: '/ai-coding/tools/trae' },
            { text: P('腾讯 CodeBuddy 深度评测'), link: '/ai-coding/tools/codebuddy' },
            { text: P('OpenClaw 深度评测'), link: '/ai-coding/tools/openclaw' },
          ],
        },
        {
          text: '🔧 框架',
          collapsed: true,
          items: [
            { text: P('PI-agent 深度评测'), link: '/ai-coding/tools/pi-agent' },
            { text: 'Pi Coding Agent 总览', link: '/ai-coding/tools/pi-coding-agent/' },
            { text: 'Pi 配置文件详解（入门 → 进阶）', link: '/ai-coding/tools/pi-coding-agent/configuration' },
            { text: 'Pi 进阶资源加载（扩展 / Skills / 包）', link: '/ai-coding/tools/pi-coding-agent/resources' },
            { text: 'Pi + Jev + DeepSeek 实战（危险命令拦截）', link: '/ai-coding/tools/pi-coding-agent/jev-harness' },
            { text: 'DeepSeek Harness 深度评测', link: '/ai-coding/tools/deepseek-harness' },
          ],
        },
        {
          text: '🆕 桌面 AI 智能体',
          collapsed: true,
          items: [
            { text: P('腾讯 WorkBuddy 深度评测'), link: '/ai-coding/tools/workbuddy' },
          ],
        },
      ],

      // ----------------------------------------------------------------------
      // Cookbook
      // ----------------------------------------------------------------------
      '/cookbook/': [
        {
          text: 'Cookbook',
          items: [
            { text: '总览', link: '/cookbook/' },
            { text: '第一个真实任务', link: '/cookbook/first-real-task' },
            { text: '写你的第一个 Skill', link: '/cookbook/build-first-skill' },
            { text: '写你的第一个 MCP Server', link: '/cookbook/build-first-mcp-server' },
            { text: P('用 Claude Code 重构老项目'), link: '/cookbook/refactor-legacy-project' },
            { text: P('数据分析工作流'), link: '/cookbook/data-analysis-workflow' },
            { text: P('多 Agent 研究流水线'), link: '/cookbook/multi-agent-research' },
          ],
        },
      ],

      // ----------------------------------------------------------------------
      // AI 研发体系
      // ----------------------------------------------------------------------
      '/ai-harness/': [
        {
          text: 'AI 研发体系',
          items: [{ text: '总览与阅读路径', link: '/ai-harness/' }],
        },
        {
          text: '01 · AI coding',
          collapsed: false,
          items: [
            { text: '编码任务与方法', link: '/ai-harness/patterns/' },
            { text: '代码重构模式', link: '/ai-harness/patterns/refactor' },
            { text: '测试生成模式', link: '/ai-harness/patterns/testing' },
            { text: '文档生成模式', link: '/ai-harness/patterns/documentation' },
          ],
        },
        {
          text: '02 · AI Native',
          collapsed: true,
          items: [
            { text: '研发体系设计', link: '/ai-harness/ai-native' },
            { text: '设计理念', link: '/ai-harness/design-philosophy' },
            { text: '三层架构与模块模板', link: '/ai-harness/three-layer-architecture' },
            { text: '资产飞轮机制', link: '/ai-harness/asset-flywheel' },
            { text: 'TDD 质量保障', link: '/ai-harness/tdd-quality' },
            {
              text: '团队协作',
              collapsed: true,
              items: [
                { text: '团队协作总览', link: '/ai-harness/workflows/' },
                { text: '团队 AI 工作流', link: '/ai-harness/workflows/team' },
                { text: 'CI/CD 集成', link: '/ai-harness/workflows/ci-cd' },
                { text: 'Code Review 自动化', link: '/ai-harness/workflows/code-review' },
              ],
            },
          ],
        },
        {
          text: '03 · AI 自交付（草案）',
          collapsed: true,
          items: [
            { text: '总览与概念边界', link: '/ai-harness/ai-delivery/' },
            { text: '交付过程模型', link: '/ai-harness/ai-delivery/process-model' },
            { text: '人机分工与协作', link: '/ai-harness/ai-delivery/human-ai-collaboration' },
            { text: '证据、知识与演进', link: '/ai-harness/ai-delivery/evidence-and-evolution' },
          ],
        },
        {
          text: '04 · AI 研发 Agent 平台',
          collapsed: true,
          items: [
            { text: '平台定位与边界', link: '/ai-harness/agent-platform/' },
            { text: '平台能力架构', link: '/ai-harness/agent-platform/architecture' },
          ],
        },
      ],

      // ----------------------------------------------------------------------
      // 贡献
      // ----------------------------------------------------------------------
      '/contributing/': [
        {
          text: '贡献指南',
          items: [
            { text: '写作规范', link: '/contributing/style-guide' },
            { text: '术语表（真相源）', link: '/contributing/glossary' },
            { text: '概念文模板', link: '/contributing/template-concept' },
            { text: '操作文模板', link: '/contributing/template-howto' },
            { text: 'Published 门槛自检', link: '/contributing/checklist-published' },
            { text: '死链检查', link: '/contributing/link-checking' },
            { text: '架构 review', link: '/contributing/architecture-review-2026-08-10' },
            { text: '路线图', link: '/contributing/roadmap' },
          ],
        },
      ],
    },

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    lastUpdated: {
      text: '最后更新',
      formatOptions: { dateStyle: 'long', timeStyle: 'short' },
    },

    editLink: {
      pattern: 'https://github.com/dukegod/ai-handbook/edit/main/:path',
      text: '在 GitHub 上编辑此页',
    },

    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档',
              },
              modal: {
                noResultsText: '没有相关结果',
                resetButtonTitle: '清除搜索',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                  closeText: '关闭',
                },
              },
            },
          },
        },
      },
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/dukegod/ai-handbook' },
    ],

    footer: {
      message: '内容采用 CC BY-SA 4.0 授权 · 代码采用 MIT 授权',
      copyright: '与 Anthropic 无官方关联 · 社区中文学习资料',
    },

    langMenuLabel: '切换语言',
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
  },
}))
