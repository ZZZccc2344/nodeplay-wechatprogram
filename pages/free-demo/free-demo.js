// pages/free-demo/free-demo.js
// Free Demo v4：多实验室自由演示。把原 1000+ 行单页脚本拆成清晰状态机：链表 / 数组 / 二叉树 / 图 / DP。

import { drawGrid, drawNode, drawSmoothArrow, drawNullStub, drawPointer, drawRing, R } from '../../utils/draw.js'

const MODES = [
  { id: 'list', name: '链表', hint: '拖拽节点，添加/删除尾节点，观察 next 关系。' },
  { id: 'array', name: '数组', hint: '双指针与窗口：打乱数组后单步夹逼。' },
  { id: 'tree', name: '二叉树', hint: '中序遍历：左、根、右与递归栈联动。' },
  { id: 'graph', name: '图', hint: 'BFS：队列、访问状态和边扩散。' },
  { id: 'dp', name: 'DP', hint: '状态表：base case 与转移方程逐步填充。' }
]

function makeList() {
  return [
    { id: 'd', label: 'd', role: 'dummy', next: 'n0' },
    { id: 'n0', label: 1, next: 'n1' },
    { id: 'n1', label: 2, next: 'n2' },
    { id: 'n2', label: 3, next: null }
  ]
}
function makeTree() {
  return {
    nodes: [
      { id: '4', label: 4, depth: 0 }, { id: '2', label: 2, depth: 1 }, { id: '7', label: 7, depth: 1 },
      { id: '1', label: 1, depth: 2 }, { id: '3', label: 3, depth: 2 }, { id: '6', label: 6, depth: 2 }, { id: '9', label: 9, depth: 2 }
    ],
    edges: [['4','2'], ['4','7'], ['2','1'], ['2','3'], ['7','6'], ['7','9']],
    order: ['1','2','3','4','6','7','9'], step: 0
  }
}
function makeGraph() {
  return {
    nodes: ['A','B','C','D','E','F'].map((id) => ({ id, label: id, visited: id === 'A', queued: id === 'A' })),
    edges: [['A','B'], ['A','C'], ['B','D'], ['C','E'], ['D','F'], ['E','F']],
    queue: ['A'], visited: ['A'], current: null
  }
}
function makeState() {
  return {
    list: { nodes: makeList(), selected: null },
    array: { values: [2, 7, 11, 15, 3, 6], left: 0, right: 5, target: 9, answer: [] },
    tree: makeTree(),
    graph: makeGraph(),
    dp: { n: 6, values: [1, 1, 0, 0, 0, 0, 0], i: 2 }
  }
}

function rr(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2)
  ctx.beginPath(); ctx.moveTo(x + q, y); ctx.lineTo(x + w - q, y); ctx.quadraticCurveTo(x + w, y, x + w, y + q)
  ctx.lineTo(x + w, y + h - q); ctx.quadraticCurveTo(x + w, y + h, x + w - q, y + h); ctx.lineTo(x + q, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - q); ctx.lineTo(x, y + q); ctx.quadraticCurveTo(x, y, x + q, y); ctx.closePath()
}
function tag(ctx, text, x, y) {
  ctx.save(); ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif'; const w = ctx.measureText(text).width + 16
  rr(ctx, x, y, w, 22, 11); ctx.fillStyle = '#E0F2FE'; ctx.fill(); ctx.fillStyle = '#0369A1'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + w / 2, y + 11); ctx.restore()
}

Page({
  data: {
    modes: MODES,
    mode: 'list',
    modeName: '链表',
    hint: MODES[0].hint,
    input: '',
    logs: [{ kind: 'init', text: '选择一个实验室，点击“单步演示”观察状态变化。' }],
    lastLogId: 'log-0',
    scrollTop: 0
  },

  canvas: null, ctx: null, cssWidth: 0, cssHeight: 0, state: null, drag: null,

  onLoad() { this.state = makeState() },
  onReady() { this._initCanvas() },
  onUnload() { this.canvas = null; this.ctx = null; this.drag = null },

  _initCanvas() {
    wx.createSelectorQuery().select('#board').fields({ node: true, size: true }).exec((res) => {
      const info = res && res[0]
      if (!info || !info.node) return
      const dpr = (wx.getWindowInfo && wx.getWindowInfo().pixelRatio) || 1
      this.canvas = info.node; this.ctx = this.canvas.getContext('2d'); this.cssWidth = info.width; this.cssHeight = info.height
      this.canvas.width = info.width * dpr; this.canvas.height = info.height * dpr; this.ctx.scale(dpr, dpr)
      this._layout(); this._paint()
    })
  },

  onModeTap(e) {
    const mode = e.currentTarget.dataset.mode
    const meta = MODES.find((m) => m.id === mode) || MODES[0]
    this.setData({ mode, modeName: meta.name, hint: meta.hint })
    this._layout(); this._paint(); this._log('mode', '切换到 ' + meta.name + ' 实验室。')
  },
  onInput(e) { this.setData({ input: e.detail.value }) },
  onPrimary() {
    const mode = this.data.mode
    if (mode === 'list') this._appendNode()
    else if (mode === 'array') this._stepArray()
    else if (mode === 'tree') this._stepTree()
    else if (mode === 'graph') this._stepGraph()
    else this._stepDp()
    this._layout(); this._paint()
  },
  onSecondary() {
    const mode = this.data.mode
    if (mode === 'list') this._removeNode()
    else if (mode === 'array') this._shuffleArray()
    else if (mode === 'tree') { this.state.tree = makeTree(); this._log('reset', '二叉树遍历状态已重置。') }
    else if (mode === 'graph') { this.state.graph = makeGraph(); this._log('reset', '图 BFS 状态已重置。') }
    else { this.state.dp = makeState().dp; this._log('reset', 'DP 表已重置。') }
    this._layout(); this._paint()
  },
  onReset() { this.state = makeState(); this._layout(); this._paint(); this._log('reset', '所有实验室已恢复默认输入。') },

  _appendNode() {
    const nodes = this.state.list.nodes
    const value = this.data.input ? this.data.input : nodes.length
    const id = 'n' + Date.now().toString(36).slice(-4)
    const tail = nodes.find((n) => n.next === null)
    if (tail) tail.next = id
    nodes.push({ id, label: value, next: null })
    this.setData({ input: '' })
    this._log('list', 'Append：尾节点 next 指向新节点 ' + value + '。')
  },
  _removeNode() {
    const nodes = this.state.list.nodes
    if (nodes.length <= 2) { this._log('warn', '至少保留 dummy 和一个数据节点。'); return }
    const removed = nodes.pop()
    const prev = nodes[nodes.length - 1]
    prev.next = null
    this._log('list', 'Remove：删除尾节点 ' + removed.label + '，前驱 next 置为 null。')
  },
  _stepArray() {
    const s = this.state.array
    if (s.left >= s.right || s.answer.length) { s.left = 0; s.right = s.values.length - 1; s.answer = []; this._log('array', '数组双指针已重新开始。'); return }
    const sum = s.values[s.left] + s.values[s.right]
    if (sum === s.target) { s.answer = [s.left, s.right]; this._log('hit', `命中：${s.values[s.left]} + ${s.values[s.right]} = ${s.target}。`) }
    else if (sum < s.target) { this._log('array', `sum=${sum} 小于 target=${s.target}，left 右移。`); s.left++ }
    else { this._log('array', `sum=${sum} 大于 target=${s.target}，right 左移。`); s.right-- }
  },
  _shuffleArray() {
    const a = this.state.array.values
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t }
    this.state.array.left = 0; this.state.array.right = a.length - 1; this.state.array.answer = []
    this._log('array', '已打乱数组，指针回到两端。')
  },
  _stepTree() {
    const t = this.state.tree
    if (t.step >= t.order.length) { t.step = 0; this._log('tree', '中序遍历已重新开始。'); return }
    const id = t.order[t.step++]; this._log('tree', '访问节点 ' + id + '：输出到 ans。')
  },
  _stepGraph() {
    const g = this.state.graph
    if (!g.queue.length) { this._log('graph', '队列为空，BFS 完成。'); return }
    const cur = g.queue.shift(); g.current = cur
    const neighbors = g.edges.filter((e) => e[0] === cur).map((e) => e[1])
    neighbors.forEach((n) => { if (g.visited.indexOf(n) < 0) { g.visited.push(n); g.queue.push(n) } })
    this._log('graph', '出队 ' + cur + '，新入队：' + (neighbors.filter((n) => g.queue.indexOf(n) >= 0).join(',') || '无') + '。')
  },
  _stepDp() {
    const d = this.state.dp
    if (d.i > d.n) { this._log('dp', 'DP 已完成，答案 dp[' + d.n + ']=' + d.values[d.n] + '。'); return }
    d.values[d.i] = d.values[d.i - 1] + d.values[d.i - 2]
    this._log('dp', `dp[${d.i}] = dp[${d.i - 1}] + dp[${d.i - 2}] = ${d.values[d.i]}。`)
    d.i++
  },

  _layout() {
    if (!this.cssWidth || !this.cssHeight) return
    const nodes = this.state.list.nodes
    const y = this.cssHeight * 0.46
    const pad = R + 28
    const step = nodes.length > 1 ? (this.cssWidth - pad * 2) / (nodes.length - 1) : 0
    nodes.forEach((n, i) => { if (!n.free) { n.x = pad + i * step; n.y = y } })
    const levels = {}
    this.state.tree.nodes.forEach((n) => { levels[n.depth] = levels[n.depth] || []; levels[n.depth].push(n) })
    Object.keys(levels).forEach((k) => { const row = levels[k]; const gap = this.cssWidth / (row.length + 1); row.forEach((n, i) => { n.x = gap * (i + 1); n.y = 80 + Number(k) * 86 }) })
    const g = this.state.graph; const cx = this.cssWidth / 2; const cy = this.cssHeight / 2; const rad = Math.min(this.cssWidth, this.cssHeight) * 0.32
    g.nodes.forEach((n, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / g.nodes.length; n.x = cx + Math.cos(a) * rad; n.y = cy + Math.sin(a) * rad; n.visited = g.visited.indexOf(n.id) >= 0; n.queued = g.queue.indexOf(n.id) >= 0; n.active = g.current === n.id })
  },
  _paint() {
    if (!this.ctx) return
    const ctx = this.ctx, w = this.cssWidth, h = this.cssHeight
    ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h)
    if (this.data.mode === 'list') this._paintList(ctx)
    else if (this.data.mode === 'array') this._paintArray(ctx)
    else if (this.data.mode === 'tree') this._paintTree(ctx)
    else if (this.data.mode === 'graph') this._paintGraph(ctx)
    else this._paintDp(ctx)
  },
  _paintList(ctx) {
    const nodes = this.state.list.nodes; const map = {}; nodes.forEach((n) => { map[n.id] = n })
    nodes.forEach((n) => { if (n.next && map[n.next]) drawSmoothArrow(ctx, n.x, n.y, map[n.next].x, map[n.next].y); else if (!n.next) drawNullStub(ctx, n.x, n.y) })
    nodes.forEach((n) => { drawNode(ctx, n.x, n.y, R, n.role === 'dummy' ? '#E2E8F0' : '#FFFFFF', '#0F172A', n.label); if (this.drag && this.drag.id === n.id) drawRing(ctx, n.x, n.y, R + 8, '#F59E0B') })
    if (nodes[1]) drawPointer(ctx, nodes[1].x, nodes[1].y, 'head', 0, '#0284C7')
  },
  _paintArray(ctx) {
    const s = this.state.array, count = s.values.length, gap = 8, cw = Math.min(58, (this.cssWidth - 56 - gap * (count - 1)) / count), ch = 50, y = this.cssHeight * 0.42, x0 = 28
    tag(ctx, 'target = ' + s.target, 28, 28)
    s.values.forEach((v, i) => {
      const x = x0 + i * (cw + gap); const ans = s.answer.indexOf(i) >= 0; rr(ctx, x, y, cw, ch, 10); ctx.fillStyle = ans ? '#DCFCE7' : (i === s.left || i === s.right ? '#E0F2FE' : '#FFFFFF'); ctx.fill(); ctx.strokeStyle = ans ? '#22C55E' : '#CBD5E1'; ctx.stroke(); ctx.fillStyle = '#0F172A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 14px sans-serif'; ctx.fillText(String(v), x + cw / 2, y + ch / 2); ctx.fillStyle = '#94A3B8'; ctx.font = '10px sans-serif'; ctx.fillText(String(i), x + cw / 2, y + ch + 14); if (i === s.left) tag(ctx, 'L', x, y - 30); if (i === s.right) tag(ctx, 'R', x, y - 30) })
  },
  _paintTree(ctx) {
    const t = this.state.tree, done = t.order.slice(0, t.step); const map = {}; t.nodes.forEach((n) => { map[n.id] = n })
    t.edges.forEach((e) => { const a = map[e[0]], b = map[e[1]]; ctx.strokeStyle = '#94A3B8'; ctx.beginPath(); ctx.moveTo(a.x, a.y + 24); ctx.lineTo(b.x, b.y - 24); ctx.stroke() })
    t.nodes.forEach((n) => { const d = done.indexOf(n.id) >= 0; drawNode(ctx, n.x, n.y, 24, d ? '#22C55E' : '#FFFFFF', d ? '#FFFFFF' : '#0F172A', n.label) })
    tag(ctx, 'ans = [' + done.join(', ') + ']', 24, this.cssHeight - 54)
  },
  _paintGraph(ctx) {
    const g = this.state.graph, map = {}; g.nodes.forEach((n) => { map[n.id] = n })
    g.edges.forEach((e) => { const a = map[e[0]], b = map[e[1]]; ctx.strokeStyle = '#94A3B8'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke() })
    g.nodes.forEach((n) => drawNode(ctx, n.x, n.y, 24, n.active ? '#0EA5E9' : n.visited ? '#22C55E' : n.queued ? '#FBBF24' : '#FFFFFF', n.active || n.visited || n.queued ? '#FFFFFF' : '#0F172A', n.label))
    tag(ctx, 'queue = [' + g.queue.join(', ') + ']', 24, this.cssHeight - 54)
  },
  _paintDp(ctx) {
    const d = this.state.dp, gap = 7, cw = Math.min(56, (this.cssWidth - 56 - gap * d.values.length) / d.values.length), ch = 48, x0 = 28, y = this.cssHeight * 0.42
    tag(ctx, 'dp[i] = dp[i-1] + dp[i-2]', 28, 28)
    d.values.forEach((v, i) => { const x = x0 + i * (cw + gap); const active = i === d.i - 1; rr(ctx, x, y, cw, ch, 10); ctx.fillStyle = active ? '#E0F2FE' : v ? '#FFFFFF' : '#F1F5F9'; ctx.fill(); ctx.strokeStyle = active ? '#0EA5E9' : '#CBD5E1'; ctx.stroke(); ctx.fillStyle = '#0F172A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 14px sans-serif'; ctx.fillText(String(v), x + cw / 2, y + ch / 2); ctx.fillStyle = '#94A3B8'; ctx.font = '10px sans-serif'; ctx.fillText(String(i), x + cw / 2, y + ch + 14) })
  },

  onCanvasDown(e) { if (this.data.mode !== 'list') return; const p = this._pt(e); const n = this._hitList(p.x, p.y); if (n && n.role !== 'dummy') { this.drag = { id: n.id, dx: p.x - n.x, dy: p.y - n.y }; n.free = true; this._paint() } },
  onCanvasMove(e) { if (!this.drag) return; const p = this._pt(e); const n = this.state.list.nodes.find((x) => x.id === this.drag.id); n.x = Math.max(R + 10, Math.min(this.cssWidth - R - 10, p.x - this.drag.dx)); n.y = Math.max(R + 10, Math.min(this.cssHeight - R - 10, p.y - this.drag.dy)); this._paint() },
  onCanvasUp() { if (!this.drag) return; const id = this.drag.id; this.drag = null; this._paint(); this._log('drag', '节点 ' + id + ' 的视觉位置已保存；next 关系不变。') },
  _hitList(x, y) { for (let i = this.state.list.nodes.length - 1; i >= 0; i--) { const n = this.state.list.nodes[i]; if ((x - n.x) ** 2 + (y - n.y) ** 2 <= (R + 12) ** 2) return n } return null },
  _pt(e) { const t = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]) || {}; return { x: t.x || 0, y: t.y || 0 } },
  _log(kind, text) { const logs = this.data.logs.concat([{ kind, text }]).slice(-80); this.setData({ logs, lastLogId: 'log-' + (logs.length - 1), scrollTop: logs.length * 9999 }) }
})
