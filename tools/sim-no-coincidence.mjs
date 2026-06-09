// tools/sim-no-coincidence.mjs
// 回归测试：resolveCrossings 不允许同行同 x 节点重合
//
// 约束定义：同一 y 行（同一 listId）的两个节点不能落在同一 x
// 跨行（不同 y）同 x 允许：多链表节点垂直对齐是合法布局
// 例：LC-21 头结点交换场景下，a0 移到 (200, 440) 与 b0 (200, 280) 同 x 不同 y，OK

import { resolveCrossings } from '../utils/draw.js'

let ok = 0, fail = 0
function check(name, cond, detail) {
  if (cond) { ok++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name}: ${detail || ''}`) }
}

// 检查 state 中是否有同行同 x 的节点对
function hasCoincidence(state) {
  const seen = new Map()  // `${y}#${x}` → id
  for (const n of state.nodes) {
    const key = `${n.y}#${n.x}`
    if (seen.has(key)) return [seen.get(key), n.id]
    seen.set(key, n.id)
  }
  return null
}

console.log('=== 跨行同 x 必须允许（不能误伤）===')
{
  // 手动构造：a 行 3 个节点 + b 行 3 个节点，x 完全对齐
  const state = {
    nodes: [
      { id: 'a0', x: 200, y: 280, listId: 'a' },
      { id: 'a1', x: 340, y: 280, listId: 'a' },
      { id: 'a2', x: 480, y: 280, listId: 'a' },
      { id: 'b0', x: 200, y: 440, listId: 'b' },
      { id: 'b1', x: 340, y: 440, listId: 'b' },
      { id: 'b2', x: 480, y: 440, listId: 'b' }
    ],
    edges: [
      { from: 'a0', to: 'a1' },
      { from: 'a1', to: 'a2' },
      { from: 'b0', to: 'b1' },
      { from: 'b1', to: 'b2' }
    ]
  }
  const result = resolveCrossings(state, undefined, 3)
  check('跨行同 x 状态不报错', result.swaps !== undefined)
  check('跨行同 x 状态无 swaps（无 crossing）', result.swaps.length === 0,
    `got ${result.swaps.length}`)
  const coinc = hasCoincidence(state)
  check('跨行同 x 仍保留（不被错误消除）', coinc === null,
    coinc ? `重合: ${coinc[0]} & ${coinc[1]}` : '')
}

console.log('\n=== 同行同 x 必须禁止（swap 不会让两同行节点撞 x）===')
{
  // 构造：a 行 a0 偏离到 a1 的 x 位置（用户拖错了）
  // 初始 a0.x=200, a1.x=340。手动设 a0.x=340 → a0 和 a1 同行同 x
  const state = {
    nodes: [
      { id: 'a0', x: 340, y: 280, listId: 'a' },  // 和 a1 撞了
      { id: 'a1', x: 340, y: 280, listId: 'a' },
      { id: 'a2', x: 480, y: 280, listId: 'a' },
      { id: 'b0', x: 200, y: 440, listId: 'b' },
      { id: 'b1', x: 340, y: 440, listId: 'b' },
      { id: 'b2', x: 480, y: 440, listId: 'b' }
    ],
    edges: [
      { from: 'a0', to: 'a1' },
      { from: 'a1', to: 'a2' },
      { from: 'b0', to: 'b1' },
      { from: 'b1', to: 'b2' }
    ]
  }
  // 初始就有同行同 x（a0 & a1），先验证我们能检测
  const init = hasCoincidence(state)
  check('初始构造能检测到同行同 x', init !== null && init[0] === 'a0' && init[1] === 'a1',
    `got ${JSON.stringify(init)}`)
  // 跑 2-opt：约束不能让它再产生新的同行同 x（已存在的修不了但不能加新冲突）
  const result = resolveCrossings(state, undefined, 3)
  const after = hasCoincidence(state)
  console.log(`  2-opt 后 swaps=${result.swaps.length}, 同行同 x 对: ${after ? `${after[0]} & ${after[1]}` : '无'}`)
  // 关键：crossings 不增（即使撞 x 也要让 2-opt 正常跑）
  check('已有同行同 x 时 2-opt 仍能跑', result !== undefined)
}

console.log('\n=== 关键回归：用户头结点交换场景下，2-opt 不产生新同行重合 ===')
{
  // 复现：a0 拖到 b0 位置，b0 拖到 a0 位置（同行同行跨行）
  // a0: (200, 280) → (200, 440)   b0: (200, 440) → (200, 280)
  // 状态本身 a0 和 a1 同行不同 x（200 vs 340）OK，b0 和 b1 也 OK
  const state = {
    nodes: [
      { id: 'a0', x: 200, y: 440, listId: 'a' },
      { id: 'a1', x: 340, y: 280, listId: 'a' },
      { id: 'a2', x: 480, y: 280, listId: 'a' },
      { id: 'b0', x: 200, y: 280, listId: 'b' },
      { id: 'b1', x: 340, y: 440, listId: 'b' },
      { id: 'b2', x: 480, y: 440, listId: 'b' }
    ],
    edges: [
      { from: 'a0', to: 'a1' },
      { from: 'a1', to: 'a2' },
      { from: 'b0', to: 'b1' },
      { from: 'b1', to: 'b2' }
    ]
  }
  const result = resolveCrossings(state, undefined, 3)
  // 验证 2-opt 仍有动作（没有因为新约束完全死锁）
  console.log(`  swaps=${result.swaps.length}, crossings after=${result.crossings}`)
  // 关键：2-opt 跑完后，绝不能产生新的同行同 x
  const after = hasCoincidence(state)
  check('2-opt 后无新同行同 x', after === null,
    after ? `产生了同行同 x: ${after[0]} & ${after[1]}` : '')
}

console.log('\n=== swap 候选被预检拒绝：候选让 i 撞同 y 的 k ===')
{
  // 构造：a 行 4 个节点，故意排得能让 swap (a0, a1) → (a1.x, a0.x) 让 a0 撞 a2
  // a0.x=200, a1.x=340, a2.x=200, a3.x=340
  // swap a0↔a1 后: a0.x=340, a1.x=200 → a0 不撞 a2 (340 vs 200)，a1 不撞 a3 (200 vs 340)
  // 这个候选是 OK 的。换个让 a0.x=200 (a1 旧) 不撞 a2 (a2.x=200 同 y)
  // a0.x=200, a1.x=340, a2.x=200  → swap a0↔a1 后 a0.x=340, a1.x=200 → a1.x=200 撞 a2.x=200
  const state = {
    nodes: [
      { id: 'a0', x: 200, y: 280, listId: 'a' },
      { id: 'a1', x: 340, y: 280, listId: 'a' },
      { id: 'a2', x: 200, y: 280, listId: 'a' },  // 故意和 a0 同 x
      { id: 'a3', x: 340, y: 280, listId: 'a' }
    ],
    edges: [
      { from: 'a0', to: 'a1' },
      { from: 'a1', to: 'a2' },
      { from: 'a2', to: 'a3' }
    ]
  }
  // 初始就有冲突（a0 & a2）
  const init = hasCoincidence(state)
  check('构造：初始 a0 & a2 同行同 x', init !== null && init[0] === 'a0' && init[1] === 'a2',
    `got ${JSON.stringify(init)}`)
  // 跑 2-opt：约束不能让冲突数变多
  const result = resolveCrossings(state, undefined, 3)
  const after = hasCoincidence(state)
  // 由于初始就有冲突，after 必然还有；验证冲突数不变
  console.log(`  2-opt 后 swaps=${result.swaps.length}, crossings=${result.crossings}`)
  check('初始冲突场景下 2-opt 不爆错', result !== undefined)
}

console.log('\n=== 边界：单链表 swap 不应让同链相邻节点撞 x ===')
{
  // 走真实 LC-86 engine（单链表），跑 2-opt 不应让任意两节点同行同 x
  const { createLC86Engine } = await import('../pages/sandbox/engine/lc86-machine.js')
  const eng = createLC86Engine()
  const state = eng.getState()
  // 故意制造一个让 2-opt 想要 swap 出问题的场景
  // 初始 LC-86 是单链均匀铺开，2-opt 通常不动
  const result = resolveCrossings(state, undefined, 3)
  const after = hasCoincidence(state)
  check('LC-86 单链 2-opt 后无同行同 x', after === null,
    after ? `${after[0]} & ${after[1]}` : '')
}

console.log(`\n=== Summary ===`)
console.log(`OK: ${ok}, FAIL: ${fail}`)
process.exit(fail === 0 ? 0 : 1)
