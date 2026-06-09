# T1 - Canvas 2D + tweening 调研 findings

> Status: 完成
> Updated: 2026-06-01
> 配套：task_plan.md, progress.md
> 目标：给 frontend-dev 提供可粘贴的代码骨架

---

## 0. TL;DR

- 微信小程序 `<canvas type="2d">`（v2 组件）必须用 `wx.createSelectorQuery().select(...).fields({node,size}).exec(...)` 异步拿 node
- DPR 缩放 = 在 onReady 中拿 `wx.getSystemInfoSync().pixelRatio` → `canvas.width = cssW * dpr` → `ctx.scale(dpr, dpr)`（一次性）
- tweening 模式 = 状态机产出 TargetState，渲染层在 CurrentState → TargetState 间用 easeOutCubic 插值
- RAF 注销 = onUnload 中 `cancelAnimationFrame(this.rafId)` 后 `this.rafId = null` 判空
- scroll-view 自动滚底 = `scroll-into-view="lastLog"` + 最后一行 `<text id="lastLog">`

---

## 1. `<canvas type="2d">` 在 wxss + onReady 中的标准模式

### 1.1 wxml 用法

```html
<canvas
  type="2d"        <!-- 必须 type="2d" 才能用 getContext('2d') -->
  id="nodeCanvas"  <!-- 唯一 id，createSelectorQuery 用 -->
  class="node-canvas"
></canvas>
```

### 1.2 wxss 控制尺寸（CSS 逻辑像素）

```css
.canvas-wrap {
  height: 60vh;
  width: 100%;
}
.node-canvas {
  width: 100%;
  height: 100%;
  display: block;        <!-- 避免 inline 元素 4px 缝隙 -->
}
```

> **重要**：wxss 中 `width/height` 是**逻辑像素**（CSS 像素），`canvas.width/height` 属性是**物理像素**。两者通过 DPR 缩放桥接。

### 1.3 onReady 中获取 node + ctx 的标准模式

```js
onReady() {
  this.initCanvas()
},

initCanvas() {
  const query = wx.createSelectorQuery()
  query.select('#nodeCanvas')
    .fields({ node: true, size: true })   // node + 布局尺寸
    .exec((res) => {
      if (!res || !res[0] || !res[0].node) {
        console.error('[canvas] node not ready')
        return
      }
      const canvas = res[0].node
      const ctx = canvas.getContext('2d')
      // res[0].width / res[0].height = 布局尺寸（CSS 像素）
      this.cssWidth = res[0].width
      this.cssHeight = res[0].height
      this.applyDpr(canvas, ctx)
      this.canvas = canvas
      this.ctx = ctx
      this.drawState(this.currentState)  // 立即画一次
    })
},

applyDpr(canvas, ctx) {
  const dpr = wx.getSystemInfoSync().pixelRatio
  canvas.width = this.cssWidth * dpr    // 物理像素
  canvas.height = this.cssHeight * dpr
  ctx.scale(dpr, dpr)                   // 后续所有绘制按逻辑像素
}
```

**对比现有代码**（`pages/sandbox/sandbox.js:23-41`）：
- 现状用了 `res[0].width` 作为 css 尺寸（**OK**）
- 现状没用 `res[0].height` 局部变量，每次都重算（**可优化但 OK**）
- 现状立即 `drawScene()`（**OK**）

**改进点**：T1 推荐**保存 cssWidth/cssHeight**到 `this`，避免后续 `canvas.width / dpr` 的回算。

---

## 2. DPR 缩放详解（INV-4 合规）

### 2.1 为什么需要

- iPhone 11+ 屏幕 DPR=3，1 个 CSS 像素 = 3×3 物理像素
- 不缩放 = Canvas 内容在 Retina 屏**模糊**

### 2.2 正确顺序（不能颠倒）

```js
// 1. 先设置物理像素尺寸
canvas.width = cssW * dpr
canvas.height = cssH * dpr

// 2. 再 scale（注意：scale 会重置 transform，所以要在第一次绘制前）
ctx.scale(dpr, dpr)
```

**错误顺序**会导致内容偏移或被裁剪。

### 2.3 wxss 与 canvas.width 关系

| 维度 | 含义 | 单位 |
|---|---|---|
| wxss `width/height` | 显示尺寸 | 逻辑像素（CSS 像素） |
| `canvas.width/height` 属性 | 内部位图尺寸 | 物理像素（设备像素） |
| `wx.getSystemInfoSync().pixelRatio` | DPR | 无量纲倍数 |

关系：`canvas.width = wxss_width * dpr`

### 2.4 清除画布的注意事项

- `ctx.clearRect(0, 0, cssW, cssH)` 用**逻辑像素**（因为 scale 已应用）
- 不要写 `clearRect(0, 0, canvas.width, canvas.height)`（会用物理像素清出更大区域）

```js
clearCanvas() {
  this.ctx.clearRect(0, 0, this.cssWidth, this.cssHeight)
}
```

---

## 3. tweening 与 RAF 协同

### 3.1 设计模式（状态机解耦）

```
engine.next()                  ← 状态机产出
  ↓
targetState (immutable)        ← 下一个状态快照
  ↓
  ┌─ start tween ─┐
  │  RAF loop:    │
  │    alpha = clamp(elapsed / duration, 0, 1)
  │    current = lerp(current, target, ease(alpha))
  │    drawState(current)
  │  until alpha >= 1
  │  cancelAnimationFrame
  └────────────────┘
```

### 3.2 完整代码骨架（sandbox.js onStep / onReset 改造）

```js
// sandbox.js
Page({
  data: {
    problemId: '',
    problemTitle: '未命名题目',
    logs: []
  },

  // ─── 引擎实例（onReady 初始化） ──────────────────────
  engine: null,
  canvas: null,
  ctx: null,
  cssWidth: 0,
  cssHeight: 0,
  rafId: null,

  // ─── tween 状态（CurrentState 累积） ─────────────────
  currentState: null,     // 当前插值后的可视状态
  targetState: null,      // 目标状态
  tween: null,            // { fromState, toState, startTs, duration, pendingNext }

  // ─── 生命周期 ─────────────────────────────────────
  onLoad(options) {
    if (options && options.title) {
      this.setData({
        problemId: options.id || '',
        problemTitle: decodeURIComponent(options.title)
      })
      wx.setNavigationBarTitle({ title: decodeURIComponent(options.title) })
    }
  },

  onReady() {
    this.initCanvas()
  },

  onUnload() {
    // INV-5 / INV-12: 注销 RAF + 释放引用
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.canvas = null
    this.ctx = null
    this.tween = null
    this.engine = null
  },

  // ─── Canvas 初始化（见 §1） ──────────────────────
  initCanvas() { /* 见 §1.3 */ },

  applyDpr(canvas, ctx) { /* 见 §2.2 */ },

  // ─── 单步执行 ────────────────────────────────────
  onStep() {
    if (!this.engine) return
    if (this.tween) return             // 动画进行中不接受新步

    const nextState = this.engine.next()
    if (!nextState) {
      this.appendLog('// 推演完毕')
      return
    }
    this.appendLog(`[${this.engine.stepIndex}] ${nextState.log}`)

    // 启动 tween: 从 currentState 插值到 targetState
    this.tween = {
      fromState: this.currentState || nextState,  // 首次从初始开始
      toState: nextState,
      startTs: Date.now(),
      duration: 350   // ms
    }
    this.targetState = nextState
    this.startRaf()
  },

  onReset() {
    // 取消进行中的动画
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.tween = null
    this.targetState = null
    this.currentState = null
    this.setData({ logs: [] })
    if (this.engine) {
      this.engine.reset()
      const init = this.engine.getState()
      this.currentState = init
      this.drawState(init)
    }
  },

  // ─── RAF 循环（核心） ─────────────────────────────
  startRaf() {
    if (this.rafId) return
    const tick = () => {
      if (!this.tween) {
        this.rafId = null
        return
      }
      const { fromState, toState, startTs, duration } = this.tween
      const elapsed = Date.now() - startTs
      const alpha = Math.min(1, Math.max(0, elapsed / duration))
      const eased = easeOutCubic(alpha)

      // 插值坐标
      this.currentState = lerpState(fromState, toState, eased)
      this.drawState(this.currentState)

      if (alpha >= 1) {
        this.tween = null
        this.rafId = null
        return
      }
      this.rafId = requestAnimationFrame(tick)
    }
    this.rafId = requestAnimationFrame(tick)
  },

  // ─── 渲染入口 ────────────────────────────────────
  drawState(state) {
    const ctx = this.ctx
    if (!ctx || !state) return
    this.clearCanvas()
    this.drawGrid(ctx)
    this.drawEdges(ctx, state.edges)
    this.drawNodes(ctx, state.nodes)
    this.drawPointers(ctx, state.pointers, state.nodes)
  },

  clearCanvas() {
    this.ctx.clearRect(0, 0, this.cssWidth, this.cssHeight)
  },

  drawGrid(ctx) {
    ctx.save()
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.06)'  // 主色淡描边
    ctx.lineWidth = 1
    const step = 40
    for (let x = 0; x < this.cssWidth; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.cssHeight); ctx.stroke()
    }
    for (let y = 0; y < this.cssHeight; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.cssWidth, y); ctx.stroke()
    }
    ctx.restore()
  },

  drawNodes(ctx, nodes) {
    nodes.forEach(node => {
      const isHighlight = node.highlight
      ctx.beginPath()
      ctx.arc(node.x, node.y, 28, 0, Math.PI * 2)
      ctx.fillStyle = isHighlight ? '#0284C7' : '#0EA5E9'   // INV-1 规范色
      ctx.fill()
      ctx.lineWidth = isHighlight ? 4 : 2
      ctx.strokeStyle = '#FFFFFF'
      ctx.stroke()

      ctx.fillStyle = '#FFFFFF'
      ctx.font = '18px "Courier New", monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(node.label), node.x, node.y)
    })
  },

  drawEdges(ctx, edges) {
    // ... 根据 from/to 找坐标画线
  },

  drawPointers(ctx, pointers, nodes) {
    // ... 找节点坐标 + 偏移画标签
  },

  // ─── 日志追加 + 自动滚底 ─────────────────────────
  appendLog(text) {
    const ts = new Date().toLocaleTimeString('en-GB')
    this.setData({
      logs: [...this.data.logs, `[${ts}] ${text}`],
      lastLogId: `log-${this.data.logs.length}`  // 触发 scroll-into-view
    })
  }
})
```

### 3.3 关键原则

1. **不可变状态**：`fromState` / `toState` 不修改，`currentState` 每帧用 lerp 生成新对象
2. **单 RAF 链**：`startRaf` 内只 `requestAnimationFrame` 一次，由 `tick` 递归续帧
3. **alpha = clamp(elapsed / duration, 0, 1)**：避免首尾帧越界
4. **完成时注销**：`alpha >= 1` 后清 `rafId`、清 `tween`，**不依赖 onUnload 兜底**
5. **不接受并发步**：`onStep` 中 `if (this.tween) return`

---

## 4. 缓动函数公式（直接可复用）

### 4.1 easeOutCubic（推荐默认 — 起步快，落地缓）

```js
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}
// t=0 → 0, t=0.5 → 0.875, t=1 → 1
```

### 4.2 easeInOutQuad（两端慢、中间快 — 适合"指针大幅移动"）

```js
function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}
```

### 4.3 easeInOutCubic（更陡的 S 曲线 — 适合"指针/状态翻转"）

```js
function easeInOutCubic(t) {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2
}
```

### 4.4 linear（恒速 — 仅用于日志打字机或调试）

```js
const linear = t => t
```

### 4.5 状态插值函数

```js
function lerpState(from, to, alpha) {
  if (!from) return to
  if (alpha >= 1) return to

  // 节点坐标插值
  const nodes = to.nodes.map((target, i) => {
    const src = from.nodes[i]
    if (!src) return target
    return {
      ...target,
      x: src.x + (target.x - src.x) * alpha,
      y: src.y + (target.y - src.y) * alpha,
      highlight: target.highlight   // boolean 不插值
    }
  })

  // edges / pointers 在 LC-206 中由 target 提供（结构跳变）
  return {
    ...to,
    nodes
  }
}
```

> **说明**：`alpha` 应用了 `ease()` 之后的值，传入 lerp 即可。如果要"未缓动的线性 alpha + ease 后的值"分两层用，扩展为 `lerpState(from, to, linearT, easedT)`。

### 4.6 模块组织建议

新建 `pages/sandbox/engine/tween.js`：

```js
// pages/sandbox/engine/tween.js
export const easeOutCubic = t => 1 - Math.pow(1 - t, 3)
export const easeInOutQuad = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
export const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
export const linear = t => t

export function lerp(a, b, t) { return a + (b - a) * t }
export function lerpState(from, to, alpha) { /* ... */ }
```

> 注：微信小程序用 CommonJS，推荐：
```js
// pages/sandbox/engine/tween.js
const easeOutCubic = t => 1 - Math.pow(1 - t, 3)
// ... 导出用 module.exports
module.exports = { easeOutCubic, easeInOutQuad, easeInOutCubic, linear, lerp, lerpState }
```

---

## 5. scroll-view 自动滚底（INV-9 合规）

### 5.1 方案 A：scroll-into-view + 最后一行 id（推荐）

**wxml：**
```html
<scroll-view
  class="console-body"
  scroll-y
  scroll-into-view="{{lastLogId}}"
  scroll-with-animation="{{true}}"
  enhanced
  show-scrollbar="{{false}}"
>
  <text
    wx:for="{{logs}}"
    wx:key="index"
    id="log-{{index}}"
    class="console-line"
  >{{item}}</text>
  <text class="console-placeholder" wx:if="{{logs.length === 0}}">// 等待单步执行输出…</text>
</scroll-view>
```

**js：** 每次追加日志时更新 `lastLogId`：
```js
appendLog(text) {
  const ts = new Date().toLocaleTimeString('en-GB')
  const newLogs = [...this.data.logs, `[${ts}] ${text}`]
  this.setData({
    logs: newLogs,
    lastLogId: `log-${newLogs.length - 1}`  // 关键：指向最后一行 id
  })
}
```

**优点**：
- `scroll-with-animation` 自动平滑滚动
- 不需要查询 DOM / 不需要计算 scroll-top

**注意**：
- `enhanced` 是 scroll-view 增强特性，**iOS 14+ / Android 11+** 才支持
- 旧设备降级无动画，但功能正常

### 5.2 方案 B：scroll-top 数值

```html
<scroll-view
  class="console-body"
  scroll-y
  scroll-top="{{scrollTop}}"
  scroll-with-animation="{{true}}"
>
  <!-- logs -->
</scroll-view>
```

```js
appendLog(text) {
  // 估算日志总高度（每行 ~50rpx）
  this.setData({
    logs: [...this.data.logs, text],
    scrollTop: this.data.logs.length * 50
  })
}
```

**缺点**：需手动估算行高，**不推荐**

### 5.3 选用方案 A

- 不用估算
- 对动态字号、自适应屏宽更友好
- 与 WXML 数据驱动一致

### 5.4 当前代码对比

`pages/sandbox/sandbox.wxml:27-30`：
```html
<scroll-view class="console-body" scroll-y>
  <text class="console-line" wx:for="{{logs}}" wx:key="index">{{item}}</text>
  <text class="console-placeholder" wx:if="{{logs.length === 0}}">// 等待单步执行输出…</text>
</scroll-view>
```

**缺口**：
- 缺 `scroll-into-view` 绑定
- 缺 `id="log-{{index}}"`
- 缺 `scroll-with-animation`

**frontend-dev 需在 T4 中补这三处**。

---

## 6. onUnload 注销 RAF 正确模式（INV-5 / INV-12 合规）

### 6.1 标准模式

```js
onUnload() {
  // 1. 取消 RAF（如果存在）
  if (this.rafId) {
    cancelAnimationFrame(this.rafId)
    this.rafId = null
  }
  // 2. 清空 tween 状态
  this.tween = null
  // 3. 释放 canvas / ctx 引用
  this.canvas = null
  this.ctx = null
  // 4. 释放引擎
  this.engine = null
  // 5. 清 data（防止 iOS 缓存中显示旧值）
  this.setData({ logs: [], lastLogId: '' })
}
```

### 6.2 关键细节

1. **判空**：`if (this.rafId)` —— `requestAnimationFrame` 返回非 0 整数；用 truthy 检查即可
2. **置 null**：`this.rafId = null` —— 防止二次 cancel 报错（虽然 RAF 不会报错，但好习惯）
3. **tween 清空**：tween 中的 `toState` 可能引用了 nodes 对象数组，**主动断开引用**可让 GC 及时回收
4. **canvas / ctx 释放**：在 iOS 上不释放可能导致**内存泄漏**（WeakMap 不保证及时回收）

### 6.3 onHide 是否也要注销？

**不注销**。原因：
- 微信小程序切后台会**自动暂停 RAF**（与浏览器一致）
- 回前台后用户期望动画继续

**但需要保存当前进度**：
```js
onHide() {
  // 可选：暂停逻辑（如果引擎有"自动步进"）
  // 此项目 V1 无自动步进，留空
}
```

### 6.4 现有代码缺口

`pages/sandbox/sandbox.js` **没有** `onUnload` 钩子 —— **T4 必加**。

---

## 7. 完整代码骨架（frontend-dev 可直接 copy-paste）

### 7.1 pages/sandbox/engine/tween.js（新增）

```js
// pages/sandbox/engine/tween.js
// 缓动函数 + 状态插值工具
// 配套 sandbox.js 使用

const easeOutCubic = t => 1 - Math.pow(1 - t, 3)
const easeInOutQuad = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
const linear = t => t

const lerp = (a, b, t) => a + (b - a) * t

// 状态插值：当前帧的可视状态
// from: 上一帧 currentState; to: 目标状态 (engine.next() 的输出)
// alpha: 已经过 ease 函数处理，0..1
function lerpState(from, to, alpha) {
  if (!from) return to
  if (alpha >= 1) return to

  const nodes = to.nodes.map((target, i) => {
    const src = from.nodes[i]
    if (!src) return target
    return {
      ...target,
      x: lerp(src.x, target.x, alpha),
      y: lerp(src.y, target.y, alpha),
      highlight: target.highlight
    }
  })

  return {
    ...to,
    nodes
  }
}

module.exports = {
  easeOutCubic, easeInOutQuad, easeInOutCubic, linear,
  lerp, lerpState
}
```

### 7.2 pages/sandbox/sandbox.js 完整骨架（含引擎占位）

```js
// pages/sandbox/sandbox.js
const tween = require('./engine/tween.js')

// ─── LC-206 状态机占位（实际 T3 替换） ───────────
function createLC206Engine() {
  let stepIndex = 0
  const totalSteps = 5
  const nodes = [
    { id: 'n0', label: 1, x: 80,  y: 200, role: 'data',    highlight: false },
    { id: 'n1', label: 2, x: 200, y: 200, role: 'data',    highlight: false },
    { id: 'n2', label: 3, x: 320, y: 200, role: 'data',    highlight: false },
    { id: 'n3', label: 4, x: 440, y: 200, role: 'data',    highlight: false }
  ]
  const pointers = {}
  const edges = []
  return {
    get stepIndex() { return stepIndex },
    reset() { stepIndex = 0; /* reset */ },
    getState() { return { stepIndex, totalSteps, log: '', nodes, edges, pointers } },
    next() {
      if (stepIndex >= totalSteps) return null
      // T3 真实实现替换此处
      stepIndex++
      return this.getState()
    }
  }
}

Page({
  data: {
    problemId: '',
    problemTitle: '未命名题目',
    logs: [],
    lastLogId: ''
  },

  engine: null,
  canvas: null,
  ctx: null,
  cssWidth: 0,
  cssHeight: 0,
  rafId: null,
  tween: null,
  currentState: null,

  onLoad(options) {
    if (options && options.title) {
      this.setData({
        problemId: options.id || '',
        problemTitle: decodeURIComponent(options.title)
      })
      wx.setNavigationBarTitle({ title: decodeURIComponent(options.title) })
    }
  },

  onReady() {
    this.engine = createLC206Engine()
    this.currentState = this.engine.getState()
    this.initCanvas()
  },

  onUnload() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.tween = null
    this.canvas = null
    this.ctx = null
    this.engine = null
    this.setData({ logs: [], lastLogId: '' })
  },

  initCanvas() {
    const query = wx.createSelectorQuery()
    query.select('#nodeCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getSystemInfoSync().pixelRatio
        this.cssWidth = res[0].width
        this.cssHeight = res[0].height
        canvas.width = this.cssWidth * dpr
        canvas.height = this.cssHeight * dpr
        ctx.scale(dpr, dpr)
        this.canvas = canvas
        this.ctx = ctx
        this.drawState(this.currentState)
      })
  },

  onStep() {
    if (!this.engine) return
    if (this.tween) return  // 动画进行中忽略

    const next = this.engine.next()
    if (!next) {
      this.appendLog('// 推演完毕')
      return
    }
    this.appendLog(next.log || `[${this.engine.stepIndex}]`)

    this.tween = {
      fromState: this.currentState,
      toState: next,
      startTs: Date.now(),
      duration: 350
    }
    this.startRaf()
  },

  onReset() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.tween = null
    if (this.engine) {
      this.engine.reset()
      this.currentState = this.engine.getState()
      this.drawState(this.currentState)
    }
    this.setData({ logs: [], lastLogId: '' })
  },

  startRaf() {
    if (this.rafId) return
    const tick = () => {
      if (!this.tween) { this.rafId = null; return }
      const { fromState, toState, startTs, duration } = this.tween
      const elapsed = Date.now() - startTs
      const alpha = Math.min(1, Math.max(0, elapsed / duration))
      const eased = tween.easeOutCubic(alpha)
      this.currentState = tween.lerpState(fromState, toState, eased)
      this.drawState(this.currentState)
      if (alpha >= 1) {
        this.tween = null
        this.rafId = null
        return
      }
      this.rafId = requestAnimationFrame(tick)
    }
    this.rafId = requestAnimationFrame(tick)
  },

  drawState(state) {
    if (!this.ctx || !state) return
    this.ctx.clearRect(0, 0, this.cssWidth, this.cssHeight)
    this.drawGrid()
    this.drawEdges(state.edges, state.nodes)
    this.drawNodes(state.nodes)
    this.drawPointers(state.pointers, state.nodes)
  },

  drawGrid() {
    const ctx = this.ctx
    ctx.save()
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.06)'
    ctx.lineWidth = 1
    const step = 40
    for (let x = 0; x < this.cssWidth; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.cssHeight); ctx.stroke()
    }
    for (let y = 0; y < this.cssHeight; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.cssWidth, y); ctx.stroke()
    }
    ctx.restore()
  },

  drawNodes(nodes) {
    const ctx = this.ctx
    nodes.forEach(node => {
      ctx.beginPath()
      ctx.arc(node.x, node.y, 28, 0, Math.PI * 2)
      ctx.fillStyle = node.highlight ? '#0284C7' : '#0EA5E9'
      ctx.fill()
      ctx.lineWidth = node.highlight ? 4 : 2
      ctx.strokeStyle = '#FFFFFF'
      ctx.stroke()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '18px "Courier New", monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(node.label), node.x, node.y)
    })
  },

  drawEdges(edges, nodes) {
    const ctx = this.ctx
    const lookup = Object.fromEntries(nodes.map(n => [n.id, n]))
    edges.forEach(edge => {
      const from = edge.from ? lookup[edge.from] : null
      const to = edge.to ? lookup[edge.to] : null
      if (!from || !to) return
      ctx.save()
      ctx.strokeStyle = edge.animated ? '#0EA5E9' : '#CBD5E1'
      ctx.lineWidth = edge.animated ? 3 : 2
      ctx.setLineDash(edge.type === 'reverse' ? [6, 4] : [])
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
      ctx.restore()
    })
  },

  drawPointers(pointers, nodes) {
    const ctx = this.ctx
    const lookup = Object.fromEntries(nodes.map(n => [n.id, n]))
    Object.entries(pointers).forEach(([name, id]) => {
      const node = lookup[id]
      if (!node) return
      ctx.save()
      ctx.fillStyle = '#0284C7'
      ctx.font = 'bold 16px "Courier New", monospace'
      ctx.textAlign = 'center'
      ctx.fillText(name, node.x, node.y - 44)
      ctx.restore()
    })
  },

  appendLog(text) {
    const ts = new Date().toLocaleTimeString('en-GB')
    const newLogs = [...this.data.logs, `[${ts}] ${text}`]
    this.setData({
      logs: newLogs,
      lastLogId: `log-${newLogs.length - 1}`
    })
  }
})
```

### 7.3 pages/sandbox/sandbox.wxml 改造要点

```html
<scroll-view
  class="console-body"
  scroll-y
  scroll-into-view="{{lastLogId}}"
  scroll-with-animation="{{true}}"
  enhanced
  show-scrollbar="{{false}}"
>
  <text
    wx:for="{{logs}}"
    wx:key="index"
    id="log-{{index}}"
    class="console-line"
  >{{item}}</text>
  <text class="console-placeholder" wx:if="{{logs.length === 0}}">// 等待单步执行输出…</text>
</scroll-view>
```

**对比现状**（`pages/sandbox/sandbox.wxml:27-30`）：
- 缺 `scroll-into-view="{{lastLogId}}"`
- 缺 `scroll-with-animation="{{true}}"`
- 缺 `id="log-{{index}}"`
- 缺 `enhanced` / `show-scrollbar`

---

## 8. 现有可复用 vs 需替换

### 8.1 现有可复用

| 来源 | 内容 | 用法 |
|---|---|---|
| `sandbox.js:23-41` | `initCanvas` 框架 | 升级为缓存 cssWidth/cssHeight |
| `sandbox.js:63-81` | `drawGrid` 算法 | 仅改 strokeStyle 颜色 |
| `sandbox.js:83-97` | `drawNode` 算法 | 重构为接受 state.node 对象 |

### 8.2 现有需替换

| 位置 | 问题 | 应替换为 |
|---|---|---|
| `sandbox.js:43-61` `drawScene` | 写死两个圆 + 一条线 | `drawState(state)`，接受引擎快照 |
| `sandbox.js:99-104` `onStep` | 仅追加日志 | 见 §7.2 onStep |
| `sandbox.js:106-109` `onReset` | 仅清日志 | 见 §7.2 onReset |
| `sandbox.js:55,59,60,65,89,92` 硬编码 `#38BDF8` / `#22C55E` | 暗黑配色 | INV-1 规范色 `#0EA5E9` / `#0284C7` |

### 8.3 现有缺口

| 缺口 | 原因 | 需补 |
|---|---|---|
| 无 onUnload | 现有仅画静态 demo | 必加 cancelAnimationFrame |
| 无 RAF 链 | 现有直接同步画 | 必加 startRaf + tick |
| 无 tween 状态 | 现有跳变 | 必加 tween = { fromState, toState, startTs, duration } |
| 无 DPR 缓存 | 每次重算 `canvas.width / dpr` | 必加 cssWidth/cssHeight 实例属性 |
| scroll-view 无自动滚底 | INV-9 违反 | 必加 scroll-into-view + id |

---

## 9. INV 对应关系

| INV | 要求 | 骨架中的实现 |
|---|---|---|
| **INV-4** | DPR 缩放在 onReady | `applyDpr` 在 `initCanvas` exec 回调中调用 |
| **INV-5** | RAF 必须在 onUnload 注销 | `onUnload` 中 `cancelAnimationFrame + rafId = null` |
| **INV-6** | 单步响应 < 100ms | 引擎 `next()` 纯函数 + 立即启动 RAF，无 await |
| **INV-9** | scroll-view 自动滚底 | `scroll-into-view` + 末行 `id="log-{{index}}"` |
| **INV-12** | 沙盒返回时销毁 Canvas + RAF | `onUnload` 全部清空（canvas/ctx/rafId/tween/engine） |

---

## 10. 风险点

1. **RAF 兼容性**：iOS 12 及以下有 RAF 节流问题，**V1 不考虑**（目标用户 iOS 14+）
2. **requestAnimationFrame 不支持传参**：`requestAnimationFrame(tick, arg)` 的第二参数被忽略；用闭包变量即可
3. **enhanced scroll-view** 在低端 Android 上偶尔滚动卡顿；T1 默认开启，T4 实测后看是否需要 fallback
4. **DPR=2.5/3 的平板**（如 iPad mini）线条粗细可能不一致；`lineWidth` 已用逻辑像素，scale 后会按物理像素渲染，**OK**
5. **tween 中 fromState 在 alpha>=1 后不再引用**，但 nodes 数组中的对象可能被其他引用持有（log 文本等）；V1 无内存压力，标记到 CLAUDE.md Known Pitfalls
6. **引擎未实现**（T3 范围）：本骨架用占位 `createLC206Engine`，T3 替换为真实状态机

---

## 11. 给 frontend-dev 的使用顺序

1. **T1 主题重构完成后**，T4 开始时：
   - 把 `pages/sandbox/engine/tween.js` 新建（copy §7.1）
   - 替换 `pages/sandbox/sandbox.js`（copy §7.2）
   - 改造 `pages/sandbox/sandbox.wxml`（按 §7.3）
2. **T3 完成前**：引擎是占位 `createLC206Engine`，可手动点单步看 RAF 动画（看到的是"无变化"因为状态机是占位）
3. **T3 完成后**：把 `createLC206Engine` 替换为真实 `stepMachine`，形状符合 `api-contracts.md §2`
4. **INV-4/5/9/12 自检**：reviewer 会按 invariants.md 校对

---

## 12. 概念速查

| 术语 | 含义 |
|---|---|
| DPR (devicePixelRatio) | 设备像素比，1 CSS px = N 物理 px |
| RAF (requestAnimationFrame) | 浏览器/小程序的"下一帧"回调，每帧 16.7ms (60Hz) |
| ease (缓动) | 非线性插值函数，控制动画"先快后慢"或"先慢后快" |
| lerp (linear interpolation) | 线性插值 `a + (b-a)*t`，t∈[0,1] |
| alpha (动画进度) | `clamp(elapsed / duration, 0, 1)` |
| 不可变快照 (immutable snapshot) | 状态机返回新对象，UI 视为只读 |
| `scroll-into-view` | scroll-view 的"滚动到某元素"属性 |
| `scroll-with-animation` | 滚动时是否平滑动画 |
