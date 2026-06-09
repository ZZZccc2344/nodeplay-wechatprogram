// tools/sim-resolve-crossings.mjs (v2)
// 用真实 engine 状态 + listId 真实多行布局（y 区分），让 fallback 产生交叉

import { resolveCrossings } from '../utils/draw.js'
import { createLC206Engine } from '../pages/sandbox/engine/linked-list-machine.js'
import { createLC21Engine }  from '../pages/sandbox/engine/lc21-machine.js'
import { createLC86Engine }  from '../pages/sandbox/engine/lc86-machine.js'
import { createLC160Engine } from '../pages/sandbox/engine/lc160-machine.js'
import { createLC23Engine }  from '../pages/sandbox/engine/lc23-machine.js'
import { createLC19Engine }  from '../pages/sandbox/engine/lc19-machine.js'

let ok = 0, fail = 0
const errs = []
function check(name, cond, detail) {
  if (cond) { ok++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name}: ${detail || ''}`); errs.push(name) }
}

function countCrossingsLocal(state) {
  function ccw(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
  }
  function segInt(ax, ay, bx, by, cx, cy, dx, dy) {
    const d1 = ccw(cx, cy, dx, dy, ax, ay)
    const d2 = ccw(cx, cy, dx, dy, bx, by)
    const d3 = ccw(ax, ay, bx, by, cx, cy)
    const d4 = ccw(ax, ay, bx, by, dx, dy)
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
           ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
  }
  const segs = []
  for (const e of (state.edges || [])) {
    if (e.to == null) continue
    const a = state.nodes.find(n => n.id === e.from)
    const b = state.nodes.find(n => n.id === e.to)
    if (a && b) segs.push([a, b])
  }
  let cnt = 0
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      const [a, b] = segs[i], [c, d] = segs[j]
      if (segInt(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y)) cnt++
    }
  }
  return cnt
}

// 真实 listId 行布局（按 y 分桶）
function layoutByListId(state) {
  const cssWidth = 700, cssHeight = 600
  const groups = {}
  for (const n of state.nodes) {
    const k = n.listId || '_single'
    if (!groups[k]) groups[k] = []
    groups[k].push(n)
  }
  const listIds = Object.keys(groups)
  const usableTop = 40
  const usableBottom = cssHeight
  const span = usableBottom - usableTop
  const minRowStep = 70
  const perList = Math.max(minRowStep, span / listIds.length)
  const totalUsed = perList * listIds.length
  const startY = usableTop + (span - totalUsed) / 2 + perList / 2
  listIds.forEach((lid, idx) => {
    const y = startY + idx * perList
    const nodes = groups[lid]
    const padding = 50
    const usable = cssWidth - 2 * padding
    const step = nodes.length > 1 ? usable / (nodes.length - 1) : 0
    nodes.forEach((n, i) => {
      n.x = nodes.length > 1 ? padding + i * step : cssWidth / 2
      n.y = y
    })
  })
}

console.log('=== 简单 X 形 4 节点（10,300 x 距离确保 segmentsIntersect 准确）===')
{
  const state = {
    nodes: [
      { id: 'A', x: 10,  y: 0 },
      { id: 'B', x: 300, y: 0 },
      { id: 'C', x: 10,  y: 200 },
      { id: 'D', x: 300, y: 200 }
    ],
    edges: [
      { from: 'A', to: 'D' },
      { from: 'C', to: 'B' }
    ]
  }
  const before = countCrossingsLocal(state)
  const result = resolveCrossings(state)
  check('X 形 before=1', before === 1, `got ${before}`)
  check('X 形 after=0', result.crossings === 0, `got ${result.crossings}`)
  check('X 形 changed=true', result.changed === true)
}

console.log('\n=== 11 题 engine：listId 行布局跑 resolveCrossings ===')
const ENGINES = {
  'LC-206': createLC206Engine,
  'LC-19':  createLC19Engine,
  'LC-21':  createLC21Engine,
  'LC-86':  createLC86Engine,
  'LC-160': createLC160Engine,
  'LC-23':  createLC23Engine
}

for (const [id, factory] of Object.entries(ENGINES)) {
  console.log(`\n--- ${id} ---`)
  const eng = factory()
  let state = eng.getState()
  let totalBefore = 0
  let totalAfter = 0
  for (let i = 0; i <= eng.totalSteps; i++) {
    layoutByListId(state)
    const before = countCrossingsLocal(state)
    totalBefore += before
    const result = resolveCrossings(state)
    totalAfter += result.crossings
    if (before > 0 || i === eng.totalSteps) {
      console.log(`  step ${i}: before=${before} after=${result.crossings}${result.changed ? ' *changed' : ''}`)
    }
    if (i < eng.totalSteps) state = eng.next()
  }
  check(`${id} 交叉不增`, totalAfter <= totalBefore, `before=${totalBefore} after=${totalAfter}`)
}

console.log(`\n=== Summary ===`)
console.log(`OK: ${ok}, FAIL: ${fail}`)
process.exit(fail === 0 ? 0 : 1)
