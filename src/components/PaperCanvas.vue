<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useCanvasEngine, type Stroke } from '@/composables/useCanvasEngine'
import { useSymmetry, type FoldMode, type SymmetryConfig } from '@/composables/useSymmetry'

const props = defineProps<{
  fold: FoldMode
  phase: 'drawing' | 'cutting' | 'unfolded'
}>()

const emit = defineEmits<{
  cuttingComplete: []
}>()

const mainCanvasRef = ref<HTMLCanvasElement | null>(null)
const overlayCanvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)
const canvasSize = ref(600)

const engine = useCanvasEngine()
const symmetry = useSymmetry()

const symConfig = ref<SymmetryConfig>({
  fold: props.fold,
  center: { x: 300, y: 300 },
  size: 600,
})

watch(() => props.fold, (val) => {
  symConfig.value.fold = val
  renderCanvas()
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
      renderCanvas()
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

function renderCanvas() {
  if (!mainCanvasRef.value) return
  const ctx = mainCanvasRef.value.getContext('2d')
  if (!ctx) return

  const dpr = window.devicePixelRatio || 1
  ctx.save()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  ctx.fillStyle = '#C41A1A'
  ctx.fillRect(0, 0, canvasSize.value, canvasSize.value)

  const gradient = ctx.createRadialGradient(
    canvasSize.value / 2, canvasSize.value / 2, 0,
    canvasSize.value / 2, canvasSize.value / 2, canvasSize.value * 0.7,
  )
  gradient.addColorStop(0, 'rgba(232, 93, 58, 0.12)')
  gradient.addColorStop(1, 'rgba(154, 21, 21, 0.08)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvasSize.value, canvasSize.value)

  symmetry.drawFoldLines(ctx, symConfig.value)

  const transforms = symmetry.getTransforms(symConfig.value)

  for (const stroke of engine.state.strokes) {
    for (const transform of transforms) {
      const pts = stroke.points.map(transform)
      if (stroke.tool === 'eraser') {
        drawStrokePath(ctx, pts, stroke.lineWidth * 2, 'rgba(245, 240, 232, 0.4)', [6, 4])
      } else {
        drawStrokePath(ctx, pts, stroke.lineWidth, 'rgba(60, 10, 5, 0.55)')
      }
    }
  }

  if (engine.state.currentStroke) {
    for (const transform of transforms) {
      const pts = engine.state.currentStroke.points.map(transform)
      if (engine.state.currentStroke.tool === 'eraser') {
        drawStrokePath(ctx, pts, engine.state.currentStroke.lineWidth * 2, 'rgba(245, 240, 232, 0.4)', [6, 4])
      } else {
        drawStrokePath(ctx, pts, engine.state.currentStroke.lineWidth, 'rgba(60, 10, 5, 0.55)')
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

  ctx.fillStyle = '#C41A1A'
  ctx.beginPath()
  ctx.rect(0, 0, canvasSize.value, canvasSize.value)
  ctx.fill()

  ctx.globalCompositeOperation = 'destination-out'

  const transforms = symmetry.getTransforms(symConfig.value)
  for (const stroke of engine.state.strokes) {
    if (stroke.tool !== 'brush') continue
    for (const transform of transforms) {
      const pts = stroke.points.map(transform)
      drawStrokePath(ctx, pts, stroke.lineWidth * 5, 'rgba(0,0,0,1)')
    }
  }

  ctx.globalCompositeOperation = 'source-over'

  for (const stroke of engine.state.strokes) {
    if (stroke.tool !== 'eraser') continue
    for (const transform of transforms) {
      const pts = stroke.points.map(transform)
      ctx.beginPath()
      ctx.lineWidth = stroke.lineWidth * 5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#C41A1A'
      const p0 = pts[0]
      ctx.moveTo(p0.x, p0.y)
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y)
      }
      ctx.stroke()
    }
  }

  ctx.restore()
}

function renderCutResult() {
  if (!mainCanvasRef.value) return
  const ctx = mainCanvasRef.value.getContext('2d')
  if (!ctx) return
  renderCutout(ctx, window.devicePixelRatio || 1)
}

function renderUnfolded() {
  if (!mainCanvasRef.value) return
  const ctx = mainCanvasRef.value.getContext('2d')
  if (!ctx) return
  renderCutout(ctx, window.devicePixelRatio || 1)
}

watch(() => engine.state.strokes, () => {
  if (props.phase === 'drawing') {
    renderCanvas()
  }
}, { deep: true })

watch(() => engine.state.currentStroke, () => {
  if (props.phase === 'drawing') {
    renderCanvas()
  }
}, { deep: true })

watch(() => props.phase, (val) => {
  if (val === 'cutting') {
    renderCutResult()
    setTimeout(() => emit('cuttingComplete'), 1500)
  } else if (val === 'unfolded') {
    renderUnfolded()
  } else {
    renderCanvas()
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

onUnmounted(() => {
  resizeObserver?.disconnect()
})

defineExpose({
  engine,
  renderCanvas,
  renderUnfolded,
  canvasSize,
  mainCanvasRef,
})
</script>

<template>
  <div ref="containerRef" class="w-full h-full flex items-center justify-center relative">
    <div
      class="relative gold-border rounded-lg overflow-hidden paper-shadow transition-all duration-500"
      :class="phase === 'unfolded' ? 'animate-unfold' : ''"
      :style="{
        perspective: phase === 'unfolded' ? '1200px' : 'none',
      }"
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
