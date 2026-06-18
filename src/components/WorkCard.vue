<script setup lang="ts">
import type { Artwork } from '@/composables/useStorage'

defineProps<{
  artwork: Artwork
}>()

const emit = defineEmits<{
  download: [id: string]
  print: [id: string]
  delete: [id: string]
}>()

function formatDate(ts: number) {
  const d = new Date(ts)
  return `${d.getFullYear()}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getDate().toString().padStart(2, '0')}`
}
</script>

<template>
  <div class="group relative bg-white rounded-lg paper-shadow overflow-hidden border border-gold/20 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
    <div class="aspect-square bg-china-red/5 p-3 relative">
      <img
        :src="artwork.imageData"
        :alt="artwork.name"
        class="w-full h-full object-contain"
      />
      <div class="absolute top-2 right-2 bg-rice-paper/90 rounded-full px-2 py-0.5 text-xs font-serif-cn">
        {{ artwork.fold }}折
      </div>
    </div>

    <div class="p-3">
      <h4 class="font-brush text-lg text-china-red truncate">{{ artwork.name }}</h4>
      <p class="text-xs text-ink-black/40 font-serif-cn mt-1">{{ formatDate(artwork.createdAt) }}</p>

      <div v-if="artwork.score" class="flex items-center gap-1 mt-2">
        <svg
          v-for="i in 5"
          :key="i"
          viewBox="0 0 24 24"
          class="w-3.5 h-3.5"
          :class="i <= artwork.score.stars ? 'text-gold' : 'text-ink-black/15'"
          fill="currentColor"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
        <span class="text-xs text-gold ml-1">{{ artwork.score.overall }}分</span>
      </div>

      <div class="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          class="flex-1 py-1.5 text-xs rounded border border-gold/40 text-gold hover:bg-gold/10 transition-colors font-serif-cn"
          @click="emit('download', artwork.id)"
        >
          下载
        </button>
        <button
          class="flex-1 py-1.5 text-xs rounded border border-gold/40 text-gold hover:bg-gold/10 transition-colors font-serif-cn"
          @click="emit('print', artwork.id)"
        >
          打印
        </button>
        <button
          class="flex-1 py-1.5 text-xs rounded border border-china-red/40 text-china-red hover:bg-china-red/10 transition-colors font-serif-cn"
          @click="emit('delete', artwork.id)"
        >
          删除
        </button>
      </div>
    </div>
  </div>
</template>
