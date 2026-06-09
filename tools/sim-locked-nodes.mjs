// tools/sim-locked-nodes.mjs
// 回归测试：maxSwaps 限制 + onStep 行为（替代旧版 lock 回归测试）
//
// 设计动机（旧版 → 新版）：
//   旧版：resolveCrossings 接 locked: Set<id>，被锁节点不参与 swap
//         → 用户拖 a0↔b0 后，2-opt 跳过 a0/b0 pair，输出 0 交叉改善（"不进行无交叉化"）
//   新版：移除 locked 概念，引入 maxSwaps 预算
//         → 2-opt 自由跑，但每次最多 swap 几次
//         → 跨行大位移 swap 不会单步打乱；用户继续点下一步会再消 2-3 个交叉
//
// 验证目标：
//   1. 旧版复现场景（a0/b0 交换 + onStep）：2-opt 仍会做 swap，maxSwaps 限制生效
//   2. 旧版"不进行无交叉化"已不再发生
//   3. maxSwaps 不影响首帧 / 重置（无 maxSwaps 跑到收敛）
//   4. maxSwaps 边界：刚好到上限时停止，剩余交叉保留到下次调用

import { resolveCrossings } from '../utils/draw.js'
import { createLC21Engine }  from '../pages/sandbox/engine/lc21-machine.js'
import { createLC86Engine }  from '../pages/sandbox/engine/lc86-machine.js'

let ok = 0, fail = 0
function check(name, cond, detail) {
  if (cond) { ok++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name}: ${detail || ''}`) }
}

function countCrossingsLocal(state) {
  function ccw(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) }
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

function findNode(state, id) { return state.nodes.find(n => n.id === id) }

console.log('=== 用户原 bug 场景: LC-21 a0↔b0 交换后 onStep，旧版会完全打乱 ===')
console.log('=== 新行为: onStep 限 maxSwaps=3，2-opt 仍会跑（不是"不进行无交叉化"）===')
{
  const eng = createLC21Engine()
  let state = eng.getState()
  // 记录 a0 / b0 的原始位置
  const a0Orig = { ...findNode(state, 'a0') }
  const b0Orig = { ...findNode(state, 'b0') }
  // 模拟用户拖动：交换 a0 和 b0 的位置
  const a0Node = findNode(state, 'a0')
  const b0Node = findNode(state, 'b0')
  a0Node.x = b0Orig.x
  a0Node.y = b0Orig.y
  b0Node.x = a0Orig.x
  b0Node.y = a0Orig.y

  const crossingsBefore = countCrossingsLocal(state)
  // 模拟 onStep：maxSwaps=3
  const result = resolveCrossings(state, undefined, 3)
  const crossingsAfter = countCrossingsLocal(state)

  console.log(`  交换前交叉数: ${crossingsBefore}`)
  console.log(`  2-opt 后交叉数: ${crossingsAfter}`)
  console.log(`  2-opt swaps: ${result.swaps.length}`)

  // 关键回归点：2-opt 必须有动作（不能"直接不进行无交叉化"）
  check('onStep 触发 2-opt，且 swaps 数量在 [1, 3] 范围内',
    result.swaps.length >= 1 && result.swaps.length <= 3,
    `got swaps=${result.swaps.length}, expected 1..3`)
  // 关键约束：单步 swap 数不超过 3（防打乱）
  check('单步 swap 数 ≤ maxSwaps 上限', result.swaps.length <= 3,
    `got ${result.swaps.length}`)
  // 行为正确性：2-opt 改善了交叉（不是原地踏步）
  check('单步后交叉数下降（2-opt 有效）', crossingsAfter < crossingsBefore,
    `before=${crossingsBefore}, after=${crossingsAfter}`)
}

console.log('\n=== 旧版"不进行无交叉化"场景：用户拖过 a0（不动 b0）后 onStep ===')
{
  // 旧版锁：把 a0 加进 lockedSet，2-opt 跳过 a0 pair → 0 改善
  // 新版无锁：2-opt 自由跑，应该有 swap
  const eng = createLC21Engine()
  let state = eng.getState()
  // 模拟用户主动交换 a0↔b0：用 spread 快照 x/y（值类型），避免引用同步
  const a0Orig = { ...findNode(state, 'a0') }
  const b0Orig = { ...findNode(state, 'b0') }
  findNode(state, 'a0').x = b0Orig.x
  findNode(state, 'a0').y = b0Orig.y
  findNode(state, 'b0').x = a0Orig.x
  findNode(state, 'b0').y = a0Orig.y

  const result = resolveCrossings(state, undefined, 3)
  check('用户交换 a0↔b0 后 onStep 仍做 2-opt（修复"直接不进行无交叉化"）',
    result.swaps.length > 0,
    `got swaps=${result.swaps.length}, expected > 0`)
}

console.log('\n=== 首帧 / 重置场景：不设 maxSwaps，跑到收敛 ===')
{
  const eng = createLC21Engine()
  let state = eng.getState()
  // 故意破坏：a0 拖到 b 行尾 + b0 拖到 a 行尾，构造跨行交叉
  const a0Orig = { ...findNode(state, 'a0') }
  const b0Orig = { ...findNode(state, 'b0') }
  findNode(state, 'a0').x = b0Orig.x
  findNode(state, 'a0').y = b0Orig.y
  findNode(state, 'b0').x = a0Orig.x
  findNode(state, 'b0').y = a0Orig.y

  const crossingsBefore = countCrossingsLocal(state)
  const result = resolveCrossings(state, undefined)  // 无 maxSwaps
  const crossingsAfter = countCrossingsLocal(state)
  check('首帧 / 重置无 maxSwaps 限制：跑到收敛', crossingsAfter === 0,
    `before=${crossingsBefore}, after=${crossingsAfter}`)
  check('首帧 / 重置跨行场景可能做多次 swap', result.swaps.length >= 1,
    `got swaps=${result.swaps.length}`)
}

console.log('\n=== 单链表 LC-86: onStep 限 maxSwaps 仍工作（无回归）===')
{
  const eng = createLC86Engine()
  let state = eng.getState()
  const before = countCrossingsLocal(state)
  const result = resolveCrossings(state, undefined, 3)
  const after = countCrossingsLocal(state)
  check('LC-86 maxSwaps=3 后交叉数 ≤ 前', after <= before,
    `before=${before} after=${after}`)
}

console.log('\n=== maxSwaps=0: 完全不 swap（边界）===')
{
  const eng = createLC21Engine()
  let state = eng.getState()
  const result = resolveCrossings(state, undefined, 0)
  check('maxSwaps=0 时 swaps 为空', result.swaps.length === 0,
    `got ${result.swaps.length}`)
}

console.log('\n=== maxSwaps 边迭代：分多次调用逐步收敛 ===')
{
  const eng = createLC21Engine()
  let state = eng.getState()
  // 故意构造需要多个 swap 才能消除交叉的状态
  // 原始：a0/a1/a2 在 x=200/340/480 y=280；b0/b1/b2 在 x=200/340/480 y=440
  // 破坏：a0↔b0 交换 + a1/b1 错位
  const a0Orig = { ...findNode(state, 'a0') }
  const b0Orig = { ...findNode(state, 'b0') }
  findNode(state, 'a0').x = b0Orig.x
  findNode(state, 'a0').y = b0Orig.y
  findNode(state, 'b0').x = a0Orig.x
  findNode(state, 'b0').y = a0Orig.y
  // 再把 a1 和 b1 也错位
  const a1X = findNode(state, 'a1').x
  const b1X = findNode(state, 'b1').x
  findNode(state, 'a1').x = b1X
  findNode(state, 'b1').x = a1X
  const initialCrossings = countCrossingsLocal(state)

  // 模拟 3 次 onStep：每次限 3 swap
  let totalSwaps = 0
  let crossings = initialCrossings
  for (let s = 0; s < 3; s++) {
    const r = resolveCrossings(state, undefined, 3)
    totalSwaps += r.swaps.length
    crossings = countCrossingsLocal(state)
    if (crossings === 0) break
  }
  check('3 次 maxSwaps=3 的 onStep 累计 swap 数 >= 1', totalSwaps >= 1,
    `totalSwaps=${totalSwaps}, initial=${initialCrossings}`)
  console.log(`  初始 ${initialCrossings} 个交叉 → 3 次调用后剩 ${crossings}, 累计 ${totalSwaps} swap`)
}

console.log(`\n=== Summary ===`)
console.log(`OK: ${ok}, FAIL: ${fail}`)
process.exit(fail === 0 ? 0 : 1)
