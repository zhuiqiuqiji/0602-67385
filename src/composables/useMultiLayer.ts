import { ref, reactive } from 'vue'
import type { Stroke } from './useCanvasEngine'

export interface PaperLayer {
  id: string
  name: string
  color: string
  opacity: number
  strokes: Stroke[]
  visible: boolean
  offset: { x: number; y: number }
}

const DEFAULT_COLORS = ['#C41A1A', '#D4A843', '#F5F0E8', '#1A1A1A', '#E85D3A', '#7A3E9D', '#2B8C4A', '#2E5FA1']

export function useMultiLayer() {
  const layers = reactive<PaperLayer[]>([])
  const activeLayerId = ref<string>('')

  function createLayer(name?: string, color?: string, strokes: Stroke[] = []): PaperLayer {
    const idx = layers.length
    const layer: PaperLayer = {
      id: `layer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      name: name || `图层 ${idx + 1}`,
      color: color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
      opacity: 1,
      strokes,
      visible: true,
      offset: { x: 0, y: 0 },
    }
    layers.push(layer)
    if (!activeLayerId.value) activeLayerId.value = layer.id
    return layer
  }

  function ensureBaseLayer() {
    if (layers.length === 0) {
      createLayer('红纸层', '#C41A1A')
    }
  }

  function getActiveLayer(): PaperLayer | undefined {
    return layers.find(l => l.id === activeLayerId.value)
  }

  function getActiveStrokes(): Stroke[] {
    return getActiveLayer()?.strokes || []
  }

  function setActiveStrokes(strokes: Stroke[]) {
    const layer = getActiveLayer()
    if (layer) layer.strokes = strokes
  }

  function getAllStrokes(): Stroke[] {
    return layers.filter(l => l.visible).flatMap(l => l.strokes.map(s => ({
      ...s,
      points: s.points.map(p => ({ x: p.x + l.offset.x, y: p.y + l.offset.y })),
    })))
  }

  function setLayerColor(id: string, color: string) {
    const l = layers.find(x => x.id === id)
    if (l) l.color = color
  }

  function setLayerOpacity(id: string, opacity: number) {
    const l = layers.find(x => x.id === id)
    if (l) l.opacity = opacity
  }

  function setLayerVisible(id: string, visible: boolean) {
    const l = layers.find(x => x.id === id)
    if (l) l.visible = visible
  }

  function moveLayer(id: string, direction: -1 | 1) {
    const i = layers.findIndex(l => l.id === id)
    if (i < 0) return
    const j = i + direction
    if (j < 0 || j >= layers.length) return
    const [tmp] = layers.splice(i, 1)
    layers.splice(j, 0, tmp)
  }

  function duplicateLayer(id: string) {
    const l = layers.find(x => x.id === id)
    if (!l) return
    const newLayer = createLayer(l.name + ' 副本', l.color, JSON.parse(JSON.stringify(l.strokes)))
    newLayer.opacity = l.opacity
    newLayer.offset = { x: l.offset.x + 6, y: l.offset.y + 6 }
    return newLayer
  }

  function deleteLayer(id: string) {
    const i = layers.findIndex(l => l.id === id)
    if (i < 0) return
    if (layers.length <= 1) return
    layers.splice(i, 1)
    if (activeLayerId.value === id) {
      activeLayerId.value = layers[Math.max(0, i - 1)].id
    }
  }

  function setActive(id: string) {
    if (layers.find(l => l.id === id)) {
      activeLayerId.value = id
    }
  }

  function reset() {
    layers.splice(0, layers.length)
    activeLayerId.value = ''
    ensureBaseLayer()
  }

  function getAllColors(): { id: string; color: string; offset: { x: number; y: number } }[] {
    return layers.filter(l => l.visible).map(l => ({
      id: l.id,
      color: l.color,
      offset: l.offset,
    }))
  }

  return {
    layers,
    activeLayerId,
    createLayer,
    ensureBaseLayer,
    getActiveLayer,
    getActiveStrokes,
    setActiveStrokes,
    getAllStrokes,
    setLayerColor,
    setLayerOpacity,
    setLayerVisible,
    moveLayer,
    duplicateLayer,
    deleteLayer,
    setActive,
    reset,
    getAllColors,
  }
}
