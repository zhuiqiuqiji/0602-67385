<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import PaperCanvas from '@/components/PaperCanvas.vue'
import ToolBar from '@/components/ToolBar.vue'
import ScorePanel from '@/components/ScorePanel.vue'
import TemplateLibrary from '@/components/TemplateLibrary.vue'
import LayerPanel from '@/components/LayerPanel.vue'
import { useScoring } from '@/composables/useScoring'
import { useStorage } from '@/composables/useStorage'
import { useMultiLayer } from '@/composables/useMultiLayer'
import { useCommunity } from '@/data/community'
import type { FoldMode } from '@/composables/useSymmetry'
import type { ScoreResult } from '@/composables/useScoring'
import type { PaperTemplate } from '@/data/templates'

const router = useRouter()
const route = useRoute()
const scoring = useScoring()
const storage = useStorage()
const multiLayer = useMultiLayer()
const { addPost } = useCommunity()

const fold = ref<FoldMode>(4)
const phase = ref<'drawing' | 'cutting' | 'cut-animating' | 'unfolded'>('drawing')
const scoreResult = ref<ScoreResult | null>(null)
const showScore = ref(false)
const showTemplates = ref(false)
const showFoldLines = ref(true)
const canvasComponent = ref<InstanceType<typeof PaperCanvas> | null>(null)
const shareDialog = ref(false)
const shareTitle = ref('')
const shareDescription = ref('')

onMounted(() => {
  multiLayer.ensureBaseLayer()
  const foldParam = route.params.fold as string
  const foldNum = Number(foldParam)
  if ([2, 4, 6, 8].includes(foldNum)) {
    fold.value = foldNum as FoldMode
  }
})

watch(fold, () => {
  if (canvasComponent.value?.engine) {
    canvasComponent.value.engine.clearAll()
  }
  multiLayer.reset()
})

const canUndo = computed(() => {
  if (!canvasComponent.value) return false
  return canvasComponent.value.engine.state.strokes.length > 0
})

const currentTool = computed(() => {
  if (!canvasComponent.value) return 'brush'
  return canvasComponent.value.engine.state.tool
})

const currentLineWidth = computed(() => {
  if (!canvasComponent.value) return 3
  return canvasComponent.value.engine.state.lineWidth
})

const activeLayerIdUnwrapped = computed(() => multiLayer.activeLayerId.value)

function flushActiveStrokesToLayer() {
  const layer = multiLayer.getActiveLayer()
  if (!canvasComponent.value || !layer) return
  layer.strokes = [...canvasComponent.value.engine.state.strokes]
}

function handleUndo() {
  canvasComponent.value?.engine.undo()
  flushActiveStrokesToLayer()
}

function handleClear() {
  canvasComponent.value?.engine.clearAll()
  flushActiveStrokesToLayer()
}

function handleSetTool(t: 'brush' | 'eraser') {
  canvasComponent.value?.engine.setTool(t)
}

function handleSetLineWidth(w: number) {
  canvasComponent.value?.engine.setLineWidth(w)
}

function handleCut() {
  if (!canvasComponent.value) return
  flushActiveStrokesToLayer()
  const activeStrokes = multiLayer.getActiveStrokes()
  const brushStrokes = activeStrokes.filter(s => s.tool === 'brush')
  if (brushStrokes.length === 0) return

  phase.value = 'cut-animating'
  canvasComponent.value.startCutAnimation(multiLayer.getAllStrokes())
}

function handleCuttingComplete() {
  phase.value = 'unfolded'
  calculateScore()
}

function calculateScore() {
  if (!canvasComponent.value) return
  const strokes = multiLayer.getAllStrokes()
  const size = canvasComponent.value.canvasSize
  scoreResult.value = scoring.score(
    strokes,
    size,
    fold.value,
    { x: size / 2, y: size / 2 },
  )
  setTimeout(() => {
    showScore.value = true
  }, 500)
}

function handleSave() {
  if (!canvasComponent.value || !scoreResult.value) return
  const mainCanvas = canvasComponent.value.mainCanvasRef
  if (!mainCanvas) return

  const imageData = mainCanvas.toDataURL('image/png')
  storage.addArtwork({
    name: `剪纸作品 ${new Date().toLocaleDateString('zh-CN')}`,
    strokes: multiLayer.getAllStrokes(),
    fold: fold.value,
    score: scoreResult.value,
    imageData,
  })
  router.push('/gallery')
}

function handleShare() {
  if (!canvasComponent.value || !scoreResult.value) return
  shareTitle.value = `我的剪纸 - ${scoreResult.value.stars}星作品`
  shareDescription.value = scoreResult.value.comment
  shareDialog.value = true
}

function confirmShare() {
  if (!canvasComponent.value || !scoreResult.value) return
  const mainCanvas = canvasComponent.value.mainCanvasRef
  if (!mainCanvas) return
  const imageData = mainCanvas.toDataURL('image/png')
  addPost({
    author: '我',
    avatar: '🧑‍🎨',
    artworkImage: imageData,
    title: shareTitle.value || '我的剪纸作品',
    description: shareDescription.value || scoreResult.value.comment,
    score: scoreResult.value,
    fold: fold.value,
    tags: fold.value >= 6 ? ['团花', '对称'] : ['创意', '剪纸'],
  })
  shareDialog.value = false
  router.push('/community')
}

function handleRestart() {
  multiLayer.reset()
  if (canvasComponent.value) {
    canvasComponent.value.engine.clearAll()
    canvasComponent.value.render()
  }
  phase.value = 'drawing'
  scoreResult.value = null
  showScore.value = false
}

function goHome() {
  router.push('/')
}

function applyTemplate(tpl: PaperTemplate) {
  if (!canvasComponent.value) return
  fold.value = tpl.fold
  multiLayer.reset()
  const layer = multiLayer.getActiveLayer()
  if (layer) {
    layer.strokes = JSON.parse(JSON.stringify(tpl.strokes))
    canvasComponent.value.engine.state.strokes.splice(
      0,
      canvasComponent.value.engine.state.strokes.length,
      ...JSON.parse(JSON.stringify(tpl.strokes)),
    )
    canvasComponent.value.render()
  }
  showTemplates.value = false
}

function handleSketchToCut(file: File) {
  if (!canvasComponent.value || !file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    const img = new Image()
    img.onload = () => {
      const off = document.createElement('canvas')
      off.width = 600
      off.height = 600
      const ctx = off.getContext('2d')!
      ctx.drawImage(img, 0, 0, 600, 600)
      const data = ctx.getImageData(0, 0, 600, 600)
      const contours: { x: number; y: number }[] = []
      for (let y = 0; y < 600; y += 6) {
        let startX = -1
        for (let x = 0; x < 600; x += 2) {
          const i = (y * 600 + x) * 4
          const brightness = (data.data[i] + data.data[i + 1] + data.data[i + 2]) / 3
          if (brightness < 128) {
            if (startX === -1) startX = x
            if (Math.random() < 0.15) {
              contours.push({ x: x + 0, y: y + 0 })
            }
          }
        }
        if (startX > -1 && contours.length === 0) {
          void startX
        }
      }
      if (contours.length < 2) {
        alert('未能识别到清晰的轮廓，请上传更清晰的图片')
        return
      }
      const strokes = canvasComponent.value!.engine.state.strokes
      strokes.push({
        points: contours,
        tool: 'brush',
        lineWidth: 3,
      })
      flushActiveStrokesToLayer()
      canvasComponent.value!.render()
    }
    img.src = e.target!.result as string
  }
  reader.readAsDataURL(file)
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  if (input.files && input.files[0]) {
    handleSketchToCut(input.files[0])
  }
}
</script>

<template>
  <div class="w-full h-full rice-paper-bg flex relative overflow-hidden">
    <div class="no-print absolute top-4 left-4 z-30 flex gap-2 items-center">
      <button
        class="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rice-paper/80 paper-shadow text-ink-black/60 hover:text-china-red transition-colors font-serif-cn text-sm"
        @click="goHome"
      >
        <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
        首页
      </button>
      <button
        class="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rice-paper/80 paper-shadow text-ink-black/60 hover:text-china-red transition-colors font-serif-cn text-sm"
        @click="showTemplates = true"
      >
        <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
        </svg>
        模板库
      </button>
      <label
        class="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rice-paper/80 paper-shadow text-ink-black/60 hover:text-china-red transition-colors font-serif-cn text-sm cursor-pointer"
      >
        <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 15V3m0 0L8 7m4-4l4 4M4 21h16" stroke-linecap="round" />
        </svg>
        图转剪纸
        <input type="file" accept="image/*" class="hidden" @change="onFileChange" />
      </label>
      <label class="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rice-paper/80 paper-shadow text-ink-black/60 transition-colors font-serif-cn text-xs cursor-pointer">
        <input
          type="checkbox"
          class="accent-gold"
          :checked="showFoldLines"
          @change="showFoldLines = ($event.target as HTMLInputElement).checked"
        />
        折痕线
      </label>
    </div>

    <div class="no-print absolute top-4 left-1/2 -translate-x-1/2 z-30">
      <div class="px-4 py-1.5 rounded-lg bg-rice-paper/80 paper-shadow font-brush text-xl text-china-red">
        {{ { 2: '二折对称', 4: '四折对称', 6: '六折对称', 8: '八折对称' }[fold] }}
      </div>
    </div>

    <div class="no-print absolute top-4 right-4 z-30 flex gap-2">
      <select
        v-model="fold"
        class="px-3 py-1.5 rounded-lg bg-rice-paper/80 paper-shadow text-china-red border border-gold/20 font-serif-cn text-sm focus:outline-none focus:border-gold"
        :disabled="phase !== 'drawing'"
      >
        <option :value="2">二折</option>
        <option :value="4">四折</option>
        <option :value="6">六折</option>
        <option :value="8">八折</option>
      </select>
    </div>

    <div class="no-print flex-shrink-0 flex items-center z-20 ml-4 mt-16">
      <ToolBar
        v-if="phase === 'drawing'"
        :tool="currentTool as 'brush' | 'eraser'"
        :line-width="currentLineWidth"
        :can-undo="canUndo"
        @update:tool="handleSetTool"
        @update:line-width="handleSetLineWidth"
        @undo="handleUndo"
        @clear="handleClear"
        @cut="handleCut"
      />
    </div>

    <div class="flex-1 flex items-center justify-center relative">
      <PaperCanvas
        ref="canvasComponent"
        :fold="fold"
        :phase="phase"
        :layers="multiLayer.layers"
        :active-layer-id="activeLayerIdUnwrapped"
        :show-fold-lines="showFoldLines"
        @cutting-complete="handleCuttingComplete"
      />

      <div
        v-if="phase === 'cut-animating'"
        class="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
      >
        <div class="text-center">
          <div class="animate-scissors-cut inline-block">
            <svg viewBox="0 0 24 24" class="w-12 h-12 text-gold" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <line x1="20" y1="4" x2="8.12" y2="15.88" />
              <line x1="14.47" y1="14.48" x2="20" y2="20" />
              <line x1="8.12" y1="8.12" x2="12" y2="12" />
            </svg>
          </div>
          <p class="font-brush text-2xl text-gold mt-2 animate-shimmer">剪裁中...</p>
        </div>
      </div>

      <div
        v-if="phase === 'drawing' && canvasComponent?.engine.state.strokes.length === 0 && multiLayer.getActiveStrokes().length === 0"
        class="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div class="text-center">
          <p class="font-serif-cn text-ink-black/30 text-lg">在红纸上绘制裁剪线条</p>
          <p class="font-serif-cn text-ink-black/20 text-sm mt-1">或从模板库载入图案</p>
        </div>
      </div>
    </div>

    <div class="no-print flex-shrink-0 flex items-center mr-4 z-20">
      <LayerPanel
        v-if="phase === 'drawing'"
        :layers="multiLayer.layers"
        :active-id="activeLayerIdUnwrapped"
        @update:active-id="(id) => { multiLayer.setActive(id); canvasComponent?.render() }"
        @toggle-visible="(id) => {
          const layer = multiLayer.layers.find(l => l.id === id)
          if (layer) multiLayer.setLayerVisible(id, !layer.visible)
          canvasComponent?.render()
        }"
        @change-color="(id, c) => { multiLayer.setLayerColor(id, c); canvasComponent?.render() }"
        @change-opacity="(id, o) => { multiLayer.setLayerOpacity(id, o); canvasComponent?.render() }"
        @move="(id, d) => { multiLayer.moveLayer(id, d); canvasComponent?.render() }"
        @duplicate="(id) => { multiLayer.duplicateLayer(id); canvasComponent?.render() }"
        @delete="(id) => { multiLayer.deleteLayer(id); canvasComponent?.render() }"
        @add="() => { multiLayer.createLayer(); canvasComponent?.render() }"
      />
    </div>

    <ScorePanel
      v-if="scoreResult"
      :score="scoreResult"
      :visible="showScore"
      @save="handleSave"
      @restart="handleRestart"
      @home="goHome"
    >
    </ScorePanel>

    <div
      v-if="showScore && scoreResult"
      class="no-print absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-40 animate-slide-up"
    >
      <button class="btn-gold text-base py-2 px-5" @click="handleShare">
        分享到社区
      </button>
    </div>

    <TemplateLibrary
      :visible="showTemplates"
      :current-fold="fold"
      @close="showTemplates = false"
      @apply="applyTemplate"
    />

    <Transition name="fade">
      <div v-if="shareDialog" class="fixed inset-0 z-50 bg-ink-black/60 flex items-center justify-center p-4" @click.self="shareDialog = false">
        <div class="bg-rice-paper rounded-2xl paper-shadow max-w-md w-full p-6">
          <h3 class="font-brush text-2xl text-china-red mb-4">分享作品到社区</h3>
          <div class="space-y-3">
            <div>
              <label class="block font-serif-cn text-sm text-ink-black/60 mb-1">作品标题</label>
              <input v-model="shareTitle" class="w-full px-3 py-2 rounded-lg border border-gold/30 focus:outline-none focus:border-gold font-serif-cn bg-white" />
            </div>
            <div>
              <label class="block font-serif-cn text-sm text-ink-black/60 mb-1">作品说明</label>
              <textarea v-model="shareDescription" rows="3" class="w-full px-3 py-2 rounded-lg border border-gold/30 focus:outline-none focus:border-gold font-serif-cn bg-white resize-none" />
            </div>
          </div>
          <div class="flex justify-end gap-2 mt-5">
            <button class="px-4 py-2 rounded-lg border border-gold/30 text-ink-black/60 font-serif-cn hover:bg-gold/5" @click="shareDialog = false">取消</button>
            <button class="btn-red text-sm py-2 px-5" @click="confirmShare">确定分享</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
