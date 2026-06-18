import { ref, reactive, onMounted, onUnmounted } from 'vue'

export type Tool = 'brush' | 'eraser'

export interface Point {
  x: number
  y: number
}

export interface Stroke {
  points: Point[]
  tool: Tool
  lineWidth: number
}

export interface CanvasState {
  strokes: Stroke[]
  currentStroke: Stroke | null
  tool: Tool
  lineWidth: number
  isDrawing: boolean
  canvasSize: number
}

export function useCanvasEngine() {
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const overlayRef = ref<HTMLCanvasElement | null>(null)
  const state = reactive<CanvasState>({
    strokes: [],
    currentStroke: null,
    tool: 'brush',
    lineWidth: 3,
    isDrawing: false,
    canvasSize: 600,
  })

  let ctx: CanvasRenderingContext2D | null = null
  let overlayCtx: CanvasRenderingContext2D | null = null

  function initCanvas(canvas: HTMLCanvasElement, overlay: HTMLCanvasElement, size: number) {
    canvasRef.value = canvas
    overlayRef.value = overlay
    state.canvasSize = size

    const dpr = window.devicePixelRatio || 1
    canvas.width = size * dpr
    canvas.height = size * dpr
    overlay.width = size * dpr
    overlay.height = size * dpr

    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`
    overlay.style.width = `${size}px`
    overlay.style.height = `${size}px`

    ctx = canvas.getContext('2d')!
    overlayCtx = overlay.getContext('2d')!

    ctx.scale(dpr, dpr)
    overlayCtx.scale(dpr, dpr)
  }

  function getCanvasPoint(e: MouseEvent | TouchEvent): Point | null {
    if (!canvasRef.value) return null
    const rect = canvasRef.value.getBoundingClientRect()
    let clientX: number, clientY: number
    if ('touches' in e) {
      if (e.touches.length === 0) return null
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    }
  }

  function startDrawing(e: MouseEvent | TouchEvent) {
    const point = getCanvasPoint(e)
    if (!point) return
    state.isDrawing = true
    state.currentStroke = {
      points: [point],
      tool: state.tool,
      lineWidth: state.lineWidth,
    }
  }

  function draw(e: MouseEvent | TouchEvent) {
    if (!state.isDrawing || !state.currentStroke) return
    const point = getCanvasPoint(e)
    if (!point) return
    state.currentStroke.points.push(point)
  }

  function stopDrawing() {
    if (state.currentStroke && state.currentStroke.points.length > 1) {
      state.strokes.push({ ...state.currentStroke })
    }
    state.currentStroke = null
    state.isDrawing = false
  }

  function clearAll() {
    state.strokes = []
    state.currentStroke = null
  }

  function undo() {
    if (state.strokes.length > 0) {
      state.strokes.pop()
    }
  }

  function setTool(tool: Tool) {
    state.tool = tool
  }

  function setLineWidth(width: number) {
    state.lineWidth = width
  }

  function drawStroke(
    context: CanvasRenderingContext2D,
    stroke: Stroke,
    transform?: (p: Point) => Point,
  ) {
    if (stroke.points.length < 2) return

    const points = transform ? stroke.points.map(transform) : stroke.points

    context.beginPath()
    context.moveTo(points[0].x, points[0].y)

    if (points.length === 2) {
      context.lineTo(points[1].x, points[1].y)
    } else {
      for (let i = 1; i < points.length - 1; i++) {
        const midX = (points[i].x + points[i + 1].x) / 2
        const midY = (points[i].y + points[i + 1].y) / 2
        context.quadraticCurveTo(points[i].x, points[i].y, midX, midY)
      }
      const last = points[points.length - 1]
      context.lineTo(last.x, last.y)
    }

    if (stroke.tool === 'eraser') {
      context.globalCompositeOperation = 'destination-out'
      context.strokeStyle = 'rgba(0,0,0,1)'
      context.lineWidth = stroke.lineWidth * 3
    } else {
      context.globalCompositeOperation = 'source-over'
      context.strokeStyle = 'rgba(80, 20, 10, 0.6)'
      context.lineWidth = stroke.lineWidth
    }

    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.stroke()
    context.globalCompositeOperation = 'source-over'
  }

  function renderToContext(
    context: CanvasRenderingContext2D,
    strokes: Stroke[],
    transform?: (p: Point) => Point,
  ) {
    for (const stroke of strokes) {
      drawStroke(context, stroke, transform)
    }
  }

  return {
    canvasRef,
    overlayRef,
    state,
    initCanvas,
    startDrawing,
    draw,
    stopDrawing,
    clearAll,
    undo,
    setTool,
    setLineWidth,
    drawStroke,
    renderToContext,
  }
}
