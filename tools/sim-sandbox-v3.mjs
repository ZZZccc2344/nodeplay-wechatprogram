// tools/sim-sandbox-v3.mjs
// 新版 sandbox 回归：场景引擎、布局容错、栈/链表联动、局部打乱。

import { PROBLEM_IDS, createSandboxEngine, getSandboxMeta } from '../pages/sandbox/engine/registry.js'
import { buildDrawList } from '../pages/sandbox/engine/linked-list-renderer.js'
import { layoutState, rememberNodePositions, moveNodeSafely, shuffleSomeNodes, layoutHealth } from '../pages/sandbox/engine/layout.js'

let ok = 0
let fail = 0
function check(name, cond, detail = '') {
  if (cond) {
    ok += 1
    console.log('✓ ' + name)
  } else {
    fail += 1
    console.error('✗ ' + name + (detail ? ' — ' + detail : ''))
  }
}
function allIds(state) {
  const ids = new Set()
  for (const n of state.nodes || []) ids.add(n.id)
  for (const n of state.stack || []) ids.add(n.id)
  for (const n of state.heap || []) ids.add(n.id)
  return ids
}

for (const id of PROBLEM_IDS) {
  const meta = getSandboxMeta(id)
  const engine = createSandboxEngine(id)
  check(`${id} registered`, !!meta && !!engine)
  const memory = {}
  for (let i = 0; i <= engine.totalSteps; i++) {
    const state = i === 0 ? engine.getState() : engine.next()
    layoutState(state, 390, 620, memory, i === 0 ? 'tidy' : 'memory')
    rememberNodePositions(state, memory)
    const ids = allIds(state)
    const badEdge = (state.edges || []).find((e) => !ids.has(e.from) || (e.to != null && !ids.has(e.to)))
    check(`${id} step ${i} edge targets valid`, !badEdge, badEdge && JSON.stringify(badEdge))
    check(`${id} step ${i} draw plan builds`, Array.isArray(buildDrawList(state)))
    check(`${id} step ${i} layout has no overlap`, layoutHealth(state).overlaps === 0)
  }
}

{
  const engine = createSandboxEngine('LC-21')
  const memory = {}
  const state = engine.getState()
  layoutState(state, 390, 620, memory, 'tidy')
  const a0 = state.nodes.find((n) => n.id === 'a0')
  moveNodeSafely(state, 'a0', a0.x + 88, a0.y + 52, 390, 620)
  rememberNodePositions(state, memory)
  const moved = state.nodes.find((n) => n.id === 'a0')
  const next = engine.next()
  layoutState(next, 390, 620, memory, 'memory')
  const carried = next.nodes.find((n) => n.id === 'a0')
  check('dragged node position survives next step', Math.abs(carried.x - moved.x) < 1 && Math.abs(carried.y - moved.y) < 1)
}

{
  const engine = createSandboxEngine('LC-234')
  let state = engine.next(); state = engine.next(); state = engine.next()
  layoutState(state, 390, 620, {}, 'tidy')
  const compare = (state.links || []).find((l) => l.kind === 'compare')
  check('LC-234 has stack-to-list comparison link', compare && compare.from === 's-n1' && compare.to === 'n2')
}

{
  const engine = createSandboxEngine('LC-86')
  const state = engine.getState()
  layoutState(state, 390, 620, {}, 'tidy')
  const touched = shuffleSomeNodes(state, 390, 620)
  check('partial shuffle touches multiple nodes', touched.length >= 2)
  check('partial shuffle repairs overlaps', layoutHealth(state).overlaps === 0)
}

console.log(`Sandbox V3 summary: OK=${ok}, FAIL=${fail}`)
process.exit(fail === 0 ? 0 : 1)
