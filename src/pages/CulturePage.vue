<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { regionalStyles, culturalKnowledge, type RegionalStyle } from '@/data/culture'

const router = useRouter()
const activeTab = ref<'style' | 'knowledge'>('style')
const activeStyleId = ref<string | null>(null)
const activeStyle = computed<RegionalStyle | undefined>(() =>
  regionalStyles.find(s => s.id === activeStyleId.value) || regionalStyles[0],
)

const knCategories: { key: string; label: string }[] = [
  { key: 'origin', label: '起源' },
  { key: 'craft', label: '工艺' },
  { key: 'usage', label: '用途' },
  { key: 'etiquette', label: '寓意' },
]

function goHome() {
  router.push('/')
}

function featureIcon(f: string) {
  if (f.includes('线条') || f.includes('刀法')) return '✂️'
  if (f.includes('题材')) return '🎨'
  if (f.includes('刻')) return '🗡️'
  if (f.includes('彩色') || f.includes('色彩') || f.includes('金碧')) return '🌈'
  if (f.includes('粗犷') || f.includes('豪放')) return '💪'
  if (f.includes('细腻') || f.includes('精细')) return '🔍'
  return '📜'
}
</script>

<template>
  <div class="w-full h-full rice-paper-bg overflow-auto">
    <div class="sticky top-0 z-20 bg-rice-paper/90 backdrop-blur-sm border-b border-gold/20 no-print">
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
        <h1 class="font-brush text-3xl text-china-red">剪纸文化</h1>
        <div class="flex gap-1 rounded-lg border border-gold/30 p-1 bg-white/50">
          <button
            class="px-4 py-1.5 rounded-md font-serif-cn text-sm transition-all"
            :class="activeTab === 'style' ? 'bg-china-red text-white' : 'text-ink-black/60 hover:bg-gold/10'"
            @click="activeTab = 'style'"
          >
            地域流派
          </button>
          <button
            class="px-4 py-1.5 rounded-md font-serif-cn text-sm transition-all"
            :class="activeTab === 'knowledge' ? 'bg-china-red text-white' : 'text-ink-black/60 hover:bg-gold/10'"
            @click="activeTab = 'knowledge'"
          >
            科普知识
          </button>
        </div>
      </div>
    </div>

    <div v-if="activeTab === 'style'" class="max-w-6xl mx-auto px-6 py-8">
      <div class="flex gap-2 flex-wrap mb-6">
        <button
          v-for="s in regionalStyles"
          :key="s.id"
          class="px-4 py-2 rounded-full border-2 font-brush text-lg transition-all"
          :class="
            activeStyleId === null && s === regionalStyles[0]
              ? 'border-china-red text-china-red bg-china-red/5 shadow'
              : activeStyleId === s.id
                ? 'border-china-red text-china-red bg-china-red/5 shadow'
                : 'border-gold/30 text-ink-black/60 hover:border-china-red/40 hover:text-china-red bg-white'
          "
          :style="{
            boxShadow: (activeStyleId === s.id || (activeStyleId === null && s === regionalStyles[0]))
              ? `0 0 0 4px ${s.color}10`
              : undefined,
          }"
          @click="activeStyleId = s.id"
        >
          {{ s.shortName }}
        </button>
      </div>

      <Transition name="fade" mode="out-in">
        <div v-if="activeStyle" :key="activeStyle.id" class="animate-fade-in">
          <div
            class="rounded-2xl overflow-hidden paper-shadow mb-6"
            :style="{
              background: `linear-gradient(135deg, ${activeStyle.color} 0%, ${activeStyle.color}cc 100%)`,
            }"
          >
            <div class="px-8 py-10 text-white">
              <div class="flex items-start justify-between">
                <div>
                  <h2 class="font-brush text-5xl mb-2">{{ activeStyle.name }}</h2>
                  <p class="opacity-80 font-serif-cn text-lg flex items-center gap-2">
                    <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {{ activeStyle.region }}
                  </p>
                </div>
                <div class="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2 text-center">
                  <div class="text-xs opacity-80">风格特征</div>
                  <div class="font-brush text-2xl mt-0.5">{{ activeStyle.characteristic }}</div>
                </div>
              </div>
              <p class="mt-6 leading-relaxed max-w-3xl font-serif-cn text-base opacity-95">
                {{ activeStyle.history }}
              </p>
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-6">
            <div class="bg-white rounded-2xl paper-shadow p-6">
              <h3 class="font-brush text-2xl text-china-red mb-4 flex items-center gap-2">
                <span>✨</span> 艺术特色
              </h3>
              <ul class="space-y-3">
                <li
                  v-for="(f, i) in activeStyle.features"
                  :key="i"
                  class="flex gap-3 items-start"
                >
                  <div class="w-9 h-9 rounded-lg bg-gold/15 flex items-center justify-center flex-shrink-0 text-lg">
                    {{ featureIcon(f) }}
                  </div>
                  <div class="font-serif-cn text-ink-black/80 leading-relaxed pt-1">{{ f }}</div>
                </li>
              </ul>
            </div>

            <div class="bg-white rounded-2xl paper-shadow p-6">
              <h3 class="font-brush text-2xl text-china-red mb-4 flex items-center gap-2">
                <span>👑</span> 代表人物
              </h3>
              <div class="p-4 rounded-xl bg-china-red/5 border border-china-red/20 mb-5">
                <div class="font-brush text-xl text-china-red">{{ activeStyle.representativePerson }}</div>
              </div>
              <h4 class="font-brush text-xl text-gold-dark mb-3">代表作品</h4>
              <div class="space-y-2.5">
                <div
                  v-for="(w, i) in activeStyle.representativeWorks"
                  :key="i"
                  class="p-3 rounded-lg bg-rice-paper border border-gold/20 hover:border-gold transition-colors cursor-pointer"
                >
                  <div class="font-brush text-lg text-ink-black">{{ w.name }}</div>
                  <div class="text-sm text-ink-black/50 font-serif-cn mt-0.5">{{ w.description }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <div v-else class="max-w-4xl mx-auto px-6 py-8">
      <div class="flex gap-2 mb-6 flex-wrap">
        <button
          v-for="c in knCategories"
          :key="c.key"
          class="px-4 py-1.5 rounded-full border border-gold/30 bg-white font-serif-cn text-sm text-ink-black/60 hover:border-china-red hover:text-china-red transition-all"
        >
          {{ c.label }}
        </button>
      </div>

      <div class="space-y-5">
        <div
          v-for="(k, i) in culturalKnowledge"
          :key="i"
          class="bg-white rounded-2xl paper-shadow p-6 hover:shadow-xl transition-shadow animate-slide-up"
          :style="{ animationDelay: `${i * 80}ms` }"
        >
          <div class="flex items-center gap-3 mb-3">
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              :style="{ backgroundColor: k.category === 'origin' ? '#D4A84320' : k.category === 'craft' ? '#C41A1A15' : k.category === 'usage' ? '#2B8C4A15' : '#7A3E9D15' }"
            >
              {{ k.category === 'origin' ? '📖' : k.category === 'craft' ? '✂️' : k.category === 'usage' ? '🏠' : '🎋' }}
            </div>
            <h3 class="font-brush text-2xl text-china-red">{{ k.title }}</h3>
          </div>
          <p class="font-serif-cn text-ink-black/75 leading-relaxed indent-8 text-base">
            {{ k.content }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
