import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Superpowers 源码解析',
  description: 'Agent 技能框架与软件开发方法论，以 Skills 驱动 AI 编程协作',
  lang: 'zh-CN',
  base: '/',

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/icons/overview.svg' }],
  ],

  themeConfig: {
    logo: { src: '/logo.png', alt: 'Superpowers' },
    nav: [
      { text: '开始阅读', link: '/chapters/01-overview' },
      { text: '目录', link: '/contents' },
      { text: 'GitHub', link: 'https://github.com/coolclaws/superpowers-book' },
    ],
    sidebar: [
      {
        text: '第一部分：宏观认知',
        items: [
          { text: '01 项目概览', link: '/chapters/01-overview' },
          { text: '02 仓库结构与插件集成', link: '/chapters/02-repo-structure' },
        ],
      },
      {
        text: '第二部分：核心抽象',
        items: [
          { text: '03 Skill 定义格式', link: '/chapters/03-skill-format' },
          { text: '04 using-superpowers 元技能', link: '/chapters/04-using-superpowers' },
          { text: '05 技能分类体系', link: '/chapters/05-skill-taxonomy' },
        ],
      },
      {
        text: '第三部分：开发方法论',
        items: [
          { text: '06 brainstorming 设计先行', link: '/chapters/06-brainstorming' },
          { text: '07 writing-plans 计划编写', link: '/chapters/07-writing-plans' },
          { text: '08 test-driven-development', link: '/chapters/08-tdd' },
          { text: '09 systematic-debugging', link: '/chapters/09-debugging' },
        ],
      },
      {
        text: '第四部分：执行引擎',
        items: [
          { text: '10 subagent-driven-development', link: '/chapters/10-subagent-driven' },
          { text: '11 executing-plans 顺序执行', link: '/chapters/11-executing-plans' },
          { text: '12 dispatching-parallel-agents', link: '/chapters/12-parallel-agents' },
        ],
      },
      {
        text: '第五部分：质量保障',
        items: [
          { text: '13 verification-before-completion', link: '/chapters/13-verification' },
          { text: '14 requesting-code-review', link: '/chapters/14-requesting-review' },
          { text: '15 receiving-code-review', link: '/chapters/15-receiving-review' },
        ],
      },
      {
        text: '第六部分：工程实践',
        items: [
          { text: '16 using-git-worktrees', link: '/chapters/16-git-worktrees' },
          { text: '17 finishing-a-development-branch', link: '/chapters/17-finishing-branch' },
        ],
      },
      {
        text: '第七部分：生态与扩展',
        items: [
          { text: '18 writing-skills 技能开发', link: '/chapters/18-writing-skills' },
          { text: '19 多平台集成', link: '/chapters/19-multi-platform' },
        ],
      },
      {
        text: '附录',
        items: [
          { text: '附录 A 推荐阅读路径', link: '/chapters/appendix-a-reading-path' },
          { text: '附录 B 核心类型速查', link: '/chapters/appendix-b-type-reference' },
          { text: '附录 C 名词解释', link: '/chapters/appendix-c-glossary' },
        ],
      },
    ],
    outline: { level: [2, 3], label: '本页目录' },
    search: { provider: 'local' },
    footer: {
      message: '基于 MIT 协议发布',
      copyright: 'Copyright © 2025-present',
    },
  },

  markdown: { lineNumbers: true },
})
