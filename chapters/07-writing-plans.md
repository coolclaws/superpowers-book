# 第七章：writing-plans——从设计到可执行计划

> 一份好的设计文档回答"做什么"和"为什么"；一份好的实施计划回答"怎么做"、"做多久"、"怎么验证"。writing-plans 技能的目标是生成一份连"不了解项目的新人"都能准确执行的行动手册。

## 核心原则：假设执行者零上下文

`skills/writing-plans/SKILL.md` 的 Overview 开宗明义：

```markdown
Write comprehensive implementation plans assuming the engineer has zero context
for our codebase and questionable taste. Document everything they need to know:
which files to touch for each task, code, testing, docs they might need to check,
how to test it.
```

"Zero context"和"questionable taste"——这两个假设定义了计划的详尽程度。执行者不知道项目结构，所以每个文件路径必须是完整的；执行者不懂好的测试设计，所以测试代码必须写在计划里。

### 为什么假设执行者是"新人"

在 Superpowers 的工作流中，计划的执行者通常是**子代理**——一个全新启动的、没有任何对话历史的 Agent 实例。它真的对项目一无所知。即使是人类执行者，这种假设也是有益的：它迫使计划作者把隐含知识显式化。

## 文件结构优先

在定义任务之前，writing-plans 要求先建立文件映射：

```markdown
## File Structure

Before defining tasks, map out which files will be created or modified
and what each one is responsible for. This is where decomposition decisions
get locked in.
```

这个顺序很重要。很多人习惯先列任务再想文件，但 writing-plans 要求先画地图再规划路线。文件结构决定了代码的边界和职责，任务分解自然从中产生。

文档还给出了具体的设计指导：

```markdown
- Design units with clear boundaries and well-defined interfaces.
- You reason best about code you can hold in context at once,
  and your edits are more reliable when files are focused.
- Files that change together should live together.
```

"Files that change together should live together"——这是包原则（Package Principles）中"共同闭包原则"的朴素表达。

## 任务分解：2-5 分钟粒度

这是 writing-plans 最具辨识度的特征。每个步骤被限定为"一个动作，2-5 分钟"：

```markdown
## Bite-Sized Task Granularity

**Each step is one action (2-5 minutes):**
- "Write the failing test" - step
- "Run it to make sure it fails" - step
- "Implement the minimal code to make the test pass" - step
- "Run the tests and make sure they pass" - step
- "Commit" - step
```

五个步骤完成一个 TDD 循环。注意"Run it to make sure it fails"和"Run the tests and make sure they pass"各占一步——验证不是附属于实现的可选步骤，而是与实现平等的独立任务。

### 核心流程

```
writing-plans 任务分解流程
═══════════════════════════════════════════
设计文档（输入）
    │
    ▼
建立文件映射（File Structure）
    │
    ▼
任务分解（每任务 2-5 分钟）
    │
    ├──► Task N:
    │      │
    │      ├── Step 1: 写失败测试（RED）
    │      ├── Step 2: 验证失败
    │      ├── Step 3: 最小实现（GREEN）
    │      ├── Step 4: 验证通过
    │      └── Step 5: 提交（COMMIT）
    │
    ▼
plan-document-reviewer 审查 ◄──┐
    │                           │ 最多 3 次
    ▼                           │
通过? ── 否 ────────────────────┘
    │
    是
    ▼
┌───────────────────┐
│ 平台支持子代理?    │
├── 是 ──► subagent-driven-development
└── 否 ──► executing-plans
═══════════════════════════════════════════
```

### 为什么粒度如此之细

对于人类开发者，这种粒度可能显得过于碎片化。但对于子代理来说，粒度越细意味着：

1. **更少的歧义**——每步只做一件事，不需要判断
2. **更好的可追踪性**——通过 checkbox 标记进度
3. **更容易的错误恢复**——失败时知道精确的回退点
4. **更自然的 TDD 集成**——每个 TDD 循环就是 5 个步骤

### 设计取舍

writing-plans 选择了"2-5 分钟超细粒度 + 完整内联代码"的方案，而非"高层任务描述 + 让执行者自行判断细节"。替代方案的问题是执行者（通常是全新的子代理）对项目零上下文，模糊的描述如"add validation"会导致多种截然不同的实现。超细粒度的代价是计划文档较长、编写耗时，但收益是执行的确定性极高——子代理几乎不需要做判断，只需逐步执行。

## 计划文档结构

每份计划文档必须以标准化的头部开始。`skills/writing-plans/SKILL.md` 定义了模板：

```markdown
# [Feature Name] Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development
> (if subagents available) or superpowers:executing-plans to implement this plan.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

---
```

头部中"For agentic workers"的提示确保了子代理在执行计划时知道应该调用哪个技能。这是一个自引用的设计：计划文档本身包含了如何执行自己的指令。

## 任务结构详解

每个任务的结构是高度规范化的：

````markdown
### Task N: [Component Name]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

- [ ] **Step 1: Write the failing test**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: Write minimal implementation**

```python
def function(input):
    return expected
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

几个关键设计点：

- **Files 部分明确列出所有涉及的文件**，包括行号范围
- **测试代码完整写出**，不是"add a test for X"
- **运行命令精确到测试用例级别**，附带期望输出
- **Commit 消息已经写好**，连 `git add` 的文件列表都准备好了
- **使用 checkbox 语法** `- [ ]`，方便 TodoWrite 追踪进度

## TDD 集成

writing-plans 与 test-driven-development 技能深度集成。文档底部的 Remember 部分强调：

```markdown
## Remember
- Exact file paths always
- Complete code in plan (not "add validation")
- Exact commands with expected output
- DRY, YAGNI, TDD, frequent commits
```

"Complete code in plan (not 'add validation')"——这条规则排除了模糊的指令。计划中不允许出现"添加验证逻辑"这样的含糊描述，必须写出具体的代码。

## plan-document-reviewer 审查循环

与 brainstorming 的 spec 审查类似，计划完成后也需要经过子代理审查。`skills/writing-plans/plan-document-reviewer-prompt.md` 定义了审查标准：

```markdown
| Category | What to Look For |
|----------|------------------|
| Completeness | TODOs, placeholders, incomplete tasks, missing steps |
| Spec Alignment | Plan covers spec requirements, no major scope creep |
| Task Decomposition | Tasks have clear boundaries, steps are actionable |
| Buildability | Could an engineer follow this plan without getting stuck? |
```

最后一项"Buildability"是核心校准标准：**一个工程师能否在不卡住的情况下按照计划执行？** 如果答案是否定的，计划就不合格。

审查循环的流程：

1. 调度 plan-document-reviewer 子代理，提供计划文档路径和 spec 文档路径
2. 如果发现问题：修复后重新调度审查
3. 最多 3 次迭代，超过则升级到人类
4. 审查者是建议性的——如果作者认为反馈有误，可以附上理由拒绝

## 执行交接

计划通过审查后，进入执行阶段。`skills/writing-plans/SKILL.md` 根据平台能力给出不同的路径：

```markdown
**If harness has subagents (Claude Code, etc.):**
- **REQUIRED:** Use superpowers:subagent-driven-development
- Do NOT offer a choice - subagent-driven is the standard approach

**If harness does NOT have subagents:**
- Execute plan in current session using superpowers:executing-plans
```

如果平台支持子代理，**必须**使用 `subagent-driven-development`，不允许给用户"选择"——这是一个强制性的质量保证措施。子代理驱动开发意味着每个任务由全新的 Agent 执行，附带两阶段审查（spec 合规性 + 代码质量），这比在单一会话中连续执行的质量显著更高。

计划文档的默认存放路径与 spec 文档平行：

```
docs/superpowers/plans/YYYY-MM-DD-<feature-name>.md
```

从仓库中可以看到实际例子：

```
docs/superpowers/plans/
  2026-01-22-document-review-system.md
  2026-02-19-visual-brainstorming-refactor.md
  2026-03-11-zero-dep-brainstorm-server.md
```

## 本章小结

writing-plans 将设计文档转化为子代理可执行的精确计划。它假设执行者零上下文，要求每个步骤控制在 2-5 分钟，完整写出代码和命令，通过 checkbox 追踪进度。TDD 深度集成到任务结构中，每个任务对应一个完整的 Red-Green-Refactor 循环。plan-document-reviewer 子代理确保计划可执行，最终根据平台能力交接到 subagent-driven-development 或 executing-plans 技能。
