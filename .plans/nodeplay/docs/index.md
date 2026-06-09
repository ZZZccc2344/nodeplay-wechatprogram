# NodePlay - 知识库索引

> 动态导航图。custodian 维护。
> 代理提示：需要找具体信息时读这个文件，再跳转到对应文档。

| 文档 | 关键章节 | 最后更新 |
|---|---|---|
| architecture.md | §1 系统总览 (L1-15) · §2 组件图 (L17-50) · §3 数据流 (L52-90) · §5 目录结构 (L100-130) | 2026-06-01 |
| api-contracts.md | §1 路由契约 (L1-30) · §2 步进输出 (L32-80) · §3 渲染输入 (L82-100) | 2026-06-01 |
| invariants.md | §视觉 (L1-15) · §Canvas 性能 (L17-40) · §算法语义 (L42-60) · §安全 (L70-90) | 2026-06-01 |

## 如何使用本索引

- 想知道系统有哪些组件、它们怎么连接 → architecture.md §2
- 想知道 home → sandbox 跳转传什么参数 → api-contracts.md §1
- 想知道每一步算法引擎返回什么形状的数据 → api-contracts.md §2
- 想知道"哪些事情绝对不能做错" → invariants.md（先看相关章节，所有条目都重要）

## 章节级索引（按主题）

### 主题：浅蓝白主题实施
- architecture.md §3 数据流 → 看 UI 流转
- invariants.md INV-1, INV-2, INV-3 → 主题色/字体约束

### 主题：Canvas 渲染与 tweening
- architecture.md §2 组件图 → 看渲染管线
- api-contracts.md §3 → 渲染输入形状
- invariants.md INV-4, INV-5, INV-6 → 性能与生命周期

### 主题：算法状态机引擎
- api-contracts.md §2 → 步进输出形状
- invariants.md INV-7, INV-8 → 语义与确定性

### 主题：路由与数据传递
- api-contracts.md §1 → home → sandbox 路由参数

## 新鲜度日志

> custodian 在每次审计后更新。

| 文档 | 上次审计 | 状态 |
|---|---|---|
| architecture.md | 2026-06-01 | [OK] |
| api-contracts.md | 2026-06-01 | [OK] |
| invariants.md | 2026-06-01 | [OK] |
