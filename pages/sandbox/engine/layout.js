// pages/sandbox/engine/layout.js
// 新版 sandbox 布局控制：逻辑拓扑与用户拖拽位置分离。

import { R } from '../../../utils/draw.js'

const PAD = R + 24
const SAFE_GAP = R * 2 + 3

function groupNodes(nodes) {
  const map = {}
  ;(nodes || []).forEach((n) => {
    const key = n.listId || 'main'
    if (!map[key]) map[key] = []
    map[key].push(n)
  })
  return map
}

function edgeMap(edges) {
  const next = {}
  const incoming = {}
  ;(edges || []).forEach((e) => {
    if (!e || !e.from) return
    next[e.from] = e.to == null ? null : e.to
    if (e.to != null) incoming[e.to] = true
  })
  return { next, incoming }
}

function orderByTopology(items, edges) {
  const ids = items.map((n) => n.id)
  const idSet = {}
  ids.forEach((id) => { idSet[id] = true })
  const maps = edgeMap(edges)
  let head = items.find((n) => n.role === 'dummy')
  if (!head) head = items.find((n) => !maps.incoming[n.id])
  const ordered = []
  const used = {}
  let cur = head && head.id
  while (cur && idSet[cur] && !used[cur]) {
    const node = items.find((n) => n.id === cur)
    if (!node) break
    ordered.push(node)
    used[cur] = true
    cur = maps.next[cur]
  }
  items.forEach((n) => { if (!used[n.id]) ordered.push(n) })
  return ordered
}

function laneIdsFor(state) {
  const ids = []
  ;(state.regions || []).forEach((r) => { if (r.listId && ids.indexOf(r.listId) < 0) ids.push(r.listId) })
  ;(state.nodes || []).forEach((n) => {
    const id = n.listId || 'main'
    if (ids.indexOf(id) < 0) ids.push(id)
  })
  return ids
}

function computeGeometry(state, width, height) {
  const stackW = state.hasStack ? Math.max(104, width * 0.24) : 0
  const listRight = state.hasStack ? width - stackW - 18 : width - 12
  const heapH = state.hasHeap ? Math.max(86, Math.min(126, height * 0.18)) : 0
  const listBottom = height - heapH - 24
  const listTop = 46
  return {
    listLeft: PAD,
    listRight: Math.max(PAD + 10, listRight - PAD),
    listTop,
    listBottom: Math.max(listTop + 90, listBottom),
    stack: state.hasStack ? { x: width - stackW + 18, y: 46, w: stackW - 36, h: height - 78 } : null,
    heap: state.hasHeap ? { x: 24, y: height - heapH + 10, w: width - 48, h: heapH - 26 } : null
  }
}

function assignCanonicalNodes(state, width, height) {
  if (!state || !state.nodes) return
  const geo = computeGeometry(state, width, height)
  const groups = groupNodes(state.nodes)
  const lanes = laneIdsFor(state)
  const rowCount = Math.max(1, lanes.length)
  const span = Math.max(1, geo.listBottom - geo.listTop)
  const maxPerLine = Math.max(3, Math.floor((geo.listRight - geo.listLeft) / SAFE_GAP))

  lanes.forEach((laneId, rowIndex) => {
    const row = orderByTopology(groups[laneId] || [], state.edges || [])
    const baseY = rowCount === 1 ? (geo.listTop + geo.listBottom) / 2 : geo.listTop + ((rowIndex + 0.5) * span / rowCount)
    const lines = Math.max(1, Math.ceil(row.length / maxPerLine))
    const lineGap = Math.min(64, Math.max(50, span / Math.max(3, rowCount * 1.8)))
    row.forEach((node, i) => {
      const lineIndex = Math.floor(i / maxPerLine)
      const indexInLine = i % maxPerLine
      const countInLine = Math.min(maxPerLine, row.length - lineIndex * maxPerLine)
      const xStep = countInLine <= 1 ? 0 : (geo.listRight - geo.listLeft) / (countInLine - 1)
      const direction = lineIndex % 2 === 0 ? 1 : -1
      const logicalIndex = direction === 1 ? indexInLine : countInLine - 1 - indexInLine
      node.x = countInLine <= 1 ? (geo.listLeft + geo.listRight) / 2 : geo.listLeft + logicalIndex * xStep
      node.y = Math.max(geo.listTop + R, Math.min(geo.listBottom - R, baseY + (lineIndex - (lines - 1) / 2) * lineGap))
    })
  })
  ;(state.regions || []).forEach((r) => {
    const rowIndex = Math.max(0, lanes.indexOf(r.listId))
    const laneY = rowCount === 1 ? geo.listTop : geo.listTop + (rowIndex * span / rowCount) + 16
    r.x = geo.listLeft
    r.y = Math.max(24, laneY)
  })
}
function assignAuxiliary(state, width, height) {
  const geo = computeGeometry(state, width, height)
  if (state.stack) {
    const rect = geo.stack || { x: width - 120, y: 46, w: 90, h: height - 78 }
    const cx = rect.x + rect.w / 2
    const bottom = rect.y + rect.h - R - 16
    const step = Math.min(62, Math.max(44, (rect.h - 52) / Math.max(1, state.stack.length)))
    state.stack.forEach((item, i) => {
      item.x = cx
      item.y = bottom - i * step
    })
    state.stackPanel = rect
  }
  if (state.heap) {
    const rect = geo.heap || { x: 24, y: height - 130, w: width - 48, h: 100 }
    const cx = rect.x + rect.w / 2
    const count = state.heap.length
    const usable = Math.max(60, rect.w - 72)
    const step = count <= 1 ? 0 : Math.min(78, usable / (count - 1))
    const start = cx - step * (count - 1) / 2
    state.heap.forEach((item, i) => {
      item.x = count <= 1 ? cx : start + i * step
      item.y = rect.y + rect.h / 2 + 10
    })
    state.heapPanel = rect
  }
}

function rememberNodePositions(state, memory) {
  if (!state || !state.nodes || !memory) return
  state.nodes.forEach((n) => {
    if (typeof n.x === 'number' && typeof n.y === 'number') {
      memory[n.id] = { x: n.x, y: n.y, listId: n.listId || 'main' }
    }
  })
}

function applyNodeMemory(state, memory) {
  if (!state || !state.nodes || !memory) return
  state.nodes.forEach((n) => {
    const m = memory[n.id]
    if (!m) return
    n.x = m.x
    n.y = m.y
  })
}

function clampNode(node, width, height, state) {
  const geo = computeGeometry(state, width, height)
  const minX = PAD
  const maxX = state.hasStack ? geo.listRight : width - PAD
  const maxY = state.hasHeap ? geo.heap.y - R - 18 : height - PAD
  node.x = Math.max(minX, Math.min(maxX, node.x))
  node.y = Math.max(PAD, Math.min(maxY, node.y))
}

function relaxOverlaps(state, width, height, lockedId) {
  const nodes = state && state.nodes ? state.nodes : []
  nodes.forEach((n) => clampNode(n, width, height, state))
  for (let pass = 0; pass < 10; pass++) {
    let changed = false
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j]
        let dx = b.x - a.x
        let dy = b.y - a.y
        let dist = Math.hypot(dx, dy)
        if (dist >= SAFE_GAP) continue
        if (dist < 0.01) { dx = 1; dy = 0; dist = 1 }
        const push = (SAFE_GAP - dist) / 2
        const ux = dx / dist, uy = dy / dist
        if (a.id !== lockedId) { a.x -= ux * push; a.y -= uy * push }
        if (b.id !== lockedId) { b.x += ux * push; b.y += uy * push }
        clampNode(a, width, height, state)
        clampNode(b, width, height, state)
        changed = true
      }
    }
    if (!changed) break
  }
}


function layoutArrays(state, width) {
  const arrays = state && state.arrays ? state.arrays : []
  if (!arrays.length) return
  const left = 28
  const right = state.hasStack ? width - Math.max(126, width * 0.28) : width - 28
  let y = 54
  arrays.forEach((row) => {
    const values = row.values || []
    const count = Math.max(1, values.length)
    const gap = 6
    const maxCellW = row.cellW || 58
    const minCellW = (state.hasStack || count > 8) ? 24 : 32
    const cellW = Math.max(minCellW, Math.min(maxCellW, (right - left - gap * (count - 1)) / count))
    const cellH = row.cellH || 46
    row.x = left
    row.y = y
    row.cellW = cellW
    row.cellH = cellH
    row.cells = values.map((value, index) => {
      const raw = value && typeof value === 'object' ? value : { value }
      return Object.assign({}, raw, {
        index,
        x: left + index * (cellW + gap),
        y,
        w: cellW,
        h: cellH
      })
    })
    y += cellH + 72
  })
}

function layoutBars(state, width, height) {
  const bars = state && state.bars ? state.bars : []
  if (!bars.length) return
  const top = state.kind === 'bars' ? 54 : 70
  const area = { x: 28, y: top, w: width - 56, h: Math.max(180, Math.min(height - 94, height * 0.62)) }
  const maxVal = Math.max(1, ...bars.map((b) => (b.value || 0) + (b.waterDepth || 0)))
  const gap = bars.length > 10 ? 5 : 8
  const bw = Math.max(14, Math.min(42, (area.w - gap * (bars.length - 1)) / bars.length))
  const unitH = (area.h - 36) / maxVal
  bars.forEach((bar, i) => {
    const h = Math.max(8, (bar.value || 0) * unitH)
    bar.x = area.x + i * (bw + gap)
    bar.y = area.y + area.h - h
    bar.w = bw
    bar.h = h
    bar.baseY = area.y + area.h
    bar.unitH = unitH
  })
  state.barArea = area
}
function layoutMatrix(state, width) {
  const matrix = state && state.matrix
  if (!matrix || !matrix.rows) return
  const rows = matrix.rows
  const rCount = rows.length
  const cCount = Math.max(1, ...rows.map((r) => r.length))
  const left = 34
  const top = 62
  const gap = 5
  const cell = Math.max(28, Math.min(52, (width - 68 - gap * (cCount - 1)) / cCount))
  matrix.x = left
  matrix.y = top
  matrix.cell = cell
  matrix.cells = []
  for (let r = 0; r < rCount; r++) {
    for (let c = 0; c < cCount; c++) {
      matrix.cells.push({ row: r, col: c, value: rows[r][c], x: left + c * (cell + gap), y: top + r * (cell + gap), w: cell, h: cell })
    }
  }
}

function layoutTable(state, width) {
  const table = state && state.dpTable
  if (!table || !table.rows) return
  const rows = table.rows
  const rCount = rows.length
  const cCount = Math.max(1, ...rows.map((r) => r.length))
  const left = 28
  const top = 58
  const gap = 4
  const cell = Math.max(28, Math.min(48, (width - 56 - gap * (cCount - 1)) / cCount))
  table.x = left
  table.y = top
  table.cell = cell
  table.cells = []
  for (let r = 0; r < rCount; r++) {
    for (let c = 0; c < cCount; c++) {
      table.cells.push({ row: r, col: c, value: rows[r][c], x: left + c * (cell + gap), y: top + r * (cell + gap), w: cell, h: cell })
    }
  }
}

function layoutTree(state, width, height) {
  const tree = state && state.tree
  if (!tree || !tree.nodes) return
  const levelMap = {}
  tree.nodes.forEach((node) => {
    const depth = node.depth || 0
    levelMap[depth] = levelMap[depth] || []
    levelMap[depth].push(node)
  })
  const levels = Object.keys(levelMap).map(Number).sort((a,b)=>a-b)
  const top = 58
  const maxBottom = Math.max(220, height - 110)
  const rowGap = levels.length <= 1 ? 0 : Math.min(86, (maxBottom - top) / Math.max(1, levels.length - 1))
  levels.forEach((level, levelIndex) => {
    const row = levelMap[level]
    const gap = width / (row.length + 1)
    row.forEach((node, i) => {
      node.x = gap * (i + 1)
      node.y = top + levelIndex * rowGap
    })
  })
}

function layoutGraph(state, width, height) {
  const graph = state && state.graph
  if (!graph || !graph.nodes) return
  const cx = width / 2
  const cy = Math.max(140, height * 0.42)
  const radius = Math.max(74, Math.min(width, height) * 0.28)
  const n = Math.max(1, graph.nodes.length)
  graph.nodes.forEach((node, i) => {
    if (typeof node.x === 'number' && typeof node.y === 'number') return
    const a = -Math.PI / 2 + i * Math.PI * 2 / n
    node.x = cx + Math.cos(a) * radius
    node.y = cy + Math.sin(a) * radius
  })
}

function layoutVisualModels(state, width, height) {
  layoutArrays(state, width, height)
  layoutBars(state, width, height)
  layoutMatrix(state, width, height)
  layoutTable(state, width, height)
  layoutTree(state, width, height)
  layoutGraph(state, width, height)
}

function layoutState(state, width, height, memory, mode) {
  if (!state || !width || !height) return state
  assignCanonicalNodes(state, width, height)
  if (mode !== 'tidy') applyNodeMemory(state, memory)
  relaxOverlaps(state, width, height)
  assignAuxiliary(state, width, height)
  layoutVisualModels(state, width, height)
  return state
}

function moveNodeSafely(state, nodeId, x, y, width, height) {
  if (!state || !state.nodes) return
  const node = state.nodes.find((n) => n.id === nodeId)
  if (!node || node.pinned) return
  node.x = x
  node.y = y
  clampNode(node, width, height, state)
  relaxOverlaps(state, width, height, nodeId)
  assignAuxiliary(state, width, height)
}

function hitTestNode(state, x, y) {
  const nodes = state && state.nodes ? state.nodes : []
  const radius = R + 18
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i]
    const dx = x - n.x
    const dy = y - n.y
    if (dx * dx + dy * dy <= radius * radius) return n
  }
  return null
}


function hitRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h
}

function inspectVisualModel(state, x, y) {
  if (!state) return null
  const arrays = state.arrays || []
  for (let ri = arrays.length - 1; ri >= 0; ri--) {
    const row = arrays[ri]
    const cells = row.cells || []
    for (let ci = cells.length - 1; ci >= 0; ci--) {
      const cell = cells[ci]
      if (hitRect(x, y, cell)) {
        return {
          kind: 'inspect',
          title: `查看 ${row.label || row.id || 'array'}[${cell.index}]`,
          detail: `值为 ${cell.value}。${cell.pointer ? '当前指针：' + cell.pointer + '。' : ''}`,
          reason: row.window && cell.index >= row.window.left && cell.index <= row.window.right ? '这个元素处在当前窗口内。' : '点击数组格可以查看它在当前步骤中的角色。',
          effect: cell.answer ? '它属于当前答案或已结算区域。' : (cell.highlight ? '它是当前步骤正在处理的元素。' : '当前步骤未直接处理它。'),
          codeLine: state.codeLine || ''
        }
      }
    }
  }
  const bars = state.bars || []
  for (let i = bars.length - 1; i >= 0; i--) {
    const b = bars[i]
    const box = { x: b.x - 4, y: Math.min(b.y - (b.waterDepth || 0) * (b.unitH || 0), b.y) - 4, w: b.w + 8, h: b.baseY - Math.min(b.y - (b.waterDepth || 0) * (b.unitH || 0), b.y) + 8 }
    if (hitRect(x, y, box)) {
      return {
        kind: 'inspect',
        title: `查看 height[${b.index}]`,
        detail: `柱高 ${b.value}${b.waterDepth ? '，当前位置承接 ' + b.waterDepth + ' 格水' : ''}。`,
        reason: b.pointer ? `当前指针 ${b.pointer} 指向这里。` : '柱状图题通过高度、边界和当前指针共同决定状态。',
        effect: b.answer || b.waterDepth ? '它已经参与答案计算。' : '它尚未成为最终答案区域。',
        codeLine: state.codeLine || ''
      }
    }
  }
  const tree = state.tree
  if (tree && tree.nodes) {
    for (let i = tree.nodes.length - 1; i >= 0; i--) {
      const n = tree.nodes[i]
      const dx = x - n.x, dy = y - n.y
      if (dx * dx + dy * dy <= 32 * 32) {
        return {
          kind: 'inspect',
          title: `查看树节点 ${n.label}`,
          detail: `节点 id=${n.id}，深度=${n.depth || 0}。`,
          reason: n.active ? '递归/BFS 当前正在处理这个节点。' : (n.done ? '这个节点已经处理完成。' : '这个节点等待后续遍历。'),
          effect: '树题可以通过点击节点理解递归栈、访问顺序和子树关系。',
          codeLine: state.codeLine || ''
        }
      }
    }
  }
  const graph = state.graph
  if (graph && graph.nodes) {
    for (let i = graph.nodes.length - 1; i >= 0; i--) {
      const n = graph.nodes[i]
      const dx = x - n.x, dy = y - n.y
      if (dx * dx + dy * dy <= 34 * 34) {
        return {
          kind: 'inspect',
          title: `查看图节点 ${n.label}`,
          detail: `节点 id=${n.id}。`,
          reason: n.active ? '当前正在从这个节点扩展边。' : (n.queued ? '它已经进入队列，等待处理。' : (n.visited ? '它已经访问完成。' : '它尚未被访问。')),
          effect: '图题重点观察 visited、queue 和入度/扩散层数。',
          codeLine: state.codeLine || ''
        }
      }
    }
  }
  const matrix = state.matrix
  if (matrix && matrix.cells) {
    for (let i = matrix.cells.length - 1; i >= 0; i--) {
      const c = matrix.cells[i]
      if (hitRect(x, y, c)) {
        const key = c.row + ':' + c.col
        return {
          kind: 'inspect',
          title: `查看网格 (${c.row}, ${c.col})`,
          detail: `值为 ${c.value}。`,
          reason: (matrix.active || []).indexOf(key) >= 0 ? '这是当前 BFS/DFS 正在扩展的格子。' : ((matrix.visited || []).indexOf(key) >= 0 ? '这个格子已经访问/染色。' : '这个格子尚未被当前步骤处理。'),
          effect: '网格题的关键是看一层层扩散或连通块染色。',
          codeLine: state.codeLine || ''
        }
      }
    }
  }
  const table = state.dpTable
  if (table && table.cells) {
    for (let i = table.cells.length - 1; i >= 0; i--) {
      const c = table.cells[i]
      if (hitRect(x, y, c)) {
        const key = c.row + ':' + c.col
        return {
          kind: 'inspect',
          title: `查看 DP[${c.row}][${c.col}]`,
          detail: `当前值为 ${c.value}。`,
          reason: (table.source || []).indexOf(key) >= 0 ? '它是当前状态转移的来源格。' : ((table.active || []).indexOf(key) >= 0 ? '它是当前正在计算的状态。' : '点击 DP 表格可以检查状态含义。'),
          effect: 'DP 可视化重点是看依赖项如何推导当前格。',
          codeLine: state.codeLine || ''
        }
      }
    }
  }
  return null
}

function shuffleSomeNodes(state, width, height) {
  if (!state || !state.nodes) return []
  const candidates = state.nodes.filter((n) => n.role !== 'dummy')
  if (candidates.length < 2) return []
  const count = Math.min(candidates.length, Math.max(2, Math.ceil(candidates.length * 0.42)))
  const picked = candidates.slice().sort(() => Math.random() - 0.5).slice(0, count)
  const geo = computeGeometry(state, width, height)
  picked.forEach((n) => {
    n.x = geo.listLeft + Math.random() * Math.max(10, geo.listRight - geo.listLeft)
    n.y = geo.listTop + Math.random() * Math.max(10, geo.listBottom - geo.listTop)
  })
  relaxOverlaps(state, width, height)
  assignAuxiliary(state, width, height)
  return picked.map((n) => n.id)
}

function layoutHealth(state) {
  const nodes = state && state.nodes ? state.nodes : []
  let overlaps = 0
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) < R * 2) overlaps++
    }
  }
  return { overlaps, tangled: overlaps > 0 }
}

export { layoutState, rememberNodePositions, moveNodeSafely, hitTestNode, inspectVisualModel, shuffleSomeNodes, layoutHealth }
