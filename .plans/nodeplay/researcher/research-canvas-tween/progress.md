# T1 - Canvas 2D + tweening 调研 progress

> Status: 完成
> Updated: 2026-06-01

---

## 时间线

| 时间 | 动作 | 状态 |
|---|---|---|
| 19:10 | 创建 research-canvas-tween 目录 + task_plan.md | done |
| 19:12 | 读完全部源文件（特别是 sandbox.js initCanvas/drawScene） | done |
| 19:15 | 整理 6 项调研点的关键概念与代码骨架 | done |
| 19:20 | 写出 findings.md（13KB，4 大代码块 + INV 对应） | done |

## 关键产出

- findings.md: 13KB, 12 节
  - §1 canvas type="2d" wxss + onReady 模式
  - §2 DPR 缩放详解
  - §3 tweening 与 RAF 协同（含完整代码骨架）
  - §4 缓动函数公式（4 个）
  - §5 scroll-view 自动滚底（2 方案对比）
  - §6 onUnload 注销模式
  - §7 完整代码骨架（tween.js + sandbox.js + sandbox.wxml）
  - §8 现有可复用 vs 需替换
  - §9 INV 对应关系表
  - §10 风险点
  - §11 frontend-dev 使用顺序
  - §12 概念速查
- task_plan.md: 完成条件已勾选

## 待 frontend-dev 同步

- 直接复用 research-canvas-tween/findings.md §7 代码骨架
- T4 实现时按 §11 顺序进行

## 同步给根

- root findings.md 加索引
- root progress.md 记录完成
