## 系统化调试：四阶段根因分析

> 随机修复浪费时间并制造新 bug。Superpowers 的 `systematic-debugging` 技能将调试从"碰运气"升级为四阶段的科学方法。本章拆解每个环节以及三项关键支撑技术。

### 铁律：没有根因调查就不修复

`skills/systematic-debugging/SKILL.md` 定义了底线：

```
NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST
```

没有完成 Phase 1 就不能提出修复方案。源码记录了真实数据：系统化调试平均 15-30 分钟解决问题，随机修复平均 2-3 小时；首次修复成功率分别是 95% 和 40%。

### 四阶段流程

**Phase 1：根因调查。** 仔细阅读错误信息（完整堆栈跟踪），稳定复现问题，检查近期 git 变更，在多组件系统中分层添加诊断日志定位故障边界，追踪数据流找到坏值的源头。

**Phase 2：模式分析。** 找到同一代码库中类似的正常工作代码，逐行比较差异，理解依赖关系和隐含假设。有了参照物，修复就有了方向。

**Phase 3：假设测试。** 形成明确假设（"X 是根因，因为 Y"），做最小改动验证，一次只改一个变量。假设被否定则形成新假设，不在旧修复上叠加更多修改。

**Phase 4：实现修复。** 创建失败测试（与 TDD 技能联动），实现单一修复，验证通过。**如果 3 次修复失败，必须停下来质疑架构。**

### "3 次修复失败就质疑架构"

这是最独特的设计。SKILL.md 描述了架构问题的信号：每次修复暴露新的共享状态或耦合，修复需要大规模重构，每次修复在其他地方产生新症状。此时问题不在具体 bug 而在架构本身，必须与人类伙伴讨论。

### 支撑技术：root-cause-tracing

`skills/systematic-debugging/root-cause-tracing.md` 定义了反向追踪法。源码给出五级追踪实例：`git init` 在源码目录执行（症状）← `WorktreeManager` 收到空 `projectDir` ← `Session.create()` 传入空字符串 ← 测试在 `beforeEach` 之前访问 `context.tempDir` ← `setupCoreTest()` 初始返回空值（根因）。修复在源头：将 `tempDir` 改为 getter。

### 支撑技术：defense-in-depth

`skills/systematic-debugging/defense-in-depth.md` 要求在数据流经的每一层都添加验证：入口验证拒绝无效输入，业务逻辑验证确保数据有意义，环境守卫阻止危险操作（如测试中拒绝在临时目录外 `git init`），调试仪表用 `new Error().stack` 捕获调用链。四层全部必要——不同代码路径分别绕过了不同层的检查。

### 支撑技术：condition-based-waiting 与 find-polluter.sh

`skills/systematic-debugging/condition-based-waiting.md` 解决测试竞态条件：等待实际条件而非猜测时间。`condition-based-waiting-example.ts` 提供了 `waitForEvent`、`waitForEventCount`、`waitForEventMatch` 三个函数，10ms 轮询配合超时。效果：15 个不稳定测试通过率从 60% 到 100%。

`skills/systematic-debugging/find-polluter.sh` 是测试污染定位脚本，逐个运行测试文件并检查污染物是否出现，找到第一个"污染者"即停止。

### 本章小结

`systematic-debugging` 将调试从"直觉驱动"转为"证据驱动"的四阶段流程。三项支撑技术分别解决"在哪里修"、"如何防止复发"、"如何消除不稳定测试"。"3 次失败就质疑架构"是对 AI agent"永不放弃"倾向的关键制衡——有时停下来承认方向错误比继续尝试更有价值。
