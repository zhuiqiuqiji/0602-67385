<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, Users, Trophy } from 'lucide-vue-next'
import SymmetrySelector from '@/components/SymmetrySelector.vue'
import { useStorage } from '@/composables/useStorage'
import type { FoldMode } from '@/composables/useSymmetry'

const router = useRouter()
const { artworks } = useStorage()

const selectedFold = ref<FoldMode>(4)

function startCreate() {
  router.push(`/create/${selectedFold.value}`)
}

function goGallery() {
  router.push('/gallery')
}

function goCulture() {
  router.push('/culture')
}

function goCommunity() {
  router.push('/community')
}

function goCompetition() {
  router.push('/competition')
}

const decorPatterns = [
  { top: '10%', left: '5%', rotate: 15, delay: '0s', duration: '18s', size: '40px' },
  { top: '20%', left: '85%', rotate: -20, delay: '3s', duration: '22s', size: '35px' },
  { top: '60%', left: '10%', rotate: 30, delay: '6s', duration: '16s', size: '45px' },
  { top: '70%', left: '90%', rotate: -10, delay: '9s', duration: '20s', size: '30px' },
  { top: '40%', left: '3%', rotate: 45, delay: '2s', duration: '19s', size: '25px' },
  { top: '85%', left: '50%', rotate: -35, delay: '7s', duration: '17s', size: '38px' },
]

const quickLinks = [
  { label: '文化科普', desc: '六大门派 · 千年传承', icon: BookOpen, color: 'from-purple-500 to-indigo-500', action: goCulture },
  { label: '作品社区', desc: '分享交流 · 点赞互动', icon: Users, color: 'from-emerald-500 to-teal-500', action: goCommunity },
  { label: '剪纸比赛', desc: '大赛在即 · 赢取大奖', icon: Trophy, color: 'from-amber-500 to-orange-500', action: goCompetition },
]
</script>

<template>
  <div class="w-full h-full rice-paper-bg relative overflow-hidden">
    <div
      v-for="(p, i) in decorPatterns"
      :key="i"
      class="falling-paper absolute pointer-events-none opacity-20"
      :style="{
        top: p.top,
        left: p.left,
        '--delay': p.delay,
        '--duration': p.duration,
        width: p.size,
        height: p.size,
      }"
    >
      <svg viewBox="0 0 40 40" class="w-full h-full" style="transform: rotate(0deg)">
        <path
          d="M20 2 L24 14 L36 14 L26 22 L30 34 L20 26 L10 34 L14 22 L4 14 L16 14 Z"
          fill="#C41A1A"
          opacity="0.6"
        />
      </svg>
    </div>

    <div class="relative z-10 flex flex-col items-center justify-center h-full px-4 py-8 gap-8">
      <div class="text-center animate-fade-in">
        <h1 class="font-brush text-6xl md:text-7xl text-china-red mb-3 tracking-wider">
          剪纸艺术
        </h1>
        <p class="font-serif-cn text-ink-black/50 text-lg">
          以剪为笔，以纸为卷，绘千年非遗之美
        </p>
        <div class="w-48 h-0.5 mx-auto mt-4 bg-gradient-to-r from-transparent via-gold to-transparent"></div>
      </div>

      <div class="animate-slide-up" style="animation-delay: 0.2s">
        <h2 class="font-brush text-2xl text-ink-black/70 text-center mb-4">选择对称模式</h2>
        <SymmetrySelector v-model="selectedFold" />
      </div>

      <div class="flex gap-4 animate-slide-up flex-wrap justify-center" style="animation-delay: 0.4s">
        <button class="btn-red text-xl px-10 py-3" @click="startCreate">
          开始创作
        </button>
        <button
          v-if="artworks.length > 0"
          class="btn-gold text-xl px-8 py-3"
          @click="goGallery"
        >
          我的画廊
        </button>
      </div>

      <div class="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-4 animate-slide-up" style="animation-delay: 0.5s">
        <button
          v-for="link in quickLinks"
          :key="link.label"
          class="group relative overflow-hidden rounded-2xl p-5 text-left gold-border bg-white/70 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          @click="link.action"
        >
          <div
            :class="['absolute -right-8 -top-8 w-24 h-24 rounded-full opacity-10 group-hover:opacity-20 transition-opacity bg-gradient-to-br', link.color]"
          ></div>
          <div
            :class="['w-11 h-11 rounded-xl flex items-center justify-center text-white mb-3 shadow-md bg-gradient-to-br', link.color]"
          >
            <component :is="link.icon" class="w-6 h-6" />
          </div>
          <div class="font-brush text-xl text-ink-black mb-1">{{ link.label }}</div>
          <div class="text-xs text-ink-black/60 font-serif-cn">{{ link.desc }}</div>
        </button>
      </div>

      <div
        v-if="artworks.length > 0"
        class="w-full max-w-3xl animate-slide-up"
        style="animation-delay: 0.6s"
      >
        <h3 class="font-brush text-xl text-ink-black/50 text-center mb-3">最近作品</h3>
        <div class="flex gap-3 overflow-x-auto pb-2 px-2">
          <div
            v-for="art in artworks.slice(0, 6)"
            :key="art.id"
            class="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden gold-border bg-white p-1"
          >
            <img :src="art.imageData" :alt="art.name" class="w-full h-full object-contain" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
