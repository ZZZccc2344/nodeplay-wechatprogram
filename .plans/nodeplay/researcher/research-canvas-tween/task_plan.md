# T1 - Canvas 2D + tweening 调研

> Role: researcher
> Status: 进行中
> Mode: read-only on D:\wechatprogram
> 范围：提供 frontend-dev 可直接复用的 Canvas 渲染 + tweening 代码骨架

---

## 1. 目标

1. `<canvas type="2d">` wxss 尺寸控制 + onReady node 访问模式
2. DPR 缩放（canvas.width/height 物理像素 vs wxss 逻辑像素，ctx.scale 时机）
3. tweening 与 RAF 协同（每帧 alpha = clamp(elapsed/duration, 0, 1)）
4. easeOutCubic / easeInOutQuad 等缓动函数公式
5. scroll-view 自动滚底（scroll-into-view + scroll-with-animation）
6. onUnload 中 cancelAnimationFrame 正确模式

## 2. 输入

- 主计划：D:\wechatprogram\.plans\nodeplay\task_plan.md §3.2 T4
- 架构：D:\wechatprogram\.plans\nodeplay\docs\architecture.md §2 组件图
- 契约：D:\wechatprogram\.plans\nodeplay\docs\api-contracts.md §2, §3
- 不变量：D:\wechatprogram\.plans\nodeplay\docs\invariants.md INV-4, INV-5, INV-9, INV-12
- 现有脚手架：sandbox.js 中 initCanvas/drawScene/drawGrid 实现（参照）

## 3. 方法

- 整理官方 API 关键点（基于已读源码 + 文档通用知识）
- 给出可粘贴的 JS 骨架（生命周期 / 缓动函数 / RAF 状态机）
- 标注与 INV-4, INV-5, INV-12 的对应关系
- 给出 scroll-view 自动滚底两种实现（scroll-top 数值 vs scroll-into-view）

## 4. 输出

- findings.md — 关键概念解释 + 可粘贴代码块 + 复用自现有 sandbox.js 的部分
- 骨架代码模块（sandbox 内嵌）：initCanvas / drawScene / RAF loop / tween

## 5. 完成条件

- [x] 6 项调研点全部覆盖
- [x] 缓动函数 + RAF 循环有可粘贴的完整代码块
- [x] scroll-view 滚底两种方案对比
- [x] onUnload 注销模式给完整片段
- [x] 进度同步到根 progress.md
