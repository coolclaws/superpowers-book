# 附录 B：核心类型速查

> 本附录汇总了 Superpowers 项目中所有关键的数据结构、配置格式和模板字段，方便在开发和定制过程中快速查阅。

## Skill Frontmatter 字段

每个技能的 `SKILL.md` 文件以 YAML frontmatter 开头。根据 `skills/writing-skills/SKILL.md` 的规范，仅支持两个字段：

```yaml
---
name: skill-name-with-hyphens
description: Use when [specific triggering conditions]
---
```

### name 字段规范

- 仅允许字母、数字和连字符
- 禁止括号、特殊字符
- 使用动词优先的主动语态命名：`creating-skills` 而非 `skill-creation`
- 动名词（-ing）适合表示过程：`using-git-worktrees`、`requesting-code-review`

### description 字段规范

- 总长度上限 1024 字符（含 name）
- 建议控制在 500 字符以内
- 必须以 "Use when..." 开头，描述触发条件
- 使用第三人称（注入 system prompt 时的视角）
- **禁止概述技能的工作流程**——只描述何时使用，不描述如何工作

## Agent 描述字段

`agents/code-reviewer.md` 中的 agent 定义使用扩展的 frontmatter：

```yaml
---
name: code-reviewer
description: |
  Use this agent when a major project step has been completed...
model: inherit
---
```

- `model: inherit` 表示使用与调用者相同的模型
- description 支持多行格式和 XML 示例标签

## 审查问题分级

源自 `skills/requesting-code-review/code-reviewer.md`：

| 级别 | 含义 | 包含内容 | 处理方式 |
|------|------|---------|---------|
| **Critical** | 必须修复 | Bug、安全问题、数据丢失风险、功能损坏 | 立即修复 |
| **Important** | 应该修复 | 架构问题、缺失功能、错误处理不足、测试缺口 | 继续前修复 |
| **Minor** | 锦上添花 | 代码风格、优化机会、文档改进 | 记录待后续处理 |

每个问题必须包含四要素：
- `File:line` 引用
- 问题描述（What's wrong）
- 影响说明（Why it matters）
- 修复建议（How to fix）

## 审查最终评估

```
Ready to merge? [Yes / No / With fixes]
Reasoning: [1-2 sentences technical assessment]
```

## 代码审查模板占位符

源自 `skills/requesting-code-review/code-reviewer.md`：

```
{WHAT_WAS_IMPLEMENTED}  - 实现了什么
{PLAN_OR_REQUIREMENTS}  - 计划或需求文档
{BASE_SHA}              - 审查起始提交
{HEAD_SHA}              - 审查结束提交
{DESCRIPTION}           - 简要描述
{PLAN_REFERENCE}        - 计划文档引用
```

## 设计文档模板

源自 `skills/brainstorming/SKILL.md` 的设计文档保存路径：

```
docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md
```

## 计划文档模板

源自 `skills/writing-plans/SKILL.md` 的计划文档保存路径：

```
docs/superpowers/plans/YYYY-MM-DD-<topic>.md
```

## hooks.json 配置格式

### Claude Code 格式

源自 `hooks/hooks.json`：

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|clear|compact",
        "hooks": [
          {
            "type": "command",
            "command": "\"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd\" session-start",
            "async": false
          }
        ]
      }
    ]
  }
}
```

关键字段：
- `SessionStart`——PascalCase 事件名
- `matcher`——正则匹配触发条件
- `${CLAUDE_PLUGIN_ROOT}`——插件根目录环境变量
- `async: false`——同步执行，确保上下文在会话开始前注入

### Cursor 格式

源自 `hooks/hooks-cursor.json`：

```json
{
  "version": 1,
  "hooks": {
    "sessionStart": [
      {
        "command": "./hooks/session-start"
      }
    ]
  }
}
```

关键差异：
- `sessionStart`——camelCase 事件名
- 无 `matcher` 字段
- 无 `async` 字段
- 使用相对路径而非环境变量

### Gemini CLI 格式

源自 `gemini-extension.json`：

```json
{
  "name": "superpowers",
  "description": "Core skills library...",
  "version": "5.0.0",
  "contextFileName": "GEMINI.md"
}
```

## session-start 输出格式

### Claude Code 输出

```json
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "<escaped content>"
  }
}
```

### Cursor / 其他平台输出

```json
{
  "additional_context": "<escaped content>"
}
```

## 工具映射速查

### Codex

| 技能引用 | Codex 等价 |
|---------|-----------|
| `Task` | `spawn_agent` |
| `TodoWrite` | `update_plan` |
| `Skill` | 原生加载 |
| `Read`/`Write`/`Edit` | 原生文件工具 |
| `Bash` | 原生 shell 工具 |

### Gemini CLI

| 技能引用 | Gemini 等价 |
|---------|------------|
| `Read` | `read_file` |
| `Write` | `write_file` |
| `Edit` | `replace` |
| `Bash` | `run_shell_command` |
| `Grep` | `grep_search` |
| `Glob` | `glob` |
| `Skill` | `activate_skill` |
| `Task` | 不支持 |

## 压力测试类型枚举

源自 `skills/writing-skills/testing-skills-with-subagents.md`：

| 类型 | 英文标识 | 典型场景 |
|------|---------|---------|
| 时间压力 | Time | 紧急部署、截止日期 |
| 沉没成本 | Sunk cost | 已投入数小时工作 |
| 权威压力 | Authority | 上级要求跳过步骤 |
| 经济压力 | Economic | 岗位、晋升、公司存亡 |
| 疲劳压力 | Exhaustion | 工作日结束 |
| 社交压力 | Social | 显得教条 |
| 实用主义 | Pragmatic | "务实而非教条" |

## 本章小结

本附录覆盖了 Superpowers 项目的核心数据结构：Skill frontmatter 的两个字段规范、审查问题的三级分类、代码审查模板的六个占位符、三个平台的 hooks.json 配置差异、session-start 的两种输出格式，以及 Codex 和 Gemini CLI 的完整工具映射表。开发和定制时可直接查阅对应小节。
