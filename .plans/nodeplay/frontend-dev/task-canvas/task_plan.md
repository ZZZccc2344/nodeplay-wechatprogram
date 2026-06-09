# T5 - Canvas 渲染 + tweening 任务计划

> Role: frontend-dev
> Status: 进行中
> Updated: 2026-06-01
> 配套：findings.md, progress.md

---

## 范围

- 替换 `pages/sandbox/sandbox.js` 中的 `initCanvas` + `drawScene` 占位 → 完整 DPR 缩放 + 渲染管线
- 实现 `_drawState` 消费 `linked-list-renderer` 的 drawList 指令
- 实现节点/连线/指针/网格的 Canvas 2D 绘制（INV-1 规范色）
- 接入 RAF 循环 + tween.js 缓动
- 严格按 INV-4/5/6/12 走 DPR / RAF 注销 / 单步响应 / 沙盒销毁
- 清理 T2 残留的占位与硬编码（drawScene / drawNode / drawGrid 旧实现）

## 不变量合规

| INV | 实施点 |
|---|---|
| INV-4 | `_initCanvas` 的 `exec` 回调中执行 DPR 缩放（canvas.width = cssW * dpr; ctx.scale(dpr, dpr)） |
| INV-5 | onUnload 注销 RAF + 清空 rafId |
| INV-6 | onStep 立即 appendLog + 启动 RAF，无 await，体感 < 100ms |
| INV-7 | 状态确定性由 T4 engine 保证；T5 只消费不可变快照 |
| INV-12 | onUnload 清空 canvas / ctx / engine / rafId / tween / currentRenderState |
| INV-1 | 节点白底+浅蓝边框；连线按 type 区分；指针用规范色；网格 rgba(14, 165, 233, 0.06) |

## 任务清单

### 1. sandbox.js 重构
- [ ] 重写 `onReady` → `_initEngine` + `_initCanvas`
- [ ] 重写 `_initCanvas`：createSelectorQuery + DPR 缩放 + 缓存 cssWidth/cssHeight
- [ ] 实现 `_drawState`：消费 `linkedListRenderer.buildDrawList(state)` → 派发到子绘制函数
- [ ] 实现 `_drawGrid`：40px 网格 + `rgba(14, 165, 233, 0.06)` 描边
- [ ] 实现 `_drawNode`：白底 + 浅蓝边框 + 深色数字（monospace 18px）
- [ ] 实现 `_drawEdge`：按 type 分支（next/reverse/null），含箭头三角
- [ ] 实现 `_drawPointer`：3 个 label（prev/cur/next 不同色）
- [ ] 重写 `onStep`：调 engine.next + 启动 tween + RAF
- [ ] 实现 `_startRaf`：单 RAF 链 + easeOutCubic + lerpState
- [ ] 重写 `onReset`：直接跳初态（取消 RAF + 不走 tween）
- [ ] 重写 `onUnload`：取消 RAF + 清空所有引用

### 2. 删除 T2/T4 占位
- [ ] 删除 `drawScene` / `drawGrid` / `drawNode` 旧实现
- [ ] 删除 `pendingDrawList` 字段（被 currentRenderState 替代）
- [ ] 删除 console.log / 暗黑色值（如有）

### 3. wxml / wxss 检查
- [ ] wxml canvas 容器已含 class="canvas-wrap" 且 wxss 设了 60vh 高度
- [ ] node-canvas width:100% / height:100% / display:block

### 4. 自检证据
- [ ] grep 验证：sandbox.js 无 `#0F172A|#1E293B|#38BDF8` 残留
- [ ] grep 验证：无 console.log
- [ ] grep 验证：无敏感 API
- [ ] wc 验证：单文件 < 800 行
- [ ] Node.js 模拟测试：构造 StepMachine + 跑 8 步 + 每次 drawList 指令计数
- [ ] INV-7 自检：100 次构造快照集合大小 = 1

### 5. 任务文档
- [ ] task-canvas/{task_plan.md, findings.md, progress.md} 三件套
- [ ] 根 `frontend-dev/findings.md` 加 T5 索引
- [ ] 根 `frontend-dev/progress.md` 加 T5 完成记录

## 依赖

- T4 engine（step-machine / linked-list-machine / linked-list-renderer / tween）已闭合
- T4 sandbox.js 占位（initCanvas + drawScene + pendingDrawList）已闭合

## 工作目录

- 源代码：`D:\wechatprogram\pages\sandbox\`
- 任务笔记：`D:\wechatprogram\.plans\nodeplay\frontend-dev\task-canvas\`

## 约束

- 严格遵守 invariants.md（INV-1/4/5/6/7/8/9/12）
- 函数 < 50 行，文件 < 800 行（GR-1）
- 不用 console.log（GR-3）
- 不调用 wx.getUserInfo / wx.login / 云函数（INV-10, INV-11）
- 不改 engine/ 4 个文件（T4 已闭合）
- 不动 home/ about/ 任何文件
- 不引入新依赖
