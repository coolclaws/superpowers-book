## 顺序执行模式：无子代理时的计划执行

> 不是所有宿主环境都支持子代理调度。`executing-plans` 技能为能力受限的平台设计了一种退化但可靠的计划执行方式——用顺序执行和检查点机制替代并行子代理，在约束更多的环境中保持工程纪律。

### 与 subagent-driven-development 的区别

`skills/executing-plans/SKILL.md` 开篇建议优先使用子代理模式：

> Tell your human partner that Superpowers works much better with access to subagents. If subagents are available, use superpowers:subagent-driven-development instead of this skill.

`executing-plans` 是 `subagent-driven-development` 的降级方案。核心区别是：子代理模式每个任务有隔离上下文和二阶段审查；顺序模式由同一 agent 执行所有任务，依赖计划中的验证步骤代替独立审查。

为什么保留这个"降级"技能？因为 Superpowers 的设计目标是跨平台可用。一个只能在最强平台上运行的技能体系是脆弱的。

### 三步流程

**Step 1：加载并批判性审查计划。** 读取计划文件后，agent 必须先审视计划本身。如果有疑虑，在开始前沟通；如果没有，创建 TodoWrite 后执行。在子代理模式中，审查由独立审查者完成；在顺序模式中，执行者就是审查者，因此必须提前建立批判性视角。

**Step 2：按任务执行。** 标记为进行中，严格按步骤执行（计划已将步骤分解为小块），运行指定的验证，标记为完成。

**Step 3：完成开发。** 所有任务完成后，使用 `superpowers:finishing-a-development-branch` 技能收尾。

### 核心流程

```
executing-plans 顺序执行流程
═══════════════════════════════════════════
加载计划文件
    │
    ▼
Step 1: 批判性审查
    ├── 有疑虑? ──► 先沟通再执行
    └── 无疑虑? ──► 创建 TodoWrite
    │
    ▼
Step 2: 按任务执行
    │
    ├──► Task 1 ──► 标记进行中
    │      ├── 按步骤执行
    │      ├── 运行验证
    │      └── 标记完成 ◄── 检查点
    │
    ├──► Task 2 ──► ...
    │
    ├──► 卡住? ──► 停下来求助（不要猜）
    │
    └──► Task N ──► 完成
    │
    ▼
Step 3: finishing-a-development-branch
═══════════════════════════════════════════
```

### 批量检查点机制

TodoWrite 的使用方式构成了检查点系统。每个任务完成时标记为 `completed`，意味着 agent 可以在任何任务边界暂停并恢复，已完成的状态不会丢失，人类可以在任何检查点审视进度。这对长时间运行的计划尤为重要。

### 计划的批判性审查

SKILL.md 强调"不要盲目执行"：

```
- Review plan critically first
- Follow plan steps exactly
- Don't skip verifications
- Stop when blocked, don't guess
```

前两条看似矛盾——既要批判性审查又要严格执行。实际上针对不同阶段：审查在执行之前，一旦决定执行就严格遵循。这避免了两种失败：盲目执行有缺陷的计划，以及在执行中随意偏离。

### 设计取舍

executing-plans 选择了"批判性审查 + 严格执行"的两阶段方案，而非"完全自主决策"或"完全盲从"。纯自主方案的问题是 Agent 可能在执行过程中随意偏离计划，导致最终结果与设计意图不符；纯盲从方案的问题是无法应对计划本身的缺陷。两阶段设计将"质疑"和"执行"分离到不同时间窗口——审查时可以质疑一切，一旦决定执行则严格遵循——既保持了灵活性又保持了纪律。

### 何时停下来求助

必须立即停止的场景：遇到阻塞、计划有关键缺口、不理解指令、验证反复失败。核心原则是**宁可问也不要猜**。在子代理模式中实现者有 `BLOCKED` 状态可升级；在顺序模式中只能通过停止并向人类提问实现。

### 与其他技能的集成

显式声明三个必需技能：`superpowers:using-git-worktrees` 设置隔离工作区，`superpowers:writing-plans` 创建计划，`superpowers:finishing-a-development-branch` 完成收尾。虽然是"简单"技能，但嵌入在完整工作流中。

### 本章小结

`executing-plans` 是 Superpowers 中的"务实降级方案"。它放弃了子代理带来的隔离和审查，但通过批判性审查、严格步骤执行、检查点机制和明确的求助规则，在受限环境中维持基本工程纪律。它的存在证明了一个设计原则：技能体系应适应环境约束，而非要求环境适应技能体系。
