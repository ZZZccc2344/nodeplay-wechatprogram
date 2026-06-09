// T5 self-check: construct LC-206 engine, simulate 8 next() calls,
// verify drawList instruction counts per step. Runs under Node.js only;
// sandbox.js itself is not runnable (it requires wx globals).
//
// Usage: node test-canvas.js

const path = require('path')
const SANDBOX_DIR = path.join(__dirname, '../../../../pages/sandbox/engine')
const { createLC206Engine } = require(path.join(SANDBOX_DIR, 'linked-list-machine.js'))
const { buildDrawList } = require(path.join(SANDBOX_DIR, 'linked-list-renderer.js'))

// ─── mock canvas/ctx to record drawing calls ───
function makeMockCtx() {
  const calls = []
  const record = (op) => function () { calls.push(op); return undefined }
  const passthru = (op) => function () { calls.push(op) }
  const ctx = {
    calls,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineDash: [],
    font: '',
    textAlign: '',
    textBaseline: '',
    save: record('save'),
    restore: record('restore'),
    beginPath: record('beginPath'),
    closePath: record('closePath'),
    moveTo: passthru('moveTo'),
    lineTo: passthru('lineTo'),
    arc: passthru('arc'),
    fill: record('fill'),
    stroke: record('stroke'),
    clearRect: passthru('clearRect'),
    fillText: passthru('fillText'),
    setLineDash: function (d) { calls.push('setLineDash:' + JSON.stringify(d)) },
    rect: passthru('rect'),
    scale: passthru('scale')
  }
  return ctx
}

// ─── INV-7 determinism check ───
function checkInv7() {
  console.log('\n=== INV-7 确定性（100 次构造 + 8 步快照）===')
  const snapshotSets = []
  for (let trial = 0; trial < 100; trial++) {
    const e = createLC206Engine()
    const snaps = [JSON.stringify(e.getState())]
    for (let i = 0; i < 8; i++) {
      const s = e.next()
      snaps.push(JSON.stringify(s))
    }
    snapshotSets.push(snaps.join('|'))
  }
  const unique = new Set(snapshotSets)
  console.log('  100 次构造快照集合大小:', unique.size)
  if (unique.size === 1) {
    console.log('  PASS: 确定性符合 INV-7')
  } else {
    console.log('  FAIL: 不止一种快照序列')
  }
  return unique.size === 1
}

// ─── Draw list per step (initial + 8 nexts) ───
function summarize(name, cmd) {
  return { name, type: cmd.type, from: cmd.fromId || null, to: cmd.toId !== undefined ? cmd.toId : null, edgeType: cmd.edgeType || null, highlight: cmd.highlight || false }
}

function dumpDrawListPerStep() {
  console.log('\n=== 每步 drawList 指令数 ===')
  const e = createLC206Engine()
  const states = [e.getState()]
  for (let i = 0; i < 8; i++) states.push(e.next())
  const totalPerType = { drawEdge: 0, drawNode: 0, drawPointer: 0 }
  states.forEach((state, idx) => {
    const list = buildDrawList(state)
    const counts = { drawEdge: 0, drawNode: 0, drawPointer: 0 }
    list.forEach((c) => { counts[c.type] = (counts[c.type] || 0) + 1 })
    console.log(`  Step ${idx.toString().padStart(2)} (${state.log.slice(0, 30)}...): edge=${counts.drawEdge} node=${counts.drawNode} pointer=${counts.drawPointer} (total ${list.length})`)
    totalPerType.drawEdge += counts.drawEdge
    totalPerType.drawNode += counts.drawNode
    totalPerType.drawPointer += counts.drawPointer
  })
  console.log('  TOTAL:', totalPerType)
  return totalPerType
}

// ─── State shape check (api-contracts.md §2) ───
function checkStateShape() {
  console.log('\n=== 状态形状（api-contracts.md §2）===')
  const e = createLC206Engine()
  const state = e.next()
  const topKeys = Object.keys(state).sort()
  console.log('  顶层字段:', topKeys)
  const required = ['edges', 'log', 'nodes', 'pointers', 'stepIndex', 'totalSteps']
  const missing = required.filter((k) => topKeys.indexOf(k) < 0)
  if (missing.length) {
    console.log('  FAIL: 缺字段', missing)
    return false
  }
  const nodeKeys = Object.keys(state.nodes[0]).sort()
  console.log('  node 字段:', nodeKeys)
  const edgeKeys = Object.keys(state.edges[0]).sort()
  console.log('  edge 字段:', edgeKeys)
  const nodeRequired = ['highlight', 'id', 'label', 'role', 'x', 'y']
  const edgeRequired = ['animated', 'from', 'to', 'type']
  const nMissing = nodeRequired.filter((k) => nodeKeys.indexOf(k) < 0)
  const eMissing = edgeRequired.filter((k) => edgeKeys.indexOf(k) < 0)
  if (nMissing.length || eMissing.length) {
    console.log('  FAIL: 缺 node/edge 字段', nMissing, eMissing)
    return false
  }
  console.log('  PASS')
  return true
}

// ─── Mock drawState integration ───
function checkDrawStateMock() {
  console.log('\n=== _drawState mock 集成测试 ===')
  // Inline the drawState logic from sandbox.js (extracted as a pure function)
  function drawState(ctx, state, cssW, cssH) {
    if (!ctx || !state) return
    ctx.clearRect(0, 0, cssW, cssH)
    const drawList = buildDrawList(state)
    for (let i = 0; i < drawList.length; i++) {
      const cmd = drawList[i]
      if (cmd.type === 'drawEdge') ctx.calls.push('drawEdge:' + cmd.edgeType)
      else if (cmd.type === 'drawNode') ctx.calls.push('drawNode:' + cmd.id)
      else if (cmd.type === 'drawPointer') ctx.calls.push('drawPointer:' + cmd.name)
    }
  }
  const ctx = makeMockCtx()
  const e = createLC206Engine()
  const initialState = e.getState()
  drawState(ctx, initialState, 600, 400)
  console.log('  Initial draw calls:', ctx.calls.length, ' (expected: 1 clearRect + 9 list items = 10)')
  console.log('  Calls:', ctx.calls)
  if (ctx.calls.length < 9) {
    console.log('  FAIL: 初始 drawList 应至少 9 条（4 edges + 5 nodes）')
    return false
  }
  for (let i = 0; i < 8; i++) {
    const s = e.next()
    ctx.calls.length = 0
    drawState(ctx, s, 600, 400)
    if (ctx.calls.length < 9) {
      console.log(`  FAIL: step ${i + 1} 至少 9 条，实际 ${ctx.calls.length}`)
      return false
    }
  }
  console.log('  PASS: 9 步 drawState 都成功')
  return true
}

// ─── Run all ───
const results = {
  inv7: checkInv7(),
  shape: checkStateShape(),
  drawState: checkDrawStateMock()
}
const total = dumpDrawListPerStep()
console.log('\n=== Summary ===')
console.log('  INV-7 确定性:', results.inv7 ? 'PASS' : 'FAIL')
console.log('  状态形状:', results.shape ? 'PASS' : 'FAIL')
console.log('  drawState 集成:', results.drawState ? 'PASS' : 'FAIL')
console.log('  累计 drawList 指令数:', total)

if (!results.inv7 || !results.shape || !results.drawState) {
  process.exit(1)
}
