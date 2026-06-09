// tools/sim-engines-deep.mjs
// 加深验证：
//  1) LC-23 堆元素 id 必须在 nodes 数组中（heap 是节点引用，不是复制）
//  2) LC-21 跨 listId 边：d→a0（merged→a）, a0→b0（a→b）等
//  3) LC-86 双 dummy：sd 和 ld 都有 listId
//  4) LC-234 栈元素在 hasStack=true 时存在
//  5) 所有 engine final state 都有合法的输出（每题不一样）

import { createLC21Engine } from '../pages/sandbox/engine/lc21-machine.js'
import { createLC23Engine } from '../pages/sandbox/engine/lc23-machine.js'
import { createLC86Engine } from '../pages/sandbox/engine/lc86-machine.js'
import { createLC234Engine } from '../pages/sandbox/engine/lc234-machine.js'
import { createLC160Engine } from '../pages/sandbox/engine/lc160-machine.js'
import { createLC19Engine } from '../pages/sandbox/engine/lc19-machine.js'

let ok = 0, fail = 0
const errs = []

function check(name, cond, detail) {
  if (cond) { ok++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name}: ${detail}`); errs.push(name) }
}

// ── LC-21 ──
{
  console.log('\n=== LC-21 deep ===')
  const eng = createLC21Engine()
  // 跑到底
  let state
  while (!eng.isDone) state = eng.next()
  state = eng.getState()
  // final: d→a0→b0→a1→b1→a2→b2→null
  const ids = state.nodes.map(n => n.id)
  check('nodes count == 7', ids.length === 7, `got ${ids.length}`)
  check('merged: d, a0, b0, a1, b1, a2, b2 all present',
    ['d','a0','b0','a1','b1','a2','b2'].every(x => ids.includes(x)))
  const mergedSeq = state.edges.filter(e => e.from === 'd' || state.edges.find(x => x.to === 'd' && x !== e)).map(e => e.to)
  // 简化：检查最终边序列
  const next = id => (state.edges.find(e => e.from === id) || {}).to
  const seq = ['d']
  for (let i = 0; i < 7; i++) {
    const n = next(seq[seq.length - 1])
    if (n == null) break
    seq.push(n)
  }
  check('final seq d→a0→b0→a1→b1→a2→b2→null',
    JSON.stringify(seq) === JSON.stringify(['d','a0','b0','a1','b1','a2','b2']),
    `got ${JSON.stringify(seq)}`)
}

// ── LC-23 ──
{
  console.log('\n=== LC-23 deep ===')
  const eng = createLC23Engine()
  // step 0: 堆=[a0, b0, c0]
  let state = eng.getState()
  const nodesIds = new Set(state.nodes.map(n => n.id))
  const heapIds = (state.heap || []).map(h => h.id)
  check('step 0 heap ids [a0,b0,c0] all in nodes',
    heapIds.every(id => nodesIds.has(id)),
    `heap=${JSON.stringify(heapIds)}`)
  // 跑完
  while (!eng.isDone) state = eng.next()
  // final: 堆空，所有节点接成 d→a0→b0→c0→b1→a1→b2→a2→c1→null
  check('final heap empty', (state.heap || []).length === 0)
  // 验证 heap 元素 label 序列在 initial 时是 [1,1,2]（小顶堆序）
  state = createLC23Engine().getState()
  const heapLabels = state.heap.map(h => h.label).sort()
  check('step 0 heap contains 1,1,2', JSON.stringify(heapLabels) === '[1,1,2]', `got ${JSON.stringify(heapLabels)}`)
}

// ── LC-86 ──
{
  console.log('\n=== LC-86 deep ===')
  const eng = createLC86Engine()
  let state = eng.getState()
  const sdNode = state.nodes.find(n => n.id === 'sd')
  const ldNode = state.nodes.find(n => n.id === 'ld')
  check('sd is dummy, listId=small', sdNode && sdNode.role === 'dummy' && sdNode.listId === 'small')
  check('ld is dummy, listId=large', ldNode && ldNode.role === 'dummy' && ldNode.listId === 'large')
  // 跑到底
  while (!eng.isDone) state = eng.next()
  // final: sd→n0→n3→n5→n1→n2→n4→null
  const next = id => (state.edges.find(e => e.from === id) || {}).to
  const seq = ['sd']
  for (let i = 0; i < 8; i++) {
    const n = next(seq[seq.length - 1])
    if (n == null) break
    seq.push(n)
  }
  // 期望：小节点先（1,2,2）然后大节点（4,3,5）
  // 序列：sd→n0(1)→n3(2)→n5(2)→n1(4)→n2(3)→n4(5)→null
  check('final seq: 1,2,2,4,3,5',
    JSON.stringify(seq) === JSON.stringify(['sd','n0','n3','n5','n1','n2','n4']),
    `got ${JSON.stringify(seq)}`)
}

// ── LC-234 ──
{
  console.log('\n=== LC-234 deep ===')
  const eng = createLC234Engine()
  let state = eng.getState()
  check('step 0 hasStack=true', state.hasStack === true)
  check('step 0 stack empty', (state.stack || []).length === 0)
  // 走到 step 3
  state = eng.next(); state = eng.next(); state = eng.next()
  check('step 3 stack has 2 items', (state.stack || []).length === 2, `got ${(state.stack || []).length}`)
  const stackLabels = state.stack.map(s => s.label)
  check('step 3 stack=[1,2]', JSON.stringify(stackLabels) === '[1,2]', `got ${JSON.stringify(stackLabels)}`)
  // 跑到底
  while (!eng.isDone) state = eng.next()
  check('final stack empty', (state.stack || []).length === 0)
}

// ── LC-160 ──
{
  console.log('\n=== LC-160 deep ===')
  const eng = createLC160Engine()
  let state
  while (!eng.isDone) state = eng.next()
  // 验证 a 和 b 指针最终都指向 i0
  check('final a → i0', state.pointers && state.pointers.a === 'i0', `got ${state.pointers.a}`)
  check('final b → i0', state.pointers && state.pointers.b === 'i0', `got ${state.pointers.b}`)
}

// ── LC-19 ──
{
  console.log('\n=== LC-19 deep ===')
  const eng = createLC19Engine()
  let state
  while (!eng.isDone) state = eng.next()
  // final: d→1→2→3→5·null（删除 4）
  const next = id => (state.edges.find(e => e.from === id) || {}).to
  const seq = ['d']
  for (let i = 0; i < 6; i++) {
    const n = next(seq[seq.length - 1])
    if (n == null) break
    seq.push(n)
  }
  check('final seq: d→n0→n1→n2→n4 (no n3)',
    JSON.stringify(seq) === JSON.stringify(['d','n0','n1','n2','n4']),
    `got ${JSON.stringify(seq)}`)
}

console.log(`\n=== Deep Summary ===`)
console.log(`OK: ${ok}, FAIL: ${fail}`)
process.exit(fail === 0 ? 0 : 1)
