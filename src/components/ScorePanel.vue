<script setup lang="ts">
import type { ScoreResult } from '@/composables/useScoring'

defineProps<{
  score: ScoreResult
  visible: boolean
}>()

const emit = defineEmits<{
  save: []
  restart: []
  home: []
}>()

function starClass(index: number, stars: number) {
  return index < stars ? 'text-gold' : 'text-ink-black/20'
}
</script>

<template>
  <Transition name="slide-right">
    <div
      v-if="visible"
      class="absolute right-4 top-4 w-64 bg-rice-paper/95 paper-shadow rounded-xl p-5 z-20"
    >
      <h3 class="font-brush text-2xl text-china-red text-center mb-4">作品评分</h3>

      <div class="flex justify-center gap-1 mb-4">
        <svg
          v-for="i in 5"
          :key="i"
          viewBox="0 0 24 24"
          class="w-7 h-7 transition-colors duration-300"
          :class="starClass(i - 1, score.stars)"
          fill="currentColor"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </div>

      <div class="space-y-3 mb-4">
        <div>
          <div class="flex justify-between text-sm font-serif-cn mb-1">
            <span>完整度</span>
            <span class="text-gold">{{ score.completeness }}%</span>
          </div>
          <div class="w-full h-2 bg-ink-black/10 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-china-red to-gold rounded-full transition-all duration-1000"
              :style="{ width: score.completeness + '%' }"
            />
          </div>
        </div>

        <div>
          <div class="flex justify-between text-sm font-serif-cn mb-1">
            <span>美观度</span>
            <span class="text-gold">{{ score.aesthetics }}%</span>
          </div>
          <div class="w-full h-2 bg-ink-black/10 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-gold-dark to-gold-light rounded-full transition-all duration-1000"
              :style="{ width: score.aesthetics + '%' }"
            />
          </div>
        </div>
      </div>

      <div class="text-center font-brush text-lg text-china-red mb-5">
        {{ score.comment }}
      </div>

      <div class="flex flex-col gap-2">
        <button
          class="btn-red text-sm py-2"
          @click="emit('save')"
        >
          保存作品
        </button>
        <button
          class="btn-gold text-sm py-2"
          @click="emit('restart')"
        >
          重新创作
        </button>
        <button
          class="text-sm py-1 text-ink-black/50 hover:text-china-red transition-colors font-serif-cn"
          @click="emit('home')"
        >
          返回首页
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.4s ease;
}

.slide-right-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.slide-right-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
