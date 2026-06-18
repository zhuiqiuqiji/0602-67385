<script setup lang="ts">
import type { Tool } from '@/composables/useCanvasEngine'

const props = defineProps<{
  tool: Tool
  lineWidth: number
  canUndo: boolean
}>()

const emit = defineEmits<{
  'update:tool': [value: Tool]
  'update:lineWidth': [value: number]
  undo: []
  clear: []
  cut: []
}>()
</script>

<template>
  <div class="flex flex-col gap-3 items-center p-3 rounded-xl bg-rice-paper/90 paper-shadow">
    <button
      class="tool-btn"
      :class="{ active: tool === 'brush' }"
      title="画笔"
      @click="emit('update:tool', 'brush')"
    >
      <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        <path d="M2 2l7.586 7.586" />
        <circle cx="11" cy="11" r="2" />
      </svg>
    </button>

    <button
      class="tool-btn"
      :class="{ active: tool === 'eraser' }"
      title="橡皮擦"
      @click="emit('update:tool', 'eraser')"
    >
      <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M20 20H7L3 16l9-9 8 8-4 4z" />
        <path d="M6.5 13.5L15 5" />
      </svg>
    </button>

    <div class="w-full h-px bg-gold/30 my-1"></div>

    <button
      class="tool-btn"
      :class="{ disabled: !canUndo }"
      title="撤销"
      :disabled="!canUndo"
      @click="emit('undo')"
    >
      <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="1 4 1 10 7 10" />
        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
      </svg>
    </button>

    <button
      class="tool-btn"
      title="清除"
      @click="emit('clear')"
    >
      <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </svg>
    </button>

    <div class="w-full h-px bg-gold/30 my-1"></div>

    <div class="flex flex-col items-center gap-1 w-full px-1">
      <span class="text-xs text-ink-black/50 font-serif-cn">线宽</span>
      <input
        type="range"
        min="1"
        max="10"
        :value="lineWidth"
        class="w-full accent-gold"
        @input="emit('update:lineWidth', Number(($event.target as HTMLInputElement).value))"
      />
      <span class="text-xs text-gold font-serif-cn">{{ lineWidth }}</span>
    </div>

    <div class="w-full h-px bg-gold/30 my-1"></div>

    <button
      class="w-full py-2 px-3 rounded-lg bg-gradient-to-b from-gold to-gold-dark text-white font-brush text-base hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-1"
      @click="emit('cut')"
    >
      <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <line x1="20" y1="4" x2="8.12" y2="15.88" />
        <line x1="14.47" y1="14.48" x2="20" y2="20" />
        <line x1="8.12" y1="8.12" x2="12" y2="12" />
      </svg>
      剪裁
    </button>
  </div>
</template>

<style scoped>
.tool-btn {
  @apply w-10 h-10 flex items-center justify-center rounded-lg border border-gold/30
    text-china-red hover:bg-china-red/10 hover:border-gold transition-all duration-200;
}

.tool-btn.active {
  @apply bg-china-red text-white border-china-red shadow-md;
}

.tool-btn.disabled {
  @apply opacity-30 cursor-not-allowed;
}
</style>
