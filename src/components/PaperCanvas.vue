<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, onBeforeUnmount } from 'vue'
import { useCanvasEngine, type Stroke } from '@/composables/useCanvasEngine'
import { useSymmetry, type FoldMode, type SymmetryConfig } from '@/composables/useSymmetry'
import { usePhysicsSim } from '@/composables/usePhysicsSim'
import type { PaperLayer } from '@/composables/useMultiLayer'

const props = defineProps<{
  fold: FoldMode
  phase: 'drawing' | 'cutting' | 'cut-animating' | 'unfolded'
  layers: PaperLayer[]
  activeLayerId: string
  showFoldLines: boolean
}>()

const emit = defineEmits<{
  cuttingComplete: []
  scissorUpdate: []
}>()

const mainCanvasRef = ref<HTMLCanvasElement | null>(null)
const overlayCanvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)
const canvasSize = ref(600)

const engine = useCanvasEngine()
const symmetry = useSymmetry()
const physics = usePhysicsSim()

const symConfig = ref<SymmetryConfig>({
  fold: props.fold,
  center: { x: 300, y: 300 },
  size: 600,
})

let particleRaf: number | null = null

watch(() => props.fold, (val) => {
  symConfig.value.fold = val
  render()
})

function updateSize() {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  const size = Math.min(rect.width, rect.height) - 16
  canvasSize.value = Math.max(300, size)
  symConfig.value.center = { x: canvasSize.value / 2, y: canvasSize.value / 2 }
  symConfig.value.size = canvasSize.value

  nextTick(() => {
    if (mainCanvasRef.value && overlayCanvasRef.value) {
      engine.initCanvas(mainCanvasRef.value, overlayCanvasRef.value, canvasSize.value)
      render()
    }
  })
}

function drawStrokePath(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  lineWidth: number,
  color: string,
  dashPattern?: number[],
) {
  if (points.length < 2) return
  ctx.beginPath()
  ctx.lineWidth = lineWidth
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = color
  if (dashPattern) ctx.setLineDash(dashPattern)
  else ctx.setLineDash([])

  ctx.moveTo(points[0].x, points[0].y)
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2
    const midY = (points[i].y + points[i + 1].y) / 2
    ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY)
  }
  const last = points[points.length - 1]
  ctx.lineTo(last.x, last.y)
  ctx.stroke()
  ctx.setLineDash([])
}

function renderDrawing(ctx: CanvasRenderingContext2D, dpr: number) {
  ctx.save()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const visibleLayers = props.layers.filter(l => l.visible)
  const baseColor = visibleLayers[0]?.color || '#C41A1A'
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, canvasSize.value, canvasSize.value)

  const gradient = ctx.createRadialGradient(
    canvasSize.value / 2, canvasSize.value / 2, 0,
    canvasSize.value / 2, canvasSize.value / 2, canvasSize.value * 0.7,
  )
  gradient.addColorStop(0, 'rgba(255,255,255,0.06)')
  gradient.addColorStop(1, 'rgba(0,0,0,0.05)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvasSize.value, canvasSize.value)

  if (props.showFoldLines) {
    symmetry.drawFoldLines(ctx, symConfig.value)
  }

  const transforms = symmetry.getTransforms(symConfig.value)

  for (let layerIdx = 0; layerIdx < visibleLayers.length; layerIdx++) {
    const layer = visibleLayers[layerIdx]
    if (layerIdx === 0) continue
    ctx.globalAlpha = layer.opacity
    const { x: ox, y: oy } = layer.offset

    for (const stroke of layer.strokes) {
      for (const tf of transforms) {
        const pts = stroke.points.map(p => tf({ x: p.x + ox, y: p.y + oy }))
        if (stroke.tool === 'eraser') {
          drawStrokePath(ctx, pts, stroke.lineWidth * 2.5, baseColor)
        } else {
          drawStrokePath(ctx, pts, stroke.lineWidth * 5, layer.color, undefined as unknown as number[])
          drawStrokePath(ctx, pts, stroke.lineWidth * 5, 'rgba(0,0,0,1)')
        }
      }
    }
  }
  ctx.globalAlpha = 1

  for (const stroke of engine.state.strokes) {
    for (const tf of transforms) {
      const pts = stroke.points.map(tf)
      if (stroke.tool === 'eraser') {
        drawStrokePath(ctx, pts, stroke.lineWidth * 2, 'rgba(245, 240, 232, 0.4)', [6, 4])
      } else {
        drawStrokePath(ctx, pts, stroke.lineWidth, 'rgba(60, 10, 5, 0.6)')
      }
    }
  }
  if (engine.state.currentStroke) {
    for (const tf of transforms) {
      const pts = engine.state.currentStroke.points.map(tf)
      if (engine.state.currentStroke.tool === 'eraser') {
        drawStrokePath(ctx, pts, engine.state.currentStroke.lineWidth * 2, 'rgba(245, 240, 232, 0.4)', [6, 4])
      } else {
        drawStrokePath(ctx, pts, engine.state.currentStroke.lineWidth, 'rgba(60, 10, 5, 0.6)')
      }
    }
  }

  ctx.restore()
}

function renderCutout(ctx: CanvasRenderingContext2D, dpr: number) {
  ctx.save()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  ctx.clearRect(0, 0, canvasSize.value, canvasSize.value)
  ctx.fillStyle = '#F5F0E8'
  ctx.fillRect(0, 0, canvasSize.value, canvasSize.value)

  const transforms = symmetry.getTransforms(symConfig.value)

  for (const layer of props.layers) {
    if (!layer.visible) continue
    ctx.save()
    ctx.globalAlpha = layer.opacity
    const { x: ox, y: oy } = layer.offset

    ctx.fillStyle = layer.color
    ctx.fillRect(0, 0, canvasSize.value, canvasSize.value)

    ctx.globalCompositeOperation = 'destination-out'
    const allStrokes = [...layer.strokes]
    if (layer.id === props.activeLayerId) {
      allStrokes.push(...engine.state.strokes)
    }
    for (const stroke of allStrokes) {
      if (stroke.tool !== 'brush') continue
      for (const tf of transforms) {
        const pts = stroke.points.map(p => tf({ x: p.x + ox, y: p.y + oy }))
        drawStrokePath(ctx, pts, stroke.lineWidth * 6, 'rgba(0,0,0,1)')
      }
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.restore()
  }

  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.12)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 4
  ctx.restore()

  ctx.restore()
}

function renderScissorOverlay(ctx: CanvasRenderingContext2D, dpr: number) {
  ctx.save()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, canvasSize.value, canvasSize.value)

  physics.renderParticles(ctx, 1)

  if (physics.scissor.value.isMoving) {
    const { x, y, angle } = physics.scissor.value
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)

    ctx.fillStyle = '#D4A843'
    ctx.strokeStyle = '#7A5E1A'
    ctx.lineWidth = 1.5

    ctx.beginPath()
    ctx.arc(-10, -2, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(-10, 8, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.strokeStyle = '#7A5E1A'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-10, -2)
    ctx.lineTo(15, -2)
    ctx.moveTo(-10, 8)
    ctx.lineTo(15, 8)
    ctx.stroke()

    ctx.strokeStyle = '#C0C0C0'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(12, -3)
    ctx.lineTo(26, -6)
    ctx.moveTo(12, 9)
    ctx.lineTo(26, 12)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(15, -4)
    ctx.lineTo(22, 10)
    ctx.lineTo(28, -6)
    ctx.fillStyle = '#A0A0A0'
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(15, 10)
    ctx.lineTo(22, -4)
    ctx.lineTo(28, 12)
    ctx.fill()

    ctx.restore()
  }

  ctx.restore()
}

function render() {
  if (!mainCanvasRef.value || !overlayCanvasRef.value) return
  const ctx = mainCanvasRef.value.getContext('2d')!
  const overlayCtx = overlayCanvasRef.value.getContext('2d')!
  const dpr = window.devicePixelRatio || 1

  if (props.phase === 'drawing') {
    renderDrawing(ctx, dpr)
    overlayCtx.save()
    overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    overlayCtx.clearRect(0, 0, canvasSize.value, canvasSize.value)
    overlayCtx.restore()
  } else {
    renderCutout(ctx, dpr)
    renderScissorOverlay(overlayCtx, dpr)
  }
}

function startParticleLoop() {
  function loop() {
    physics.updateParticles()
    render()
    particleRaf = requestAnimationFrame(loop)
  }
  particleRaf = requestAnimationFrame(loop)
}

function stopParticleLoop() {
  if (particleRaf) {
    cancelAnimationFrame(particleRaf)
    particleRaf = null
  }
}

function startCutAnimation(strokes: Stroke[]) {
  stopParticleLoop()
  startParticleLoop()
  const allStrokes = [...strokes, ...engine.state.strokes]
  physics.startCutAnimation(
    allStrokes,
    props.fold,
    symConfig.value.center,
    () => {
      setTimeout(() => {
        stopParticleLoop()
        physics.clearParticles()
        render()
        emit('cuttingComplete')
      }, 400)
    },
  )
}

function stopCutAnimation() {
  physics.stopCutAnimation()
  stopParticleLoop()
  physics.clearParticles()
}

watch(() => engine.state.strokes, () => {
  if (props.phase === 'drawing') render()
}, { deep: true })

watch(() => engine.state.currentStroke, () => {
  if (props.phase === 'drawing') render()
}, { deep: true })

watch(() => props.layers, () => {
  render()
}, { deep: true })

watch(() => props.activeLayerId, () => {
  if (props.phase === 'drawing') {
    const l = props.layers.find(x => x.id === props.activeLayerId)
    if (l) {
      engine.state.strokes.splice(0, engine.state.strokes.length, ...JSON.parse(JSON.stringify(l.strokes)))
    }
    render()
  }
})

watch(() => props.phase, (val) => {
  if (val === 'drawing') {
    stopCutAnimation()
    render()
  } else if (val === 'cut-animating') {
    stopParticleLoop()
  } else {
    render()
  }
})

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  updateSize()
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => updateSize())
    resizeObserver.observe(containerRef.value)
  }
})

onBeforeUnmount(() => {
  stopCutAnimation()
  stopParticleLoop()
})

onUnmounted(() => {
  resizeObserver?.disconnect()
})

defineExpose({
  engine,
  render,
  canvasSize,
  mainCanvasRef,
  startCutAnimation,
  renderCutout: () => {
    if (mainCanvasRef.value) renderCutout(mainCanvasRef.value.getContext('2d')!, window.devicePixelRatio || 1)
  },
})
</script>

<template>
  <div ref="containerRef" class="w-full h-full flex items-center justify-center relative">
    <div
      class="relative gold-border rounded-lg overflow-hidden paper-shadow transition-all duration-500"
      :class="phase === 'unfolded' ? 'animate-unfold' : ''"
      :style="{ perspective: phase === 'unfolded' ? '1200px' : 'none' }"
    >
      <canvas
        ref="mainCanvasRef"
        class="block"
        @mousedown="phase === 'drawing' && engine.startDrawing($event)"
        @mousemove="phase === 'drawing' && engine.draw($event)"
        @mouseup="phase === 'drawing' && engine.stopDrawing()"
        @mouseleave="phase === 'drawing' && engine.stopDrawing()"
        @touchstart.prevent="phase === 'drawing' && engine.startDrawing($event)"
        @touchmove.prevent="phase === 'drawing' && engine.draw($event)"
        @touchend.prevent="phase === 'drawing' && engine.stopDrawing()"
        :style="{ cursor: phase === 'drawing' ? 'crosshair' : 'default' }"
      />
      <canvas
        ref="overlayCanvasRef"
        class="absolute top-0 left-0 pointer-events-none"
      />
    </div>
  </div>
</template>
