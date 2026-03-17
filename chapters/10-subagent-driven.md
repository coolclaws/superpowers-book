## 子代理驱动开发：上下文隔离与二阶段审查

> 当 AI agent 同时处理多个任务时，上下文污染几乎不可避免。`subagent-driven-development` 技能通过"每个任务一个全新子代理"的架构，从根本上解决了这个问题。本章分析这套子代理调度体系的设计原理。

### 上下文隔离原则

`skills/subagent-driven-development/SKILL.md` 阐明了核心理念：子代理**不继承**控制器的会话历史，控制器精确构造每个子代理所需的上下文。这有两个目的：确保子代理专注于单一任务，保护控制器上下文窗口不被实现细节消耗。

红线行为包括：不要让子代理自己读取计划文件（直接提供完整任务文本），不要跳过场景设定上下文，不要并行派遣多个实现子代理（会产生文件冲突）。

### 控制器的三大职责

**任务分发：** 控制器一次性读取整个计划，提取所有任务的完整文本和上下文。每次派遣子代理时直接粘贴到 prompt 中，避免子代理重复读文件的开销。

**问题解答：** `skills/subagent-driven-development/implementer-prompt.md` 要求实现者在开始前提问，控制器必须完整回答，不能催促跳过提问。

**进度跟踪：** 用 TodoWrite 跟踪每个任务的完成状态，确保不遗漏任务，也不在审查未通过时标记完成。

### 二阶段审查机制

每个任务完成后由两个不同的审查者子代理分阶段执行审查。

**第一阶段：规格合规审查。** `skills/subagent-driven-development/spec-reviewer-prompt.md` 的核心指令是：*"The implementer finished suspiciously quickly. Their report may be incomplete, inaccurate, or optimistic. You MUST verify everything independently."* 审查者必须独立阅读代码，逐行对照需求。

**第二阶段：代码质量审查。** `skills/subagent-driven-development/code-quality-reviewer-prompt.md` 只在规格审查通过后启动，关注文件职责是否单一、代码是否可维护。两阶段顺序不可颠倒——先确认"做了对的事"，再确认"把事做对了"。

### 实现者的四种状态

`implementer-prompt.md` 定义了四种报告状态：

- **DONE**：正常完成，进入审查
- **DONE_WITH_CONCERNS**：完成但有疑虑，控制器需评估后决定
- **NEEDS_CONTEXT**：缺少信息，补充后重新派遣
- **BLOCKED**：无法完成，控制器按四种路径处置——补充上下文、升级模型、拆分任务、或升级给人类

关键原则：**永远不要忽略子代理的升级请求。** 如果实现者说卡住了，一定有什么需要改变。

### 模型选择策略

SKILL.md 定义了成本优化策略：机械性任务（隔离函数、1-2 个文件、明确规格）用快速便宜模型；集成任务（多文件协调、调试）用标准模型；架构和审查任务用最强模型。这种分层在保证质量的同时显著降低 token 成本。

### 本章小结

`subagent-driven-development` 的核心洞察是：AI agent 的上下文窗口既是能力也是限制。通过为每个任务创建全新子代理消除上下文污染，通过控制器策展上下文避免浪费 token，通过二阶段审查分离"符合需求"和"代码质量"为两个独立门控。四种实现者状态承认了一个现实：不是所有任务都能一次完成，关键是有清晰的升级路径而非默默产出低质量结果。
