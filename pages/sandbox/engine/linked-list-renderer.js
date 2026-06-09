// pages/sandbox/engine/linked-list-renderer.js
// 渲染计划生成器：把链表/数组/树/图/DP 状态转换成无副作用 draw commands。

const POINTER_PALETTE = {
  prev: '#7C3AED', cur: '#0284C7', next: '#22C55E', fast: '#F59E0B', slow: '#0EA5E9',
  p: '#0284C7', q: '#22C55E', pre: '#7C3AED', a: '#0EA5E9', b: '#22C55E',
  list1: '#2563EB', list2: '#16A34A', left: '#7C3AED', right: '#EF4444', l: '#7C3AED', r: '#EF4444',
  i: '#0284C7', j: '#22C55E', write: '#F59E0B', read: '#0EA5E9', mid: '#F59E0B', top: '#0284C7',
  root: '#0284C7', node: '#0284C7', row: '#7C3AED', col: '#22C55E', head: '#64748B', tail: '#16A34A'
}

function collectTargets(state) {
  const map = {}
  ;(state.nodes || []).forEach((n) => { map[n.id] = Object.assign({ surface: 'node' }, n) })
  ;(state.stack || []).forEach((n) => { map[n.id] = Object.assign({ surface: 'stack' }, n) })
  ;(state.heap || []).forEach((n) => { map[`heap:${n.id}`] = Object.assign({ surface: 'heap' }, n) })
  return map
}

function addArrayCommands(cmds, state) {
  ;(state.arrays || []).forEach((row) => {
    cmds.push({ type: 'arrayLabel', row })
    if (row.window && typeof row.window.left === 'number' && typeof row.window.right === 'number') {
      cmds.push({ type: 'arrayWindow', row, left: row.window.left, right: row.window.right, label: row.window.label || 'window' })
    }
    ;(row.cells || []).forEach((cell) => cmds.push({ type: 'arrayCell', row, cell }))
    const ptrs = row.pointers || {}
    Object.keys(ptrs).forEach((name) => {
      const idx = ptrs[name]
      if (idx == null || !row.cells || !row.cells[idx]) return
      cmds.push({ type: 'arrayPointer', row, name, cell: row.cells[idx], color: POINTER_PALETTE[name] || '#0284C7' })
    })
  })
}

function addBarCommands(cmds, state) {
  if (!state.bars || !state.bars.length) return
  cmds.push({ type: 'barAxis', area: state.barArea })
  state.bars.forEach((bar) => cmds.push({ type: 'bar', bar }))
}

function addMatrixCommands(cmds, state) {
  const matrix = state.matrix
  if (!matrix || !matrix.cells) return
  cmds.push({ type: 'matrixLabel', matrix })
  matrix.cells.forEach((cell) => cmds.push({ type: 'matrixCell', matrix, cell }))
}

function addTableCommands(cmds, state) {
  const table = state.dpTable
  if (!table || !table.cells) return
  cmds.push({ type: 'tableLabel', table })
  table.cells.forEach((cell) => cmds.push({ type: 'tableCell', table, cell }))
}

function addTreeCommands(cmds, state) {
  const tree = state.tree
  if (!tree || !tree.nodes) return
  const map = {}
  tree.nodes.forEach((n) => { map[n.id] = n })
  ;(tree.edges || []).forEach((e) => {
    if (map[e.from] && map[e.to]) cmds.push({ type: 'treeEdge', from: map[e.from], to: map[e.to], label: e.label || '' })
  })
  tree.nodes.forEach((n) => cmds.push({ type: 'treeNode', node: n }))
}

function addGraphCommands(cmds, state) {
  const graph = state.graph
  if (!graph || !graph.nodes) return
  const map = {}
  graph.nodes.forEach((n) => { map[n.id] = n })
  ;(graph.edges || []).forEach((e) => {
    if (map[e.from] && map[e.to]) cmds.push({ type: 'graphEdge', from: map[e.from], to: map[e.to], directed: !!e.directed, label: e.label || '', active: !!e.active, muted: !!e.muted })
  })
  graph.nodes.forEach((n) => cmds.push({ type: 'graphNode', node: n }))
}

function addVariableCommands(cmds, state) {
  if (state.variables && state.variables.length) cmds.push({ type: 'variablesPanel', variables: state.variables })
  if (state.queue && state.queue.length) cmds.push({ type: 'queuePanel', items: state.queue })
  if (state.callStack && state.callStack.length) cmds.push({ type: 'callStackPanel', items: state.callStack })
  if (state.answer) cmds.push({ type: 'answerPanel', answer: state.answer })
}

function buildDrawList(state) {
  const cmds = []
  if (!state) return cmds
  const targets = collectTargets(state)

  cmds.push({ type: 'background' })
  if (state.hasStack) cmds.push({ type: 'stackPanel', title: 'STACK' })
  if (state.hasHeap) cmds.push({ type: 'heapPanel', title: 'MIN HEAP' })

  ;(state.regions || []).forEach((r) => cmds.push({ type: 'laneLabel', text: r.text, listId: r.listId, x: r.x, y: r.y }))

  ;(state.edges || []).forEach((edge) => {
    const from = targets[edge.from]
    const to = edge.to == null ? null : targets[edge.to]
    if (!from) return
    cmds.push({
      type: edge.to == null ? 'nullEdge' : 'edge',
      fromId: edge.from,
      toId: edge.to == null ? null : edge.to,
      from,
      to,
      edgeType: edge.type || 'next',
      label: edge.label || ''
    })
  })

  ;(state.links || []).forEach((link) => {
    const from = targets[link.from] || targets[`heap:${link.from}`]
    const to = targets[link.to] || targets[`heap:${link.to}`]
    if (!from || !to) return
    cmds.push({ type: 'assistLink', from, to, kind: link.kind || 'assist', label: link.label || '' })
  })

  addArrayCommands(cmds, state)
  addBarCommands(cmds, state)
  addMatrixCommands(cmds, state)
  addTableCommands(cmds, state)
  addTreeCommands(cmds, state)
  addGraphCommands(cmds, state)

  ;(state.nodes || []).forEach((node) => cmds.push({ type: 'node', node }))
  ;(state.stack || []).forEach((item, index) => cmds.push({ type: 'stackItem', item, index }))
  ;(state.heap || []).forEach((item, index) => cmds.push({ type: 'heapItem', item, index }))

  const pointerStack = {}
  Object.keys(state.pointers || {}).forEach((name) => {
    const targetId = state.pointers[name]
    if (targetId == null) return
    const target = targets[targetId] || targets[`heap:${targetId}`]
    if (!target) return
    const key = target.id
    pointerStack[key] = pointerStack[key] || 0
    cmds.push({ type: 'pointer', name, target, offsetIndex: pointerStack[key]++, color: POINTER_PALETTE[name] || '#0284C7' })
  })

  // 变量、队列、调用栈和答案改由 WXML 信息条展示，避免在小屏 Canvas 内遮挡核心图形。
  // addVariableCommands(cmds, state)
  return cmds
}

export { buildDrawList }
