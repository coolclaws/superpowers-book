# 第一章：项目概览——AI 编程协作的技能框架

> Superpowers 不是一个代码库，而是一套写给 AI Agent 的"行为操作系统"。它用声明式的 Markdown 文档驯服了大语言模型最致命的弱点：缺乏纪律。

## Superpowers 解决了什么问题

当你让 AI 编程助手"帮我加一个功能"时，它往往会跳过设计直接写代码，跳过测试直接宣布完成，跳过验证直接说"一切正常"。Superpowers 项目的创建者 Jesse Vincent 在 `README.md` 中一针见血地描述了这一痛点：

> It starts from the moment you fire up your coding agent. As soon as it sees that you're building something, it *doesn't* just jump into trying to write code. Instead, it steps back and asks you what you're really trying to do.

Superpowers 的核心理念是：**用声明式文档（Skills）控制 AI Agent 的行为流程**。每个 Skill 本质上是一份精心设计的指令文档，通过 YAML 元数据被 Agent 发现，通过 Markdown 正文被 Agent 执行。

## 版本与平台支持

从 `package.json` 可以看到当前版本：

```json
{
  "name": "superpowers",
  "version": "5.0.4",
  "type": "module"
}
```

项目支持五个主流 AI 编程平台。每个平台有独立的集成入口：

- **Claude Code**——通过 `.claude-plugin/plugin.json` 注册插件
- **Cursor**——通过 `.cursor-plugin/plugin.json` 注册
- **Codex**——通过 `.codex/INSTALL.md` 引导安装
- **OpenCode**——通过 `.opencode/plugins/superpowers.js` 插件系统注入
- **Gemini CLI**——通过 `gemini-extension.json` 与 `GEMINI.md` 加载

## 技能模块总览

`skills/` 目录下共有 14 个技能模块，外加 1 个 `agents/` 目录中的代理模板，覆盖了软件开发的完整生命周期：

| 类别 | 技能名称 | 核心职责 |
|------|---------|---------|
| 元技能 | `using-superpowers` | 所有对话的入口，技能调度 |
| 设计 | `brainstorming` | 需求探索与设计文档 |
| 规划 | `writing-plans` | 将设计转化为可执行计划 |
| 执行 | `executing-plans` | 批量执行计划任务 |
| 执行 | `subagent-driven-development` | 子代理驱动开发 |
| 执行 | `dispatching-parallel-agents` | 并行子代理调度 |
| 纪律 | `test-driven-development` | 测试驱动开发 |
| 纪律 | `systematic-debugging` | 系统化调试 |
| 纪律 | `verification-before-completion` | 完成前验证 |
| 协作 | `requesting-code-review` | 请求代码审查 |
| 协作 | `receiving-code-review` | 接收审查反馈 |
| 工程 | `using-git-worktrees` | Git 工作树隔离 |
| 工程 | `finishing-a-development-branch` | 分支收尾 |
| 元技能 | `writing-skills` | 编写新技能 |

### 模块关系

```
superpowers 技能协作矩阵
═══════════════════════════════════════════
  元技能层    using-superpowers ◄── session-start 注入
                 │
  设计层      brainstorming
                 │
  规划层      writing-plans
                 │
  执行层      subagent-driven ──┬── executing-plans
                 │               └── parallel-agents
  纪律层      TDD ─── debugging ─── verification
                 │
  协作层      requesting-review ◄──► receiving-review
                 │
  工程层      git-worktrees ──── finishing-branch
                 │
  扩展层      writing-skills
═══════════════════════════════════════════
```

### 核心流程

```
用户消息 +---> using-superpowers(元技能)
                    |
                    +---> 技能匹配(1% 规则)
                    |         |
                    |         +---> brainstorming(设计)
                    |         +---> writing-plans(规划)
                    |         +---> subagent-driven(执行)
                    |         +---> TDD / debugging(纪律)
                    |
                    +---> verification(验证)
                    |
                    +---> finishing-branch(收尾)
```

## 铁律体系

Superpowers 最独特的设计是其"铁律"（Iron Laws）体系。在 `skills/test-driven-development/SKILL.md` 中可以看到：

```
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

在 `skills/systematic-debugging/SKILL.md` 中：

```
NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST
```

在 `skills/verification-before-completion/SKILL.md` 中：

```
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```

这些铁律不是建议，而是绝对命令。每条铁律后面都跟着大量的"合理化检测表"（Rationalization Tables），预判 Agent 可能找到的每一个借口并逐一封堵。这种设计源于一个深刻的洞察：**大语言模型和人类一样善于自我欺骗**。

### 为什么这样设计

传统的 AI Agent 提示词往往只说"请遵循 TDD"，但 Superpowers 的作者发现这远远不够。Agent 会说"这个太简单不需要测试"、"我先写代码再补测试效果一样"——于是项目引入了压力测试驱动的技能编写方法（详见 `skills/writing-skills/SKILL.md`），用子代理模拟各种"偷懒场景"，把每个被发现的合理化借口写入技能文档，形成闭环防御。

### 设计取舍

Superpowers 选择了"铁律 + 合理化检测表"的刚性约束方案，而非"建议 + 最佳实践"的柔性引导方案。替代方案——如用评分机制激励 Agent 遵守规则——被否定的原因是 LLM 无法可靠地进行自我评分，且柔性规则在压力下几乎必然被绕过。刚性铁律的代价是偶尔的过度约束（对确实简单的任务也要走完整流程），但收益是消除了所有的灰色地带。

## 本章小结

Superpowers 是一个面向多平台 AI 编程助手的声明式技能框架，版本 5.0.4。它用 14 个 Skill 文档覆盖从设计到交付的完整流程，用铁律体系和合理化检测表确保 Agent 严格遵循工程纪律。下一章我们将深入仓库结构，看看这些文件是如何组织和注册到各个平台的。
