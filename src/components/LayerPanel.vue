<script setup lang="ts">
import { Eye, EyeOff, Copy, Trash2, ChevronUp, ChevronDown } from 'lucide-vue-next'
import type { PaperLayer } from '@/composables/useMultiLayer'

defineProps<{
  layers: PaperLayer[]
  activeId: string
}>()

const emit = defineEmits<{
  'update:activeId': [id: string]
  toggleVisible: [id: string]
  changeColor: [id: string, color: string]
  changeOpacity: [id: string, opacity: number]
  move: [id: string, direction: -1 | 1]
  duplicate: [id: string]
  delete: [id: string]
  add: []
}>()

const presetColors = ['#C41A1A', '#D4A843', '#F5F0E8', '#1A1A1A', '#E85D3A', '#7A3E9D', '#2B8C4A', '#2E5FA1']
</script>

<template>
  <div class="bg-rice-paper/95 rounded-xl paper-shadow p-3 w-56 flex flex-col gap-2 no-print">
    <div class="flex items-center justify-between pb-2 border-b border-gold/20">
      <h3 class="font-brush text-lg text-china-red">图层</h3>
      <button
        class="w-7 h-7 flex items-center justify-center rounded-lg bg-china-red text-white hover:bg-china-red-dark transition-colors"
        title="新增图层"
        @click="emit('add')"
      >
        <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>

    <div class="flex-1 flex flex-col gap-1.5 overflow-auto max-h-80">
      <div
        v-for="l in layers.slice().reverse()"
        :key="l.id"
        class="group relative rounded-lg border p-2 cursor-pointer transition-all"
        :class="
          activeId === l.id
            ? 'border-china-red bg-china-red/5 shadow-sm'
            : 'border-gold/20 hover:border-gold/50 bg-white'
        "
        @click.stop="emit('update:activeId', l.id)"
      >
        <div class="flex items-center gap-2">
          <div class="relative flex-shrink-0">
            <div
              class="w-7 h-7 rounded border border-gold/30 shadow-sm"
              :style="{ backgroundColor: l.color, opacity: l.opacity }"
            />
            <div
              class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white border border-gold/30 flex items-center justify-center cursor-pointer hover:shadow"
              title="换色"
              @click.stop
            >
              <div class="relative">
                <div
                  class="w-2.5 h-2.5 rounded-full"
                  :style="{ background: `linear-gradient(135deg, ${l.color} 50%, transparent 50%)` }"
                />
                <select
                  class="absolute inset-0 opacity-0 cursor-pointer"
                  :value="l.color"
                  @change="emit('changeColor', l.id, ($event.target as HTMLSelectElement).value)"
                >
                  <option v-for="c in presetColors" :key="c" :value="c" />
                </select>
              </div>
            </div>
          </div>

          <div class="flex-1 min-w-0">
            <div class="text-sm font-serif-cn truncate" :class="activeId === l.id ? 'text-china-red' : 'text-ink-black'">
              {{ l.name }}
            </div>
            <input
              type="range"
              min="0"
              max="100"
              :value="Math.round(l.opacity * 100)"
              class="w-full h-1 accent-gold mt-0.5"
              @click.stop
              @input="emit('changeOpacity', l.id, Number(($event.target as HTMLInputElement).value) / 100)"
            />
          </div>

          <button
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-ink-black/5 text-ink-black/60"
            :title="l.visible ? '隐藏' : '显示'"
            @click.stop="emit('toggleVisible', l.id)"
          >
            <Eye v-if="l.visible" class="w-4 h-4" />
            <EyeOff v-else class="w-4 h-4" />
          </button>
        </div>

        <div class="flex gap-0.5 mt-1.5 pt-1.5 border-t border-ink-black/5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            class="flex-1 h-6 flex items-center justify-center rounded hover:bg-ink-black/5 text-ink-black/60"
            title="上移"
            @click.stop="emit('move', l.id, 1)"
          >
            <ChevronUp class="w-3.5 h-3.5" />
          </button>
          <button
            class="flex-1 h-6 flex items-center justify-center rounded hover:bg-ink-black/5 text-ink-black/60"
            title="下移"
            @click.stop="emit('move', l.id, -1)"
          >
            <ChevronDown class="w-3.5 h-3.5" />
          </button>
          <button
            class="flex-1 h-6 flex items-center justify-center rounded hover:bg-gold/10 text-gold-dark"
            title="复制图层"
            @click.stop="emit('duplicate', l.id)"
          >
            <Copy class="w-3.5 h-3.5" />
          </button>
          <button
            v-if="layers.length > 1"
            class="flex-1 h-6 flex items-center justify-center rounded hover:bg-china-red/10 text-china-red"
            title="删除图层"
            @click.stop="emit('delete', l.id)"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <div class="pt-2 border-t border-gold/20 text-xs text-ink-black/40 font-serif-cn text-center">
      共 {{ layers.length }} 层
    </div>
  </div>
</template>
