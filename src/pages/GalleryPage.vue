<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import WorkCard from '@/components/WorkCard.vue'
import { useStorage } from '@/composables/useStorage'

const router = useRouter()
const storage = useStorage()

const sortedArtworks = computed(() =>
  [...storage.artworks.value].sort((a, b) => b.createdAt - a.createdAt),
)

function handleDownload(id: string) {
  const artwork = storage.getArtwork(id)
  if (!artwork) return
  storage.exportImage(artwork.imageData, `${artwork.name}.png`)
}

function handlePrint(id: string) {
  const artwork = storage.getArtwork(id)
  if (!artwork) return
  storage.printImage(artwork.imageData)
}

function handleDelete(id: string) {
  if (confirm('确定要删除这幅作品吗？')) {
    storage.deleteArtwork(id)
  }
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="w-full h-full rice-paper-bg overflow-auto">
    <div class="no-print sticky top-0 z-20 bg-rice-paper/90 backdrop-blur-sm border-b border-gold/20">
      <div class="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <button
          class="flex items-center gap-1 text-ink-black/60 hover:text-china-red transition-colors font-serif-cn text-sm"
          @click="goHome"
        >
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          首页
        </button>
        <h1 class="font-brush text-3xl text-china-red">我的画廊</h1>
        <div class="w-16"></div>
      </div>
    </div>

    <div class="max-w-6xl mx-auto px-6 py-8">
      <div v-if="sortedArtworks.length === 0" class="text-center py-20">
        <svg viewBox="0 0 100 100" class="w-24 h-24 mx-auto mb-4 opacity-30">
          <rect x="10" y="10" width="80" height="80" rx="8" fill="none" stroke="#C41A1A" stroke-width="2" stroke-dasharray="6,4" />
          <path d="M40 35 L60 35 M50 25 L50 45" stroke="#D4A843" stroke-width="2" />
          <path d="M30 55 Q50 45 70 55 Q50 65 30 55Z" fill="#C41A1A" opacity="0.3" />
        </svg>
        <p class="font-brush text-2xl text-ink-black/40 mb-2">暂无作品</p>
        <p class="font-serif-cn text-ink-black/30 mb-6">创作你的第一幅剪纸吧</p>
        <button class="btn-red" @click="goHome">开始创作</button>
      </div>

      <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
        <WorkCard
          v-for="art in sortedArtworks"
          :key="art.id"
          :artwork="art"
          @download="handleDownload"
          @print="handlePrint"
          @delete="handleDelete"
        />
      </div>
    </div>
  </div>
</template>
