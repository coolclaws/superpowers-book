## 测试驱动开发：红绿重构的铁律

> 如果你没有亲眼看到测试失败，你就不知道它是否真的在测试正确的东西。TDD 不是一种"最佳实践建议"，而是 Superpowers 中一条不可违背的铁律。本章将分析 `test-driven-development` 技能如何用制度性约束消灭"先写代码后补测试"的侥幸心理。

### 铁律：没有失败测试就不写生产代码

`skills/test-driven-development/SKILL.md` 开头即定义铁律：

```
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

如果你在测试之前写了生产代码，唯一的处置方式是**删除它**。SKILL.md 列出四条禁令：不要留作参考，不要"适配"，不要看它，删除就是删除。设计逻辑是：测试后补会通过"立即通过"制造虚假安全感——一个从未失败过的测试，证明不了任何东西。

### RED-GREEN-REFACTOR 循环的五个步骤

Superpowers 将经典 TDD 循环细化为五步，定义在 `skills/test-driven-development/SKILL.md` 中：

**RED——编写失败测试。** 只写一个最小测试，描述期望行为。好的测试用真实代码验证行为，坏的测试用 mock 验证 mock 自身。

**验证 RED——观察失败。** 标注为 `MANDATORY. Never skip.`。必须确认测试因功能缺失而失败，而非拼写错误。

**GREEN——最小实现。** 写出能让测试通过的最简代码。SKILL.md 展示了反面案例——为 `retryOperation` 添加尚不需要的 `backoff`、`onRetry` 参数，标注 `YAGNI`。

**验证 GREEN——确认通过。** 确保新测试通过且旧测试没被破坏。

**REFACTOR——清理代码。** 只在绿灯状态下重构，不添加新行为。

### 常见合理化借口表

SKILL.md 收录了一张借口对照表，让 agent 在产生这些念头时立即自我警觉：

| 借口 | 现实 |
|------|------|
| "太简单了不需要测试" | 简单代码也会出 bug，测试只需 30 秒 |
| "删掉 X 小时的工作太浪费了" | 沉没成本谬误，保留未验证代码才是技术债 |
| "需要先探索一下" | 探索完毕后丢弃代码，从 TDD 开始 |
| "TDD 太教条了" | TDD 本身就是务实的——比事后调试更快 |

### 测试反模式

`skills/test-driven-development/testing-anti-patterns.md` 定义了三条核心铁律：永远不测试 mock 行为，永远不在生产类中添加测试专用方法，永远不在不理解依赖的情况下 mock。

源码展示了一个典型案例：mock 掉 `discoverAndCacheTools` 方法却不知道它有写入配置的副作用，导致重复检测测试永远无法触发。每个反模式都配有"门控函数"，要求 agent 在操作前回答自检问题——将规则内化为流程。

### 与其他技能的集成点

TDD 不是孤立技能。`systematic-debugging` 的 Phase 4 要求用 TDD 创建失败测试用例；`verification-before-completion` 要求回归测试完成红绿循环；`subagent-driven-development` 要求实现者遵循 TDD。这种交叉引用构成互相加固的规则网络。

### 本章小结

`test-driven-development` 的核心设计思想是：对 AI agent 而言，TDD 不仅是质量保障手段，更是认知纪律工具。铁律的极端措辞、借口表的逐条反驳、反模式的门控函数——都指向同一目标：消灭"这次例外一下"的心理空间。没有看到红灯的绿灯毫无意义。
