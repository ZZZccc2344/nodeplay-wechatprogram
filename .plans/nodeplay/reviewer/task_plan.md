# reviewer - 任务计划

> Role: 代码评审（read-only on project source）
> Status: 待启动
> Model: sonnet
> subagent_type: general-purpose

## 总览

每完成一个特性（4 个），走一次完整评审。评审不阻塞并发——frontend-dev 可在 reviewer 评审时开始下一特性，但提交合并前必须有 [OK] 或 [WARN]。

## 任务清单

### R1: 主题重构评审（review-theme/）
- 触发：frontend-dev 完成 task-theme/，自测通过
- 检查：
  - [ ] 三页面 + navigation-bar 全部使用浅蓝白色调
  - [ ] 无 #0F172A / #1E293B / #38BDF8（霓虹蓝）等暗黑色值残留
  - [ ] 阴影符合 box-shadow: 0 2px 10px rgba(0,0,0,0.03) 风格
  - [ ] monospace 仅用于代码/控制台
- 评分维度：视觉一致性、代码整洁度
- 输出：findings.md + 跨引用到 frontend-dev task-theme/findings.md
- 验收：[OK] / [WARN] / [BLOCK]

### R2: 题库 UI 评审（review-home/）
- 触发：frontend-dev 完成 task-home/
- 检查：
  - [ ] 分类卡片排版整齐
  - [ ] scroll-view 平滑滚动
  - [ ] hover-class 反馈即时
  - [ ] 路由参数正确编码（id + title）
  - [ ] 仅 LC-206 进完整沙盒，其他题目占位处理
- 评分维度：视觉一致性、交互跟手度

### R3: 算法状态机引擎评审（review-engine/）
- 触发：frontend-dev 完成 task-engine/
- 检查：
  - [ ] 状态不可变（next() 不原地修改）
  - [ ] 步进日志与代码逻辑严格对应（INV-8）
  - [ ] 状态确定性（INV-7，相同 stepIndex = 相同快照）
  - [ ] LC-206 步数合理（5-8 步）
  - [ ] 控制台自动滚底工作
- 评分维度：算法推演正确性、代码整洁度

### R4: Canvas 渲染 + tweening 评审（review-canvas/）
- 触发：frontend-dev 完成 task-canvas/
- 检查：
  - [ ] DPR 缩放在 onReady 执行（INV-4）
  - [ ] RAF 在 onUnload 注销（INV-5）
  - [ ] 单步响应延迟 < 100ms 体感（INV-6）
  - [ ] tweening 平滑无跳变
  - [ ] 重置不走 tween 直接跳到初态
  - [ ] 反复进入/离开沙盒无内存泄漏
- 评分维度：Canvas 性能、视觉一致性

## 关键约束

- **Read-only on project source**：不修改 D:\wechatprogram 项目代码（仅可写 .plans/ 自身）
- 评审完成后必须通知 frontend-dev（直接 SendMessage）+ team-lead（SendMessage 摘要）
- 评分维度严格按 .plans/nodeplay/CLAUDE.md 的 Review Dimensions

## 工作目录

- 项目文件：D:\wechatprogram\（仅读）
- 评审笔记：本目录下的 review-* 子文件夹
