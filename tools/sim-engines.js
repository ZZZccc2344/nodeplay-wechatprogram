// tools/sim-engines.js
// 离线模拟器：跑每个 engine 走完所有 step，验证
//  - 状态机 stepIndex / totalSteps 正确
//  - 边端点引用都存在于 nodes / stack / heap 中
//  - buildDrawList 不抛异常
//  - 指针 target 都能 resolve 到节点

import { createLC206Engine } from '../pages/sandbox/engine/linked-list-machine.js'
import { createLC19Engine }  from '../pages/sandbox/engine/lc19-machine.js'
import { createLC21Engine }  from '../pages/sandbox/engine/lc21-machine.js'
import { createLC23Engine }  from '../pages/sandbox/engine/lc23-machine.js'
import { createLC24Engine }  from '../pages/sandbox/engine/lc24-machine.js'
import { createLC25Engine }  from '../pages/sandbox/engine/lc25-machine.js'
import { createLC86Engine }  from '../pages/sandbox/engine/lc86-machine.js'
import { createLC92Engine }  from '../pages/sandbox/engine/lc92-machine.js'
import { createLC160Engine } from '../pages/sandbox/engine/lc160-machine.js'
import { createLC234Engine } from '../pages/sandbox/engine/lc234-machine.js'
import { createLC876Engine } from '../pages/sandbox/engine/lc876-machine.js'
import { buildDrawList } from '../pages/sandbox/engine/linked-list-renderer.js'

function out(...args) { process.stdout.write(args.map((x) => typeof x === 'string' ? x : JSON.stringify(x, null, 2)).join(' ') + '\n') }

const ENGINES = {
  'LC-206': createLC206Engine,
  'LC-19':  createLC19Engine,
  'LC-21':  createLC21Engine,
  'LC-23':  createLC23Engine,
  'LC-24':  createLC24Engine,
  'LC-25':  createLC25Engine,
  'LC-86':  createLC86Engine,
  'LC-92':  createLC92Engine,
  'LC-160': createLC160Engine,
  'LC-234': createLC234Engine,
  'LC-876': createLC876Engine
}

function allIds(state) {
  const ids = new Set()
  for (const n of (state.nodes || [])) ids.add(n.id)
  for (const it of (state.stack || [])) ids.add(it.id)
  for (const it of (state.heap || [])) ids.add(it.id)
  return ids
}

let totalOk = 0, totalFail = 0
const failures = []

for (const [id, factory] of Object.entries(ENGINES)) {
  const engine = factory()
  out(`\n=== ${id} · totalSteps=${engine.totalSteps} ===`)
  const failuresForThis = []
  for (let i = 0; i <= engine.totalSteps; i++) {
    const state = i === 0 ? engine.getState() : engine.next()
    if (!state) { failuresForThis.push(`step ${i}: state null`); break }
    const ids = allIds(state)

    // 边端点校验
    for (const e of state.edges || []) {
      if (e.from == null) { failuresForThis.push(`step ${i}: edge from null`); continue }
      if (!ids.has(e.from)) failuresForThis.push(`step ${i}: edge from '${e.from}' not in nodes`)
      if (e.to != null && !ids.has(e.to)) failuresForThis.push(`step ${i}: edge to '${e.to}' not in nodes`)
    }

    // 指针 target 校验
    for (const name in state.pointers || {}) {
      const t = state.pointers[name]
      if (t == null) continue
      if (!ids.has(t)) failuresForThis.push(`step ${i}: pointer '${name}' → '${t}' not in nodes`)
    }

    // buildDrawList 校验
    try {
      const cmds = buildDrawList(state)
      const counts = {}
      for (const c of cmds) counts[c.type] = (counts[c.type] || 0) + 1
      if (i === 0) out(`  step 0 cmds:`, counts)
    } catch (e) {
      failuresForThis.push(`step ${i}: buildDrawList threw: ${e.message}`)
    }
  }
  if (failuresForThis.length === 0) {
    out(`  ✓ all ${engine.totalSteps + 1} steps valid`)
    totalOk++
  } else {
    out(`  ✗ ${failuresForThis.length} failures:`)
    for (const f of failuresForThis) out(`    - ${f}`)
    totalFail++
    failures.push({ id, failures: failuresForThis })
  }
}

out(`\n=== Summary ===`)
out(`OK: ${totalOk} / ${totalOk + totalFail}`)
process.exit(totalFail === 0 ? 0 : 1)
