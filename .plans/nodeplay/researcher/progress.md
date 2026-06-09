# researcher - 工作日志

> 用于上下文恢复。

---

## 2026-06-01 会话 1 — T0 + T1 并行完成

### 完成
- [x] T0: 现有脚手架调研 → research-scaffold/
  - 读完全部 17 个源文件
  - 提取 60+ 处硬编码色值，按文件归类
  - 产出 findings.md（含冲突表 + checklist + 可复用清单）
- [x] T1: Canvas 2D + tweening 调研 → research-canvas-tween/
  - 6 项调研点全部覆盖
  - 4 个缓动函数公式
  - 完整 sandbox.js / tween.js / wxml 代码骨架
  - INV-4/5/9/12 对应关系

### 待办
- （无）Phase 1 研究任务完成，待 frontend-dev 启动 T2（主题重构）

### 关键决策
- 主题重构 = 60+ 处色值 + 8 处 neon glow 删除
- 保留 sandbox.js 的 `initCanvas` 框架，升级为缓存 cssWidth/cssHeight
- 缓动函数集中在 `pages/sandbox/engine/tween.js` 新模块
- scroll-view 自动滚底用 `scroll-into-view` 方案 A
