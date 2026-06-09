// utils/draw.js
// 共享 Canvas 2D 绘制原语：free-demo 与 sandbox 都从这里 import（单一来源）
// 原方法来自 pages/free-demo/free-demo.js，去掉 this 依赖 → 纯函数（除 GRID 需要 width/height）
//
// 设计约定：
//   - 坐标系：逻辑坐标（CSS 像素），DPR 缩放由调用方在 onReady 里 ctx.scale 一次完成
//   - 颜色：硬编码 INV-1 规范色（free-demo 与 sandbox 共用）
//   - 签名：尽量保持与 free-demo 原方法一致；只把 this.xxx 改成参数传入

// ─── 规范色（INV-1） ──────────────────────────────────
export const COLOR = {
  nodeFill:    '#0EA5E9',  // 浅蓝主色
  nodeFillHi:  '#0284C7',  // 高亮（更深的蓝）
  nodeFillDum: '#CBD5E1',  // 虚拟头节点灰
  nodeStroke:  '#FFFFFF',  // 节点描边白
  text:        '#FFFFFF',  // 节点文字白
  textDum:     '#475569',  // 虚拟头节点文字
  textMuted:   '#94A3B8',
  edge:        '#94A3B8',  // 边/箭头灰
  pointer:     '#0284C7',  // 默认指针蓝
  grid:        '#E2E8F0',  // 网格线
  nullMark:    '#64748B',  // null 文字
  badgeFill:   '#FFFFFF'
}

// ─── 几何常量 ──────────────────────────────────────
export const R = 26          // 节点半径
export const GRID_STEP = 40  // 网格步长

// ─── 背景网格 ──────────────────────────────────────
export function drawGrid(ctx, width, height) {
  ctx.strokeStyle = COLOR.grid
  ctx.lineWidth = 1
  for (let x = 0; x <= width; x += GRID_STEP) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke()
  }
  for (let y = 0; y <= height; y += GRID_STEP) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
  }
}

// ─── 节点圆 + 文字 ──────────────────────────────────
export function drawNode(ctx, x, y, r, fill, textFill, label) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = COLOR.nodeStroke
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = textFill
  ctx.font = 'bold 14px -apple-system, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(label), x, y)
}

// ─── Bezier 平滑箭头（free-demo 原版） ─────────────
export function drawSmoothArrow(ctx, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < 1) return
  const ux = dx / len, uy = dy / len
  const sx = x1 + ux * R, sy = y1 + uy * R
  const ex = x2 - ux * R, ey = y2 - uy * R
  const perpX = -uy, perpY = ux
  const curveAmount = Math.min(18, len * 0.12)
  const cpx = (sx + ex) / 2 + perpX * curveAmount
  const cpy = (sy + ey) / 2 + perpY * curveAmount
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.quadraticCurveTo(cpx, cpy, ex, ey)
  ctx.lineCap = 'round'
  ctx.lineWidth = 2.5
  ctx.strokeStyle = COLOR.edge
  ctx.stroke()
  const tangX = ex - cpx, tangY = ey - cpy
  const ang = Math.atan2(tangY, tangX)
  const ah = 10
  ctx.beginPath()
  ctx.moveTo(ex, ey)
  ctx.lineTo(ex - ah * Math.cos(ang - Math.PI/6), ey - ah * Math.sin(ang - Math.PI/6))
  ctx.lineTo(ex - ah * Math.cos(ang + Math.PI/6), ey - ah * Math.sin(ang + Math.PI/6))
  ctx.closePath()
  ctx.fillStyle = COLOR.edge
  ctx.fill()
}

// ─── null 端点（短横 + × + null 文字） ─────────────
export function drawNullStub(ctx, x, y) {
  const sx = x + R + 4, sy = y
  const ex = x + R + 32, ey = y
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.lineTo(ex, ey)
  ctx.lineCap = 'round'
  ctx.lineWidth = 2.5
  ctx.strokeStyle = COLOR.edge
  ctx.stroke()
  ctx.font = 'bold 16px -apple-system, system-ui, sans-serif'
  ctx.fillStyle = COLOR.nullMark
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText('×', ex + 6, ey)
  ctx.font = '11px -apple-system, system-ui, sans-serif'
  ctx.fillText('null', ex + 22, ey)
}

// ─── 指针圆 chip（连线 + 圆 + 变量名） ────────────
export function drawPointer(ctx, x, y, name, stackIdx, color, editing, isPointerEditMode) {
  const px = x, py = y - R - 20 - (stackIdx || 0) * 36
  ctx.beginPath()
  ctx.moveTo(px, py + 14)
  ctx.lineTo(px, y - R)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(px, py, 14, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  if (editing) {
    ctx.beginPath()
    ctx.arc(px, py, 19, 0, Math.PI * 2)
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.setLineDash([4, 3])
    ctx.stroke()
    ctx.setLineDash([])
  } else if (isPointerEditMode) {
    ctx.beginPath()
    ctx.arc(px, py, 17, 0, Math.PI * 2)
    ctx.strokeStyle = color
    ctx.lineWidth = 1.5
    ctx.globalAlpha = 0.5
    ctx.setLineDash([3, 4])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }
  ctx.fillStyle = COLOR.text
  ctx.font = 'bold 9px -apple-system, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(name, px, py)
}

// ─── 选中/高亮环 ──────────────────────────────────
export function drawRing(ctx, x, y, r, color) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.strokeStyle = color || COLOR.pointer
  ctx.lineWidth = 2.5
  ctx.setLineDash([5, 4])
  ctx.stroke()
  ctx.setLineDash([])
}

// ─── 链表节点横向均匀铺开（free-demo _relayoutList 移植） ──
export function relayoutListNodes(nodes, cssWidth, cssHeight) {
  relayoutListNodesAtY(nodes, cssWidth, cssHeight * 0.5)
}

// ─── 链表节点横向均匀铺开（指定 y） ──
export function relayoutListNodesAtY(nodes, cssWidth, y) {
  const count = nodes.length
  if (count === 0) return
  const padding = R + 24
  const usable = count > 1 ? cssWidth - 2 * padding : cssWidth
  const step = count > 1 ? usable / (count - 1) : 0
  nodes.forEach((n, i) => {
    n.x = count > 1 ? padding + i * step : cssWidth / 2
    n.y = y
  })
}

// ─── 几何常量（栈/堆） ──────────────────────────────
export const STACK_TOP_Y = 60
export const STACK_BOTTOM_MARGIN = 20
export const STACK_ITEM_PADDING = 4
export const STACK_ITEM_STEP = 60   // 2R + 8
export const STACK_HALF_W = 38

// ─── 栈容器顶部 / 底部 y（CSS 坐标） ────────────────
export function stackContainerTopY() { return STACK_TOP_Y }
export function stackContainerBottomY(cssHeight) { return cssHeight - STACK_BOTTOM_MARGIN }
export function stackItemTopY() { return STACK_TOP_Y + R + STACK_ITEM_PADDING }
export function stackItemBottomY(cssHeight) { return cssHeight - STACK_BOTTOM_MARGIN - R - STACK_ITEM_PADDING }

// 栈自适应步长：栈满时压缩 item 间距避免溢出
export function stackStep(topIndex, cssHeight) {
  const minStep = 2 * R + 2
  const ideal = STACK_ITEM_STEP
  if (topIndex <= 0) return ideal
  const maxSpan = stackItemBottomY(cssHeight) - stackItemTopY()
  if (maxSpan >= topIndex * ideal) return ideal
  return Math.max(maxSpan / topIndex, minStep)
}

// ─── 栈：U 形容器（free-demo _drawContainer 移植） ───
export function drawStackContainer(ctx, cssWidth, cssHeight) {
  const topY = stackContainerTopY()
  const bottomY = stackContainerBottomY(cssHeight)
  const halfW = STACK_HALF_W
  const lipDepth = 10
  const cornerR = 6
  const cx = cssWidth / 2
  ctx.strokeStyle = COLOR.edge
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - halfW, topY)
  ctx.lineTo(cx - halfW, bottomY - cornerR)
  ctx.arcTo(cx - halfW, bottomY, cx - halfW + cornerR, bottomY, cornerR)
  ctx.lineTo(cx + halfW - cornerR, bottomY)
  ctx.arcTo(cx + halfW, bottomY, cx + halfW, bottomY - cornerR, cornerR)
  ctx.lineTo(cx + halfW, topY)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx - halfW, topY)
  ctx.lineTo(cx - halfW + lipDepth, topY)
  ctx.moveTo(cx + halfW, topY)
  ctx.lineTo(cx + halfW - lipDepth, topY)
  ctx.stroke()
}

// ─── 栈：TOP 指示器（向下箭头 + TOP 文字） ──────────
export function drawTopIndicator(ctx, x, y) {
  const tipY = y - R - 8
  const tailY = tipY - 32
  ctx.beginPath()
  ctx.moveTo(x, tailY)
  ctx.lineTo(x, tipY)
  ctx.strokeStyle = COLOR.nodeFillHi
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.stroke()
  const ah = 9
  ctx.beginPath()
  ctx.moveTo(x - ah, tipY - ah)
  ctx.lineTo(x + ah, tipY - ah)
  ctx.lineTo(x, tipY)
  ctx.closePath()
  ctx.fillStyle = COLOR.nodeFillHi
  ctx.fill()
  ctx.font = 'bold 11px -apple-system, system-ui, sans-serif'
  ctx.fillStyle = COLOR.nodeFillHi
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('TOP', x, tailY - 12)
}

// ─── 栈布局：items 垂直均匀铺（bottom 起步，top 在最上） ───
export function relayoutStackItems(items, cssWidth, cssHeight) {
  if (!items || items.length === 0) return
  const cx = cssWidth / 2
  const itemBottomY = stackItemBottomY(cssHeight)
  const step = stackStep(items.length - 1, cssHeight)
  items.forEach((it, i) => {
    it.x = cx
    it.y = itemBottomY - i * step
  })
}

// ─── 堆容器：水平胶囊（free-demo U 容器简化版） ─────
// 堆元素横向铺开，X_STEP 控制间距；每个 item 是普通圆节点
export function drawHeapContainer(ctx, x1, y1, x2, y2) {
  const cornerR = 6
  const lipDepth = 10
  ctx.strokeStyle = COLOR.edge
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1, y2 - cornerR)
  ctx.arcTo(x1, y2, x1 + cornerR, y2, cornerR)
  ctx.lineTo(x2 - cornerR, y2)
  ctx.arcTo(x2, y2, x2, y2 - cornerR, cornerR)
  ctx.lineTo(x2, y1)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1 + lipDepth, y1)
  ctx.moveTo(x2, y1)
  ctx.lineTo(x2 - lipDepth, y1)
  ctx.stroke()
}

// ─── 堆布局：items 水平均匀铺，居中在 y 行 ─────────
export const HEAP_ITEM_STEP = 70
export function relayoutHeapItems(items, cx, y) {
  if (!items || items.length === 0) return
  const step = HEAP_ITEM_STEP
  const startX = cx - ((items.length - 1) * step) / 2
  items.forEach((it, i) => {
    it.x = startX + i * step
    it.y = y
  })
}

// ─── 列表标签（在画布左上区域标记 listId 如 "list1"） ───
export function drawListLabel(ctx, text, x, y) {
  ctx.font = 'bold 11px -apple-system, system-ui, sans-serif'
  const padX = 8, padY = 4
  const textW = ctx.measureText(text).width
  const w = textW + padX * 2
  const h = 20
  ctx.fillStyle = COLOR.badgeFill
  ctx.strokeStyle = COLOR.edge
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = COLOR.textMuted
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x + w / 2, y + h / 2)
}

// ─── 区域标题（在区域上方居中） ──────────────────────
export function drawRegionTitle(ctx, text, cx, y) {
  ctx.font = 'bold 12px -apple-system, system-ui, sans-serif'
  ctx.fillStyle = COLOR.textMuted
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, cx, y)
}

// ─── 边交叉消除（2-opt 贪心） ────────────────────────
// 接受 state，in-place 调整 nodes[i].x / nodes[j].x 直到交叉数不再下降
// 不改 nodes[i].y（行由 listId 决定，不动）；不改 edges 引用关系
// 调用时机：sandbox._applyLayout 末尾（首帧 / 重置触发）+ onStep
// 算法复杂度：O(N²·E²·iter)，N=节点数、E=边数，N≤10 E≤10 完全够用
//
// maxSwaps?: number  // 本次调用最多 swap 几次。LC-21 头结点交换场景下，
//                     // cross-row 边只能通过大位移 swap 消除（300+ 像素），
//                     // 单次 onStep 内限 2-3 个 swap 既能让 2-opt 跑起来、
//                     // 给出可见的"无交叉化"动画，又不至于把节点位置完全打乱
//                     // 一次 onStep 一次 applyLayout 都不够时，用户可继续点下一步，
//                     // 每步最多再消 2-3 个交叉，最终无交叉化收敛
//
// 节点不重合约束：同行（y 相同）的两个节点不能落在同一 x（视觉重叠）。
// 跨行（y 不同）同 x 允许（多链表节点垂直对齐是合法布局）。
// 约束检查点：候选 swap 提交前；若 i/j 任一新 x 与同 y 的其他节点 x 冲突，回退 swap。

function ccw(ax, ay, bx, by, cx, cy) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
}

function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  // 严格相交：端点共线或共享端点不算
  const d1 = ccw(cx, cy, dx, dy, ax, ay)
  const d2 = ccw(cx, cy, dx, dy, bx, by)
  const d3 = ccw(ax, ay, bx, by, cx, cy)
  const d4 = ccw(ax, ay, bx, by, dx, dy)
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
      ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true
  return false
}

function countCrossings(nodes, edgeList) {
  // 边端点都用 (x, y) 而非 (id) 引用，避免被 resolveCrossings 中途改 x 影响计算
  const segs = []
  for (const e of edgeList) {
    if (e.to == null) continue
    const a = nodes.find(n => n.id === e.from)
    const b = nodes.find(n => n.id === e.to)
    if (!a || !b) continue
    segs.push([a, b])
  }
  let cnt = 0
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      const [a, b] = segs[i]
      const [c, d] = segs[j]
      if (segmentsIntersect(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y)) cnt++
    }
  }
  return cnt
}

// 检查 swap (i, j) 提交后，是否会与同 y 行的其他节点产生 x 冲突
// 只看 i / j 两个被移动的节点；其他节点 x 不变
// 容差 0.5：节点半径 26 远大于此，浮点坐标差异 < 0.5 视觉上完全重叠
function swapCausesCoincidence(nodes, i, j, iNewX, jNewX) {
  const COINCIDE_EPS = 0.5
  const ni = nodes[i], nj = nodes[j]
  for (let k = 0; k < nodes.length; k++) {
    if (k === i || k === j) continue
    const nk = nodes[k]
    // i 的新 x 撞到 k：要求 i 和 k 同 y，且 |iNewX - k.x| < EPS
    if (ni.y === nk.y && Math.abs(iNewX - nk.x) < COINCIDE_EPS) return true
    // j 的新 x 撞到 k：要求 j 和 k 同 y，且 |jNewX - k.x| < EPS
    if (nj.y === nk.y && Math.abs(jNewX - nk.x) < COINCIDE_EPS) return true
  }
  return false
}

// 公开 API：检查整个 state 中是否存在同行同 x 节点对
// 返回 [id1, id2] 或 null
// 容差：节点半径 26 >> 0.5，整数 n.x 与 227.33 应视为同 x（视觉重叠）
export function hasSameRowCoincidence(state) {
  if (!state || !state.nodes) return null
  const COINCIDE_EPS = 0.5
  const seen = []  // [{x, y, id}]
  for (const n of state.nodes) {
    for (const s of seen) {
      if (s.y === n.y && Math.abs(s.x - n.x) < COINCIDE_EPS) return [s.id, n.id]
    }
    seen.push({ x: n.x, y: n.y, id: n.id })
  }
  return null
}

// 公开 API：拖动时找目标节点在当前 y 行的最近空闲 x
// draggingId: 正在拖动的节点 id
// targetX: 期望 x（来自触摸坐标）
// 返回：可放置的 x（targetX 空闲则返回 targetX；否则返回左右最近的不撞同 listId 节点的 x）
// minX/maxX: 可选边界（画布 padding），超界也当作不空闲
//
// 同 y 判断：按 listId 找"同行节点"（节点 listId 不随拖动改变）。
// 旧版用 n.y === drag.y 严格相等，n0 拖动时手指 y 抖 5-10px 会让 yNow
// 偏离 listId 的标准 y（如 141 → 131），occupied 收不到同 listId 节点，
// 用户拖到 360 时以为"不撞"实际应该撞 n3。改用 listId 等价
export function findNearestFreeX(state, draggingId, targetX, minX, maxX) {
  if (!state || !state.nodes) return targetX
  const drag = state.nodes.find(n => n.id === draggingId)
  if (!drag) return targetX
  const dragListId = drag.listId
  // 同 listId 的所有节点 x 列表（浮点，不做哈希键）
  // 占用判定用容差 COINCIDE_EPS：节点半径 26 远大于 0.5，整数 targetX 与 227.33
  // 的 n3.x 也应视为同 x（视觉上完全重叠）。Set.has 对浮点严格相等失败，
  // 会让 227.33 的节点被绕过 → 用户拖到 227 时以为"不撞"实际应撞 n3
  const COINCIDE_EPS = 0.5
  const occupiedXs = []
  for (const n of state.nodes) {
    if (n.id === draggingId) continue
    // 同 listId 视为同行（listId 是节点归属行的元数据，不随拖动 y 抖动改变）
    if (dragListId == null ? n.listId == null : n.listId === dragListId) {
      occupiedXs.push(n.x)
    }
  }
  const isOccupied = (x) => occupiedXs.some(ox => Math.abs(ox - x) < COINCIDE_EPS)
  const inBounds = (x) => (minX == null || x >= minX) && (maxX == null || x <= maxX)
  // 边界保护：先把 targetX 钳到 [minX, maxX] 内再扫
  //（用户把节点拖到画布外 → 应吸附到边界附近，不是 fallback 留在画布外）
  const lo = minX == null ? -Infinity : minX
  const hi = maxX == null ? Infinity : maxX
  const clampedTarget = Math.max(lo, Math.min(hi, targetX))
  // 先试 targetX（钳后）
  if (!isOccupied(clampedTarget) && inBounds(clampedTarget)) return clampedTarget
  // 左右交替扫：step 1, 2, 3, ... 优先靠近 targetX
  let step = 1
  // 防御性：循环上限 1000 步避免死循环（极端密集场景）
  for (let i = 0; i < 1000; i++) {
    const left = clampedTarget - step
    const right = clampedTarget + step
    if (inBounds(left) && !isOccupied(left)) return left
    if (inBounds(right) && !isOccupied(right)) return right
    step++
  }
  return clampedTarget  // fallback（已钳到边界内）
}

export function resolveCrossings(state, maxIter, maxSwaps) {
  if (!state || !state.nodes || state.nodes.length < 3) {
    return { changed: false, crossings: 0, swaps: [] }
  }
  const nodes = state.nodes
  const edgeList = state.edges || []
  if (edgeList.length < 2) return { changed: false, crossings: 0, swaps: [] }
  const iters = maxIter || 3
  const swapBudget = maxSwaps || Infinity
  const swaps = []  // [{aId, bId, aFromX, aToX, bFromX, bToX}, ...]
  let totalImproved = false
  for (let iter = 0; iter < iters; iter++) {
    let improved = false
    const before = countCrossings(nodes, edgeList)
    outer: for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (swaps.length >= swapBudget) break outer
        const ni = nodes[i], nj = nodes[j]
        const ti = ni.x, tj = nj.x
        // 预检：候选 swap 是否会让 i/j 撞到同 y 行的其他节点？
        // 跨行（i.y !== nj.y）允许同 x；同行同 x 也算撞（同 x 即撞）
        if (swapCausesCoincidence(nodes, i, j, tj, ti)) continue
        ni.x = tj
        nj.x = ti
        const after = countCrossings(nodes, edgeList)
        if (after < before) {
          improved = true
          totalImproved = true
          // 记录成功的交换，调用方用此启动过渡动画
          swaps.push({ aId: ni.id, bId: nj.id, aFromX: ti, aToX: tj, bFromX: tj, bToX: ti })
        } else {
          ni.x = ti
          nj.x = tj
        }
      }
    }
    if (!improved) break
  }
  return { changed: totalImproved, crossings: countCrossings(nodes, edgeList), swaps }
}
