<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import PaperCanvas from '@/components/PaperCanvas.vue'
import ToolBar from '@/components/ToolBar.vue'
import ScorePanel from '@/components/ScorePanel.vue'
import { useScoring } from '@/composables/useScoring'
import { useStorage } from '@/composables/useStorage'
import type { FoldMode } from '@/composables/useSymmetry'
import type { ScoreResult } from '@/composables/useScoring'

const router = useRouter()
const route = useRoute()
const scoring = useScoring()
const storage = useStorage()

const fold = ref<FoldMode>(4)
const phase = ref<'drawing' | 'cutting' | 'unfolded'>('drawing')
const scoreResult = ref<ScoreResult | null>(null)
const showScore = ref(false)
const canvasComponent = ref<InstanceType<typeof PaperCanvas> | null>(null)

onMounted(() => {
  const foldParam = route.params.fold as string
  const foldNum = Number(foldParam)
  if ([2, 4, 6, 8].includes(foldNum)) {
    fold.value = foldNum as FoldMode
  }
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

function handleCut() {
  if (!canvasComponent.value) return
  const strokes = canvasComponent.value.engine.state.strokes
  const brushStrokes = strokes.filter(s => s.tool === 'brush')
  if (brushStrokes.length === 0) return

  phase.value = 'cutting'
}

function handleCuttingComplete() {
  phase.value = 'unfolded'
  calculateScore()
}

function calculateScore() {
  if (!canvasComponent.value) return
  const strokes = canvasComponent.value.engine.state.strokes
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
    strokes: canvasComponent.value.engine.state.strokes,
    fold: fold.value,
    score: scoreResult.value,
    imageData,
  })
  router.push('/gallery')
}

function handleRestart() {
  if (canvasComponent.value) {
    canvasComponent.value.engine.clearAll()
  }
  phase.value = 'drawing'
  scoreResult.value = null
  showScore.value = false
  canvasComponent.value?.renderCanvas()
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="w-full h-full rice-paper-bg flex relative overflow-hidden">
    <div class="no-print absolute top-4 left-4 z-30">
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
    </div>

    <div class="no-print absolute top-4 left-1/2 -translate-x-1/2 z-30">
      <div class="px-4 py-1.5 rounded-lg bg-rice-paper/80 paper-shadow font-brush text-xl text-china-red">
        {{ { 2: '二折对称', 4: '四折对称', 6: '六折对称', 8: '八折对称' }[fold] }}
      </div>
    </div>

    <div class="no-print flex-shrink-0 flex items-center z-20 ml-4">
      <ToolBar
        v-if="phase === 'drawing'"
        :tool="currentTool as 'brush' | 'eraser'"
        :line-width="currentLineWidth"
        :can-undo="canUndo"
        @update:tool="canvasComponent?.engine.setTool($event)"
        @update:line-width="canvasComponent?.engine.setLineWidth($event)"
        @undo="canvasComponent?.engine.undo()"
        @clear="canvasComponent?.engine.clearAll()"
        @cut="handleCut"
      />
    </div>

    <div class="flex-1 flex items-center justify-center relative">
      <PaperCanvas
        ref="canvasComponent"
        :fold="fold"
        :phase="phase"
        @cutting-complete="handleCuttingComplete"
      />

      <div
        v-if="phase === 'cutting'"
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
        v-if="phase === 'drawing' && canvasComponent?.engine.state.strokes.length === 0"
        class="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <p class="font-serif-cn text-ink-black/30 text-lg">在红纸上绘制裁剪线条</p>
      </div>
    </div>

    <ScorePanel
      v-if="scoreResult"
      :score="scoreResult"
      :visible="showScore"
      @save="handleSave"
      @restart="handleRestart"
      @home="goHome"
    />
  </div>
</template>
