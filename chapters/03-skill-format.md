# 第三章：Skill 定义格式——前置元数据与文档结构

> 一个 Skill 文件的前 5 行决定了它是否会被 Agent 发现，正文的组织方式决定了 Agent 是否会正确执行。格式不是美学问题，而是功能问题。

## YAML Frontmatter：被发现的关键

每个 Skill 文件的起点是 YAML frontmatter。打开 `skills/test-driven-development/SKILL.md`，前三行是：

```yaml
---
name: test-driven-development
description: Use when implementing any feature or bugfix, before writing implementation code
---
```

只有两个字段：`name` 和 `description`。`skills/writing-skills/SKILL.md` 中明确规定了约束条件：

- 总长度不超过 1024 字符
- `name` 只能使用字母、数字和连字符
- `description` 必须以"Use when"开头

### 为什么 description 必须以"Use when"开头

这个看似死板的规则背后有深刻的设计考量。`skills/writing-skills/SKILL.md` 中解释了"Claude Search Optimization"（CSO）原则：

> The description should ONLY describe triggering conditions. Do NOT summarize the skill's process or workflow in the description.

Agent 在决定是否加载一个 Skill 时，只读 `description` 字段。如果 description 里写了"dispatches subagent per task with code review between tasks"，Agent 可能会**直接按照 description 的摘要行动，跳过阅读完整文档**。这个发现来自实际测试：

```yaml
# BAD: Agent 可能只看这一行就执行，跳过完整流程图
description: Use when executing plans - dispatches subagent per task with code review between tasks

# GOOD: 只描述触发条件，Agent 必须读完整文档才知道怎么做
description: Use when executing implementation plans with independent tasks in the current session
```

这是一个精彩的设计决策：**description 是搜索索引，不是执行指南**。

## SKILL.md 文档结构规范

`skills/writing-skills/SKILL.md` 定义了标准的文档模板：

```markdown
---
name: Skill-Name-With-Hyphens
description: Use when [specific triggering conditions and symptoms]
---

# Skill Name

## Overview
What is this? Core principle in 1-2 sentences.

## When to Use
Bullet list with SYMPTOMS and use cases

## Core Pattern
Before/after code comparison

## Quick Reference
Table or bullets for scanning

## Implementation
Inline code or link to file

## Common Mistakes
What goes wrong + fixes
```

### 结构背后的发现流程

这个模板不是随意设计的，它对应着 Agent 发现和使用技能的认知路径：

1. **遇到问题**（"测试不稳定"）
2. **通过 description 找到 SKILL**（关键词匹配）
3. **扫描 Overview**（判断是否相关）
4. **读 Quick Reference**（快速查阅模式）
5. **加载 Implementation**（仅在实际执行时）

文档结构从上到下对应"发现→评估→执行"的递进过程。把搜索关键词放在前面，把详细实现放在后面，确保 Agent 不会在无关技能上浪费上下文窗口。

### 核心流程

```
Skill 发现与加载流程
═══════════════════════════════════════════
Agent 遇到任务
    |
    +---> 扫描 description 字段(CSO 关键词匹配)
    |         |
    |         +---> 命中? ── 否 ──► 跳过该 Skill
    |         |
    |         +---> 是
    |                |
    +---> 读取 Overview(判断相关性)
    |         |
    |         +---> 不相关 ──► 停止加载
    |         |
    |         +---> 相关
    |                |
    +---> 读取 Quick Reference(快速扫描)
    |
    +---> 加载 Implementation(实际执行)
    |
    +---> 按需加载支撑文件(> 100 行)
═══════════════════════════════════════════
```

## Claude Search Optimization 原则

CSO 是 Superpowers 独创的概念，核心目标是让 Agent 能够**高效发现**正确的技能。`skills/writing-skills/SKILL.md` 列出了四条原则：

### 丰富的 Description 字段

用具体的触发条件和症状描述，而非抽象概括：

```yaml
# BAD: 太抽象
description: For async testing

# GOOD: 描述问题症状
description: Use when tests have race conditions, timing dependencies, or pass/fail inconsistently
```

### 关键词覆盖

在文档中使用 Agent 会搜索的词汇——错误信息、症状描述、工具名称、同义词：

- 错误信息："Hook timed out"、"ENOTEMPTY"
- 症状："flaky"、"hanging"、"zombie"
- 同义词："timeout/hang/freeze"

### 描述性命名

使用动词优先的主动语态：

- `condition-based-waiting` 而非 `async-test-helpers`
- `root-cause-tracing` 而非 `debugging-techniques`

### Token 效率

这是最实际的约束。频繁加载的技能会消耗每次对话的上下文窗口：

- 入口级工作流：少于 150 词
- 频繁加载的技能：少于 200 词
- 其他技能：少于 500 词

### 设计取舍

Skill 格式选择了"只有两个 frontmatter 字段"的极简方案，而非像 OpenAPI 规范那样定义丰富的元数据（如 tags、category、platform、priority 等）。替代方案被否定的原因是：更多元数据意味着更多需要维护的一致性约束，而 Agent 发现技能只需要 name 和 description 两个维度。CSO 原则进一步约束了 description 的写法——只描述触发条件、不概述流程——这是从实际测试中发现的：Agent 会"偷懒"只读 description 就行动。

## 支撑文件组织

Skill 不总是单文件。`skills/writing-skills/SKILL.md` 定义了三种组织模式：

**自包含型**——所有内容内联：
```
defense-in-depth/
  SKILL.md
```

**工具型**——包含可复用的脚本或代码：
```
condition-based-waiting/
  SKILL.md
  example.ts
```

**重型参考**——大量 API 文档需要拆分：
```
brainstorming/
  SKILL.md
  visual-companion.md
  spec-document-reviewer-prompt.md
  scripts/
    server.js
    helper.js
    start-server.sh
```

拆分的判断标准是：**100 行以上的参考资料必须独立成文件**。这不仅是为了可读性，更是为了控制 Token 消耗——Agent 只在需要时才加载支撑文件。

## 跨技能引用

技能之间经常需要互相引用。`skills/writing-skills/SKILL.md` 规定了正确的引用方式：

```markdown
# GOOD: 只用技能名，明确标记为必需
**REQUIRED SUB-SKILL:** Use superpowers:test-driven-development

# BAD: 使用 @ 语法会强制加载，浪费上下文
@skills/testing/test-driven-development/SKILL.md
```

`@` 语法会立即加载被引用文件的全部内容，可能消耗 200K 以上的上下文。用技能名引用则让 Agent 在需要时通过 Skill 工具按需加载。

## 本章小结

Skill 文件的 YAML frontmatter 是 Agent 发现技能的搜索索引，`description` 必须以"Use when"开头且只描述触发条件。文档结构按照"发现→评估→执行"的认知路径组织，CSO 原则确保高效检索。支撑文件按需拆分以控制 Token 消耗，跨技能引用避免使用 `@` 强制加载。下一章我们进入元技能 `using-superpowers`，看看这个"技能调度器"如何工作。
