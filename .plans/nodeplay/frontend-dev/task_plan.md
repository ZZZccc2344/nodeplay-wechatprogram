# frontend-dev - 任务计划

> Role: 前端开发（小程序 WXML/WXSS/JS + Canvas 2D）
> Status: 待启动
> Model: sonnet
> subagent_type: general-purpose

## 总览

NodePlay 小程序所有代码改动的实施者。完成 4 个特性，每个产出**端到端可演示**的纵向切片。

## 任务清单

### T2: 主题重构（task-theme/）
- [ ] 1. 改 app.json：tabBar 配色、navigationBarBackgroundColor=#FFFFFF, textStyle=black
- [ ] 2. 改 app.wxss：注入全局 CSS 变量（颜色 + 阴影 + 圆角）
- [ ] 3. 改 components/navigation-bar/：白底黑字
- [ ] 4. 改 pages/home/：hero 标题 / 卡片 / 分类列表
- [ ] 5. 改 pages/sandbox/：顶部栏 / 画布容器 / 控制台
- [ ] 6. 改 pages/about/：品牌区 / 特性列表 / GitHub 占位
- **验收**：打开小程序，三页全部浅蓝白，无任何 #0F172A / #1E293B 残留
- 评审：reviewer review-theme

### T3: 题库 UI（task-home/）
- [ ] 1. 扩展 home.js 的 categories 数据（保持现有 LC-206/21/42/3，4 道题覆盖两类目即可）
- [ ] 2. 完善卡片：分类 dot + 题目数 + 卡片标题 + 描述 + 箭头
- [ ] 3. scroll-view 设置 enhanced + show-scrollbar
- [ ] 4. 路由跳转测试（仅 LC-206 可进入完整沙盒；其余题目在 sandbox 内显示"即将推出"占位）
- **验收**：home 滚动顺滑、卡片 hover 有反馈、点击 LC-206 进入沙盒
- 评审：reviewer review-home

### T4: 算法状态机引擎（task-engine/）
- [x] 1. 设计 step-machine 基类（不可变状态 + next/reset + 步进日志）
- [x] 2. 实现 LC-206 反转链表的步进生成器（8 步：初始化 → 暂存 next → 断开反转 → 指针前移 → 循环退出 → return prev）
- [x] 3. sandbox.js 集成引擎：onStep 调用 next，onReset 调用 reset
- [x] 4. 控制台日志自动滚底（scroll-view scroll-into-view + lastLogId）
- **验收**：✅ 8 步步进；INV-7 100 次确定性 = 1 种快照；INV-9 自动滚底工作；INV-8 日志/状态严格对应；零 console.log / 零敏感 API；单文件 < 800 行
- 评审：reviewer review-engine（待 R3）

### T5: Canvas 渲染 + tweening（task-canvas/）
- [x] 1. onReady 中获取 DPR + 物理级 canvas.width/height + ctx.scale
- [x] 2. 实现链表节点/连线/指针绘制
- [x] 3. 实现 tween.js：easeOutCubic + 通用插值
- [x] 4. RAF 循环：每帧 tween(CurrentState, TargetState, alpha)
- [x] 5. onUnload 中 cancelAnimationFrame
- [x] 6. onReset 直接跳到初态（不走 tween）
- **验收**：✅ 单步时节点位置/连线平滑过渡约 350ms；INV-4/5/6/12 全命中；Node 模拟测试 9 步 drawList 全 PASS
- 评审：reviewer review-canvas（待 R4）

## 关键约束

- 严格遵守 invariants.md 中所有 INV
- 函数 <50 行，文件 <800 行（golden rules GR-1）
- 不用 console.log（GR-3）
- 不调用 wx.getUserInfo / wx.login / 云函数（INV-10, INV-11）

## 依赖

- 必须在 T0/T1（researcher 研究）完成后再启动 T5
- T2/T3/T4 互不依赖，可串行执行

## 工作目录

- 源代码：D:\wechatprogram\pages / components
- 引擎模块：D:\wechatprogram\pages\sandbox\engine\（T4 开始时创建）
- 任务笔记：本目录下的 task-* 子文件夹
