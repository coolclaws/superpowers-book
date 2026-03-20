# 第四章：using-superpowers——元技能与技能调度

> 如果 Superpowers 是一个操作系统，那么 `using-superpowers` 就是它的 init 进程——每次会话的第一个被加载的模块，所有技能调度的起点。

## 元技能的角色

`using-superpowers` 不是一个普通技能，它是"教 Agent 如何使用技能"的技能。从第二章我们知道，`hooks/session-start` 脚本在每次对话启动时将它的完整内容注入 Agent 上下文。这意味着 Agent 在看到用户第一条消息之前，就已经理解了整个技能调度体系。

打开 `skills/using-superpowers/SKILL.md`，frontmatter 就表明了它的特殊地位：

```yaml
---
name: using-superpowers
description: Use when starting any conversation - establishes how to find and use skills, requiring Skill tool invocation before ANY response including clarifying questions
---
```

注意 description 中的"ANY response including clarifying questions"——甚至在提问之前，Agent 就必须先检查是否有适用的技能。

## "1% 规则"

文件开头用 `<EXTREMELY-IMPORTANT>` 标签包裹的核心指令极为强硬：

```markdown
If you think there is even a 1% chance a skill might apply to what you are doing,
you ABSOLUTELY MUST invoke the skill.

IF A SKILL APPLIES TO YOUR TASK, YOU DO NOT HAVE A CHOICE. YOU MUST USE IT.

This is not negotiable. This is not optional. You cannot rationalize your way out of this.
```

为什么要设置如此低的阈值？因为 Agent 天生倾向于"高效"地跳过流程。如果阈值是 50%，Agent 会经常判断"这次不太像需要用技能"；1% 的阈值实际上意味着**除非你 100% 确定没有技能适用，否则必须检查**。

## 指令优先级

`using-superpowers` 明确定义了三级优先级：

```markdown
1. **User's explicit instructions** (CLAUDE.md, GEMINI.md, AGENTS.md, direct requests) — highest priority
2. **Superpowers skills** — override default system behavior where they conflict
3. **Default system prompt** — lowest priority
```

这个设计非常重要：用户始终拥有最高控制权。如果用户的 `CLAUDE.md` 写了"不要使用 TDD"，那么 `test-driven-development` 技能就不应该被执行。Superpowers 增强 Agent 的能力，但不凌驾于用户的意志之上。

## 技能选择流程

`using-superpowers` 中包含一个用 Graphviz dot 语法描述的流程图。翻译成文字逻辑如下：

1. **收到用户消息**
2. **是否有技能可能适用？**（即使 1% 的可能性）
   - 否 → 直接回复
   - 是 → 调用 Skill 工具
3. **宣告："Using [skill] to [purpose]"**
4. **技能是否包含检查清单？**
   - 是 → 为每个项目创建 TodoWrite 任务
   - 否 → 直接按照技能执行
5. **精确遵循技能指令**

值得注意的是，在进入 `EnterPlanMode`（规划模式）之前，还有一个额外的检查分支：

```
"About to EnterPlanMode?" -> "Already brainstormed?"
"Already brainstormed?" -> "Invoke brainstorming skill" [label="no"]
```

如果 Agent 准备进入规划模式但还没有经过 brainstorming，它必须先调用 brainstorming 技能。这确保了设计永远先于实现。

### 核心流程

```
using-superpowers 技能调度流程
═══════════════════════════════════════════
收到用户消息
    |
    +---> 即将进入 PlanMode?
    |         |
    |         +---> 已 brainstorming? ── 否 ──► 调用 brainstorming
    |         |
    |         +---> 是 ──► 继续
    |
    +---> 有技能可能适用?(1% 规则)
    |         |
    |         +---> 否 ──► 直接回复用户
    |         |
    |         +---> 是
    |                |
    +---> 调用 Skill 工具
    |
    +---> 宣告 "Using [skill] to [purpose]"
    |
    +---> 技能含检查清单?
    |         |
    |         +---> 是 ──► 创建 TodoWrite 任务
    |         |
    |         +---> 否
    |
    +---> 精确遵循技能指令
═══════════════════════════════════════════
```

## Red Flags 合理化检测表

这是 Superpowers 最精彩的设计之一。`using-superpowers` 列出了 12 种 Agent 可能用来跳过技能检查的"内心独白"，并逐一反驳：

| 想法 | 现实 |
|------|------|
| "This is just a simple question" | Questions are tasks. Check for skills. |
| "I need more context first" | Skill check comes BEFORE clarifying questions. |
| "Let me explore the codebase first" | Skills tell you HOW to explore. Check first. |
| "This doesn't need a formal skill" | If a skill exists, use it. |
| "I remember this skill" | Skills evolve. Read current version. |
| "The skill is overkill" | Simple things become complex. Use it. |
| "This feels productive" | Undisciplined action wastes time. |

最后一条尤为深刻——"感觉自己很高效"恰恰是 Agent（和人类）最危险的心理状态。真正的高效来自纪律，而非冲动。

### 为什么需要如此详尽的反驳表

这张表不是凭空设计的。根据 `skills/writing-skills/SKILL.md` 中描述的技能编写方法，每个 Skill 都经过"压力测试"：用子代理模拟各种场景，记录 Agent 用来逃避规则的每一句话，然后把这些话写入文档作为明确的反驳。表中的每一行都是一次真实的"越狱尝试"的战利品。

### 设计取舍

using-superpowers 选择了"1% 阈值"而非更合理的"50% 阈值"或"Agent 自主判断"。这个看似极端的阈值是刻意设计的：在实测中发现，给 Agent 判断空间（如 50% 阈值）会导致它在大多数场景下判定"不需要技能"，因为 Agent 天然倾向于直接行动而非走流程。1% 阈值实质上等同于"除非你绝对确定没有适用技能，否则必须检查"。代价是偶尔多一次不必要的 Skill 工具调用，收益是几乎不可能漏掉适用的技能。

## 技能优先级与技能类型

当多个技能可能适用时，`using-superpowers` 规定了优先级：

```markdown
1. **Process skills first** (brainstorming, debugging) - these determine HOW to approach the task
2. **Implementation skills second** (frontend-design, mcp-builder) - these guide execution
```

例如"Let's build X"应该先触发 brainstorming，再触发实现技能；"Fix this bug"应该先触发 systematic-debugging。

技能还分为两种刚性等级：

- **刚性技能**（Rigid）：如 TDD、debugging，必须精确遵循，不允许"灵活适应"
- **柔性技能**（Flexible）：如 mental models，可以根据上下文调整

```markdown
**Rigid** (TDD, debugging): Follow exactly. Don't adapt away discipline.
**Flexible** (patterns): Adapt principles to context.
The skill itself tells you which.
```

## 子代理的例外

文件开头有一个容易被忽略的重要标记：

```markdown
<SUBAGENT-STOP>
If you were dispatched as a subagent to execute a specific task, skip this skill.
</SUBAGENT-STOP>
```

被分派去执行具体任务的子代理不需要再走一遍技能调度流程。它们已经由调度者选定了正确的技能，再走一遍元技能只会浪费上下文和时间。

## 本章小结

`using-superpowers` 是整个框架的调度中枢，在每次会话启动时自动注入。它通过"1% 规则"确保技能不被跳过，通过三级优先级保障用户控制权，通过 Red Flags 合理化检测表封堵 Agent 的每一个逃避借口。流程技能优先于实现技能，刚性技能必须严格遵循。下一章我们将从更高的视角审视整个技能分类体系。
