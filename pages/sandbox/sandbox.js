// pages/sandbox/sandbox.js
// 新版 sandbox 页面控制器：场景引擎 / 布局 / 渲染 / 用户操作分层。

import { createSandboxEngine, getSandboxMeta } from './engine/registry.js'
import { buildDrawList } from './engine/linked-list-renderer.js'
import { paintCommands } from './engine/painter.js'
import {
  layoutState, rememberNodePositions, moveNodeSafely,
  hitTestNode, inspectVisualModel, shuffleSomeNodes, layoutHealth
} from './engine/layout.js'

function safeId(options) {
  const raw = options && options.id ? String(options.id) : ''
  try { return decodeURIComponent(raw) } catch (e) { return raw }
}

function asPercent(step, total) {
  if (!total) return 100
  return Math.max(0, Math.min(100, Math.round((step / total) * 100)))
}

function makeLog(kind, title, detail, codeLine) {
  return {
    id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 100000),
    kind: kind || 'step',
    title: title || '',
    detail: detail || '',
    codeLine: codeLine || ''
  }
}


function shortValue(value) {
  const s = String(value)
  return s.length > 28 ? s.slice(0, 27) + '…' : s
}

function extractStateFacts(state) {
  if (!state) return []
  const facts = []
  ;(state.variables || []).slice(0, 6).forEach((v) => {
    facts.push({ label: v.name || 'var', value: shortValue(v.value), kind: 'var' })
  })
  if (state.answer) facts.push({ label: 'answer', value: shortValue(state.answer), kind: 'answer' })
  if (state.queue && state.queue.length) facts.push({ label: 'queue', value: shortValue(state.queue.join(' → ')), kind: 'queue' })
  if (state.callStack && state.callStack.length) facts.push({ label: 'stack', value: shortValue(state.callStack[state.callStack.length - 1]), kind: 'stack' })
  if (state.heap && state.heap.length) facts.push({ label: 'heap top', value: shortValue(state.heap[0].label), kind: 'heap' })
  return facts
}

function actionsForState(state) {
  const kind = state && state.kind
  const base = [{ key: 'inspect', text: '点图形查看' }, { key: 'why', text: '解释当前步' }]
  if (kind === 'tree') base.push({ key: 'tree', text: '递归提示' })
  if (kind === 'graph') base.push({ key: 'graph', text: '队列/入度提示' })
  if (kind === 'dp') base.push({ key: 'dp', text: '状态转移提示' })
  if (kind === 'array' || kind === 'bars') base.push({ key: 'array', text: '指针/窗口提示' })
  return base
}

Page({
  data: {
    problemId: '',
    problemTitle: 'Sandbox',
    difficulty: '',
    summary: '',
    stepIndex: 0,
    totalSteps: 0,
    progress: 0,
    statusText: '准备中',
    canPrev: false,
    canNext: false,
    isUnsupported: false,
    consoleLogs: [],
    lastLogId: '',
    consoleScrollTop: 0,
    latestLog: null,
    consoleExpanded: false,
    stateFacts: [],
    visualActions: [],
    hintText: '拖动节点可打乱布局；逻辑边和指针不会被拖拽破坏。',
    healthText: '布局正常'
  },

  engine: null,
  canvas: null,
  ctx: null,
  cssWidth: 0,
  cssHeight: 0,
  state: null,
  positionMemory: null,
  drag: null,
  firstPaintTimer: null,

  onLoad(options) {
    this.positionMemory = {}
    const id = safeId(options)
    const meta = getSandboxMeta(id)
    if (!meta) {
      this.setData({
        problemId: id,
        problemTitle: '暂未支持的沙盒',
        statusText: '不可用',
        isUnsupported: true,
        canNext: false,
        canPrev: false,
        hintText: '该题尚未登记到 sandbox 白名单。'
      })
      wx.setNavigationBarTitle({ title: 'Sandbox' })
      return
    }

    this.engine = createSandboxEngine(id)
    this.state = this.engine.getState()
    this.setData({
      problemId: id,
      problemTitle: meta.title,
      difficulty: meta.difficulty,
      summary: meta.summary,
      totalSteps: meta.totalSteps,
      stepIndex: 0,
      progress: 0,
      statusText: '初始状态',
      canPrev: false,
      canNext: meta.totalSteps > 0,
      isUnsupported: false
    })
    wx.setNavigationBarTitle({ title: meta.title })
    this._syncStagePanels()
    this._pushStateLog('init')
  },

  onReady() {
    this._initCanvas()
  },

  onUnload() {
    if (this.firstPaintTimer) {
      clearTimeout(this.firstPaintTimer)
      this.firstPaintTimer = null
    }
    this.drag = null
    this.state = null
    this.engine = null
    this.positionMemory = null
    this.ctx = null
    this.canvas = null
  },

  _initCanvas() {
    const query = wx.createSelectorQuery()
    query.select('#nodeCanvas').fields({ node: true, size: true }).exec((res) => {
      const info = res && res[0]
      if (!info || !info.node) return
      const canvas = info.node
      const ctx = canvas.getContext('2d')
      const win = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
      const dpr = win && win.pixelRatio ? win.pixelRatio : 1
      this.cssWidth = info.width
      this.cssHeight = info.height
      canvas.width = info.width * dpr
      canvas.height = info.height * dpr
      ctx.scale(dpr, dpr)
      this.canvas = canvas
      this.ctx = ctx
      if (this.state) {
        layoutState(this.state, this.cssWidth, this.cssHeight, this.positionMemory, 'tidy')
        rememberNodePositions(this.state, this.positionMemory)
        this.firstPaintTimer = setTimeout(() => {
          this.firstPaintTimer = null
          this._paint()
          this._syncHealth()
        }, 80)
      }
    })
  },

  _paint() {
    if (!this.ctx || !this.state) return
    const commands = buildDrawList(this.state)
    paintCommands(this.ctx, commands, this.cssWidth, this.cssHeight, {
      draggingId: this.drag && this.drag.nodeId,
      stackPanel: this.state.stackPanel,
      heapPanel: this.state.heapPanel
    })
  },

  _adoptState(nextState, mode) {
    if (!nextState) return
    this.state = nextState
    layoutState(this.state, this.cssWidth, this.cssHeight, this.positionMemory, mode || 'memory')
    rememberNodePositions(this.state, this.positionMemory)
    this._paint()
    this._syncHeader()
    this._syncStagePanels()
    this._syncHealth()
  },

  _syncHeader() {
    if (!this.engine || !this.state) return
    this.setData({
      stepIndex: this.engine.stepIndex,
      totalSteps: this.engine.totalSteps,
      progress: asPercent(this.engine.stepIndex, this.engine.totalSteps),
      statusText: this.engine.isDone ? '已完成' : (this.state.phase || '推演中'),
      canPrev: this.engine.stepIndex > 0,
      canNext: !this.engine.isDone
    })
  },

  _syncHealth() {
    const health = layoutHealth(this.state)
    this.setData({
      healthText: health.tangled ? '检测到节点贴近，已尝试避让' : '布局正常'
    })
  },


  _syncStagePanels() {
    this.setData({
      stateFacts: extractStateFacts(this.state),
      visualActions: actionsForState(this.state)
    })
  },

  _pushStateLog(kind) {
    if (!this.state) return
    this._appendLog(makeLog(kind || 'step', this.state.headline, this.state.log || this.state.detail, this.state.codeLine))
  },

  _appendLog(log) {
    const normalized = this._normalizeLog(log)
    const logs = this.data.consoleLogs.concat([normalized]).slice(-100)
    this.setData({
      consoleLogs: logs,
      lastLogId: normalized.id,
      latestLog: normalized,
      consoleScrollTop: logs.length * 10000
    })
  },

  _normalizeLog(log) {
    const raw = log || {}
    const state = this.state || {}
    const detail = raw.detail || state.log || state.detail || ''
    let reason = raw.reason || state.reason || ''
    let effect = raw.effect || state.effect || ''
    if (!reason && detail) reason = detail
    if (!effect && state.invariant) effect = '不变量：' + state.invariant
    if (!effect && state.answer) effect = '当前答案：' + state.answer
    return {
      id: raw.id || ('log-' + Date.now()),
      kind: raw.kind || 'step',
      title: raw.title || state.headline || '步骤',
      detail,
      reason,
      effect,
      codeLine: raw.codeLine || state.codeLine || '',
      phase: state.phase || ''
    }
  },

  onConsoleToggle() {
    this.setData({ consoleExpanded: !this.data.consoleExpanded })
  },

  onActionTap(e) {
    const key = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.key : ''
    const state = this.state || {}
    const map = {
      inspect: ['交互检查', '直接点击 Canvas 中的数组格、柱子、树节点、图节点或 DP 单元格，可以查看它在当前步骤里的作用。'],
      why: [state.headline || '当前步骤', state.reason || state.log || '这一帧展示当前算法动作的原因和结果。'],
      tree: ['递归提示', '观察 active 节点、done 节点和调用栈顶部；递归题的关键是“先处理当前，还是先处理子树”。'],
      graph: ['图论提示', '观察队列、已访问节点和高亮边；BFS 看层，拓扑排序看入度是否降到 0。'],
      dp: ['DP 提示', '高亮格是当前状态，黄色来源格是转移依赖；先明确 dp 含义，再看填表顺序。'],
      array: ['数组提示', '观察指针、窗口和已结算区域；指针移动的理由通常来自单调性或窗口约束。']
    }
    const info = map[key] || map.why
    this._appendLog(makeLog('hint', info[0], info[1], state.codeLine || ''))
  },

  onStep() {
    if (!this.engine) return
    const next = this.engine.next()
    if (!next) {
      this._appendLog(makeLog('done', '已经到达最后一步', '可以点击“重置”重新开始，或点击“整理布局”恢复清晰视图。', ''))
      this._syncHeader()
      return
    }
    this._adoptState(next, 'memory')
    this._pushStateLog('step')
  },

  onPrev() {
    if (!this.engine) return
    const prev = this.engine.prev()
    if (!prev) return
    this._adoptState(prev, 'memory')
    this._appendLog(makeLog('nav', '回到上一步', prev.log, prev.codeLine))
  },

  onReset() {
    if (!this.engine) return
    this.positionMemory = {}
    const fresh = this.engine.reset()
    this._adoptState(fresh, 'tidy')
    this.setData({ consoleLogs: [], lastLogId: '', latestLog: null, consoleScrollTop: 0 })
    this._pushStateLog('reset')
  },

  onTidy() {
    if (!this.state) return
    this.positionMemory = {}
    layoutState(this.state, this.cssWidth, this.cssHeight, this.positionMemory, 'tidy')
    rememberNodePositions(this.state, this.positionMemory)
    this._paint()
    this._syncHealth()
    this._appendLog(makeLog('layout', '已整理布局', '根据当前逻辑边重新排列节点；算法状态未改变。', 'layout: rebuild from edges'))
  },

  onShuffle() {
    if (!this.state) return
    const ids = shuffleSomeNodes(this.state, this.cssWidth, this.cssHeight)
    rememberNodePositions(this.state, this.positionMemory)
    this._paint()
    this._syncHealth()
    const isVisualOnly = !this.state.nodes || this.state.nodes.length === 0
    this._appendLog(makeLog('layout', isVisualOnly ? '当前视图不需要打乱节点' : '已局部打乱节点', ids.length ? '打乱节点：' + ids.join(', ') + '。边和指针仍按算法状态渲染。' : '数组/树/图/DP 场景由专属布局引擎控制；你可以点击格子、节点或柱子查看细节。', 'visual shuffle only'))
  },

  onCanvasDown(e) {
    if (!this.state) return
    const point = this._eventPoint(e)
    const node = hitTestNode(this.state, point.x, point.y)
    if (!node) {
      const inspected = inspectVisualModel(this.state, point.x, point.y)
      if (inspected) {
        this._appendLog(inspected)
        this.setData({ hintText: inspected.title + '：' + inspected.detail })
      }
      return
    }
    this.drag = {
      nodeId: node.id,
      dx: point.x - node.x,
      dy: point.y - node.y
    }
    this.setData({ hintText: '正在拖动 ' + node.id + '；松手后会自动避让重叠。' })
    this._paint()
  },

  onCanvasMove(e) {
    if (!this.drag || !this.state) return
    const point = this._eventPoint(e)
    moveNodeSafely(this.state, this.drag.nodeId, point.x - this.drag.dx, point.y - this.drag.dy, this.cssWidth, this.cssHeight)
    rememberNodePositions(this.state, this.positionMemory)
    this._paint()
  },

  onCanvasUp() {
    if (!this.drag) return
    const movedId = this.drag.nodeId
    this.drag = null
    rememberNodePositions(this.state, this.positionMemory)
    this._paint()
    this._syncHealth()
    this.setData({ hintText: '节点 ' + movedId + ' 的位置已保存；继续单步时会保留你的布局。' })
  },

  _eventPoint(e) {
    const t = (e && e.changedTouches && e.changedTouches[0]) || (e && e.touches && e.touches[0]) || e || {}
    return { x: t.x || 0, y: t.y || 0 }
  }
})
