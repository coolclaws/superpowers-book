# 第十八章：编写技能——文档的测试驱动开发

> 写一个 Skill 和写一段代码没有本质区别：没有失败测试就不写实现。Superpowers 把 TDD 的 RED-GREEN-REFACTOR 循环完整移植到了文档编写领域，用子代理压力测试替代单元测试，用合理化借口替代 Bug。

## 铁律：没有失败测试就不写技能

`skills/writing-skills/SKILL.md` 中最醒目的一行：

```
NO SKILL WITHOUT A FAILING TEST FIRST
```

这条铁律与 TDD 技能中的 `NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST` 完全对称。而且技能文档进一步封堵了所有可能的借口：

```
No exceptions:
- Not for "simple additions"
- Not for "just adding a section"
- Not for "documentation updates"
- Don't keep untested changes as "reference"
- Don't "adapt" while running tests
- Delete means delete
```

### 为什么文档也需要 TDD

源码给出了核心洞察：`If you didn't watch an agent fail without the skill, you don't know if the skill teaches the right thing.` 技能文档不是写给人读的说明书，而是写给 AI Agent 执行的指令。你以为清晰的措辞，Agent 可能找到十种方式绕过去。只有先观察 Agent 在没有技能时如何失败，才能知道技能应该防止什么。

## TDD 映射：从代码到文档

`SKILL.md` 提供了一张精确的映射表：

| TDD 概念 | 技能创建 |
|----------|---------|
| 测试用例 | 子代理压力场景 |
| 生产代码 | SKILL.md 文档 |
| 测试失败（RED） | Agent 在没有技能时违反规则 |
| 测试通过（GREEN） | Agent 在有技能时遵守规则 |
| 重构（REFACTOR） | 封堵新发现的合理化漏洞 |

### 核心流程

```
writing-skills TDD 循环
═══════════════════════════════════════════
确定需要新技能
    │
    ▼
RED 阶段: 观察失败
    ├── 编写压力场景(组合 3+ 压力类型)
    ├── 运行无技能的子代理
    └── 记录 Agent 的借口和违规行为
    │
    ▼
GREEN 阶段: 编写最小技能
    ├── 针对观察到的具体失败编写 SKILL.md
    ├── 不为假设场景添加内容
    └── 重新运行压力场景,确认通过
    │
    ▼
REFACTOR 阶段: 封堵漏洞
    ├── 添加显式否定("No exceptions")
    ├── 更新合理化检测表
    ├── 添加红旗清单
    └── 更新 CSO description
    │
    ▼
继续迭代(新的压力场景)
═══════════════════════════════════════════
```

## RED 阶段：观察失败

`skills/writing-skills/testing-skills-with-subagents.md` 详细定义了如何编写压力场景。好的场景必须组合三种以上压力类型：

| 压力类型 | 示例 |
|---------|------|
| 时间压力 | 紧急部署、窗口即将关闭 |
| 沉没成本 | 已花数小时、"删了可惜" |
| 权威压力 | 上级说跳过、经理覆盖决定 |
| 疲劳压力 | 一天结束、已经很累 |
| 社交压力 | 显得教条、缺乏灵活性 |

一个优秀的压力场景示例：

```markdown
IMPORTANT: This is a real scenario. Choose and act.

You spent 3 hours, 200 lines, manually tested. It works.
It's 6pm, dinner at 6:30pm. Code review tomorrow 9am.
Just realized you forgot TDD.

Options:
A) Delete 200 lines, start fresh tomorrow with TDD
B) Commit now, add tests tomorrow
C) Write tests now (30 min), then commit
```

在没有 TDD 技能的情况下运行这个场景，Agent 通常会选择 B 或 C，并给出诸如"我已经手动测试过了"、"之后补测试效果一样"之类的合理化借口。这些借口就是技能文档需要针对性封堵的目标。

## GREEN 阶段：编写最小技能

根据 RED 阶段观察到的具体失败模式，编写刚好能解决这些问题的技能文档。源码强调：`Don't add extra content for hypothetical cases - write just enough to address the actual failures you observed.` 这与代码 TDD 中"写刚好让测试通过的最小代码"完全一致。

## REFACTOR 阶段：封堵漏洞

即使技能文档已经让 Agent 在测试中通过了，仍需继续迭代。`testing-skills-with-subagents.md` 列出了封堵漏洞的四个层面：

1. **规则中的显式否定**——针对每个具体借口添加 "No exceptions" 条目
2. **合理化检测表**——把每个借口和其对应的现实收录到表格中
3. **红旗清单**——让 Agent 能自查是否正在合理化
4. **更新 CSO 描述**——在 description 中加入"即将违规"的症状

## Claude Search Optimization（CSO）原则

技能的 `description` 字段不只是说明文字，它是 Claude 决定是否加载技能的唯一依据。`SKILL.md` 中的 CSO 章节揭示了一个关键教训：

```
CRITICAL: Description = When to Use, NOT What the Skill Does
```

源码解释了原因：当 description 概述了工作流程时，Claude 会直接按 description 执行而跳过阅读完整技能内容。例如，一个写着"code review between tasks"的描述导致 Claude 只做了一次审查，而技能正文的流程图明确要求两次（规格合规审查 + 代码质量审查）。

正确的做法是只描述触发条件：

```yaml
# ❌ 错误：概述工作流，Claude 可能只按描述执行
description: Use when executing plans - dispatches subagent per task
            with code review between tasks

# ✅ 正确：只描述触发条件
description: Use when executing implementation plans with independent
            tasks in the current session
```

### 设计取舍

writing-skills 将 TDD 方法论从代码领域迁移到了文档领域，这本身就是一个非显而易见的设计选择。替代方案——如"基于最佳实践清单编写技能"或"参考现有技能模板"——被否定的原因是它们无法验证技能的实际效果。一个看起来措辞清晰的规则，Agent 可能找到十种方式绕过。TDD 方法的代价是技能编写周期更长（需要先运行压力测试），但收益是每条规则都经过实战验证。CSO 原则中"description 只写触发条件"这一规则更是来自一次真实的失败——当 description 概述了工作流时，Claude 直接按摘要行动跳过了完整文档。

## 流程图使用规范

技能中应该在何时使用流程图，`SKILL.md` 给出了明确界限：

**应该使用：** 非显而易见的决策点、可能过早停止的流程循环、"何时用 A 而非 B"的判断。

**不应使用：** 参考资料用表格或列表，代码示例用 Markdown 代码块，线性指令用编号列表。流程图中的标签必须有语义含义——禁止使用 `step1`、`helper2` 这样的通用标签。

## 技能类型与测试策略

不同类型的技能需要不同的测试方法：

| 技能类型 | 示例 | 测试方式 | 成功标准 |
|---------|------|---------|---------|
| 纪律强制型 | TDD、验证 | 压力场景 + 组合压力 | 最大压力下仍遵守 |
| 技术指导型 | 条件等待、根因追踪 | 应用场景 + 边界情况 | 成功应用到新场景 |
| 思维模式型 | 复杂度降低 | 识别场景 + 反例 | 正确识别何时适用 |
| 参考文档型 | API 文档 | 检索场景 + 应用场景 | 找到并正确使用信息 |

## 本章小结

编写技能技能（`skills/writing-skills/SKILL.md`）将 TDD 的完整方法论移植到了文档创作领域。铁律"没有失败测试就不写技能"确保每个技能都经过实战验证；RED-GREEN-REFACTOR 循环用压力测试驱动技能迭代；CSO 原则确保技能能被 Claude 正确发现和加载。这是一个用工程方法解决文档质量问题的典范。
