const HOME_URL = '/pages/home/home'

const COLORS = {
  bgTop: '#10213D',
  bgMid: '#0B1730',
  bgBottom: '#050B16',
  cyan: '#2DB7F5',
  cyanBright: '#67E8FF',
  cyanDeep: '#1498D7',
  cyanSoft: 'rgba(45, 183, 245, 0.22)',
  cyanGhost: 'rgba(45, 183, 245, 0.28)',
  white: '#EAF8FF',
  muted: 'rgba(234, 248, 255, 0.58)',
  faint: 'rgba(234, 248, 255, 0.18)'
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function distance(a, b) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function easeOutBack(t) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

Page({
  data: {},

  onLoad() {
    this._canvas = null
    this._ctx = null
    this._dpr = 1
    this._frameTimer = null
    this._ready = false
    this._dragging = false
    this._unlocked = false
    this._entered = false
    this._hintPulse = 0
    this._hintVisible = false
    this._touchOffsetY = 0
    this._lastMoveAt = 0
    this._metrics = null
    this._raf = null
    this._transitionRaf = null
    this._transitionStart = 0
    this._phase = 'idle'
  },

  onReady() {
    this._initCanvas()
  },

  onUnload() {
    this._clearFrame()
    this._cancelRaf(this._raf)
    this._cancelRaf(this._transitionRaf)
    this._canvas = null
    this._ctx = null
    this._metrics = null
  },

  noop() {},

  _cancelRaf(id) {
    if (!this._canvas || !id) return
    try { this._canvas.cancelAnimationFrame(id) } catch (e) {}
  },

  _initCanvas() {
    const query = wx.createSelectorQuery()
    query.select('#launchCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        const info = res && res[0]
        if (!info || !info.node) return

        const sys = wx.getSystemInfoSync()
        const canvas = info.node
        const dpr = sys.pixelRatio || 1
        const width = info.width || sys.windowWidth
        const height = info.height || sys.windowHeight

        canvas.width = width * dpr
        canvas.height = height * dpr

        const ctx = canvas.getContext('2d')
        ctx.scale(dpr, dpr)

        this._canvas = canvas
        this._ctx = ctx
        this._dpr = dpr
        this._metrics = this._createMetrics(width, height)
        this._ready = true

        this._draw()
        this._startIdleLoop()

        setTimeout(() => {
          this._hintVisible = true
          this._draw()
        }, 520)
      })
  },

  _createMetrics(width, height) {
    const cx = width / 2
    const spread = Math.min(width * 0.225, 78)
    const sideY = height * 0.53
    const targetY = height * 0.355
    const startY = height * 0.66
    const radius = clamp(width * 0.036, 12, 17)
    const nodes = [
      { x: cx - spread, y: sideY, seed: 0.12 },
      { x: cx, y: targetY, seed: 0.52 },
      { x: cx + spread, y: sideY, seed: 0.88 }
    ]

    return {
      width,
      height,
      centerX: cx,
      left: { x: cx - spread, y: sideY },
      right: { x: cx + spread, y: sideY },
      target: { x: cx, y: targetY },
      current: { x: cx, y: startY },
      startY,
      targetY,
      sideY,
      radius,
      railWidth: Math.max(58, radius * 4.4),
      completeDistance: Math.max(12, radius * 0.85),
      stars: this._createStars(width, height),
      baseNodes: nodes,
      burstNodes: this._createBurstNodes(width, height, nodes)
    }
  },

  _createStars(width, height) {
    const stars = []
    const count = Math.max(22, Math.floor((width * height) / 19000))
    for (let i = 0; i < count; i += 1) {
      const x = (Math.sin(i * 73.12) * 0.5 + 0.5) * width
      const y = (Math.sin(i * 41.77 + 2.7) * 0.5 + 0.5) * height * 0.82 + height * 0.04
      const r = 0.55 + ((i * 7) % 9) / 12
      const a = 0.13 + ((i * 11) % 10) / 38
      stars.push({ x, y, r, a, phase: i * 0.37 })
    }
    return stars
  },

  _createBurstNodes(width, height, anchors) {
    const nodes = []
    const center = anchors[1]
    const ringCount = 16
    for (let i = 0; i < ringCount; i += 1) {
      const angle = -Math.PI * 0.92 + i * (Math.PI * 1.84 / (ringCount - 1))
      const radius = Math.min(width, height) * (0.18 + (i % 4) * 0.027)
      const x = center.x + Math.cos(angle) * radius
      const y = center.y + Math.sin(angle) * radius * 0.72 + height * 0.035
      const parent = anchors[i % anchors.length]
      nodes.push({ x, y, parent, delay: 0.13 + i * 0.025, size: 2.4 + (i % 3) * 0.7 })
    }
    return nodes
  },

  _progress() {
    const m = this._metrics
    if (!m) return 0
    return clamp((m.startY - m.current.y) / (m.startY - m.targetY), 0, 1)
  },

  _startIdleLoop() {
    const tick = () => {
      if (!this._ready || this._unlocked) return
      this._hintPulse += 0.035
      this._draw()
      this._raf = this._canvas.requestAnimationFrame(tick)
    }
    this._raf = this._canvas.requestAnimationFrame(tick)
  },

  _draw() {
    const ctx = this._ctx
    const m = this._metrics
    if (!ctx || !m) return

    const p = this._progress()
    ctx.clearRect(0, 0, m.width, m.height)
    this._drawBackground(ctx, m, this._hintPulse)
    this._drawAmbientOrbits(ctx, m, p)
    this._drawTargetHint(ctx, m, p)
    this._drawEdges(ctx, m, p)
    this._drawNode(ctx, m.left, m.radius, p, false)
    this._drawNode(ctx, m.right, m.radius, p, false)
    this._drawNode(ctx, m.current, m.radius + 1, p, true)
    this._drawHintText(ctx, m, p)
  },

  _drawBackground(ctx, m, time = 0) {
    const gradient = ctx.createRadialGradient(m.centerX, m.height * 0.44, 10, m.centerX, m.height * 0.45, m.height * 0.72)
    gradient.addColorStop(0, COLORS.bgTop)
    gradient.addColorStop(0.52, COLORS.bgMid)
    gradient.addColorStop(1, COLORS.bgBottom)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, m.width, m.height)

    ctx.save()
    for (let i = 0; i < m.stars.length; i += 1) {
      const star = m.stars[i]
      const twinkle = 0.65 + Math.sin(time + star.phase) * 0.35
      ctx.globalAlpha = star.a * twinkle
      ctx.fillStyle = COLORS.cyanBright
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    const bottomGlow = ctx.createRadialGradient(m.centerX, m.height * 0.98, 0, m.centerX, m.height * 0.98, m.width * 0.58)
    bottomGlow.addColorStop(0, 'rgba(45, 183, 245, 0.18)')
    bottomGlow.addColorStop(1, 'rgba(45, 183, 245, 0)')
    ctx.fillStyle = bottomGlow
    ctx.fillRect(0, m.height * 0.72, m.width, m.height * 0.28)
  },

  _drawAmbientOrbits(ctx, m, progress) {
    const alpha = 0.04 + progress * 0.08
    ctx.save()
    ctx.strokeStyle = `rgba(45, 183, 245, ${alpha})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(m.centerX, m.sideY + 4, Math.min(m.width * 0.32, 118), Math.PI * 1.05, Math.PI * 1.95)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(m.centerX, m.targetY + 70, Math.min(m.width * 0.23, 88), Math.PI * 0.08, Math.PI * 0.92)
    ctx.stroke()
    ctx.restore()
  },

  _drawTargetHint(ctx, m, progress) {
    const pulse = (Math.sin(this._hintPulse) + 1) / 2
    const alpha = 0.12 + pulse * 0.12

    ctx.save()
    ctx.setLineDash([5, 8])
    ctx.lineWidth = 2
    ctx.strokeStyle = `rgba(45, 183, 245, ${alpha})`
    ctx.beginPath()
    ctx.arc(m.target.x, m.target.y, m.radius + 11, 0, Math.PI * 2)
    ctx.stroke()

    ctx.setLineDash([3, 9])
    ctx.lineWidth = 2
    ctx.strokeStyle = `rgba(45, 183, 245, ${0.08 + progress * 0.22})`
    ctx.beginPath()
    ctx.moveTo(m.centerX, m.startY - m.radius * 0.2)
    ctx.lineTo(m.centerX, m.targetY + m.radius * 1.8)
    ctx.stroke()
    ctx.restore()
  },

  _drawEdges(ctx, m, progress) {
    const lineWidth = clamp(m.radius * 0.54, 7, 10)
    const glow = 10 + progress * 14

    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctx.shadowColor = COLORS.cyan
    ctx.shadowBlur = glow
    ctx.strokeStyle = COLORS.cyanSoft
    ctx.lineWidth = lineWidth + 8
    ctx.beginPath()
    ctx.moveTo(m.left.x, m.left.y)
    ctx.lineTo(m.current.x, m.current.y)
    ctx.lineTo(m.right.x, m.right.y)
    ctx.stroke()

    ctx.shadowBlur = 0
    const lineGradient = ctx.createLinearGradient(m.left.x, m.left.y, m.right.x, m.right.y)
    lineGradient.addColorStop(0, COLORS.cyanDeep)
    lineGradient.addColorStop(0.5, COLORS.cyanBright)
    lineGradient.addColorStop(1, COLORS.cyanDeep)
    ctx.strokeStyle = lineGradient
    ctx.lineWidth = lineWidth
    ctx.beginPath()
    ctx.moveTo(m.left.x, m.left.y)
    ctx.lineTo(m.current.x, m.current.y)
    ctx.lineTo(m.right.x, m.right.y)
    ctx.stroke()

    ctx.restore()
  },

  _drawNode(ctx, point, radius, progress, movable) {
    ctx.save()
    ctx.shadowColor = COLORS.cyan
    ctx.shadowBlur = movable ? 18 + progress * 12 : 13

    const g = ctx.createRadialGradient(point.x - radius * 0.35, point.y - radius * 0.4, radius * 0.2, point.x, point.y, radius * 1.25)
    g.addColorStop(0, '#8AF1FF')
    g.addColorStop(0.36, COLORS.cyan)
    g.addColorStop(1, COLORS.cyanDeep)

    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
    ctx.fill()

    ctx.shadowBlur = 0
    ctx.fillStyle = COLORS.white
    ctx.beginPath()
    ctx.arc(point.x, point.y, Math.max(3, radius * 0.24), 0, Math.PI * 2)
    ctx.fill()

    if (movable) {
      const ringAlpha = 0.24 + progress * 0.38 + (Math.sin(this._hintPulse * 1.4) + 1) * 0.05
      ctx.strokeStyle = `rgba(234, 248, 255, ${ringAlpha})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(point.x, point.y, radius + 8, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
  },

  _drawHintText(ctx, m, progress) {
    if (!this._hintVisible || progress > 0.96 || this._phase !== 'idle') return

    const alpha = clamp(1 - progress * 1.28, 0, 1)
    const textY = Math.min(m.height * 0.805, m.startY + 86)

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.textAlign = 'center'
    ctx.fillStyle = COLORS.white
    ctx.font = '700 16px sans-serif'
    ctx.fillText('向上滑动中间节点', m.centerX, textY)
    ctx.fillStyle = COLORS.muted
    ctx.font = '400 12px sans-serif'
    ctx.fillText('连接成 NodePlay 标志后进入主界面', m.centerX, textY + 27)
    ctx.restore()
  },

  _drawCompleteIcon(ctx, m, progress = 1) {
    const t = clamp(progress, 0, 1)
    const bounce = 1 + Math.sin(t * Math.PI) * 0.045
    const radius = m.radius * bounce

    ctx.save()
    ctx.globalAlpha = 0.96
    this._drawEdges(ctx, { ...m, current: m.target }, 1)
    this._drawNode(ctx, m.left, radius, 1, false)
    this._drawNode(ctx, m.right, radius, 1, false)
    this._drawNode(ctx, m.target, radius + 1, 1, true)
    ctx.restore()
  },

  _drawTransition(t) {
    const ctx = this._ctx
    const m = this._metrics
    if (!ctx || !m) return

    ctx.clearRect(0, 0, m.width, m.height)
    this._drawBackground(ctx, m, this._hintPulse + t * 4)

    const iconScale = 1 + Math.sin(Math.min(t, 0.45) / 0.45 * Math.PI) * 0.06
    ctx.save()
    ctx.translate(m.centerX, m.targetY + (m.sideY - m.targetY) * 0.38)
    ctx.scale(iconScale, iconScale)
    ctx.translate(-m.centerX, -(m.targetY + (m.sideY - m.targetY) * 0.38))
    this._drawCompleteIcon(ctx, m, t)
    ctx.restore()

    this._drawFlowLight(ctx, m, t)
    this._drawBurstNetwork(ctx, m, t)
    this._drawBrandReveal(ctx, m, t)
    this._drawWhiteFade(ctx, m, t)
  },

  _drawFlowLight(ctx, m, t) {
    const flow = clamp((t - 0.06) / 0.36, 0, 1)
    if (flow <= 0) return
    const beams = [
      { from: m.target, to: m.left },
      { from: m.target, to: m.right }
    ]

    ctx.save()
    ctx.lineCap = 'round'
    ctx.shadowColor = COLORS.cyanBright
    ctx.shadowBlur = 14
    ctx.strokeStyle = `rgba(133, 239, 255, ${0.25 + 0.55 * (1 - Math.abs(flow - 0.5) * 2)})`
    ctx.lineWidth = Math.max(4, m.radius * 0.33)

    beams.forEach((beam) => {
      const head = flow
      const tail = clamp(flow - 0.24, 0, 1)
      const x1 = lerp(beam.from.x, beam.to.x, tail)
      const y1 = lerp(beam.from.y, beam.to.y, tail)
      const x2 = lerp(beam.from.x, beam.to.x, head)
      const y2 = lerp(beam.from.y, beam.to.y, head)
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    })
    ctx.restore()
  },

  _drawBurstNetwork(ctx, m, t) {
    const appear = clamp((t - 0.18) / 0.54, 0, 1)
    if (appear <= 0) return
    const fade = 1 - clamp((t - 0.72) / 0.28, 0, 1)
    const alpha = appear * fade

    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (let i = 0; i < m.burstNodes.length; i += 1) {
      const node = m.burstNodes[i]
      const local = clamp((t - node.delay) / 0.36, 0, 1)
      if (local <= 0) continue
      const eased = easeOutCubic(local)
      const x = lerp(node.parent.x, node.x, eased)
      const y = lerp(node.parent.y, node.y, eased)
      const a = alpha * local

      ctx.strokeStyle = `rgba(45, 183, 245, ${0.16 * a})`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(node.parent.x, node.parent.y)
      ctx.lineTo(x, y)
      ctx.stroke()

      ctx.shadowColor = COLORS.cyanBright
      ctx.shadowBlur = 8
      ctx.fillStyle = `rgba(103, 232, 255, ${0.75 * a})`
      ctx.beginPath()
      ctx.arc(x, y, node.size * (0.7 + local * 0.3), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    const ring = clamp((t - 0.28) / 0.48, 0, 1)
    if (ring > 0) {
      ctx.save()
      ctx.globalAlpha = alpha * (1 - ring)
      ctx.strokeStyle = COLORS.cyanBright
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(m.target.x, m.target.y, m.radius + ring * Math.min(m.width * 0.32, 118), 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }
  },

  _drawBrandReveal(ctx, m, t) {
    const brand = clamp((t - 0.48) / 0.34, 0, 1)
    if (brand <= 0) return
    const eased = easeOutCubic(brand)
    const y = m.height * 0.735 - (1 - eased) * 12

    ctx.save()
    ctx.globalAlpha = eased
    ctx.textAlign = 'center'
    ctx.shadowColor = COLORS.cyan
    ctx.shadowBlur = 16
    ctx.fillStyle = COLORS.cyanBright
    ctx.font = '700 22px sans-serif'
    ctx.fillText('NodePlay', m.centerX, y)
    ctx.shadowBlur = 0
    ctx.fillStyle = COLORS.muted
    ctx.font = '400 12px sans-serif'
    ctx.fillText('进入算法可视化沙盒', m.centerX, y + 28)

    ctx.strokeStyle = `rgba(45, 183, 245, ${0.48 * eased})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(m.centerX - 56 * eased, y + 12)
    ctx.lineTo(m.centerX + 56 * eased, y + 12)
    ctx.stroke()
    ctx.restore()
  },

  _drawWhiteFade(ctx, m, t) {
    const fade = clamp((t - 0.88) / 0.12, 0, 1)
    if (fade <= 0) return
    ctx.save()
    ctx.globalAlpha = fade * 0.92
    ctx.fillStyle = '#F8FAFC'
    ctx.fillRect(0, 0, m.width, m.height)
    ctx.restore()
  },

  _pointFromTouch(touch) {
    return {
      x: touch.x || touch.pageX || 0,
      y: touch.y || touch.pageY || 0
    }
  },

  onTouchStart(event) {
    if (!this._ready || this._unlocked) return
    const touch = event.touches && event.touches[0]
    if (!touch) return

    const p = this._pointFromTouch(touch)
    const m = this._metrics
    const hitRadius = Math.max(46, m.radius * 3.4)
    const nearNode = distance(p, m.current) <= hitRadius
    const nearRail = Math.abs(p.x - m.centerX) <= m.railWidth && p.y >= m.targetY - 44 && p.y <= m.startY + 48

    if (nearNode || nearRail) {
      this._dragging = true
      this._touchOffsetY = nearNode ? (p.y - m.current.y) : 0
      this._lastMoveAt = Date.now()
      this._draw()
    }
  },

  onTouchMove(event) {
    if (!this._dragging || !this._ready || this._unlocked) return
    const touch = event.touches && event.touches[0]
    if (!touch) return

    const p = this._pointFromTouch(touch)
    const m = this._metrics
    const nextY = clamp(p.y - this._touchOffsetY, m.targetY, m.startY)
    m.current.y = nextY
    this._lastMoveAt = Date.now()
    this._draw()

    if (this._progress() >= 0.985) {
      this._completeUnlock()
    }
  },

  onTouchEnd() {
    if (!this._dragging || !this._ready || this._unlocked) return
    this._dragging = false
    const m = this._metrics

    if (this._progress() >= 0.90 || Math.abs(m.current.y - m.targetY) <= m.completeDistance) {
      this._completeUnlock()
    } else {
      this._animateNodeTo(m.startY, 360)
    }
  },

  _completeUnlock() {
    if (this._unlocked) return
    this._unlocked = true
    this._phase = 'settle'
    this._cancelRaf(this._raf)
    const m = this._metrics

    this._animateNodeTo(m.targetY, 180, () => {
      try { wx.vibrateShort({ type: 'light' }) } catch (e) {}
      this._startRevealTransition()
    })
  },

  _startRevealTransition() {
    if (!this._canvas || this._entered) return
    this._phase = 'transition'
    this._transitionStart = Date.now()
    const duration = 1180

    const tick = () => {
      if (!this._canvas || this._entered) return
      this._hintPulse += 0.045
      const raw = clamp((Date.now() - this._transitionStart) / duration, 0, 1)
      const t = raw < 0.32 ? easeOutBack(raw / 0.32) * 0.32 : raw
      this._drawTransition(clamp(t, 0, 1))

      if (raw < 1) {
        this._transitionRaf = this._canvas.requestAnimationFrame(tick)
      } else {
        this._goHome()
      }
    }

    tick()
  },

  _goHome() {
    if (this._entered) return
    this._entered = true
    wx.switchTab({
      url: HOME_URL,
      fail: () => wx.reLaunch({ url: HOME_URL })
    })
  },

  _animateNodeTo(targetY, duration = 260, done) {
    const m = this._metrics
    if (!m) return

    this._clearFrame()
    const startY = m.current.y
    const start = Date.now()

    const step = () => {
      const t = clamp((Date.now() - start) / duration, 0, 1)
      const eased = easeOutCubic(t)
      m.current.y = startY + (targetY - startY) * eased
      this._draw()

      if (t < 1) {
        this._frameTimer = setTimeout(step, 16)
      } else {
        this._frameTimer = null
        if (typeof done === 'function') done()
      }
    }

    step()
  },

  _clearFrame() {
    if (this._frameTimer) {
      clearTimeout(this._frameTimer)
      this._frameTimer = null
    }
  }
})
