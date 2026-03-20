# 第十六章：Git Worktrees——隔离工作空间的系统化方法

> 在一个 Git 仓库中同时进行多项开发工作，最怕的不是代码冲突，而是环境污染。Superpowers 用一套严格的目录选择、安全验证和基线测试流程，确保每个 worktree 从创建的那一刻起就是干净可靠的。

## 为什么需要 Worktree 技能

Git worktree 本身是一个简单的命令——`git worktree add` 就能创建隔离工作空间。但 `skills/using-git-worktrees/SKILL.md` 将这个简单操作变成了一个五步流程，原因在于：裸命令不包含任何安全保障。忘记把 worktree 目录加入 `.gitignore`，就会把整个工作树的内容污染 git status；跳过依赖安装，测试会莫名失败；不验证基线测试，后续开发中发现的 Bug 无法确定是新引入的还是预先存在的。

## 目录选择优先级

技能定义了一个严格的优先级链：

### 第一优先级：检查现有目录

```bash
ls -d .worktrees 2>/dev/null     # 首选（隐藏目录）
ls -d worktrees 2>/dev/null      # 备选
```

如果两个都存在，`.worktrees` 胜出。这个设计保证了项目内的一致性——一旦有人已经建立了惯例，后续的 Agent 会话都会延续同一惯例。

### 第二优先级：检查 CLAUDE.md 偏好

```bash
grep -i "worktree.*director" CLAUDE.md 2>/dev/null
```

如果 `CLAUDE.md` 中指定了偏好目录，直接使用，无需询问用户。

### 第三优先级：询问用户

只有在没有现有目录也没有配置偏好时，才向用户提供两个选项：项目本地的隐藏目录（`.worktrees/`）或全局位置（`~/.config/superpowers/worktrees/<project-name>/`）。

### 为什么不让 Agent 自己决定

### 设计取舍

using-git-worktrees 选择了"三级优先级链 + 强制安全验证"的确定性方案，而非"让 Agent 根据项目情况智能选择"。替代方案的问题是 Agent 的每次会话都是无状态的——不同会话中的 Agent 可能做出不同的"合理"决定，导致同一项目出现多个 worktree 位置。三级优先级链的代价是 Agent 失去了灵活性，但收益是保证了项目内的一致性。.gitignore 验证是另一个"看似多余"的步骤，但忘记它的后果（worktree 内容污染 git status）在实践中反复出现。

这个三级优先级的设计意图是**消除 Agent 的主观判断**。源码的 Common Mistakes 一节明确指出：`Assuming directory location → Creates inconsistency, violates project conventions`。每个 Agent 会话都是无状态的，让 Agent "自己选一个合理的位置"会导致同一个项目在不同会话中使用不同的 worktree 位置。

## 安全验证：.gitignore 检查

对于项目本地的 worktree 目录，技能要求一个关键的安全验证步骤：

```bash
git check-ignore -q .worktrees 2>/dev/null || \
  git check-ignore -q worktrees 2>/dev/null
```

如果目录未被 `.gitignore` 忽略，技能要求**立即修复**——添加到 `.gitignore` 并提交，然后才能继续创建 worktree。源码引用了 Jesse 的规则 "Fix broken things immediately" 来解释这个设计。

全局目录（`~/.config/superpowers/worktrees`）则不需要此验证，因为它完全位于项目之外。这个区分体现了规则设计的精确性——不是一刀切地执行检查，而是根据实际风险调整验证级别。

## 创建五步流程

### 核心流程

```
using-git-worktrees 创建流程
═══════════════════════════════════════════
触发 worktree 创建
    │
    ▼
目录选择优先级
    ├── 1. 检查 .worktrees/ 或 worktrees/
    ├── 2. 检查 CLAUDE.md 偏好
    └── 3. 询问用户
    │
    ▼
安全验证: .gitignore 包含该目录?
    │         │
    │         +---> 否 ──► 立即修复并提交
    │
    ▼
检测项目名
    │
    ▼
git worktree add "$path" -b "$BRANCH_NAME"
    │
    ▼
自动检测技术栈并安装依赖
    ├── package.json  ──► npm install
    ├── Cargo.toml    ──► cargo build
    ├── requirements.txt ──► pip install
    ├── pyproject.toml ──► poetry install
    └── go.mod        ──► go mod download
    │
    ▼
运行测试套件验证基线
    │         │
    │         +---> 失败 ──► 报告并询问是否继续
    │
    ▼
报告就绪状态
═══════════════════════════════════════════
```

### 步骤一：检测项目名

```bash
project=$(basename "$(git rev-parse --show-toplevel)")
```

### 步骤二：创建 worktree

根据选定的位置类型拼接路径，然后执行创建：

```bash
git worktree add "$path" -b "$BRANCH_NAME"
```

### 步骤三：自动检测并运行 setup 命令

技能根据项目文件自动检测技术栈并运行对应的安装命令：

```bash
if [ -f package.json ]; then npm install; fi
if [ -f Cargo.toml ]; then cargo build; fi
if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
if [ -f pyproject.toml ]; then poetry install; fi
if [ -f go.mod ]; then go mod download; fi
```

### 步骤四：验证干净基线

运行项目的测试套件，确保 worktree 从一个通过状态开始。如果测试失败，报告失败并询问是否继续——**绝不能在测试失败的情况下静默继续**。

### 步骤五：报告就绪状态

```
Worktree ready at <full-path>
Tests passing (<N> tests, 0 failures)
Ready to implement <feature-name>
```

### 为什么不能跳过基线测试

Common Mistakes 一节解释道：`Can't distinguish new bugs from pre-existing issues`。如果在测试失败的 worktree 上开发，后续发现的每一个失败都需要额外调查"这是不是之前就有的"——这种不确定性会严重拖慢开发速度。

## 与其他技能的集成关系

Worktree 技能是一个被广泛调用的基础设施技能：

- `brainstorming`（第四阶段）——设计批准后需要隔离工作空间
- `subagent-driven-development`——执行任何任务前必须创建 worktree
- `executing-plans`——执行任何任务前必须创建 worktree

而它的清理工作则由 `finishing-a-development-branch` 技能负责，形成完整的生命周期管理。

## 本章小结

Git Worktrees 技能（`skills/using-git-worktrees/SKILL.md`）将一个简单的 Git 命令包装成了一个包含目录选择优先级、`.gitignore` 安全验证、自动依赖安装和基线测试验证的完整流程。其设计核心是消除 Agent 的主观判断——用确定性的优先级链替代"我觉得放这里合适"，用强制验证替代"应该没问题"。
