// pages/sandbox/engine/painter.js
// Canvas 绘制层：只消费 renderer 生成的命令，不修改算法状态。

import {
  drawGrid, drawNode, drawSmoothArrow, drawNullStub, drawPointer, drawRing,
  R, COLOR
} from '../../../utils/draw.js'

const ROLE_STYLE = {
  data: { fill: COLOR.nodeFill, text: COLOR.text },
  dummy: { fill: COLOR.nodeFillDum, text: COLOR.textDum },
  stack: { fill: '#38BDF8', text: '#FFFFFF' },
  heap: { fill: '#A78BFA', text: '#FFFFFF' }
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + w - rr, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
  ctx.lineTo(x + w, y + h - rr)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h)
  ctx.lineTo(x + rr, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr)
  ctx.lineTo(x, y + rr)
  ctx.quadraticCurveTo(x, y, x + rr, y)
  ctx.closePath()
}

function drawPanel(ctx, rect, title) {
  if (!rect) return
  ctx.save()
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14)
  ctx.fillStyle = '#F8FAFC'
  ctx.fill()
  ctx.strokeStyle = '#CBD5E1'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.fillStyle = '#64748B'
  ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillText(title, rect.x + rect.w / 2, rect.y + 10)
  ctx.restore()
}

function drawLaneLabel(ctx, cmd) {
  if (typeof cmd.x !== 'number' || typeof cmd.y !== 'number') return
  ctx.save()
  ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif'
  const text = String(cmd.text || '')
  const w = ctx.measureText(text).width + 18
  roundRect(ctx, cmd.x, cmd.y - 11, w, 22, 11)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()
  ctx.strokeStyle = '#E2E8F0'
  ctx.stroke()
  ctx.fillStyle = '#64748B'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, cmd.x + w / 2, cmd.y)
  ctx.restore()
}

function drawAssistLink(ctx, cmd) {
  const from = cmd.from || {}
  const to = cmd.to || {}
  if (typeof from.x !== 'number' || typeof to.x !== 'number') return
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  const cy = Math.min(from.y, to.y) - 22
  ctx.bezierCurveTo(from.x, cy, to.x, cy, to.x, to.y - R - 2)
  ctx.strokeStyle = cmd.kind === 'compare' ? '#0EA5E9' : '#94A3B8'
  ctx.lineWidth = 1.8
  ctx.setLineDash(cmd.kind === 'compare' ? [6, 4] : [3, 5])
  ctx.stroke()
  ctx.setLineDash([])
  if (cmd.label) {
    const mx = (from.x + to.x) / 2
    ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.fillStyle = '#0284C7'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(cmd.label, mx, cy - 6)
  }
  ctx.restore()
}

function drawEdgeLabel(ctx, cmd) {
  if (!cmd.label || !cmd.from || !cmd.to) return
  const x = (cmd.from.x + cmd.to.x) / 2
  const y = (cmd.from.y + cmd.to.y) / 2 - 10
  ctx.save()
  ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillStyle = '#64748B'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(cmd.label, x, y)
  ctx.restore()
}

function drawNodeCommand(ctx, node, role, draggingId) {
  if (!node || typeof node.x !== 'number' || typeof node.y !== 'number') return
  const base = ROLE_STYLE[role || node.role || 'data'] || ROLE_STYLE.data
  let fill = base.fill
  let text = base.text
  if (node.highlight) fill = COLOR.nodeFillHi
  if (node.dimmed) { fill = '#CBD5E1'; text = '#64748B' }
  drawNode(ctx, node.x, node.y, R, fill, text, node.label)
  if (node.highlight) drawRing(ctx, node.x, node.y, R + 5, COLOR.nodeFillHi)
  if (draggingId && draggingId === node.id) drawRing(ctx, node.x, node.y, R + 10, '#F59E0B')
}

function drawPointerCommand(ctx, cmd) {
  const target = cmd.target || {}
  if (typeof target.x !== 'number' || typeof target.y !== 'number') return
  drawPointer(ctx, target.x, target.y, cmd.name, cmd.offsetIndex || 0, cmd.color || COLOR.pointer, false, false)
}


function withAlpha(ctx, alpha, fn) {
  ctx.save()
  ctx.globalAlpha = alpha
  fn()
  ctx.restore()
}

function cellKey(r, c) { return r + ':' + c }

function drawTag(ctx, text, x, y, fill, color) {
  ctx.save()
  ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif'
  const w = ctx.measureText(String(text)).width + 16
  roundRect(ctx, x, y, w, 20, 10)
  ctx.fillStyle = fill || '#E0F2FE'
  ctx.fill()
  ctx.fillStyle = color || '#0369A1'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(text), x + w / 2, y + 10)
  ctx.restore()
}

function drawRectCell(ctx, x, y, w, h, value, opt) {
  const o = opt || {}
  ctx.save()
  roundRect(ctx, x, y, w, h, 10)
  ctx.fillStyle = o.fill || '#FFFFFF'
  ctx.fill()
  ctx.strokeStyle = o.stroke || '#CBD5E1'
  ctx.lineWidth = o.active ? 2.2 : 1.2
  ctx.stroke()
  ctx.fillStyle = o.text || '#0F172A'
  ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(value), x + w / 2, y + h / 2)
  ctx.restore()
}

function indexInRange(index, range) {
  if (!range) return false
  if (Array.isArray(range)) return range.indexOf(index) >= 0
  if (typeof range.left === 'number' && typeof range.right === 'number') return index >= range.left && index <= range.right
  return false
}

function drawArrayLabel(ctx, cmd) {
  const row = cmd.row
  if (!row) return
  ctx.save()
  ctx.fillStyle = '#334155'
  ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.textBaseline = 'bottom'
  ctx.fillText(row.label || row.id || 'array', row.x || 24, (row.y || 48) - 10)
  ctx.restore()
}

function drawArrayWindow(ctx, cmd) {
  const row = cmd.row
  if (!row || !row.cells || !row.cells[cmd.left] || !row.cells[cmd.right]) return
  const a = row.cells[cmd.left]
  const b = row.cells[cmd.right]
  const x = a.x - 4
  const y = a.y - 8
  const w = b.x + b.w - a.x + 8
  const h = a.h + 16
  ctx.save()
  roundRect(ctx, x, y, w, h, 14)
  ctx.fillStyle = 'rgba(14,165,233,0.10)'
  ctx.fill()
  ctx.strokeStyle = '#38BDF8'
  ctx.setLineDash([5, 4])
  ctx.stroke()
  ctx.setLineDash([])
  drawTag(ctx, cmd.label || 'window', x + 8, y - 24, '#E0F2FE', '#0369A1')
  ctx.restore()
}

function drawArrayCell(ctx, cmd) {
  const cell = cmd.cell
  const row = cmd.row || {}
  const hi = indexInRange(cell.index, row.highlight) || cell.highlight
  const muted = indexInRange(cell.index, row.muted) || cell.muted
  const answer = indexInRange(cell.index, row.answer) || cell.answer
  let fill = '#FFFFFF', stroke = '#CBD5E1', text = '#0F172A'
  if (muted) { fill = '#E2E8F0'; text = '#64748B' }
  if (hi) { fill = '#E0F2FE'; stroke = '#0EA5E9' }
  if (answer) { fill = '#DCFCE7'; stroke = '#22C55E' }
  drawRectCell(ctx, cell.x, cell.y, cell.w, cell.h, cell.value, { fill, stroke, text, active: hi || answer })
  ctx.save()
  ctx.fillStyle = '#94A3B8'
  ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillText(String(cell.index), cell.x + cell.w / 2, cell.y + cell.h + 4)
  ctx.restore()
}

function drawArrayPointer(ctx, cmd) {
  const c = cmd.cell
  if (!c) return
  ctx.save()
  ctx.strokeStyle = cmd.color || '#0284C7'
  ctx.fillStyle = cmd.color || '#0284C7'
  ctx.lineWidth = 2
  const x = c.x + c.w / 2
  const y = c.y - 18
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, c.y - 3)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x, c.y - 3)
  ctx.lineTo(x - 5, c.y - 11)
  ctx.lineTo(x + 5, c.y - 11)
  ctx.closePath()
  ctx.fill()
  ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'bottom'
  ctx.fillText(cmd.name, x, y - 2)
  ctx.restore()
}

function drawBarAxis(ctx, cmd) {
  const a = cmd.area
  if (!a) return
  ctx.save()
  ctx.strokeStyle = '#CBD5E1'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(a.x, a.y + a.h)
  ctx.lineTo(a.x + a.w, a.y + a.h)
  ctx.stroke()
  ctx.restore()
}

function drawBar(ctx, cmd) {
  const b = cmd.bar
  if (!b) return
  let fill = '#BAE6FD'
  if (b.active) fill = '#0EA5E9'
  if (b.answer) fill = '#22C55E'
  ctx.save()
  if (b.waterDepth) {
    const waterH = Math.max(6, b.waterDepth * (b.unitH || 12))
    const waterY = b.y - waterH
    roundRect(ctx, b.x, waterY, b.w, waterH, 8)
    ctx.fillStyle = 'rgba(14, 165, 233, 0.34)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.42)'
    ctx.stroke()
  }
  roundRect(ctx, b.x, b.y, b.w, b.h, 8)
  ctx.fillStyle = fill
  ctx.fill()
  if (b.active || b.answer) {
    ctx.strokeStyle = b.active ? '#0369A1' : '#16A34A'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.fillStyle = '#334155'
  ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'bottom'
  ctx.fillText(String(b.value), b.x + b.w / 2, b.waterDepth ? b.y - (b.waterDepth * (b.unitH || 12)) - 4 : b.y - 4)
  ctx.fillStyle = '#94A3B8'
  ctx.textBaseline = 'top'
  ctx.fillText(String(b.index), b.x + b.w / 2, b.baseY + 5)
  if (b.pointer) drawTag(ctx, b.pointer, b.x - 4, b.baseY + 22, '#FEF3C7', '#92400E')
  ctx.restore()
}

function drawMatrixLabel(ctx, cmd) {
  const m = cmd.matrix
  ctx.save()
  ctx.fillStyle = '#334155'
  ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText(m.label || 'matrix', m.x || 24, (m.y || 48) - 12)
  ctx.restore()
}

function drawMatrixCell(ctx, cmd) {
  const m = cmd.matrix || {}
  const c = cmd.cell
  const key = cellKey(c.row, c.col)
  const active = (m.active || []).indexOf(key) >= 0
  const visited = (m.visited || []).indexOf(key) >= 0
  const bad = (m.bad || []).indexOf(key) >= 0
  drawRectCell(ctx, c.x, c.y, c.w, c.h, c.value, {
    fill: bad ? '#FEE2E2' : active ? '#E0F2FE' : visited ? '#DCFCE7' : '#FFFFFF',
    stroke: bad ? '#EF4444' : active ? '#0EA5E9' : visited ? '#22C55E' : '#CBD5E1',
    active: active || visited || bad
  })
}

function drawTableLabel(ctx, cmd) {
  const t = cmd.table
  ctx.save()
  ctx.fillStyle = '#334155'
  ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText(t.label || 'dp table', t.x || 24, (t.y || 48) - 12)
  ctx.restore()
}

function drawTableCell(ctx, cmd) {
  const t = cmd.table || {}
  const c = cmd.cell
  const key = cellKey(c.row, c.col)
  const active = (t.active || []).indexOf(key) >= 0
  const source = (t.source || []).indexOf(key) >= 0
  drawRectCell(ctx, c.x, c.y, c.w, c.h, c.value, {
    fill: active ? '#E0F2FE' : source ? '#FDE68A' : '#FFFFFF',
    stroke: active ? '#0EA5E9' : source ? '#F59E0B' : '#CBD5E1',
    active: active || source
  })
}

function drawTreeEdge(ctx, cmd) {
  ctx.save()
  ctx.strokeStyle = '#94A3B8'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cmd.from.x, cmd.from.y + 26)
  ctx.lineTo(cmd.to.x, cmd.to.y - 26)
  ctx.stroke()
  ctx.restore()
}

function drawTreeNode(ctx, cmd) {
  const n = cmd.node
  drawNode(ctx, n.x, n.y, 23, n.active ? '#0EA5E9' : n.done ? '#22C55E' : n.muted ? '#CBD5E1' : '#FFFFFF', n.active || n.done ? '#FFFFFF' : '#0F172A', n.label)
  if (n.active) drawRing(ctx, n.x, n.y, 29, '#0EA5E9')
}

function drawGraphEdge(ctx, cmd) {
  ctx.save()
  ctx.strokeStyle = cmd.active ? '#0EA5E9' : cmd.muted ? '#CBD5E1' : '#94A3B8'
  ctx.lineWidth = cmd.active ? 2.6 : 1.8
  ctx.beginPath()
  ctx.moveTo(cmd.from.x, cmd.from.y)
  ctx.lineTo(cmd.to.x, cmd.to.y)
  ctx.stroke()
  if (cmd.directed) {
    const angle = Math.atan2(cmd.to.y - cmd.from.y, cmd.to.x - cmd.from.x)
    const ax = cmd.to.x - Math.cos(angle) * 28
    const ay = cmd.to.y - Math.sin(angle) * 28
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(ax - Math.cos(angle - Math.PI / 6) * 10, ay - Math.sin(angle - Math.PI / 6) * 10)
    ctx.lineTo(ax - Math.cos(angle + Math.PI / 6) * 10, ay - Math.sin(angle + Math.PI / 6) * 10)
    ctx.closePath()
    ctx.fillStyle = cmd.active ? '#0EA5E9' : '#94A3B8'
    ctx.fill()
  }
  if (cmd.label) {
    ctx.fillStyle = '#64748B'
    ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(cmd.label, (cmd.from.x + cmd.to.x) / 2, (cmd.from.y + cmd.to.y) / 2 - 5)
  }
  ctx.restore()
}

function drawGraphNode(ctx, cmd) {
  const n = cmd.node
  drawNode(ctx, n.x, n.y, 24, n.active ? '#0EA5E9' : n.visited ? '#22C55E' : n.queued ? '#FBBF24' : '#FFFFFF', n.active || n.visited || n.queued ? '#FFFFFF' : '#0F172A', n.label)
  if (n.active) drawRing(ctx, n.x, n.y, 31, '#0EA5E9')
}

function drawInfoPanel(ctx, title, lines, x, y, w) {
  if (!lines || !lines.length) return 0
  const h = 28 + lines.length * 22
  ctx.save()
  roundRect(ctx, x, y, w, h, 14)
  ctx.fillStyle = 'rgba(255,255,255,0.92)'
  ctx.fill()
  ctx.strokeStyle = '#E2E8F0'
  ctx.stroke()
  ctx.fillStyle = '#0284C7'
  ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText(title, x + 12, y + 18)
  ctx.fillStyle = '#334155'
  ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif'
  lines.forEach((line, i) => ctx.fillText(String(line), x + 12, y + 42 + i * 22))
  ctx.restore()
  return h
}

function drawVariablesPanel(ctx, cmd, width, height) {
  const lines = cmd.variables.map((v) => `${v.name}: ${v.value}`)
  drawInfoPanel(ctx, 'VARIABLES', lines, 18, height - 108, Math.min(210, width - 36))
}

function drawQueuePanel(ctx, cmd, width, height) {
  drawInfoPanel(ctx, 'QUEUE', cmd.items.map(String), width - 180, height - 108, 162)
}

function drawCallStackPanel(ctx, cmd, width, height) {
  drawInfoPanel(ctx, 'CALL STACK', cmd.items.map(String), width - 190, 54, 172)
}

function drawAnswerPanel(ctx, cmd, width) {
  drawInfoPanel(ctx, 'ANSWER', [cmd.answer], Math.max(18, width - 230), 18, 210)
}

function paintCommands(ctx, commands, width, height, options) {
  if (!ctx) return
  const opt = options || {}
  ctx.clearRect(0, 0, width, height)
  for (const cmd of commands) {
    if (cmd.type === 'background') drawGrid(ctx, width, height)
  }
  for (const cmd of commands) {
    if (cmd.type === 'stackPanel') drawPanel(ctx, opt.stackPanel, cmd.title)
    else if (cmd.type === 'heapPanel') drawPanel(ctx, opt.heapPanel, cmd.title)
    else if (cmd.type === 'laneLabel') drawLaneLabel(ctx, cmd)
    else if (cmd.type === 'arrayWindow') drawArrayWindow(ctx, cmd)
    else if (cmd.type === 'barAxis') drawBarAxis(ctx, cmd)
    else if (cmd.type === 'matrixLabel') drawMatrixLabel(ctx, cmd)
    else if (cmd.type === 'tableLabel') drawTableLabel(ctx, cmd)
  }
  for (const cmd of commands) {
    if (cmd.type === 'treeEdge') drawTreeEdge(ctx, cmd)
    else if (cmd.type === 'graphEdge') drawGraphEdge(ctx, cmd)
    else if (cmd.type === 'edge' && cmd.from && cmd.to) {
      drawSmoothArrow(ctx, cmd.from.x, cmd.from.y, cmd.to.x, cmd.to.y)
      drawEdgeLabel(ctx, cmd)
    } else if (cmd.type === 'nullEdge' && cmd.from) {
      drawNullStub(ctx, cmd.from.x, cmd.from.y)
    } else if (cmd.type === 'assistLink') {
      drawAssistLink(ctx, cmd)
    }
  }
  for (const cmd of commands) {
    if (cmd.type === 'arrayLabel') drawArrayLabel(ctx, cmd)
    else if (cmd.type === 'arrayCell') drawArrayCell(ctx, cmd)
    else if (cmd.type === 'arrayPointer') drawArrayPointer(ctx, cmd)
    else if (cmd.type === 'bar') drawBar(ctx, cmd)
    else if (cmd.type === 'matrixCell') drawMatrixCell(ctx, cmd)
    else if (cmd.type === 'tableCell') drawTableCell(ctx, cmd)
    else if (cmd.type === 'treeNode') drawTreeNode(ctx, cmd)
    else if (cmd.type === 'graphNode') drawGraphNode(ctx, cmd)
    else if (cmd.type === 'node') drawNodeCommand(ctx, cmd.node, cmd.node.role, opt.draggingId)
    else if (cmd.type === 'stackItem') drawNodeCommand(ctx, cmd.item, 'stack', opt.draggingId)
    else if (cmd.type === 'heapItem') drawNodeCommand(ctx, cmd.item, 'heap', opt.draggingId)
  }
  for (const cmd of commands) {
    if (cmd.type === 'pointer') drawPointerCommand(ctx, cmd)
  }
  for (const cmd of commands) {
    if (cmd.type === 'variablesPanel') drawVariablesPanel(ctx, cmd, width, height)
    else if (cmd.type === 'queuePanel') drawQueuePanel(ctx, cmd, width, height)
    else if (cmd.type === 'callStackPanel') drawCallStackPanel(ctx, cmd, width, height)
    else if (cmd.type === 'answerPanel') drawAnswerPanel(ctx, cmd, width)
  }
}
export { paintCommands }
