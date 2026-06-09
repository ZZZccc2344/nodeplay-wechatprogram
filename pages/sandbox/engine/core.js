// pages/sandbox/engine/core.js
// 新版 sandbox 场景引擎：用不可变场景快照描述算法进程，页面只负责布局与交互。

function cloneValue(value) {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(cloneValue)
  const out = {}
  Object.keys(value).forEach((key) => { out[key] = cloneValue(value[key]) })
  return out
}

function freezeValue(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) return value
  Object.freeze(value)
  Object.keys(value).forEach((key) => freezeValue(value[key]))
  return value
}

function createNode(id, label, options) {
  const opt = options || {}
  return {
    id,
    label,
    role: opt.role || 'data',
    listId: opt.listId || 'main',
    x: opt.x || 0,
    y: opt.y || 0,
    pinned: !!opt.pinned
  }
}

function edge(from, to, type, label) {
  return {
    from,
    to: to === undefined ? null : to,
    type: type || 'next',
    label: label || ''
  }
}

function chain(ids, type) {
  const out = []
  for (let i = 0; i < ids.length; i++) {
    out.push(edge(ids[i], i + 1 < ids.length ? ids[i + 1] : null, type || 'next'))
  }
  return out
}

function markSet(ids) {
  const set = {}
  ;(ids || []).forEach((id) => { set[id] = true })
  return set
}

function buildState(definition, index, input) {
  const spec = input || {}
  const highlighted = markSet(spec.highlight)
  const muted = markSet(spec.muted)
  const listOverrides = spec.listId || {}
  const nodeExtra = spec.node || {}
  const nodes = definition.nodes.map((source) => {
    const n = cloneValue(source)
    if (listOverrides[n.id]) n.listId = listOverrides[n.id]
    if (highlighted[n.id]) n.highlight = true
    if (muted[n.id]) n.dimmed = true
    if (nodeExtra[n.id]) Object.assign(n, cloneValue(nodeExtra[n.id]))
    return n
  })

  return {
    problemId: definition.id,
    title: definition.title,
    difficulty: definition.difficulty,
    kind: spec.kind || definition.kind || 'linked-list',
    stepIndex: index,
    totalSteps: definition.steps.length - 1,
    phase: spec.phase || '',
    headline: spec.headline || definition.title,
    log: spec.log || '',
    detail: spec.detail || '',
    reason: spec.reason || spec.why || '',
    effect: spec.effect || '',
    codeLine: spec.codeLine || '',
    invariant: spec.invariant || definition.invariant || '',
    nodes,
    edges: cloneValue(spec.edges || []),
    pointers: cloneValue(spec.pointers || {}),
    hasStack: !!(spec.hasStack || definition.hasStack),
    stack: cloneValue(spec.stack || []),
    hasHeap: !!(spec.hasHeap || definition.hasHeap),
    heap: cloneValue(spec.heap || []),
    regions: cloneValue(spec.regions || definition.regions || []),
    links: cloneValue(spec.links || []),
    badges: cloneValue(spec.badges || []),
    warnings: cloneValue(spec.warnings || []),
    // 通用可视化模型：数组/矩阵/树/图/DP 均通过这些字段声明，布局层补坐标。
    arrays: cloneValue(spec.arrays || definition.arrays || []),
    bars: cloneValue(spec.bars || definition.bars || []),
    matrix: cloneValue(spec.matrix || definition.matrix || null),
    tree: cloneValue(spec.tree || definition.tree || null),
    graph: cloneValue(spec.graph || definition.graph || null),
    dpTable: cloneValue(spec.dpTable || definition.dpTable || null),
    variables: cloneValue(spec.variables || []),
    queue: cloneValue(spec.queue || []),
    callStack: cloneValue(spec.callStack || []),
    answer: spec.answer || '',
    narration: cloneValue(spec.narration || [])
  }
}

class ScenarioEngine {
  constructor(definition) {
    if (!definition || !definition.id || !Array.isArray(definition.nodes) || !Array.isArray(definition.steps)) {
      throw new Error('ScenarioEngine: invalid scenario definition')
    }
    const states = definition.steps.map((step, index) => buildState(definition, index, step))
    this.meta = freezeValue({
      id: definition.id,
      title: definition.title,
      difficulty: definition.difficulty,
      summary: definition.summary || '',
      tips: cloneValue(definition.tips || [])
    })
    this._states = freezeValue(states)
    this._cursor = 0
    this.totalSteps = states.length - 1
  }

  get stepIndex() { return this._cursor }
  get isDone() { return this._cursor >= this.totalSteps }

  getState() {
    return cloneValue(this._states[this._cursor])
  }

  next() {
    if (this.isDone) return null
    this._cursor += 1
    return this.getState()
  }

  prev() {
    if (this._cursor <= 0) return null
    this._cursor -= 1
    return this.getState()
  }

  reset() {
    this._cursor = 0
    return this.getState()
  }
}

function createScenarioEngine(definition) {
  return new ScenarioEngine(definition)
}

export { ScenarioEngine, createScenarioEngine, createNode, edge, chain, cloneValue, freezeValue }
