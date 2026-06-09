// tools/sim-tween.mjs
// 验证 tween 引擎：模拟 easeInOut 推进，确认节点 x 正确收敛到 toX

// 复制 sandbox 里的 easeInOut + interp（纯函数，不依赖 Page）
function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}
function interp(anim, now) {
  const t = Math.min(1, (now - anim.t0) / anim.duration)
  if (t >= 1) return anim.toX
  return anim.fromX + (anim.toX - anim.fromX) * easeInOut(t)
}

let ok = 0, fail = 0
function check(name, cond, detail) {
  if (cond) { ok++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name}: ${detail || ''}`) }
}

console.log('=== easeInOut 端点 ===')
check('easeInOut(0) = 0', Math.abs(easeInOut(0) - 0) < 1e-9, `got ${easeInOut(0)}`)
check('easeInOut(0.5) = 0.5', Math.abs(easeInOut(0.5) - 0.5) < 1e-9, `got ${easeInOut(0.5)}`)
check('easeInOut(1) = 1', Math.abs(easeInOut(1) - 1) < 1e-9, `got ${easeInOut(1)}`)

console.log('\n=== 单 swap tween: fromX=100, toX=400, duration=260ms ===')
{
  const anim = { fromX: 100, toX: 400, t0: 1000, duration: 260 }
  const samples = []
  for (let dt = 0; dt <= 260; dt += 65) {
    samples.push({ dt, x: interp(anim, 1000 + dt).toFixed(2) })
  }
  console.log('  ' + samples.map(s => `t=${s.dt}ms→x=${s.x}`).join('  '))
  check('t=0 x=100', Math.abs(interp(anim, 1000) - 100) < 1e-9)
  check('t=130 x≈250（easeInOut 中点）', Math.abs(interp(anim, 1130) - 250) < 1e-9)
  check('t=260 x=400', Math.abs(interp(anim, 1260) - 400) < 1e-9)
  check('t=400 x=400（结束）', Math.abs(interp(anim, 1400) - 400) < 1e-9)
}

console.log('\n=== 已有 tween 中再注册新 tween：fromX 取当前插值 ===')
// 模拟 _applySwapTweens 的"取当前插值作为新 fromX"逻辑
{
  const animations = new Map()
  const t0 = 1000
  // 第一次注册 a: 100→400
  animations.set('a', { fromX: 100, toX: 400, t0, duration: 260 })
  // 50ms 后又触发新 swap：a 的 fromX 应取 100→400 此刻的插值
  const now1 = 1050
  const existing = animations.get('a')
  const aFrom = existing ? interp(existing, now1) : 200
  const interpolatedAt50 = interp({ fromX: 100, toX: 400, t0, duration: 260 }, now1)
  console.log(`  50ms 时 a 插值 x = ${interpolatedAt50.toFixed(2)}`)
  check('新 tween fromX = 此刻插值', Math.abs(aFrom - interpolatedAt50) < 0.01)
  // 注册新 tween: a 从此刻插值 → 350（回退）
  animations.set('a', { fromX: aFrom, toX: 350, t0: now1, duration: 260 })
  // 验证结束时 (now1+260) 到达 350
  check('新 tween 结束到 350', Math.abs(interp(animations.get('a'), now1 + 260) - 350) < 1e-9)
}

console.log('\n=== _cancelTweenForNode 行为 ===')
{
  const animations = new Map()
  animations.set('a', { fromX: 100, toX: 200, t0: 0, duration: 100 })
  animations.set('b', { fromX: 200, toX: 100, t0: 0, duration: 100 })
  check('起始 2 个 tween', animations.size === 2)
  animations.delete('a')
  check('删除 a 后剩 1 个', animations.size === 1)
  check('a 不在 map 中', !animations.has('a'))
  check('b 还在', animations.has('b'))
  animations.clear()
  check('clear 后 0 个', animations.size === 0)
}

console.log('\n=== resolveCrossings 返回 swaps 后 _applySwapTweens 流程 ===')
import('../utils/draw.js').then(async (drawMod) => {
  const { resolveCrossings } = drawMod
  // 构造会触发 1 个 swap 的场景：X 形 4 节点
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
  const result = resolveCrossings(state)
  check('resolveCrossings 至少 1 个 swap', result.swaps.length >= 1, `got ${result.swaps.length}`)
  check('最终交叉数 = 0', result.crossings === 0, `got ${result.crossings}`)
  check('所有 swap 字段都有效', result.swaps.every(s =>
    s.aFromX !== undefined && s.aToX !== undefined &&
    s.bFromX !== undefined && s.bToX !== undefined))
  // 模拟 _applySwapTweens：把 swaps 注册到 animations map（每个 swap 注册 aId 和 bId）
  const animations = new Map()
  for (const s of result.swaps) {
    animations.set(s.aId, { fromX: s.aFromX, toX: s.aToX, t0: 0, duration: 260 })
    animations.set(s.bId, { fromX: s.bFromX, toX: s.bToX, t0: 0, duration: 260 })
  }
  // 节点数 ≤ swaps×2（同一节点可能出现在多个 swap 里，Map.set 覆盖）
  // 但节点数 ≥ 2（至少有一对被交换了）+ ≤ 节点总数（不可能超过 state.nodes）
  check('animations 注册数 ≤ swaps×2', animations.size <= result.swaps.length * 2, `got ${animations.size}`)
  check('animations 注册数 ≥ 2', animations.size >= 2, `got ${animations.size}`)
  check('animations 注册数 ≤ 节点总数', animations.size <= state.nodes.length, `got ${animations.size} vs ${state.nodes.length}`)

  console.log(`\n=== Summary ===`)
  console.log(`OK: ${ok}, FAIL: ${fail}`)
  process.exit(fail === 0 ? 0 : 1)
})
