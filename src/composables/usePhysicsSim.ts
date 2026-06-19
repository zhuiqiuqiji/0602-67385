import { ref } from 'vue'
import type { Stroke } from './useCanvasEngine'
import type { FoldMode } from './useSymmetry'
import { useSymmetry } from './useSymmetry'

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
  rotation: number
  rotationSpeed: number
}

export interface ScissorState {
  x: number
  y: number
  angle: number
  progress: number
  isMoving: boolean
  currentStrokeIndex: number
  currentPointIndex: number
}

export function usePhysicsSim() {
  const particles = ref<Particle[]>([])
  const scissor = ref<ScissorState>({
    x: 0,
    y: 0,
    angle: 0,
    progress: 0,
    isMoving: false,
    currentStrokeIndex: 0,
    currentPointIndex: 0,
  })
  const symmetry = useSymmetry()
  let rafId: number | null = null
  let onComplete: (() => void) | null = null

  function spawnTearParticles(x: number, y: number, count = 8) {
    const colors = ['#C41A1A', '#E85D3A', '#D4A843', '#9A1515', '#F5F0E8']
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 1 + Math.random() * 4
      particles.value.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 60 + Math.random() * 40,
        maxLife: 100,
        size: 2 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
      })
    }
  }

  function spawnSparkle(x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      particles.value.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: 20,
        maxLife: 20,
        size: 1.5 + Math.random() * 1.5,
        color: '#FFE870',
        rotation: 0,
        rotationSpeed: 0,
      })
    }
  }

  function updateParticles() {
    const alive: Particle[] = []
    for (const p of particles.value) {
      p.x += p.vx
      p.y += p.vy
      p.vy += 0.12
      p.vx *= 0.99
      p.life--
      p.rotation += p.rotationSpeed
      if (p.life > 0) alive.push(p)
    }
    particles.value = alive
  }

  function renderParticles(ctx: CanvasRenderingContext2D, dpr: number) {
    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    for (const p of particles.value) {
      const alpha = p.life / p.maxLife
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.globalAlpha = alpha
      ctx.fillStyle = p.color
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size)
      ctx.restore()
    }
    ctx.restore()
  }

  function flattenStrokesWithSymmetry(
    strokes: Stroke[],
    fold: FoldMode,
    center: { x: number; y: number },
  ): { x: number; y: number }[][] {
    const transforms = symmetry.getTransforms({
      fold,
      center,
      size: center.x * 2,
    })
    const result: { x: number; y: number }[][] = []
    for (const stroke of strokes) {
      if (stroke.tool !== 'brush' || stroke.points.length < 2) continue
      for (const tf of transforms) {
        const pts = stroke.points.map(tf)
        result.push(pts)
      }
    }
    return result
  }

  function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
    const dx = a.x - b.x
    const dy = a.y - b.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  function startCutAnimation(
    strokes: Stroke[],
    fold: FoldMode,
    center: { x: number; y: number },
    onCompleteCallback: () => void,
  ) {
    onComplete = onCompleteCallback
    const allPaths = flattenStrokesWithSymmetry(strokes, fold, center)
    if (allPaths.length === 0) {
      onCompleteCallback()
      return
    }

    let pathIdx = 0
    let pointIdx = 0
    let progress = 0
    let stepsSinceLastParticle = 0

    function step() {
      if (pathIdx >= allPaths.length) {
        scissor.value.isMoving = false
        if (onComplete) onComplete()
        return
      }

      const path = allPaths[pathIdx]
      if (pointIdx >= path.length - 1) {
        pathIdx++
        pointIdx = 0
        progress = 0
        rafId = requestAnimationFrame(step)
        return
      }

      const from = path[pointIdx]
      const to = path[pointIdx + 1]
      const segLen = dist(from, to)
      const speed = Math.max(1, 6 / Math.max(1, segLen / 50))
      progress += speed
      const t = Math.min(1, progress / Math.max(1, segLen))

      const x = from.x + (to.x - from.x) * t
      const y = from.y + (to.y - from.y) * t
      const ang = Math.atan2(to.y - from.y, to.x - from.x)

      scissor.value.x = x
      scissor.value.y = y
      scissor.value.angle = ang
      scissor.value.isMoving = true
      scissor.value.currentStrokeIndex = pathIdx
      scissor.value.currentPointIndex = pointIdx

      stepsSinceLastParticle++
      if (stepsSinceLastParticle >= 3) {
        stepsSinceLastParticle = 0
        spawnTearParticles(x, y, 2)
        if (Math.random() < 0.3) spawnSparkle(x, y)
      }

      if (t >= 1) {
        progress = 0
        pointIdx++
      }

      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
  }

  function stopCutAnimation() {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    scissor.value.isMoving = false
    onComplete = null
  }

  function clearParticles() {
    particles.value = []
  }

  return {
    particles,
    scissor,
    spawnTearParticles,
    spawnSparkle,
    updateParticles,
    renderParticles,
    startCutAnimation,
    stopCutAnimation,
    clearParticles,
  }
}
