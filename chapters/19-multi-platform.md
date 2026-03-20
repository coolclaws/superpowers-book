# 第十九章：多平台集成——一套技能，多种运行时

> Superpowers 的技能文档用 Claude Code 的工具名编写，但不止于 Claude Code 运行。通过插件注册、工具映射和启动脚本的平台适配，同一套 Skill 能在 Claude Code、Cursor、Codex 和 Gemini CLI 上工作。

## 插件注册机制对比

每个平台用不同的方式发现和加载 Superpowers。从仓库根目录可以看到各平台的入口文件：

### Claude Code

Claude Code 通过 `hooks/hooks.json` 注册 SessionStart 钩子：

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|clear|compact",
        "hooks": [
          {
            "type": "command",
            "command": "\"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd\" session-start"
          }
        ]
      }
    ]
  }
}
```

`matcher` 字段匹配三种会话事件：`startup`（启动）、`clear`（清除）和 `compact`（压缩），确保技能在每次新会话或上下文重置时都被注入。

### Cursor

Cursor 使用独立的 `hooks/hooks-cursor.json`，格式更简洁：

```json
{
  "version": 1,
  "hooks": {
    "sessionStart": [
      {
        "command": "./hooks/session-start"
      }
    ]
  }
}
```

注意字段名的大小写差异：Claude Code 用 `SessionStart`（PascalCase），Cursor 用 `sessionStart`（camelCase）。这看似微小的差异需要两套独立的配置文件。

### Codex

Codex 不使用钩子系统，而是通过符号链接实现原生技能发现。`/.codex/INSTALL.md` 记录了安装方式：

```bash
mkdir -p ~/.agents/skills
ln -s ~/.codex/superpowers/skills ~/.agents/skills/superpowers
```

技能文件通过文件系统直接暴露给 Codex 的技能发现机制，无需启动脚本注入。

### Gemini CLI

Gemini CLI 通过 `gemini-extension.json` 注册扩展：

```json
{
  "name": "superpowers",
  "description": "Core skills library: TDD, debugging, collaboration patterns",
  "version": "5.0.0",
  "contextFileName": "GEMINI.md"
}
```

`contextFileName` 字段指向 `GEMINI.md`，该文件的内容会在会话开始时加载。`GEMINI.md` 的内容非常简洁——只引用两个文件：

```
@./skills/using-superpowers/SKILL.md
@./skills/using-superpowers/references/gemini-tools.md
```

### 模块关系

```
多平台集成四层架构
═══════════════════════════════════════════
  Layer 1: 插件注册(平台发现 Superpowers)
  ┌──────────┬──────────┬────────┬─────────┐
  │Claude    │Cursor    │Codex   │Gemini   │
  │hooks.json│hooks-    │符号链接 │gemini-  │
  │          │cursor.json│       │extension│
  └────┬─────┴────┬─────┴───┬────┴────┬────┘
       │          │         │         │
  Layer 2: 会话启动(注入元技能)
  ┌────┴──────────┴─────────┘         │
  │  hooks/session-start              │
  │  (环境变量检测+条件输出)           │
  └───────────┬───────────────────────┘
              │          @引用(GEMINI.md)
  Layer 3: 工具映射(统一语义)
  ┌───────────┴───────────────────────┐
  │ skills/using-superpowers/references│
  │   ├── codex-tools.md              │
  │   └── gemini-tools.md             │
  └───────────┬───────────────────────┘
              │
  Layer 4: 运行时适配(进程/环境差异)
  ┌───────────┴───────────────────────┐
  │ run-hook.cmd(Windows/Unix polyglot)│
  │ Visual Companion 启动模式适配      │
  └───────────────────────────────────┘
═══════════════════════════════════════════
```

## session-start 脚本的平台适配

`hooks/session-start` 是整个平台适配的核心枢纽。它读取 `using-superpowers` 技能的内容，将其序列化为 JSON，然后根据运行平台输出不同格式的上下文注入数据。

关键的平台检测逻辑位于脚本末尾：

```bash
if [ -n "${CURSOR_PLUGIN_ROOT:-}" ]; then
  # Cursor — 输出 additional_context
  printf '{\n  "additional_context": "%s"\n}\n' "$session_context"
elif [ -n "${CLAUDE_PLUGIN_ROOT:-}" ]; then
  # Claude Code — 输出 hookSpecificOutput
  printf '{\n  "hookSpecificOutput": {\n    ...\n  }\n}\n' "$session_context"
else
  # 其他平台 — 使用 additional_context 作为兜底
  printf '{\n  "additional_context": "%s"\n}\n' "$session_context"
fi
```

### 为什么 Claude Code 和 Cursor 需要不同的输出格式

### 设计取舍

多平台集成选择了"多入口文件 + 统一核心内容"的架构，而非"统一适配层抽象"。统一适配层方案（类似于跨平台 UI 框架的做法）被否定的原因是：五个平台的插件机制差异太大——从 JSON hooks 到符号链接到 @ 引用语法——无法找到有意义的公共抽象。强行抽象只会增加复杂度而不减少工作量。当前方案的代价是每个平台有独立的入口文件需要维护，但这些文件都很小且很少变动；真正频繁变动的技能内容只有一份，修改一处所有平台受益。

源码注释解释了这个微妙问题：`Claude Code reads BOTH fields without deduplication, so we must only emit the field consumed by the current platform to avoid double injection.` 如果对两个平台都输出两种格式，Claude Code 会读取两次，导致技能内容在上下文中重复出现，浪费宝贵的上下文窗口空间。

### Windows 兼容性：跨平台 Polyglot 包装器

`hooks/run-hook.cmd` 是一个精巧的多语言脚本——同一个文件既是合法的 Windows batch 文件，也是合法的 bash 脚本：

```bash
: << 'CMDBLOCK'
@echo off
REM Windows batch portion...
CMDBLOCK

# Unix: run the named script directly
exec bash "${SCRIPT_DIR}/${SCRIPT_NAME}" "$@"
```

Windows 的 `cmd.exe` 看到 `@echo off` 后按 batch 语法执行；Unix 的 bash 看到 `:` 把整个 CMDBLOCK 当作 no-op 跳过，直接执行末尾的 bash 代码。这种设计让同一个文件无需修改就能在两个操作系统上运行。

## 工具映射：统一语义，不同调用

技能文档统一使用 Claude Code 的工具名（`Task`、`Read`、`Write`、`Bash` 等），各平台通过映射表转换为本地等价工具。

### Codex 工具映射（`skills/using-superpowers/references/codex-tools.md`）

| 技能引用 | Codex 等价工具 |
|---------|---------------|
| `Task`（派遣子代理） | `spawn_agent` |
| `TodoWrite`（任务追踪） | `update_plan` |
| `Skill`（调用技能） | 原生加载 |

Codex 需要在配置中显式启用多代理支持：

```toml
[features]
multi_agent = true
```

### Gemini CLI 工具映射（`skills/using-superpowers/references/gemini-tools.md`）

| 技能引用 | Gemini 等价工具 |
|---------|----------------|
| `Read` | `read_file` |
| `Edit` | `replace` |
| `Bash` | `run_shell_command` |
| `Skill` | `activate_skill` |
| `Task` | **无等价工具** |

Gemini CLI 不支持子代理，因此依赖子代理派遣的技能（如 `subagent-driven-development`）会回退到单会话执行模式（`executing-plans`）。

## Visual Companion 的平台启动差异

`skills/brainstorming/visual-companion.md` 中记录了浏览器服务在不同平台上的启动方式差异：

- **Claude Code**——默认模式，脚本自行后台化
- **Codex**——Codex 会清理后台进程，脚本自动检测 `CODEX_CI` 切换到前台模式
- **Gemini CLI**——使用 `--foreground` 参数，并在工具调用中设置 `is_background: true`
- **Windows**——脚本自动检测 `OSTYPE/MSYSTEM`，切换到前台模式

这些差异的根源在于各平台对后台进程的处理方式不同：有的平台会清理 detached 进程，有的不允许 nohup，有的需要显式的后台执行标记。技能文档通过环境变量检测实现了自动适配，而不是要求用户手动配置。

## 本章小结

Superpowers 的多平台集成通过四层机制实现：插件注册（每个平台独立的入口文件）、session-start 脚本（根据环境变量输出不同格式）、工具映射表（统一技能语义到平台工具）、以及运行时适配（后台进程处理的平台差异）。设计原则是"一套技能文档，多种运行时"——技能内容不需要为平台差异修改，所有适配逻辑都在基础设施层处理。
