# researcher - 任务计划

> Role: 研究员（read-only）
> Status: 待启动
> Model: sonnet
> subagent_type: general-purpose

## 总览

开工前的研究工作，避免 frontend-dev 踩坑。共两个研究任务。

## 任务清单

### T0: 现有脚手架调研（research-scaffold/）
- [ ] 1. 读 D:\wechatprogram 全部现有文件，理清当前架构
- [ ] 2. 标注与新需求冲突的关键位置（暗黑色值硬编码、navigation-bar 配色等）
- [ ] 3. 列出"主题重构"必须改动的文件清单
- [ ] 4. 标注哪些现有逻辑可复用（如 sandbox 的 drawScene/drawGrid）
- **输出**：research-scaffold/findings.md（含"主题重构 checklist"）
- **状态**：完成 → 通知 team-lead

### T1: Canvas 2D + tweening 调研（research-canvas-tween/）
- [ ] 1. 微信小程序 `<canvas type="2d">` 在 wxss 中的尺寸控制 + onReady 中 node 访问模式
- [ ] 2. DPR 缩放：canvas.width/height 物理像素 vs wxss 逻辑像素，ctx.scale 时机
- [ ] 3. tweening 与 RAF 协同：每帧 t 计算 alpha，draw(current + (target-current)*alpha)
- [ ] 4. easeOutCubic / easeInOutQuad 等缓动函数公式
- [ ] 5. scroll-view 自动滚底：scroll-into-view 绑定最后一行 + scroll-with-animation
- [ ] 6. onUnload 中 cancelAnimationFrame 的正确模式（保存 rafId、判空）
- **输出**：research-canvas-tween/findings.md（含可粘贴的代码骨架）
- **状态**：完成 → 通知 team-lead

## 关键约束

- **Read-only**：不写不改 D:\wechatprogram 任何项目文件（除 .plans/ 自身）
- 所有结论带文件路径 + 行号 + 证据
- 写到 task-* 文件夹的 findings.md，不写本根索引

## 工作目录

- 项目文件：D:\wechatprogram\（仅读）
- 研究笔记：本目录下的 research-* 子文件夹
