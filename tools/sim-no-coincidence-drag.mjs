// tools/sim-no-coincidence-drag.mjs
// 扩展回归测试：节点不重合约束作用范围 = 2-opt + 拖动 clamp + _applyLayout 兜底
//
// 验证目标：
//   1. hasSameRowCoincidence(state) 检测器：跨行同 x 不报，同行同 x 报
//   2. findNearestFreeX(state, dragId, targetX, minX, maxX)：
//      a) targetX 空闲 → 返回 targetX
//      b) targetX 被同 y 节点占 → 返回左右最近空闲 x
//      c) 跨行节点占 targetX 不算（不同 y 允许同 x）
//      d) 越界（< minX / > maxX）跳过该方向
//      e) 左右都不空闲时 fallback 到 targetX（不抛错）
//   3. 集成：用户拖 a1 撞 a0 → 落点不是 a0.x

import { hasSameRowCoincidence, findNearestFreeX } from '../utils/draw.js'
import { createLC21Engine } from '../pages/sandbox/engine/lc21-machine.js'
import { createLC86Engine } from '../pages/sandbox/engine/lc86-machine.js'

let ok = 0, fail = 0
function check(name, cond, detail) {
  if (cond) { ok++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name}: ${detail || ''}`) }
}

console.log('=== hasSameRowCoincidence 检测器 ===')
{
  // 跨行同 x：a0(200,280) 和 b0(200,440) 同行同 x
  const cross = {
    nodes: [
      { id: 'a0', x: 200, y: 280, listId: 'a' },
      { id: 'a1', x: 340, y: 280, listId: 'a' },
      { id: 'b0', x: 200, y: 440, listId: 'b' },
      { id: 'b1', x: 340, y: 440, listId: 'b' }
    ]
  }
  check('跨行同 x 不报（合法布局）', hasSameRowCoincidence(cross) === null,
    `got ${JSON.stringify(hasSameRowCoincidence(cross))}`)

  // 同行同 x：a0 和 a1 都在 y=280
  const same = {
    nodes: [
      { id: 'a0', x: 200, y: 280, listId: 'a' },
      { id: 'a1', x: 200, y: 280, listId: 'a' },  // 撞了
      { id: 'b0', x: 200, y: 440, listId: 'b' }
    ]
  }
  const r = hasSameRowCoincidence(same)
  check('同行同 x 必报', r !== null && r[0] === 'a0' && r[1] === 'a1',
    `got ${JSON.stringify(r)}`)

  // 边界：空 state、null state
  check('null state 安全返回 null', hasSameRowCoincidence(null) === null)
  check('空 nodes 数组安全返回 null', hasSameRowCoincidence({ nodes: [] }) === null)
}

console.log('\n=== findNearestFreeX 基础场景 ===')
{
  // 3 节点同行，a0@a=200, a1@340, a2@480；拖 a1 到 a0 位置（200）
  const state = {
    nodes: [
      { id: 'a0', x: 200, y: 280, listId: 'a' },
      { id: 'a1', x: 340, y: 280, listId: 'a' },
      { id: 'a2', x: 480, y: 280, listId: 'a' }
    ]
  }
  // 拖 a1 → targetX=200，被 a0 占。期望：返回 340（a1 原位置，左侧 step 1 也撞 a0）
  // 实际：step 1 left=199 OK, step 1 right=201 OK。targetX=200 撞 a0，left=199 空闲 → 199
  const r1 = findNearestFreeX(state, 'a1', 200, 0, 1000)
  check('targetX 被同 y 占 → 返回最近空闲 x', r1 === 199,
    `got ${r1}`)

  // targetX 空闲 → 直接返回
  const r2 = findNearestFreeX(state, 'a1', 250, 0, 1000)
  check('targetX 空闲 → 直接返回', r2 === 250,
    `got ${r2}`)

  // 拖 a1 到 a2 位置（480）→ 480 被 a2 占。step 1: left=479 OK（a0=200, a1=340, a2=480 都不撞）
  const r3 = findNearestFreeX(state, 'a1', 480, 0, 1000)
  check('拖到 a2 位置 → 返回 479（左 1 步空闲）', r3 === 479,
    `got ${r3}`)
}

console.log('\n=== findNearestFreeX 跨行场景 ===')
{
  // a 行 3 个 + b 行 3 个。拖 b0 到 200（和 a0 同 x）
  // 但 b0.y=440（b 行），targetX=200 在 a 行是 a0 占的，b 行 b0 自身占 200
  // 拖动后 b0.y 不变（用户只横拖），targetX=200 在 b 行 0 占用 → fallback
  const state = {
    nodes: [
      { id: 'a0', x: 200, y: 280, listId: 'a' },
      { id: 'a1', x: 340, y: 280, listId: 'a' },
      { id: 'a2', x: 480, y: 280, listId: 'a' },
      { id: 'b0', x: 200, y: 440, listId: 'b' },
      { id: 'b1', x: 340, y: 440, listId: 'b' },
      { id: 'b2', x: 480, y: 440, listId: 'b' }
    ]
  }
  // 拖 b0 → targetX=200。b 行只有 b0 自己 200 占用（b0 自身被排除）
  // → 200 空闲 → 返回 200
  const r1 = findNearestFreeX(state, 'b0', 200, 0, 1000)
  check('跨行同 x 允许：拖 b0 到 200 OK（a0 在不同 y）', r1 === 200,
    `got ${r1}`)

  // 拖 b0 到 340（和 b1 撞）
  // b 行 b1 占 340（自身被排除），200 空闲 → step 1 left=339, right=341 都没人占 → 339
  const r2 = findNearestFreeX(state, 'b0', 340, 0, 1000)
  check('同 y 撞 b1 → 返回 339', r2 === 339,
    `got ${r2}`)
}

console.log('\n=== findNearestFreeX 边界场景 ===')
{
  // 越界：左边距 0，右边距 1000；拖到 -50（越界）→ 不允许
  const state = {
    nodes: [
      { id: 'a0', x: 200, y: 280, listId: 'a' },
      { id: 'a1', x: 340, y: 280, listId: 'a' }
    ]
  }
  const r1 = findNearestFreeX(state, 'a1', -50, 0, 1000)
  // -50 越界 → step 1 left=-51 也越界；right=-49 越界；继续 step 2 left=-52, right=-48...
  // 整个左侧方向都越界；step 1 right=-49 越界（<0）。会一直扫到 left/right 都出 [0, 1000] 范围
  // 扫到 right=1 才 inBounds（>0）且空闲 → 返回 1
  // 实际：right=-49 < 0 → 越界；right=-48 越界 ... right=0 inBounds 但 0 跟 a1.x 无关，是空 → 返回 0
  // 不对：scan 顺序 step 1: left=-51, right=-49; step 2: left=-52, right=-48; ...
  // 左侧永远在变负数，右侧从 -49 升到 ... 1 时 inBounds 且无 a0=200 冲突 → 返回 1
  check('越界 targetX → 落点进入边界内', r1 >= 0 && r1 <= 1000,
    `got ${r1}`)

  // targetX 越界但左右都无空闲（在画布右侧被钉死）
  // 画布宽度仅够 1 个节点，且目标 y 行已满 → fallback 到 targetX
  // 2 个节点同行，拖其中一个到画布外很远的地方
  const tight = {
    nodes: [
      { id: 'a0', x: 0, y: 280, listId: 'a' },
      { id: 'a1', x: 52, y: 280, listId: 'a' }
    ]
  }
  // 拖 a1 到 5000（远超边界）→ 越界 → 扫到边界内最近空闲
  // 边界 [0, 1000]，a0 占 0，a1 自身 52 被排除 → 1 空闲
  const r2 = findNearestFreeX(tight, 'a1', 5000, 0, 1000)
  check('targetX 越界远 → 落点进入边界内', r2 >= 0 && r2 <= 1000 && r2 !== 0,
    `got ${r2}`)

  // minX/maxX undefined 不约束边界
  const r3 = findNearestFreeX(state, 'a1', 200, undefined, undefined)
  check('无边界约束：targetX 撞 → 返回最近空闲', r3 === 199,
    `got ${r3}`)
}

console.log('\n=== 集成：模拟用户拖 a1 撞 a0，落点不是 a0.x ===')
{
  // 真实 LC-21 engine：a0(200,280), a1(340,280), a2(480,280)
  const eng = createLC21Engine()
  const state = eng.getState()
  // 拖 a1 → 期望 x=200（a0 的位置）
  const targetX = 200
  const nx = findNearestFreeX(state, 'a1', targetX, 0, 1000)
  // 落点不能是 200（a0 占）
  check('拖 a1 撞 a0 → 落点不是 200', nx !== 200,
    `got ${nx}`)
  // 落点应不与同 y 任何节点撞
  const after = state.nodes.map(n => n.id === 'a1' ? { ...n, x: nx } : n)
  const coinc = hasSameRowCoincidence({ nodes: after })
  check('拖动后无同行同 x', coinc === null,
    coinc ? `${coinc[0]} & ${coinc[1]}` : '')

  // 拖 a1 到合法 x（250）→ 落点 = 250
  const nx2 = findNearestFreeX(state, 'a1', 250, 0, 1000)
  check('拖 a1 到空闲 x → 落点 = 250', nx2 === 250,
    `got ${nx2}`)
}

console.log('\n=== 集成：_applyLayout 兜底（2-opt + 拖动 clamp 后应无同行重合）===')
{
  // 真实 LC-86 engine：单链均匀铺开，2-opt 不动 → 无重合
  const eng = createLC86Engine()
  const state = eng.getState()
  const { resolveCrossings } = await import('../utils/draw.js')
  resolveCrossings(state, undefined)
  const coinc = hasSameRowCoincidence(state)
  check('LC-86 _applyLayout 末无同行同 x', coinc === null,
    coinc ? `${coinc[0]} & ${coinc[1]}` : '')

  // 真实 LC-21 engine：a0↔b0 拖动后 2-opt 收敛到无交叉 + 无重合
  const eng21 = createLC21Engine()
  const s21 = eng21.getState()
  // 模拟用户交换 a0↔b0（位置都换）
  const a0Orig = { ...s21.nodes.find(n => n.id === 'a0') }
  const b0Orig = { ...s21.nodes.find(n => n.id === 'b0') }
  s21.nodes.find(n => n.id === 'a0').x = b0Orig.x
  s21.nodes.find(n => n.id === 'a0').y = b0Orig.y
  s21.nodes.find(n => n.id === 'b0').x = a0Orig.x
  s21.nodes.find(n => n.id === 'b0').y = a0Orig.y
  // 走 2-opt（head-swap 场景 3 swaps 收敛）
  resolveCrossings(s21, undefined, 3)
  const c21 = hasSameRowCoincidence(s21)
  check('LC-21 头结点交换 + 2-opt 末无同行同 x', c21 === null,
    c21 ? `${c21[0]} & ${c21[1]}` : '')
}

console.log('\n=== 回归：拖动 y 抖动场景（用户报告：LC-86 n0 拖过 360 不 clamp）===')
{
  // 模拟用户拖 n0：手指 y 抖 ±10px，n0.y 跟着抖；其他节点 y 固定 = 141
  // 旧版 findNearestFreeX 用 n.y === drag.y → drag.y 抖到 131 时不撞
  // 新版用 listId === drag.listId → drag.listId 固定 'small' → 始终找同 listId 节点
  const state = {
    nodes: [
      { id: 'sd', x: 50,   y: 141, listId: 'small' },
      { id: 'ld', x: 50,   y: 320, listId: 'large' },
      { id: 'n0', x: 156,  y: 131, listId: 'small' },  // y 抖到 131（差 10px）
      { id: 'n3', x: 227,  y: 141, listId: 'small' },
      { id: 'n5', x: 316,  y: 141, listId: 'small' },
      { id: 'n1', x: 156,  y: 320, listId: 'large' },
      { id: 'n2', x: 227,  y: 320, listId: 'large' },
      { id: 'n4', x: 316,  y: 320, listId: 'large' }
    ]
  }
  // 拖 n0 试图到 n3.x=227。期望：listId 匹配 → n3 进 occupied → clamp 到 226
  const r1 = findNearestFreeX(state, 'n0', 227, 0, 1000)
  check('n0 拖到 227（撞 n3，y 抖 10px）→ clamp 到 226', r1 === 226,
    `got ${r1}`)

  // 拖 n0 到 n5.x=316，y 抖到 200（跨行），listId 仍是 'small' → n5 进 occupied
  // 但 n0 拖到 y=200 时 listId 还是 'small'（用户没改 listId），findFreeX 按 listId 找
  // 实际 y=200 不在任何 listId 的标准 y 上（small=141, large=320），
  // 但 findFreeX 不看 y，只看 listId，所以 same-listId 的 sd/n3/n5 都进 occupied
  state.nodes.find(n => n.id === 'n0').y = 200  // 跨行
  const r2 = findNearestFreeX(state, 'n0', 316, 0, 1000)
  check('n0 跨行拖到 316（y=200，listId=small 仍撞 n5）→ clamp 到 315', r2 === 315,
    `got ${r2}`)

  // 拖 n0 改 listId（模拟用户把它从 small 拖到 large 行）
  // 这种 case 在 onCanvasMove 里 listId 不会变（业务上不实现改 listId）
  // 所以 findFreeX 始终按原 listId 找。这是已知限制，记录在 docs
}

console.log('\n=== 回归：浮点坐标容差（用户报告：n0 拖到 n3@227.33 不 clamp）===')
{
  // 真实 _applyLayout 后 n3.x = 227.3333...（来自 cssW=366, step=88.67 计算）
  // 用户触摸落点 targetX=227（整数）
  // 旧版 Set.has(227) === false（SameValueZero 不等 227 vs 227.33）→ 误判空闲
  // 新版用 EPS=0.5 容差 → 命中
  const state = {
    nodes: [
      { id: 'sd', x: 50,           y: 141, listId: 'small' },
      { id: 'n0', x: 138.67,       y: 131, listId: 'small' },
      { id: 'n3', x: 227.3333333,  y: 141, listId: 'small' },  // 浮点！
      { id: 'n5', x: 316,          y: 141, listId: 'small' },
      { id: 'ld', x: 50,           y: 320, listId: 'large' },
      { id: 'n1', x: 138.67,       y: 320, listId: 'large' },
      { id: 'n2', x: 227.33,       y: 320, listId: 'large' },
      { id: 'n4', x: 316,          y: 320, listId: 'large' }
    ]
  }
  // 用户拖 n0 到 n3 浮点位置（手指落点整数 227）→ 应 clamp 到 226
  const r1 = findNearestFreeX(state, 'n0', 227, 0, 1000)
  check('n0 拖到 227（n3@227.33 浮点）→ 容差 0.5 命中 → clamp 到 226', r1 === 226,
    `got ${r1}`)

  // 用户拖 n0 到 n3 浮点精确值（targetX=227.33）→ 也应 clamp 到 227 或 228
  // 实际：227.33 命中自身不是，n3.x=227.33 命中，scan: left=226.33 空闲 → 返回 226.33
  const r2 = findNearestFreeX(state, 'n0', 227.33, 0, 1000)
  check('n0 拖到 227.33（精确值撞 n3）→ clamp 到 226.33', Math.abs(r2 - 226.33) < 0.5,
    `got ${r2}`)

  // hasSameRowCoincidence 浮点容差：n0@138.67 y=131 vs n1@138.67 y=320 不同 y
  // 浮点坐标同行同 x 才能被 hasSameRowCoincidence 检出，跨 y 不算
  const has1 = hasSameRowCoincidence(state)
  check('浮点跨 y 同行同 x → 不会报（n0 y=131 vs n1 y=320）', has1 === null,
    `got ${JSON.stringify(has1)}`)

  // 真重合：n0@138.67 small 行的某个 y 同行节点也放 138.67
  state.nodes.push({ id: 'fake', x: 138.67, y: 131, listId: 'small' })
  const has2 = hasSameRowCoincidence(state)
  check('同行（y=131）浮点同 x → 必报', has2 !== null && has2[0] === 'n0' && has2[1] === 'fake',
    `got ${JSON.stringify(has2)}`)
}

console.log(`\n=== Summary ===`)
console.log(`OK: ${ok}, FAIL: ${fail}`)
process.exit(fail === 0 ? 0 : 1)
