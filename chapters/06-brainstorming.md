# 第六章：brainstorming——设计先于实现

> 在 Superpowers 的世界里，写代码是最后一步。brainstorming 技能确保 Agent 在触碰编辑器之前，先把"为什么做"和"怎么做"想清楚。

## 硬门禁：不许动手

`skills/brainstorming/SKILL.md` 开篇就设下了整个框架中最严格的门禁之一：

```markdown
<HARD-GATE>
Do NOT invoke any implementation skill, write any code, scaffold any project,
or take any implementation action until you have presented a design and the user
has approved it. This applies to EVERY project regardless of perceived simplicity.
</HARD-GATE>
```

注意措辞："EVERY project regardless of perceived simplicity"。紧接着文档用一整节来封堵最常见的绕过理由：

```markdown
## Anti-Pattern: "This Is Too Simple To Need A Design"

Every project goes through this process. A todo list, a single-function utility,
a config change — all of them. "Simple" projects are where unexamined assumptions
cause the most wasted work. The design can be short (a few sentences for truly
simple projects), but you MUST present it and get approval.
```

### 为什么"简单项目"更需要设计

这个看似反直觉的要求其实非常合理。一个"简单的 todo 应用"——Agent 假设用本地存储还是数据库？假设单用户还是多用户？假设 React 还是 Vue？这些未经检验的假设累积起来，会导致大量返工。设计可以很短，但必须存在。

## 九步流程

brainstorming 定义了一个 9 步检查清单，每一步必须按顺序完成：

1. **探索项目上下文**——检查文件、文档、最近的 commit
2. **提供可视化伴侣**——如果主题涉及视觉问题，在单独的消息中提供
3. **逐一提问**——每次只问一个问题，理解目的、约束、成功标准
4. **提出 2-3 个方案**——附带权衡分析和推荐理由
5. **分节呈现设计**——每节按复杂度伸缩，逐节获得用户确认
6. **写入设计文档**——保存到 `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md` 并提交
7. **Spec 审查循环**——调度 spec-document-reviewer 子代理审查
8. **用户审查 spec**——等待用户确认后才能继续
9. **过渡到实现**——调用 writing-plans 技能

### 核心流程

```
brainstorming 九步流程
═══════════════════════════════════════════
探索项目上下文
    │
    ▼
提供可视化伴侣（如涉及 UI）
    │
    ▼
逐一提问（每次一个问题） ◄──┐
    │                      │ 答案改变方向时
    ▼                      │ 继续提问
提出 2-3 个方案 ───────────┘
    │
    ▼
分节呈现设计 +---> 逐节获得用户确认
    │
    ▼
写入设计文档 +---> docs/superpowers/specs/
    │
    ▼
spec-document-reviewer 审查 ◄──┐
    │                           │ 最多 3 次
    ▼                           │
通过? ── 否 ────────────────────┘
    │
    是
    ▼
用户最终审查
    │
    ▼
过渡到 writing-plans（唯一终态）
═══════════════════════════════════════════
```

### "每次只问一个问题"的设计智慧

### 设计取舍

brainstorming 选择了"强制硬门禁 + 九步线性流程"而非"可选的轻量设计检查"。替代方案——如允许 Agent 对"明显简单"的任务跳过设计——被否定的原因是：Agent 对"简单"的判断高度不可靠。一个 todo 应用看似简单，但存储方式、认证模式、框架选型等隐含假设都可能导致返工。九步流程的代价是"真正简单的任务也需要走流程"（尽管设计文档可以很短），收益是彻底消除了"我觉得不需要设计"这一最常见的失败模式。

第 3 步要求"one question per message"。这不仅是用户体验的考量（一次收到 5 个问题会让用户疲惫），更是为了**控制信息流的质量**。每个问题的答案可能改变下一个问题的方向，如果批量提问，前面问题的假设可能已经被后面的回答推翻了。

文档还建议优先使用选择题：

```markdown
- Prefer multiple choice questions when possible, but open-ended is fine too
- Only one question per message
```

## 设计原则：隔离与清晰

brainstorming 不仅关注"做什么"，还关注"怎么做好"。文档中有一段关于设计质量的重要指导：

```markdown
- Break the system into smaller units that each have one clear purpose,
  communicate through well-defined interfaces, and can be understood and
  tested independently
- Smaller, well-bounded units are also easier for you to work with -
  you reason better about code you can hold in context at once
```

最后一句话揭示了一个 AI 特有的考量：Agent 的推理质量与上下文大小成反比。大文件不仅对人类不友好，对 Agent 同样如此——它们在小而聚焦的代码单元上表现更好。

## 可视化伴侣系统

`skills/brainstorming/visual-companion.md` 描述了一个浏览器端的可视化辅助系统。当 brainstorming 涉及界面设计、架构图等视觉内容时，Agent 可以启动一个本地 HTTP 服务器，向浏览器推送 HTML 页面：

```bash
scripts/start-server.sh --project-dir /path/to/project
# Returns: {"type":"server-started","port":52341,"url":"http://localhost:52341",
#           "screen_dir":"/path/to/project/.superpowers/brainstorm/12345-1706000000"}
```

工作循环是：Agent 写 HTML 文件 → 服务器自动推送最新文件到浏览器 → 用户在浏览器中点击选项 → 选择被记录到 `.events` 文件 → Agent 读取事件并继续。

关键的设计决策是：**接受可视化伴侣不意味着每个问题都用浏览器展示**。文档明确区分：

```markdown
- **Use the browser** for content that IS visual — mockups, wireframes, layout comparisons
- **Use the terminal** for content that is text — requirements questions, conceptual choices
```

"关于 UI 的问题"不等于"视觉问题"。"你想要什么风格的向导？"是概念问题，用终端；"这两种向导布局哪个更好？"是视觉问题，用浏览器。

### 模块关系

```
可视化伴侣系统组件
═══════════════════════════════════════════
Agent（控制器）
    │
    ├──► scripts/start-server.sh ──► 本地 HTTP 服务器
    │                                     │
    ├──► 写入 HTML 文件 ──────────────────►│
    │                                     │
    │    ◄── .events 文件 ◄── 用户点击 ◄──┤
    │                                     │
    └──► 读取事件,继续流程                 └──► 浏览器（用户端）
═══════════════════════════════════════════
  终端（文本问题）    vs    浏览器（视觉问题）
═══════════════════════════════════════════
```

## spec-document-reviewer 子代理

完成设计文档后，brainstorming 要求调度一个专门的审查子代理。`skills/brainstorming/spec-document-reviewer-prompt.md` 定义了审查模板：

```markdown
| Category | What to Look For |
|----------|------------------|
| Completeness | TODOs, placeholders, "TBD", incomplete sections |
| Consistency | Internal contradictions, conflicting requirements |
| Clarity | Requirements ambiguous enough to cause someone to build the wrong thing |
| Scope | Focused enough for a single plan |
| YAGNI | Unrequested features, over-engineering |
```

审查有一个重要的校准原则：

```markdown
**Only flag issues that would cause real problems during implementation planning.**
Approve unless there are serious gaps that would lead to a flawed plan.
```

这避免了审查者陷入"过度审查"的陷阱——挑剔措辞和格式而忽略真正的问题。

### 审查循环的设计

审查循环最多 3 次迭代。如果 3 次后仍有问题，升级到人类决策。这个上限避免了无限循环（Agent 和审查者可能在某些分歧上反复交锋），同时确保了真正困难的问题由人类裁决。

### 设计取舍

审查循环选择了"最多 3 次迭代 + 升级到人类"的有界方案，而非"自动迭代直到通过"。无限循环的风险是 Agent 和审查者可能在某些分歧上形成死循环——互相不让步但也无法达成共识。3 次上限确保了进度不被阻塞，同时"升级到人类"承认了自动化审查的能力边界。

## 设计文档存放路径

设计文档的默认路径是 `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`，并且必须提交到 Git。日期前缀确保了文档按时间排序，topic 后缀确保了可搜索性。从仓库的 `docs/superpowers/specs/` 目录可以看到实际例子：

```
docs/superpowers/specs/
  2026-01-22-document-review-system-design.md
  2026-02-19-visual-brainstorming-refactor-design.md
  2026-03-11-zero-dep-brainstorm-server-design.md
```

## 终态与过渡

brainstorming 的终态是**唯一确定的**：

```markdown
**The terminal state is invoking writing-plans.** Do NOT invoke frontend-design,
mcp-builder, or any other implementation skill. The ONLY skill you invoke after
brainstorming is writing-plans.
```

这条规则确保了流程的确定性。无论设计的是前端界面还是后端 API，brainstorming 结束后都进入 writing-plans，而不是直接跳到某个实现技能。

## 本章小结

brainstorming 是 Superpowers 中最长的技能之一，通过硬门禁阻止 Agent 在设计批准前写任何代码。它的 9 步流程从上下文探索开始，经过逐一提问、方案比较、分节设计、文档编写、子代理审查，最终过渡到 writing-plans。可视化伴侣系统为涉及 UI 的设计提供了浏览器端辅助。下一章我们将进入 writing-plans，看看设计如何被转化为可执行的实施计划。
