# 第十七章：分支收尾——从完成到集成的决策框架

> 代码写完了，测试通过了，然后呢？许多 Agent 会问"接下来做什么"——这是一个错误的开放式问题。Superpowers 用四个结构化选项替代了模糊的询问，让分支收尾变成一个有确定流程的工程步骤。

## 前置条件：测试必须通过

`skills/finishing-a-development-branch/SKILL.md` 的流程从一个硬性门槛开始：

```
Before presenting options, verify tests pass.
If tests fail: Stop. Don't proceed to Step 2.
```

这不是建议，而是阻塞条件。如果测试失败，技能要求展示失败详情并明确告知：`Cannot proceed with merge/PR until tests pass.` 在测试通过之前，Agent 连选项都不应该呈现给用户。

### 为什么测试验证是第一步而不是并行步骤

把测试验证放在最前面，是因为后续的每一个选项都依赖于"代码是可工作的"这个前提。合并失败的代码会污染 main 分支；为失败的代码创建 PR 会浪费审查者的时间；即使是"保留分支"选项，也应该在已知状态下保留，而不是在不确定状态下搁置。

## 四个选项：不多不少

通过测试验证后，技能要求呈现恰好四个选项：

```
1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)
4. Discard this work
```

源码特别强调：`Don't add explanation - keep options concise.` 不要解释每个选项的含义，不要推荐某个选项。用户知道自己想要什么，Agent 的职责是高效执行而非过度引导。

### 核心流程

```
finishing-a-development-branch 决策流程
═══════════════════════════════════════════
所有任务完成
    │
    ▼
运行测试套件
    │         │
    │         +---> 失败 ──► 停止,展示失败详情
    │
    通过
    ▼
呈现四个选项(不解释、不推荐)
    │
    ├── 1. 本地合并
    │      ├── checkout base + pull
    │      ├── merge feature
    │      ├── 重新运行测试
    │      └── 删除 feature 分支 + worktree
    │
    ├── 2. 推送并创建 PR
    │      ├── git push -u origin
    │      ├── gh pr create(Summary + Test Plan)
    │      └── 保留 worktree(等待审查反馈)
    │
    ├── 3. 保留分支
    │      └── 报告路径,不做清理
    │
    └── 4. 丢弃工作
           ├── 展示所有将删除的内容
           ├── 等待输入 "discard" 确认
           └── 强制删除分支 + worktree
═══════════════════════════════════════════
```

### 选项一：本地合并

执行流程包括四个步骤：切换到基础分支、拉取最新代码、合并功能分支、在合并结果上重新运行测试。最后一步尤为关键——合并本身可能引入冲突，即使两个分支各自测试通过，合并后的代码也需要验证。

```bash
git checkout <base-branch>
git pull
git merge <feature-branch>
<test command>
git branch -d <feature-branch>
```

### 选项二：推送并创建 PR

```bash
git push -u origin <feature-branch>
gh pr create --title "<title>" --body "..."
```

技能要求 PR body 包含 Summary（变更摘要）和 Test Plan（验证步骤）两个部分，与 `requesting-code-review` 技能的结构化模板保持一致。

### 选项三：保留分支

最简单的选项——报告分支名和 worktree 路径，不做任何清理。这是唯一不触发 worktree 清理的选项。

### 选项四：丢弃工作

这是唯一需要二次确认的选项。技能要求展示即将删除的内容——分支名、所有提交列表、worktree 路径——然后等待用户输入精确的 `discard` 确认词：

```
This will permanently delete:
- Branch <name>
- All commits: <commit-list>
- Worktree at <path>

Type 'discard' to confirm.
```

### 为什么是精确的四个选项

### 设计取舍

finishing-a-development-branch 选择了"四个固定选项"而非"开放式询问 + 推荐建议"。替代方案的问题是双重的：开放式问题（如"接下来做什么？"）把决策负担推给了用户；附带推荐（如"建议选择 PR"）则引入了 Agent 的主观判断。四个固定选项覆盖了所有合理的分支处理方式，用户只需选择而非思考。丢弃选项的二次确认是另一个刻意设计——它是四个选项中唯一不可逆的操作，因此要求精确的确认词而非简单的 yes/no。

Common Mistakes 一节揭示了设计意图：`Open-ended questions → "What should I do next?" → ambiguous`。开放式问题把决策负担推给了用户，而结构化选项让用户只需做一个简单的选择。四个选项覆盖了所有合理的分支处理方式——合并、提 PR、暂存、丢弃——没有遗漏也没有冗余。

## Worktree 清理逻辑

分支处理完毕后，技能根据选项决定是否清理 worktree：

| 选项 | 合并 | 推送 | 保留 Worktree | 清理分支 |
|------|------|------|---------------|----------|
| 1. 本地合并 | 是 | 否 | 否 | 是 |
| 2. 创建 PR | 否 | 是 | 是 | 否 |
| 3. 保留 | 否 | 否 | 是 | 否 |
| 4. 丢弃 | 否 | 否 | 否 | 是（强制） |

清理操作通过以下命令执行：

```bash
git worktree list | grep $(git branch --show-current)
git worktree remove <worktree-path>
```

### 为什么选项二保留 worktree

创建 PR 后，代码可能需要根据审查反馈继续修改。如果此时清理了 worktree，就需要重新创建工作空间、重新安装依赖、重新建立上下文——这些都是不必要的浪费。worktree 保留到 PR 合并或关闭后，再由后续流程处理。

## 与上游技能的集成

分支收尾技能是开发流程的"终点站"，被两个执行类技能调用：

- `subagent-driven-development`（步骤 7）——所有任务完成后
- `executing-plans`（步骤 5）——所有批次完成后

它与 `using-git-worktrees` 技能形成对称关系：worktree 技能负责创建和初始化，分支收尾技能负责集成和清理。这种职责分离确保了每个技能都有单一、清晰的关注点。

## 本章小结

分支收尾技能（`skills/finishing-a-development-branch/SKILL.md`）用一个严格的流程替代了模糊的开放式询问：先验证测试通过，再呈现四个结构化选项，最后根据选项执行对应的集成和清理操作。其设计哲学是：给用户清晰的选择而非模糊的建议，给危险操作加上确认门槛，给每个选项配备完整的执行流程。
