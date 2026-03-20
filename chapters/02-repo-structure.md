# 第二章：仓库结构与插件集成

> 一个技能框架要同时服务五个不同的 AI 编程平台，它的目录结构就必须既统一又灵活——统一在技能定义格式上，灵活在平台接入方式上。

## 顶层目录树

打开 `/tmp/superpowers-src` 的根目录，我们看到这样的布局：

```
superpowers/
  skills/              # 技能定义（核心）
  commands/            # 斜杠命令
  hooks/               # 会话启动钩子
  agents/              # 子代理模板
  tests/               # 测试用例
  docs/                # 设计文档与计划
  .claude-plugin/      # Claude Code 插件注册
  .cursor-plugin/      # Cursor 插件注册
  .codex/              # Codex 安装引导
  .opencode/           # OpenCode 插件
  GEMINI.md            # Gemini CLI 上下文
  gemini-extension.json # Gemini 扩展声明
  package.json         # 版本与元数据
```

### 为什么不用单一入口

每个 AI 平台的插件机制完全不同。Claude Code 使用 `hooks.json` 加 Shell 脚本，Cursor 使用自己的 `plugin.json` 格式，OpenCode 使用 JavaScript ESM 插件，Gemini 使用 `@` 引用加扩展 JSON。Superpowers 没有试图抽象出统一的适配层，而是为每个平台提供原生的接入点。这种"多入口、一核心"的架构确保了 `skills/` 目录下的内容完全平台无关。

### 核心流程

```
会话启动流程
═══════════════════════════════════════════
平台启动 +---> hooks/run-hook.cmd
                    |
                    +---> hooks/session-start
                    |         |
                    |         +---> 读取 SKILL.md
                    |         +---> JSON 转义
                    |         +---> 平台检测
                    |                  |
                    |     ┌────────────┼────────────┐
                    |     ▼            ▼            ▼
                    | Cursor       Claude Code   其他平台
                    | additional   hookSpecific  additional
                    | _context     Output        _context
                    |
                    +---> Agent 获得元技能上下文
═══════════════════════════════════════════
```

### 模块关系

```
多入口、一核心架构
═══════════════════════════════════════════
  .claude-plugin/     ─┐
  .cursor-plugin/     ─┤
  .codex/             ─┼──► skills/  (平台无关核心)
  .opencode/          ─┤       ├── using-superpowers/
  gemini-extension.json┘       ├── brainstorming/
                               ├── writing-plans/
  hooks/                       ├── test-driven-development/
    ├── hooks.json             ├── systematic-debugging/
    ├── hooks-cursor.json      └── ... (14 个技能)
    ├── run-hook.cmd
    └── session-start
═══════════════════════════════════════════
```

## 插件注册机制

### Claude Code

Claude Code 的注册信息在 `.claude-plugin/plugin.json`：

```json
{
  "name": "superpowers",
  "description": "Core skills library for Claude Code: TDD, debugging, collaboration patterns, and proven techniques",
  "version": "5.0.4"
}
```

该文件告诉 Claude Code 的插件市场这是什么、版本号是多少。但真正让 Superpowers "生效"的是钩子机制。

### Cursor

Cursor 的注册在 `.cursor-plugin/plugin.json`，结构类似但多了 `skills`、`agents`、`commands` 字段指向对应目录：

```json
{
  "skills": "./skills/",
  "agents": "./agents/",
  "commands": "./commands/",
  "hooks": "./hooks/hooks-cursor.json"
}
```

### OpenCode

OpenCode 的集成最具技术趣味。它使用一个完整的 ESM 插件（`.opencode/plugins/superpowers.js`），在会话启动时通过 `experimental.chat.system.transform` 钩子将 `using-superpowers` 技能注入系统提示词：

```javascript
'experimental.chat.system.transform': async (_input, output) => {
  const bootstrap = getBootstrapContent();
  if (bootstrap) {
    (output.system ||= []).push(bootstrap);
  }
}
```

同时通过 `config` 钩子将 `skills/` 目录注册到 OpenCode 的技能发现路径中，无需手动建立符号链接。

### Gemini CLI

Gemini 的集成最为简洁。`GEMINI.md` 只有两行：

```
@./skills/using-superpowers/SKILL.md
@./skills/using-superpowers/references/gemini-tools.md
```

通过 Gemini 的 `@` 引用语法，直接将元技能和工具映射表加载到上下文中。

## hooks.json 与 session-start 机制

`hooks/hooks.json` 定义了 Claude Code 的会话启动钩子：

```json
{
  "hooks": {
    "SessionStart": [{
      "matcher": "startup|clear|compact",
      "hooks": [{
        "type": "command",
        "command": "\"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd\" session-start"
      }]
    }]
  }
}
```

当用户启动新会话、执行 `/clear` 或 `/compact` 时，`hooks/session-start` 脚本被触发。这个 Bash 脚本做了三件事：

1. 读取 `skills/using-superpowers/SKILL.md` 的全部内容
2. 将内容进行 JSON 转义
3. 包裹在 `<EXTREMELY_IMPORTANT>` 标签中输出为 `additionalContext`

这意味着每次对话开始时，Agent 都会自动获得元技能的完整指令。这就是为什么用户"不需要做任何特殊操作"——技能在会话建立时就已经注入了。

### 平台检测逻辑

`session-start` 脚本还包含精妙的平台检测：

```bash
if [ -n "${CURSOR_PLUGIN_ROOT:-}" ]; then
  printf '{\n  "additional_context": "%s"\n}\n' "$session_context"
elif [ -n "${CLAUDE_PLUGIN_ROOT:-}" ]; then
  printf '{\n  "hookSpecificOutput": {\n    ...\n  }\n}\n' "$session_context"
```

Cursor 和 Claude Code 虽然都调用同一个脚本，但期望不同的 JSON 输出格式。脚本通过环境变量区分平台，输出对应格式。

### 设计取舍

session-start 脚本选择了"环境变量检测 + 条件输出"的方案，而非"为每个平台维护独立脚本"。替代方案的问题是：技能内容完全相同，多脚本意味着修改一处就需要同步多处。统一脚本的代价是检测逻辑稍显复杂，但保证了单点维护——修改 using-superpowers 的内容只需改一个文件。

## package.json 的双重角色

`package.json` 既是 npm 包元数据，也是 OpenCode 插件的入口：

```json
{
  "name": "superpowers",
  "version": "5.0.4",
  "type": "module",
  "main": ".opencode/plugins/superpowers.js"
}
```

`"type": "module"` 声明 ESM 模块格式，`"main"` 指向 OpenCode 插件入口。版本号在 `package.json`、`.claude-plugin/plugin.json` 中需要保持同步。

## 本章小结

Superpowers 采用"多入口、一核心"的架构，为 Claude Code、Cursor、Codex、OpenCode 和 Gemini CLI 五个平台提供原生集成方式。核心内容（`skills/` 目录）完全平台无关，各平台通过各自的插件机制和会话启动钩子将元技能注入 Agent 上下文。下一章我们将深入 Skill 文件本身的定义格式。
