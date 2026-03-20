## 验证先于断言：证据驱动的完成声明

> "应该没问题了"——这五个字可能是 AI agent 最危险的输出。`verification-before-completion` 技能用一条铁律封堵了所有基于推测的完成声明：没有新鲜的验证证据，就不能声称完成。

### 铁律：没有新鲜验证证据就不声明完成

`skills/verification-before-completion/SKILL.md` 的铁律：

```
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```

"新鲜"是关键限定词——之前的测试结果不算，上次构建输出不算，代码看起来正确不算。只有**当前消息中运行**的验证命令输出才是有效证据。

SKILL.md 记录了 24 次失败的教训：人类伙伴说"I don't believe you"导致信任破裂，未定义函数被交付会运行时崩溃，遗漏需求被交付导致功能不完整。源码引用核心价值观：*"Honesty is a core value. If you lie, you'll be replaced."*

### 五步门控函数

agent 在做任何完成声明前必须执行五步：

```
1. IDENTIFY: What command proves this claim?
2. RUN: Execute the FULL command (fresh, complete)
3. READ: Full output, check exit code, count failures
4. VERIFY: Does output confirm the claim?
5. ONLY THEN: Make the claim
```

跳过任何步骤的后果：*"Skip any step = lying, not verifying."*

### 核心流程

```
verification-before-completion 五步门控
═══════════════════════════════════════════
Agent 即将声明完成
    │
    ▼
Step 1: IDENTIFY ── 什么命令能证明?
    │
    ▼
Step 2: RUN ── 执行完整命令（新鲜的）
    │
    ▼
Step 3: READ ── 读完整输出/检查 exit code
    │
    ▼
Step 4: VERIFY ── 输出是否确认声明?
    │         │
    │         +---> 否 ──► 不能声明完成
    │
    是
    ▼
Step 5: ONLY THEN ── 做出声明
═══════════════════════════════════════════
  触发"红旗"的信号:
  "should" / "probably" / "seems to"
  验证前说 "Done!" / "Great!"
  信任 Agent 报告而不独立验证
═══════════════════════════════════════════
```

### Red Flags：危险信号

必须立即停下来的信号：使用 "should"、"probably"、"seems to"；在验证前说 "Great!"、"Done!"；即将 commit 但没运行验证；信任 agent 的成功报告；依赖部分验证；想着"就这一次"。

合理化预防表封堵了常见逃避路径："应该没问题了"→ 运行验证命令；"我很有信心"→ 信心不等于证据；"Linter 通过了"→ Linter 不等于编译器；"Agent 说成功了"→ 独立验证。

### 七种验证场景

SKILL.md 精确定义了每种声明的验证要求：

| 声明 | 需要 | 不充分 |
|------|------|--------|
| 测试通过 | 测试命令输出 0 失败 | 上次运行、"应该通过" |
| 构建成功 | 构建命令 exit 0 | linter 通过 |
| Bug 已修复 | 测试原始症状通过 | 代码已修改 |
| 回归测试有效 | 红绿循环验证 | 测试通过一次 |
| Agent 已完成 | VCS diff 确认变更 | agent 报告"成功" |

特别值得注意的是"回归测试有效"——不仅要测试通过，还必须回退修复确认测试失败，再恢复确认通过。以及"Agent 已完成"——与并行代理调度技能呼应，子代理的报告本身也需独立验证。

### 设计取舍

verification-before-completion 选择了"五步强制门控 + 七种场景枚举"的穷举方案，而非"通用的'请验证后再声明'建议"。通用建议被否定的原因是它留下了太多解释空间——什么算验证？看一眼代码算吗？运行 linter 算吗？穷举方案为每种声明类型定义了精确的证据标准（如"Bug 已修复"需要原始症状测试通过），消除了所有模糊地带。代价是规则文档较长，但收益是 Agent 无法在"什么才算验证"上自欺欺人。

### 适用范围

SKILL.md 定义了极广的适用范围——**任何**正面声明前都需验证：成功声明、满意表达、正面状态陈述、提交和 PR 创建、进入下一任务、委托给 agent。规则适用于精确短语、释义、同义词、及任何暗示成功的沟通，确保没有语言漏洞可绕过。

### 本章小结

`verification-before-completion` 是 Superpowers 中最简单但可能最重要的技能。五步门控函数将"验证后声明"从原则转为可执行流程。Red flags 和合理化预防表封堵了规避路径。七种场景消除了"什么算验证"的模糊地带。这条铁律的本质是：在人与 AI 的协作中，信任建立在证据之上而非自信之上。声称完成但未验证，不是效率，是欺骗。
