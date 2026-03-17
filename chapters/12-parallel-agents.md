## 并行代理调度：独立问题的并发解决

> 重构后出现六个测试失败分布在三个文件中，一个接一个排查意味着三倍等待时间。`dispatching-parallel-agents` 技能提供了识别独立性并并发解决的方法——但前提是你必须正确判断"独立"的含义。

### 决策流程：何时并行

`skills/dispatching-parallel-agents/SKILL.md` 用决策图定义了三个判断问题：是否存在多个失败？它们是否独立？能否并行工作？只有三个答案都是肯定时才并行调度。

不应使用并行的场景：失败之间相关（修一个可能修其他），需要理解完整系统状态，agent 之间会互相干扰（编辑同一文件、使用同一资源）。这个流程防止"过度并行"——错误的并行比串行更慢。

### Agent Prompt 的三个原则

SKILL.md 定义了好的 agent prompt 必须满足的原则：

**聚焦**——一个明确的问题领域。"Fix all the tests" 太宽泛，"Fix agent-tool-abort.test.ts" 范围清晰。

**自包含**——包含理解问题的全部上下文。不只说"Fix the race condition"，而是粘贴具体的错误信息和测试名称。

**指定输出格式**——明确返回什么。不只说"Fix it"，而是"Return summary of root cause and changes"。

源码给出了完整 prompt 示例，包含具体测试名称、失败信息、修复约束（"Do NOT just increase timeouts"）和返回格式要求。

### 实际案例：6 个失败，3 个 agent 并行修复

SKILL.md 记录了来自真实调试会话的案例。大规模重构后 3 个文件 6 个测试失败：`agent-tool-abort.test.ts`（3 个时序问题）、`batch-completion-behavior.test.ts`（2 个工具未执行）、`tool-approval-race-conditions.test.ts`（1 个执行计数为 0）。

三个子系统互不影响，派遣三个 agent：Agent 1 将超时替换为基于事件的等待，Agent 2 修复事件结构 bug（`threadId` 位置错误），Agent 3 添加异步等待。所有修复互不冲突，全套件通过。

### 冲突检测与全套件验证

并行 agent 返回后的四步验证：阅读每个摘要理解变更，检查是否编辑了相同代码，运行全套件验证协同工作，抽查 agent 是否犯系统性错误。

SKILL.md 特别提到"抽查"：并行 agent 可能采用互相矛盾的修复策略——一个修改了共享类型定义，另一个依赖旧结构。单独看都正确，合在一起出问题。全套件验证是最终安全网。

### 与 subagent-driven-development 的关系

两个技能都涉及子代理调度但场景不同。`subagent-driven-development` 按计划顺序执行（一次一个），适用于实现新功能。`dispatching-parallel-agents` 同时解决多个独立问题，适用于调试和修复。共同点是上下文隔离原则。

### 本章小结

`dispatching-parallel-agents` 的核心价值在于将"独立性判断"形式化。并行不是默认选项，而是确认问题独立、无共享状态后才做出的决策。聚焦、自包含、指定输出的 prompt 原则确保每个 agent 独立成功。冲突检测和全套件验证构成安全网。整个设计体现：并行是优化手段而非默认策略——错误的并行比串行更慢。
