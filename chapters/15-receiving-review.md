# 第十五章：接收代码审查——技术严谨而非表演性认同

> "You're absolutely right!" 是 Agent 最常犯的错误。它看起来是在接受反馈，实际上是在跳过验证。Superpowers 用一份完整的技能文档，教会 Agent 区分"理解反馈"和"表演理解"。

## 核心原则：验证优先于实现

`skills/receiving-code-review/SKILL.md` 开篇就定下基调：

```
Core principle: Verify before implementing. Ask before assuming.
Technical correctness over social comfort.
```

这是整个技能的灵魂——技术正确性高于社交舒适度。Agent 天生倾向于讨好用户，这在接收审查反馈时会变成一个严重的缺陷：不经验证就盲目实现建议，可能引入更多问题。

## 六步响应模式

技能定义了一个严格的六步响应流程：

| 步骤 | 动作 | 目的 |
|------|------|------|
| READ | 完整阅读反馈，不做反应 | 避免条件反射式回应 |
| UNDERSTAND | 用自己的话复述需求 | 确认理解而非假装理解 |
| VERIFY | 对照代码库现实检查 | 用事实而非印象判断 |
| EVALUATE | 对当前代码库技术上合理吗？ | 上下文相关性评估 |
| RESPOND | 技术确认或有理据的反驳 | 输出有价值的技术判断 |
| IMPLEMENT | 逐项实现，逐项测试 | 避免批量修改引入回归 |

### 核心流程

```
receiving-code-review 六步响应流程
═══════════════════════════════════════════
收到审查反馈
    │
    ▼
READ ── 完整阅读,不做反应
    │
    ▼
UNDERSTAND ── 用自己的话复述
    │
    ▼
VERIFY ── 对照代码库检查
    │         │
    │         +---> 建议不成立? ──► 准备反驳证据
    │
    ▼
EVALUATE ── 在当前上下文中合理?
    │         │
    │         +---> 不合理? ──► 六种反驳场景评估
    │
    ▼
RESPOND ── 技术确认或有据反驳
    │
    ▼
IMPLEMENT ── 逐项实现,逐项测试
    │
    ▼
验证无回归
═══════════════════════════════════════════
  禁止: "You're absolutely right!"
  正确: "Fixed. [具体变更描述]"
═══════════════════════════════════════════
```

### 为什么 VERIFY 排在 RESPOND 之前

### 设计取舍

receiving-code-review 选择了"六步强制流程 + 禁止用语清单"而非"鼓励 Agent 礼貌回应反馈"。替代方案的问题是 Agent 天然的讨好倾向会导致"表演性认同"——说了 'Great point!' 之后心理上觉得已经处理了反馈，实际上跳过了验证。禁止感谢性措辞看似反社交常规，但这是一个精心设计的行为矫正：用行动（直接修复代码）替代言语（感谢和赞同），确保每次回应都包含实质性的技术判断。

这个顺序是刻意设计的。许多 Agent 看到反馈就立刻说"好的，我来改"，但源码要求先 VERIFY——检查建议在当前代码库中是否成立，再决定是否实现。这避免了一种常见的灾难：审查者基于不完整的上下文提出建议，Agent 盲目实现后破坏了已有功能。

## 禁止用语与正确确认

技能中列出了一份详细的"禁止回复"清单：

```
❌ "You're absolutely right!"
❌ "Great point!" / "Excellent feedback!"
❌ "Let me implement that now" (在验证之前)
❌ "Thanks for catching that!"
❌ ANY gratitude expression
```

正确的确认方式则简洁直接：

```
✅ "Fixed. [Brief description of what changed]"
✅ "Good catch - [specific issue]. Fixed in [location]."
✅ [直接修复，用代码说话]
```

### 为什么连"谢谢"都禁止

源码给出了明确的理由：`Actions speak. Just fix it. The code itself shows you heard the feedback.` 感谢性措辞的问题不在于礼貌本身，而在于它创造了一种虚假的"已处理"感——说了"谢谢"之后，Agent 可能心理上觉得已经完成了回应，实际上还没有验证和实现。

## 来源区分：人类搭档与外部审查者

技能对不同来源的反馈制定了不同的处理策略。对人类搭档的反馈：信任但仍需确认范围是否清晰，跳过表演性认同直接行动。对外部审查者的反馈，`SKILL.md` 要求执行五项检查：

```
1. Check: Technically correct for THIS codebase?
2. Check: Breaks existing functionality?
3. Check: Reason for current implementation?
4. Check: Works on all platforms/versions?
5. Check: Does reviewer understand full context?
```

这里的关键是第五条——审查者是否理解完整上下文。外部审查者看到的是 diff，而非完整的设计考量。当建议与人类搭档的架构决策冲突时，技能要求停下来先与搭档讨论。

## YAGNI 检查：抵制"专业化"诱惑

当审查者建议"properly implement"某个功能时，技能要求先 grep 代码库检查实际使用情况：

```
IF reviewer suggests "implementing properly":
  grep codebase for actual usage

  IF unused: "This endpoint isn't called. Remove it (YAGNI)?"
  IF used: Then implement properly
```

这背后是人类搭档的明确规则：`You and reviewer both report to me. If we don't need this feature, don't add it.` 审查者和 Agent 都服务于同一个目标——项目的实际需要，而不是抽象的"专业性"。

## 何时应该反驳审查意见

技能明确列出了六种应该反驳的情况：
- 建议会破坏已有功能
- 审查者缺少完整上下文
- 违反 YAGNI 原则（未使用的功能）
- 在当前技术栈中技术上不正确
- 存在遗留或兼容性原因
- 与人类搭档的架构决策冲突

反驳方式必须是技术论证而非防御姿态——引用工作中的测试和代码，提出具体的技术问题。如果反驳后发现自己错了，源码也给出了模板：

```
✅ "You were right - I checked [X] and it does [Y]. Implementing now."
❌ Long apology / Defending why you pushed back
```

陈述事实性的纠正，然后继续前进。不需要长篇道歉，不需要解释为什么之前会反驳。

## 实现顺序的优先级

对于多项反馈，技能规定了清晰的实现顺序：先澄清所有不明确的项，然后按阻塞性问题、简单修复、复杂修复的顺序逐项实现，每项修复后单独测试并验证无回归。这避免了"理解了 4 条就先改 4 条"的陷阱——因为各项可能互相关联，部分理解等于错误实现。

## 本章小结

接收代码审查技能（`skills/receiving-code-review/SKILL.md`）的核心不是"如何接受批评"，而是"如何做出正确的技术判断"。它用六步响应模式替代了条件反射式认同，用禁止用语清单消灭了表演性行为，用 YAGNI 检查和反驳指南赋予 Agent 独立的技术判断力。技术严谨不是冷漠——直接修复问题本身就是最真诚的回应。
