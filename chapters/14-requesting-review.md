# 第十四章：请求代码审查——在问题级联之前拦截缺陷

> 代码审查不是项目完成后的仪式，而是开发过程中的质量关卡。Superpowers 把审查时机编入技能流程，让 Agent 在每个任务完成后自动触发审查，而不是等到最后才发现问题已经层层叠加。

## 审查时机：何时必须请求审查

`skills/requesting-code-review/SKILL.md` 将审查时机分为强制和可选两类：

**强制审查：**
- 子代理驱动开发中每个任务完成后
- 主要功能实现完成后
- 合并到 main 分支之前

**可选但有价值的时机：**
- 陷入困境时（获得新视角）
- 重构前（建立基线检查）
- 修复复杂 Bug 后

### 为什么不能跳过"简单"代码的审查

源码中 Red Flags 一节明确禁止：

```
Never:
- Skip review because "it's simple"
- Ignore Critical issues
- Proceed with unfixed Important issues
```

这个设计源于一个反复验证的教训：Agent 对"简单"的判断往往过于乐观。一个看似简单的修改可能触及共享状态、破坏边界条件，而审查子代理因为拥有隔离的上下文，反而能看到当局者迷的问题。

## 审查模板：精确制导的上下文投递

请求审查的核心在于给 code-reviewer 子代理提供精确的上下文。`skills/requesting-code-review/code-reviewer.md` 定义了完整的模板，其中关键占位符包括：

```
{WHAT_WAS_IMPLEMENTED} - 刚刚构建了什么
{PLAN_OR_REQUIREMENTS} - 应该做什么
{BASE_SHA} - 起始提交
{HEAD_SHA} - 结束提交
{DESCRIPTION} - 简要概述
```

### 为什么传递 SHA 而不是 diff

模板要求提供 `BASE_SHA` 和 `HEAD_SHA`，让审查者自行执行 `git diff`：

```bash
git diff --stat {BASE_SHA}..{HEAD_SHA}
git diff {BASE_SHA}..{HEAD_SHA}
```

这样审查者可以同时看到文件级别的变更概览和行级别的细节，比直接传递 diff 文本更灵活。审查者还能检查提交历史、查看中间状态，获得更完整的理解。

### 核心流程

```
requesting-code-review 审查流程
═══════════════════════════════════════════
任务完成（触发审查）
    │
    ▼
构造审查上下文
    ├── WHAT_WAS_IMPLEMENTED
    ├── PLAN_OR_REQUIREMENTS
    ├── BASE_SHA / HEAD_SHA
    └── DESCRIPTION
    │
    ▼
派遣 code-reviewer 子代理
    │
    ▼
审查五维评估
    ├── Code Quality（分离/错误处理/类型安全/DRY）
    ├── Architecture（设计/扩展性/性能/安全）
    ├── Testing（真实逻辑/边界/集成）
    ├── Requirements（需求覆盖/范围蔓延）
    └── Production Readiness（迁移/兼容/文档）
    │
    ▼
问题分级
    ├── Critical ──► 立即修复
    ├── Important ──► 继续前修复
    └── Minor ──► 记录待后续
    │
    ▼
有技术分歧? ──► 提供论据反驳
    │
    无
    ▼
修复完成，继续开发
═══════════════════════════════════════════
```

### 设计取舍

requesting-code-review 选择了"传递 SHA 范围让审查者自行 diff"而非"直接传递 diff 文本"。替代方案的问题是 diff 文本只展示行级变更，审查者无法查看完整文件上下文、提交历史或中间状态。SHA 方案的代价是审查者需要执行额外的 git 命令，但收益是审查者获得了更完整的视角——它可以运行 `git log`、查看特定文件的完整内容、甚至运行代码。这种设计体现了"给工具而非给结论"的原则。

## code-reviewer 子代理的评估维度

`skills/requesting-code-review/code-reviewer.md` 中的 Review Checklist 定义了五个评估维度：

| 维度 | 关注点 |
|------|--------|
| Code Quality | 关注分离、错误处理、类型安全、DRY 原则 |
| Architecture | 设计决策、可扩展性、性能、安全 |
| Testing | 测试真实逻辑而非 mock、边界覆盖、集成测试 |
| Requirements | 计划需求是否满足、是否有范围蔓延 |
| Production Readiness | 迁移策略、向后兼容、文档完整性 |

### 为什么测试维度特别强调"不是测 mock"

审查清单中有一条：`Tests actually test logic (not mocks)?` 这与整个项目的 TDD 哲学一脉相承——如果测试只验证 mock 的行为，那测试通过不能证明任何东西。审查者需要确认测试触及了真实的业务逻辑。

## 问题分级：Critical / Important / Minor

`agents/code-reviewer.md` 中定义了严格的三级分类体系：

- **Critical（必须修复）**：Bug、安全问题、数据丢失风险、功能损坏
- **Important（应该修复）**：架构问题、缺失功能、错误处理不足、测试缺口
- **Minor（锦上添花）**：代码风格、优化机会、文档改进

每个问题必须包含：文件与行号引用、问题描述、影响说明、修复建议。源码明确禁止两种行为——把琐碎问题标记为 Critical，以及在未实际检查代码的情况下给出反馈。

### 审查后的行动协议

收到审查结果后，`SKILL.md` 规定了清晰的处理优先级：

```
- Fix Critical issues immediately
- Fix Important issues before proceeding
- Note Minor issues for later
- Push back if reviewer is wrong (with reasoning)
```

最后一条尤为重要——审查不是单向的服从，而是技术对话。当审查意见有误时，Agent 应该提供技术论据进行反驳，而不是盲目实现。这与下一章讨论的"接收审查反馈"形成完整的闭环。

## 本章小结

请求代码审查技能（`skills/requesting-code-review/`）通过强制审查时机、结构化模板、五维评估体系和三级问题分类，将代码审查从可选的仪式变成了开发流程中不可跳过的质量关卡。模板设计的核心思想是：给审查者精确的上下文而非会话历史，让审查聚焦于工作成果本身。
