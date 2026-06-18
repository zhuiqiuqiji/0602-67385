<script setup lang="ts">
import type { FoldMode } from '@/composables/useSymmetry'

const props = defineProps<{
  modelValue: FoldMode
}>()

const emit = defineEmits<{
  'update:modelValue': [value: FoldMode]
}>()

const modes: { fold: FoldMode; label: string; desc: string }[] = [
  { fold: 2, label: '二折', desc: '左右对称' },
  { fold: 4, label: '四折', desc: '四象对称' },
  { fold: 6, label: '六折', desc: '六角对称' },
  { fold: 8, label: '八折', desc: '八角对称' },
]

function selectMode(fold: FoldMode) {
  emit('update:modelValue', fold)
}
</script>

<template>
  <div class="flex gap-4 justify-center flex-wrap">
    <div
      v-for="mode in modes"
      :key="mode.fold"
      class="cursor-pointer transition-all duration-300 group"
      :class="[
        modelValue === mode.fold
          ? 'scale-105 gold-border bg-china-red/10'
          : 'border-2 border-transparent hover:border-gold/40',
      ]"
      @click="selectMode(mode.fold)"
    >
      <div
        class="w-24 h-24 flex items-center justify-center relative overflow-hidden rounded-lg"
        :class="modelValue === mode.fold ? 'animate-glow-pulse' : ''"
      >
        <svg viewBox="0 0 100 100" class="w-16 h-16">
          <g
            :transform="`translate(50,50)`"
            :stroke="modelValue === mode.fold ? '#D4A843' : '#C41A1A'"
            :stroke-width="1.5"
            fill="none"
          >
            <template v-for="i in mode.fold" :key="'line-' + i">
              <line
                x1="0"
                y1="0"
                :x2="Math.cos((2 * Math.PI * (i - 1)) / mode.fold) * 40"
                :y2="Math.sin((2 * Math.PI * (i - 1)) / mode.fold) * 40"
                :stroke-dasharray="modelValue === mode.fold ? 'none' : '4,2'"
              />
            </template>
            <circle
              cx="0"
              cy="0"
              r="8"
              :fill="modelValue === mode.fold ? '#D4A843' : '#C41A1A'"
              fill-opacity="0.2"
              :stroke="modelValue === mode.fold ? '#D4A843' : '#C41A1A'"
            />
            <template v-for="i in mode.fold" :key="'sector-' + i">
              <path
                :d="`M0,0 L${Math.cos((2 * Math.PI * (i - 1)) / mode.fold) * 30},${Math.sin((2 * Math.PI * (i - 1)) / mode.fold) * 30} A30,30 0 0,1 ${Math.cos((2 * Math.PI * i) / mode.fold) * 30},${Math.sin((2 * Math.PI * i) / mode.fold) * 30} Z`"
                :fill="i % 2 === 0 ? '#C41A1A' : 'transparent'"
                fill-opacity="0.15"
              />
            </template>
          </g>
        </svg>
      </div>
      <div class="text-center mt-1">
        <div
          class="font-brush text-lg"
          :class="modelValue === mode.fold ? 'text-gold' : 'text-china-red'"
        >
          {{ mode.label }}
        </div>
        <div class="text-xs text-ink-black/50 font-serif-cn">{{ mode.desc }}</div>
      </div>
    </div>
  </div>
</template>
