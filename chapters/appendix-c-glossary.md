# 附录 C：名词解释

> 本附录收录了 Superpowers 项目中出现的专有术语和关键概念，按字母顺序排列。每个条目包含定义、出处和在项目中的具体含义。

## C

### Claude Search Optimization（CSO）

技能被 Claude 发现和正确加载的优化策略。核心规则是 description 字段只描述触发条件（"Use when..."），不概述工作流程。出自 `skills/writing-skills/SKILL.md` 的 CSO 章节。违反此规则会导致 Claude 按 description 执行而跳过阅读完整技能内容。

### Condition-Based Waiting（条件等待）

替代任意延时（`setTimeout`、`sleep`）的异步测试策略：等待实际条件满足，而非猜测耗时。出自 `skills/systematic-debugging/condition-based-waiting.md`。核心原则是 "Wait for the actual condition you care about, not a guess about how long it takes."

### Controller（控制器）

在子代理驱动开发（Subagent-Driven Development）中，负责协调任务分配、审查结果和流程控制的主 Agent。控制器不直接编写代码，而是构造精确的上下文交给 Implementer 子代理执行。

## D

### Defense-in-Depth（纵深防御）

在每个数据经过的层级都添加验证，使 Bug 在结构上不可能发生的调试策略。出自 `skills/systematic-debugging/defense-in-depth.md`。四个验证层级：入口点验证、业务逻辑验证、环境防护、调试日志。与单点验证的区别是："We fixed the bug" vs. "We made the bug impossible."

### DRY（Don't Repeat Yourself）

避免代码重复的软件工程原则。在 Superpowers 中，代码审查清单（`skills/requesting-code-review/code-reviewer.md`）明确将 DRY 列为 Code Quality 维度的检查项。

## I

### Implementer（实现者）

在子代理驱动开发中，被派遣执行具体编码任务的子代理。每个 Implementer 拥有隔离的上下文，只接收 Controller 精心构造的任务描述和必要信息。提示模板位于 `skills/subagent-driven-development/implementer-prompt.md`。

### Iron Law（铁律）

Superpowers 中不可违反的绝对规则。已知的三条铁律：
- TDD 铁律：`NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST`
- 调试铁律：`NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST`
- 技能编写铁律：`NO SKILL WITHOUT A FAILING TEST FIRST`

铁律与普通规则的区别在于：铁律没有例外，不接受"精神而非条文"的辩解，并配有合理化检测表来封堵所有可能的借口。

## R

### Rationalization Table（合理化检测表）

记录 Agent 试图绕过规则时使用的借口及其对应反驳的表格。通过子代理压力测试生成——在 RED 阶段观察 Agent 不遵守规则时的具体措辞，然后逐条编写反驳。出自 `skills/writing-skills/testing-skills-with-subagents.md`。

示例格式：

```
| Excuse                          | Reality                                |
| "Too simple to test"            | Simple code breaks. Test takes 30 sec. |
| "Keep as reference"             | You'll adapt it. Delete means delete.  |
```

### Red Flag（红旗）

Agent 正在合理化违规行为的警告信号列表。当 Agent 发现自己产生这些想法时，应该立即停止并重新评估。例如 `skills/using-superpowers/SKILL.md` 中的红旗表列出了 12 种常见的跳过技能的合理化思维。

### RED-GREEN-REFACTOR

TDD 的核心循环，在 Superpowers 中被应用于代码开发和技能编写两个领域：
- **RED**——编写失败的测试（或运行无技能的压力场景）
- **GREEN**——编写最小代码/技能使测试通过
- **REFACTOR**——改进结构同时保持测试通过

## S

### Spec Reviewer（规格审查者）

在子代理驱动开发的两阶段审查中，负责检查实现是否符合规格说明的审查子代理。与 Code Quality Reviewer 分工：Spec Reviewer 关注"做了该做的吗"，Code Quality Reviewer 关注"做得好吗"。提示模板位于 `skills/subagent-driven-development/spec-reviewer-prompt.md`。

## V

### Visual Companion（视觉伴侣）

基于浏览器的可视化头脑风暴工具，用于展示 UI 原型、架构图和选项对比。通过 `scripts/start-server.sh` 启动本地服务器，监视目录中的 HTML 文件并自动服务最新内容。用户通过点击浏览器中的选项交互，选择结果记录到 `.events` 文件。详见 `skills/brainstorming/visual-companion.md`。

## W

### Worktree（工作树）

Git 的隔离工作空间功能，允许在同一仓库中同时处理多个分支。在 Superpowers 中，worktree 的创建和管理由 `skills/using-git-worktrees/SKILL.md` 规范化——包括目录选择优先级、`.gitignore` 安全验证和基线测试。清理工作由 `skills/finishing-a-development-branch/SKILL.md` 负责。

## Y

### YAGNI（You Aren't Gonna Need It）

"你不会需要它"原则——不要实现当前不需要的功能。在 Superpowers 中，YAGNI 被特别用于接收代码审查（`skills/receiving-code-review/SKILL.md`）：当审查者建议"properly implement"某个功能时，Agent 应先 grep 代码库检查该功能是否实际被使用。人类搭档的规则是：`If we don't need this feature, don't add it.`

## 本章小结

本名词解释涵盖了 Superpowers 项目中 17 个核心术语，从架构概念（Controller、Implementer、Spec Reviewer）到方法论原则（Iron Law、RED-GREEN-REFACTOR、YAGNI），从工程工具（Worktree、Visual Companion）到质量保障机制（Rationalization Table、Red Flag、Defense-in-Depth）。遇到不熟悉的术语时可回到此处查阅。
