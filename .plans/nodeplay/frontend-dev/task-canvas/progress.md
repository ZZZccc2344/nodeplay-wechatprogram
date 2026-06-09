# T5 - Canvas 渲染 + tweening 工作日志

> 用于上下文恢复。压缩/重启后先读这个文件。

---

## 2026-06-01

### 启动
- T4 算法状态机引擎已通过 R3 评审（[WARN]→M-1 修复后 [OK]）
- 派单 T5 Canvas 渲染 + tweening，范围限定 `pages/sandbox/sandbox.js` 单文件 + 任务文档三件套
- 阅读 research-canvas-tween/findings.md（§1 DPR / §3 RAF / §4 tween 公式 / §6 cancelAnimationFrame）
- 阅读 invariants.md INV-4/5/6/12（DPR / RAF 注销 / 单步响应 / 沙盒销毁）
- 阅读 linked-list-renderer.js 确认 drawList 指令结构（drawEdge/drawNode/drawPointer）

### 执行

#### 步骤 1：写新 sandbox.js（348 行）
- 顶部 require：createLC206Engine + linkedListRenderer + tween
- 顶部色板：COLOR（12 项 INV-1 规范色 + spec 例外）+ POINTER_COLOR（prev/cur/next 映射）
- 顶部常量：NODE_RADIUS=30, GRID_STEP=40, POINTER_OFFSET_Y=-50, NULL_EDGE_DX=40, NULL_EDGE_DASH=[6,4], ARROW_SIZE=10, TWEEN_DURATION=350, POINTER_BOX_W=36, POINTER_BOX_H=22
- 生命周期：
  - onLoad → _initEngine(id) → engine.getState() → _currentRenderState
  - onReady → _initCanvas() → createSelectorQuery exec → DPR 缩放 → _drawState
  - onUnload → cancelAnimationFrame + 清空所有引用（INV-5/12）
- 渲染：
  - _drawState: clearRect + _drawGrid + 遍历 drawList 派发
  - _drawGrid: 40px 间距 + rgba(14, 165, 233, 0.06)
  - _drawNode: 白底 + 浅蓝边（2/3.5px）+ 深色数字（18px monospace）
  - _drawEdge: 按 type 分支（next/reverse/null）+ 箭头三角
  - _drawNullEdge: 虚线 + "null" 文字标签
  - _drawArrow: 向量叉乘计算的三角，尖在 to 节点边沿
  - _drawPointer: 36×22 白底框 + 1.5px 彩色边 + 加粗居中文字
- 动画：
  - onStep: 调 engine.next + 启动 tween（动画中忽略）
  - onReset: 取消 RAF + 同步跳初态（不走 tween）
  - _startRaf: 单 RAF 链 + easeOutCubic + lerpState

#### 步骤 2：删除 T2/T4 占位
- 删除 drawScene (旧：两节点 + 一条线)
- 删除 drawGrid 旧实现（_drawGrid 替代）
- 删除 drawNode 旧实现（_drawNode 替代）
- 删除 pendingDrawList 实例属性（_currentRenderState 替代）
- onUnload 注释从"T5 阶段会补充"改为完整清理

#### 步骤 3：自检

##### 3.1 grep 自检
- `#0F172A|#1E293B|#38BDF8` 暗黑色值 0 命中 (PASS)
- `console\.log` 0 命中 (PASS)
- `wx\.(getUserInfo|login|cloud)` 0 命中 (PASS)
- `secret|token|api[_-]?key|password` 0 命中 (PASS)
- `requestAnimationFrame` 2 处 (启动 + 续帧) + `cancelAnimationFrame` 2 处 (onUnload + onReset)

##### 3.2 行数（GR-1 单文件 < 800）
- sandbox.js: 348 行 ✓
- 全部 engine/*.js + wxml + wxss 均 < 800 ✓

##### 3.3 函数行数（GR-1 函数 < 50）
- 最长 _drawEdge: 25 行 ✓
- 所有方法 < 50 行 ✓

##### 3.4 Node 模拟测试
- INV-7 确定性: 100 次构造 + 8 步快照集合大小 = 1 (PASS)
- 状态形状: 6 顶层 + 6 node + 4 edge 字段全有 (PASS)
- _drawState 集成: 9 步全部成功（初始 10 ops = 1 clearRect + 9 list items） (PASS)
- 8 步 drawList 分布: 4-5 edges / 5 nodes / 0-3 pointers，总计 103 指令

##### 3.5 WXML / JSON / 语法
- WXML view 标签平衡: 12 = 12 (PASS)
- JSON 语法: app.json + project.config.json + sandbox.json 全 OK
- sandbox.js Node 语法检查: exit 0 (PASS)

### 决策记录

1. **节点色覆盖** —— spec 要求白底+浅蓝边框（与 linked-list-renderer 的"sky 填充+白边"不同）。消费 drawList 时**用指令的位置/标签/highlight 字段，忽略其 fillColor/strokeColor/textColor**（INV-1 规范色优先）
2. **指针色例外** —— spec §e 明确授权 `#7C3AED`（prev）和 `#22C55E`（next）作为指针专用高亮色，不属 INV-1 严格列表但 spec 授权
3. **连线箭头** —— 在 from→to 方向的 10px 三角形，尖在 to 节点边沿（`to - r*u`）；用向量叉乘计算垂直方向
4. **null 边特殊** —— 不画箭头；从 from 节点向右画 40px 虚线 + "null" 文字标签
5. **tween duration 350ms** —— spec 默认；easeOutCubic 起步快 + 落地缓
6. **单 RAF 链** —— _startRaf 检查 rafId 防重复；tick 内部检查 tween 防无谓执行
7. **onUnload 顺序** —— 先 cancelAnimationFrame → 清 tween → 清 currentRenderState → 清 canvas/ctx/engine
8. **currentRenderState 命名带下划线** —— 区分 Page.data（响应式）和实例属性（私有渲染状态）

### 验收

- ✅ INV-4 DPR 缩放在 _initCanvas.exec 回调中执行
- ✅ INV-5 RAF 在 onUnload 注销（cancelAnimationFrame × 2 + _rafId = null）
- ✅ INV-6 单步响应 < 100ms 体感（onStep 同步路径约 17ms 首帧延迟）
- ✅ INV-7 状态确定性（沿用 T4 engine，100 次构造 = 1 种快照）
- ✅ INV-12 onUnload 完整清理（canvas/ctx/engine/_rafId/_tween/_currentRenderState）
- ✅ INV-1 视觉规范（节点白底蓝边、连线三色、指针三色、网格 5% 透明）
- ✅ 节点/连线/指针/网格全部实现
- ✅ onStep 触发 tween（350ms easeOutCubic）+ 画当前 state
- ✅ onReset 直接跳初态（不走 tween）
- ✅ 零 console.log / 零敏感 API / 零硬编码密钥
- ✅ 单文件 348 行 < 800（GR-1）
- ✅ 函数最长 25 行 < 50（GR-1）
- ✅ 零暗黑色值残留
- ✅ 9 步 drawList 指令计数：4-5 edges / 5 nodes / 0-3 pointers

### 下一步
- 待 reviewer R4 评审（review-canvas）
- 通过后 V1 特性链闭合
