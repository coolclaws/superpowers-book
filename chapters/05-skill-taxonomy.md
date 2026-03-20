# 第五章：技能分类体系

> 14 个技能模块不是杂乱堆积的文档集合，而是按照严格的分类学组织的行为矩阵。理解分类才能理解它们如何协同工作。

## 四大技能类型

`skills/writing-skills/SKILL.md` 定义了四种技能类型，每种类型有不同的测试方法和设计原则：

### 纪律型（Discipline-Enforcing）

纪律型技能的核心目标是**在压力下执行规则**。它们不教新技术，而是强制执行已知的最佳实践。

代表技能：
- **test-driven-development**——铁律："NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST"
- **systematic-debugging**——铁律："NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST"
- **verification-before-completion**——铁律："NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE"

纪律型技能的独特之处在于它们的测试方式。`skills/writing-skills/SKILL.md` 中说：

```markdown
### Discipline-Enforcing Skills (rules/requirements)
**Test with:**
- Academic questions: Do they understand the rules?
- Pressure scenarios: Do they comply under stress?
- Multiple pressures combined: time + sunk cost + exhaustion
- Identify rationalizations and add explicit counters

**Success criteria:** Agent follows rule under maximum pressure
```

每个纪律型技能都包含三个关键组件：铁律声明、合理化检测表（Rationalization Table）、Red Flags 列表。以 `skills/test-driven-development/SKILL.md` 的合理化检测表为例：

| 借口 | 现实 |
|------|------|
| "Too simple to test" | Simple code breaks. Test takes 30 seconds. |
| "I'll test after" | Tests passing immediately prove nothing. |
| "Deleting X hours is wasteful" | Sunk cost fallacy. Keeping unverified code is technical debt. |
| "TDD is dogmatic, being pragmatic" | TDD IS pragmatic. "Pragmatic" shortcuts = debugging in production. |

### 为什么纪律型技能需要如此冗长

这些技能文档的篇幅远超必要。`test-driven-development` 的 SKILL.md 有近 370 行。这不是因为 TDD 本身复杂，而是因为 Agent 在压力下会寻找每一个可以"合理地"偷懒的缝隙。文档的冗长正是为了**堵住每一条退路**。

## 技术型（Technique）

技术型技能教授具体的方法论。它们关注"怎么做"，提供可遵循的步骤。

代表技能：
- **brainstorming**——从需求到设计的 9 步流程
- **writing-plans**——从设计到可执行计划的方法
- **dispatching-parallel-agents**——并行子代理调度模式

技术型技能的测试重点是**应用正确性**：

```markdown
### Technique Skills (how-to guides)
**Test with:**
- Application scenarios: Can they apply the technique correctly?
- Variation scenarios: Do they handle edge cases?
- Missing information tests: Do instructions have gaps?

**Success criteria:** Agent successfully applies technique to new scenario
```

## 模式型（Pattern）

模式型技能建立**思维框架**。它们不直接告诉你做什么，而是改变你看问题的方式。

`skills/writing-skills/SKILL.md` 列出了这类技能的特征：

```markdown
### Pattern Skills (mental models)
**Test with:**
- Recognition scenarios: Do they recognize when pattern applies?
- Application scenarios: Can they use the mental model?
- Counter-examples: Do they know when NOT to apply?

**Success criteria:** Agent correctly identifies when/how to apply pattern
```

在当前的 Superpowers 代码库中，模式型技能更多地嵌入在其他技能内部。例如 `systematic-debugging` 中的"四阶段调试法"本身就是一种思维模式，`brainstorming` 中的"YAGNI ruthlessly"也是一种设计模式。

## 参考型（Reference）

参考型技能是工具和 API 的文档。它们的核心价值在于**可检索性**。

```markdown
### Reference Skills (documentation/APIs)
**Test with:**
- Retrieval scenarios: Can they find the right information?
- Application scenarios: Can they use what they found correctly?
- Gap testing: Are common use cases covered?

**Success criteria:** Agent finds and correctly applies reference information
```

当前仓库中，`skills/using-superpowers/references/` 目录下的 `codex-tools.md` 和 `gemini-tools.md` 是典型的参考型内容，提供不同平台的工具名称映射。

## 刚性 vs 柔性

跨越四种类型，还有一个正交维度：刚性（Rigid）与柔性（Flexible）。

`skills/using-superpowers/SKILL.md` 中定义：

```markdown
**Rigid** (TDD, debugging): Follow exactly. Don't adapt away discipline.
**Flexible** (patterns): Adapt principles to context.
```

这个区分至关重要。刚性技能的每一步都必须严格执行——TDD 的 Red-Green-Refactor 周期不允许跳步，debugging 的四阶段不允许"先试一个 fix 再说"。柔性技能则允许根据项目实际情况调整应用方式。

### 为什么不把所有技能都设为刚性

因为过度的刚性会导致 Agent 在不适当的场景中机械执行。想象一个设计模式技能被设为刚性：Agent 在一个只需要简单 CRUD 的项目中强制应用复杂的领域驱动设计，这显然是有害的。

刚性只用于**违反规则的代价极高**的场景：跳过测试意味着 bug 进入生产环境，跳过根因分析意味着无止境的修修补补，跳过验证意味着对用户撒谎。

### 设计取舍

技能分类体系选择了"四类型 + 刚柔二维"的矩阵而非简单的"重要/不重要"二分法。替代方案的问题是：二分法无法区分"必须严格遵循的流程"（如 TDD）和"可以灵活适配的思维模式"（如设计模式）。四种类型（纪律型、技术型、模式型、参考型）描述了技能的本质差异，刚柔维度则独立地描述了执行弹性。这种正交设计让每个技能都有精确的定位，避免了"这个技能到底该严格执行还是灵活应用"的模糊地带。

## 技能协同网络

14 个技能不是孤立的，它们形成一个有向图。核心工作流链路是：

```
brainstorming → writing-plans → subagent-driven-development → finishing-a-development-branch
```

每个节点又引用其他技能：
- `subagent-driven-development` 要求子代理使用 `test-driven-development`
- `subagent-driven-development` 的两阶段审查调用 `requesting-code-review`
- `executing-plans` 和 `subagent-driven-development` 都要求先用 `using-git-worktrees`
- 遇到 bug 时切换到 `systematic-debugging`
- 完成声明前必须经过 `verification-before-completion`

这个网络的设计哲学是：**流程技能控制路径，纪律技能控制质量**。你可以沿着不同的路径走（brainstorming 或直接 writing-plans），但无论走哪条路，TDD 和 verification 都是不可绕过的关卡。

### 核心流程

```
技能协同网络
═══════════════════════════════════════════
            using-superpowers
                   │
         ┌─────────┴─────────┐
         ▼                   ▼
   brainstorming        systematic-debugging
         │                   │
         ▼                   ▼
   writing-plans        (修复后回归 TDD)
         │
    ┌────┴────┐
    ▼         ▼
subagent   executing     ◄── 平台不支持子代理时降级
-driven    -plans
    │         │
    ├────┬────┘
    ▼    ▼
  TDD  verification ◄── 每个任务完成时检查
    │
    ▼
requesting-review ──► receiving-review
    │
    ▼
finishing-branch ──► git-worktrees(创建/清理)
═══════════════════════════════════════════
```

## 本章小结

Superpowers 的 14 个技能分为四种类型：纪律型强制执行规则，技术型教授方法论，模式型建立思维框架，参考型提供文档检索。刚性/柔性维度决定了执行的严格程度。技能之间形成有向协作网络，流程技能控制路径，纪律技能控制质量。下一章我们将深入 brainstorming 技能，看看"设计先于实现"这条铁律如何落地。
