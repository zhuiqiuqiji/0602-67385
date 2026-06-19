<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Heart, MessageCircle, Star, Search, ArrowLeft, TrendingUp, Clock, Award, Plus } from 'lucide-vue-next'
import { useCommunity, type CommunityPost } from '@/data/community'

const router = useRouter()
const { posts, toggleLike } = useCommunity()

const sortBy = ref<'latest' | 'popular' | 'top'>('latest')
const searchQuery = ref('')
const activeTag = ref<string | null>(null)

const allTags = computed(() => {
  const set = new Set<string>()
  posts.value.forEach(p => p.tags.forEach(t => set.add(t)))
  return Array.from(set)
})

const filteredPosts = computed(() => {
  let list = [...posts.value]
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q) ||
      p.tags.some(t => t.toLowerCase().includes(q)),
    )
  }
  if (activeTag.value) {
    list = list.filter(p => p.tags.includes(activeTag.value!))
  }
  if (sortBy.value === 'latest') {
    list.sort((a, b) => b.createdAt - a.createdAt)
  } else if (sortBy.value === 'popular') {
    list.sort((a, b) => b.likes - a.likes)
  } else {
    list.sort((a, b) => (b.score?.overall || 0) - (a.score?.overall || 0))
  }
  return list
})

function formatTime(ts: number): string {
  const diff = Date.now() - ts
  const h = Math.floor(diff / 3600000)
  if (h < 1) return '刚刚'
  if (h < 24) return `${h}小时前`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}天前`
  const m = Math.floor(d / 30)
  return `${m}个月前`
}

function renderStars(count: number) {
  return Array.from({ length: 5 }, (_, i) => i < count)
}

function generateArtworkSVG(fold: number, seed: number) {
  const colors = ['#C41A1A', '#9A1515', '#B22222', '#A02020', '#D32F2F']
  const color = colors[seed % colors.length]
  const paths: string[] = []
  const rnd = (min: number, max: number) => min + ((seed * 9301 + 49297) % 233280) / 233280 * (max - min)
  for (let i = 0; i < 3 + (seed % 4); i++) {
    const cx = rnd(30, 70)
    const cy = rnd(30, 70)
    const r = rnd(8, 22)
    const pts: string[] = []
    const petalCount = 5 + (i % 4)
    for (let j = 0; j <= petalCount * 2; j++) {
      const angle = (j / (petalCount * 2)) * Math.PI * 2
      const radius = j % 2 === 0 ? r : r * 0.45
      pts.push(`${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`)
    }
    paths.push(`<polygon points="${pts.join(' ')}" fill="${color}" opacity="${0.85 - i * 0.1}"/>`)
  }
  for (let i = 0; i < 2 + (seed % 3); i++) {
    const cx = rnd(25, 75)
    const cy = rnd(25, 75)
    paths.push(`<circle cx="${cx}" cy="${cy}" r="${rnd(3, 8)}" fill="#F5F0E8"/>`)
  }
  const transforms: string[] = []
  for (let k = 0; k < fold; k++) {
    transforms.push(`<g transform="rotate(${(360 / fold) * k} 50 50)">${paths.join('')}</g>`)
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">
    <rect width="100" height="100" fill="#F5F0E8"/>
    ${transforms.join('')}
  </svg>`
}

function postImageSrc(p: CommunityPost, idx: number) {
  if (p.artworkImage) return p.artworkImage
  return `data:image/svg+xml;utf8,${encodeURIComponent(generateArtworkSVG(p.fold, idx + 7))}`
}
</script>

<template>
  <div class="min-h-screen rice-paper-bg">
    <header class="sticky top-0 z-20 bg-rice-paper/95 backdrop-blur-sm border-b border-gold/30">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <button
          class="p-2 rounded-lg hover:bg-china-red/10 text-ink-black/70 transition-colors"
          @click="router.push('/')"
        >
          <ArrowLeft class="w-5 h-5" />
        </button>
        <h1 class="font-brush text-3xl text-china-red">剪纸社区</h1>
        <div class="flex-1 max-w-md ml-auto relative">
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-black/40" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索作品、作者、标签..."
            class="w-full pl-9 pr-4 py-2 rounded-full border border-gold/40 bg-white/60 focus:outline-none focus:ring-2 focus:ring-china-red/30 font-serif-cn text-sm"
          />
        </div>
        <button
          class="btn-red px-5 py-2 flex items-center gap-2 text-sm"
          @click="router.push('/create')"
        >
          <Plus class="w-4 h-4" />
          发布作品
        </button>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-6">
      <div class="flex flex-wrap gap-2 mb-5">
        <button
          v-for="tag in allTags"
          :key="tag"
          :class="[
            'px-4 py-1.5 rounded-full text-sm font-serif-cn transition-all border',
            activeTag === tag
              ? 'bg-china-red text-white border-china-red shadow-md'
              : 'bg-white/60 text-ink-black/70 border-gold/30 hover:border-china-red/40 hover:bg-white',
          ]"
          @click="activeTag = activeTag === tag ? null : tag"
        >
          #{{ tag }}
        </button>
      </div>

      <div class="flex gap-2 mb-6">
        <button
          :class="[
            'px-5 py-2 rounded-lg text-sm font-serif-cn flex items-center gap-1.5 transition-all',
            sortBy === 'latest' ? 'bg-gold/20 text-china-red border border-gold/50' : 'text-ink-black/60 hover:bg-white/60',
          ]"
          @click="sortBy = 'latest'"
        >
          <Clock class="w-4 h-4" />
          最新
        </button>
        <button
          :class="[
            'px-5 py-2 rounded-lg text-sm font-serif-cn flex items-center gap-1.5 transition-all',
            sortBy === 'popular' ? 'bg-gold/20 text-china-red border border-gold/50' : 'text-ink-black/60 hover:bg-white/60',
          ]"
          @click="sortBy = 'popular'"
        >
          <TrendingUp class="w-4 h-4" />
          最热
        </button>
        <button
          :class="[
            'px-5 py-2 rounded-lg text-sm font-serif-cn flex items-center gap-1.5 transition-all',
            sortBy === 'top' ? 'bg-gold/20 text-china-red border border-gold/50' : 'text-ink-black/60 hover:bg-white/60',
          ]"
          @click="sortBy = 'top'"
        >
          <Award class="w-4 h-4" />
          高分
        </button>
        <div class="flex-1"></div>
        <div class="text-sm text-ink-black/50 font-serif-cn self-center">
          共 <span class="text-china-red font-bold">{{ filteredPosts.length }}</span> 幅作品
        </div>
      </div>

      <div
        v-if="filteredPosts.length === 0"
        class="py-20 text-center"
      >
        <div class="text-6xl mb-4">🎐</div>
        <p class="text-ink-black/60 font-serif-cn text-lg">暂无作品，快来发布第一幅剪纸吧！</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <div
          v-for="(post, idx) in filteredPosts"
          :key="post.id"
          class="group bg-white rounded-xl overflow-hidden gold-border shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-fade-in"
          :style="{ animationDelay: `${(idx % 8) * 60}ms` }"
        >
          <div class="aspect-square bg-rice-paper relative overflow-hidden">
            <img
              :src="postImageSrc(post, idx)"
              :alt="post.title"
              class="w-full h-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
            />
            <div class="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full backdrop-blur-sm">
              {{ post.fold }}折
            </div>
            <div
              v-if="post.score"
              class="absolute top-2 left-2 bg-gold/90 text-china-red text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1"
            >
              <Star class="w-3 h-3 fill-current" />
              {{ post.score.overall }}
            </div>
          </div>

          <div class="p-4">
            <div class="flex items-start gap-2 mb-2">
              <div class="text-2xl">{{ post.avatar }}</div>
              <div class="flex-1 min-w-0">
                <h3 class="font-brush text-xl text-ink-black truncate">{{ post.title }}</h3>
                <p class="text-xs text-ink-black/50 font-serif-cn truncate">{{ post.author }} · {{ formatTime(post.createdAt) }}</p>
              </div>
            </div>

            <p class="text-sm text-ink-black/70 font-serif-cn line-clamp-2 mb-3 min-h-[40px]">
              {{ post.description }}
            </p>

            <div
              v-if="post.score"
              class="flex items-center gap-0.5 mb-3"
            >
              <Star
                v-for="(filled, i) in renderStars(post.score.stars)"
                :key="i"
                :class="['w-3.5 h-3.5', filled ? 'text-gold fill-current' : 'text-gray-300']"
              />
              <span class="text-xs text-ink-black/50 ml-1.5 font-serif-cn">{{ post.score.comment }}</span>
            </div>

            <div class="flex flex-wrap gap-1.5 mb-3">
              <span
                v-for="tag in post.tags"
                :key="tag"
                class="text-xs px-2 py-0.5 rounded-full bg-china-red/5 text-china-red/80 border border-china-red/10 font-serif-cn"
              >
                #{{ tag }}
              </span>
            </div>

            <div class="flex items-center gap-4 pt-3 border-t border-gold/15">
              <button
                :class="[
                  'flex items-center gap-1.5 transition-colors font-serif-cn text-sm',
                  post.liked ? 'text-china-red' : 'text-ink-black/50 hover:text-china-red',
                ]"
                @click="toggleLike(post.id)"
              >
                <Heart :class="['w-4 h-4', post.liked ? 'fill-current' : '']" />
                {{ post.likes }}
              </button>
              <div class="flex items-center gap-1.5 text-ink-black/50 font-serif-cn text-sm">
                <MessageCircle class="w-4 h-4" />
                {{ post.comments }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
