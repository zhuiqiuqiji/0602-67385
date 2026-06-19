<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Trophy, Users, FileEdit, Calendar, Gift, Award, ChevronRight, Star, Target, Clock, CheckCircle, Medal, Crown, Flame } from 'lucide-vue-next'
import { useCommunity, type Competition } from '@/data/community'

const router = useRouter()
const { competitions, posts, submitToCompetition } = useCommunity()

const selectedComp = ref<Competition | null>(null)
const showSubmitModal = ref(false)
const selectedArtworkId = ref<string | null>(null)
const activeTab = ref<'all' | 'ongoing' | 'upcoming' | 'ended'>('all')

const filteredCompetitions = computed(() => {
  if (activeTab.value === 'all') return competitions.value
  return competitions.value.filter(c => c.status === activeTab.value)
})

const statusMap: Record<Competition['status'], { label: string; color: string; bg: string }> = {
  ongoing: { label: '进行中', color: 'text-white', bg: 'bg-gradient-to-r from-red-600 to-red-500' },
  upcoming: { label: '即将开始', color: 'text-amber-900', bg: 'bg-gradient-to-r from-amber-300 to-yellow-300' },
  ended: { label: '已结束', color: 'text-white', bg: 'bg-gradient-to-r from-gray-500 to-gray-400' },
}

const mockRankings = computed(() => {
  if (!selectedComp.value) return []
  const authorNames = ['剪艺大师', '纸间行者', '红笺墨客', '花间剪客', '窗畔巧匠', '剪纸老饕', '红纸寻梦', '一剪倾城', '素手裁云', '刀笔生花', '锦上添花', '匠心独运', '妙手回春', '巧夺天工', '臻于至善', '艺无止境', '桃李满园', '青出于蓝', '后来居上', '独树一帜']
  const avatars = ['👨‍🎨', '👩‍🎨', '🧑‍🎨', '👨‍🎤', '👩‍🔬', '🧙‍♂️', '👸', '💃', '👩‍🎨', '🧔', '👨‍🏫', '👩‍🏫', '🧝‍♀️', '🧝', '👲', '🧕', '🤵', '👰', '🦸', '🥷']
  return Array.from({ length: 20 }, (_, i) => ({
    rank: i + 1,
    author: authorNames[i],
    avatar: avatars[i],
    score: 98 - i * (1.5 + Math.random()),
    votes: 3000 - i * (120 + Math.floor(Math.random() * 40)),
    title: selectedComp.value!.id === 'spring-2026'
      ? ['迎春花开', '喜鹊报春', '春江水暖', '燕归来', '桃李芬芳', '杨柳依依', '春日融融', '百花齐放', '蝶舞春风', '春笋破土', '春山如黛', '鸟语花香', '纸鸢翩翩', '春耕图', '春雨绵绵', '春梦无痕', '春风得意', '春华秋实', '春暖花香', '春回大地'][i]
      : ['龙腾四海', '云起龙骧', '飞龙在天', '龙凤呈祥', '龙马精神', '龙蟠虎踞', '龙吟虎啸', '龙章凤姿', '龙跃凤鸣', '笔走龙蛇', '降龙伏虎', '潜龙在渊', '玉龙飞渡', '金龙献瑞', '青龙出海', '苍龙教子', '应龙画天', '烛龙衔烛', '龙行天下', '有龙则灵'][i],
  }))
})

const myArtworks = computed(() => {
  const storage = localStorage.getItem('papercut-artworks')
  if (storage) {
    try {
      return JSON.parse(storage)
    } catch {
      return []
    }
  }
  return []
})

function openDetail(c: Competition) {
  selectedComp.value = c
}

function closeDetail() {
  selectedComp.value = null
  showSubmitModal.value = false
  selectedArtworkId.value = null
}

function handleSubmit() {
  if (!selectedComp.value || !selectedArtworkId.value) return
  submitToCompetition(selectedComp.value.id, selectedArtworkId.value)
  showSubmitModal.value = false
  selectedArtworkId.value = null
  alert('🎉 投稿成功！祝您在比赛中取得好成绩！')
}

function rankBadge(rank: number) {
  if (rank === 1) return { icon: Crown, color: 'text-yellow-500', bg: 'from-yellow-100 to-yellow-50' }
  if (rank === 2) return { icon: Medal, color: 'text-gray-400', bg: 'from-gray-100 to-gray-50' }
  if (rank === 3) return { icon: Medal, color: 'text-amber-600', bg: 'from-amber-100 to-amber-50' }
  return null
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
        <h1 class="font-brush text-3xl text-china-red flex items-center gap-2">
          <Trophy class="w-7 h-7 text-gold" />
          剪纸比赛
        </h1>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-6">
      <div class="flex gap-2 mb-6 flex-wrap">
        <button
          v-for="tab in [
            { key: 'all', label: '全部赛事', icon: Trophy },
            { key: 'ongoing', label: '进行中', icon: Flame },
            { key: 'upcoming', label: '即将开始', icon: Clock },
            { key: 'ended', label: '已结束', icon: CheckCircle },
          ] as const"
          :key="tab.key"
          :class="[
            'px-5 py-2 rounded-lg text-sm font-serif-cn flex items-center gap-1.5 transition-all border',
            activeTab === tab.key
              ? 'bg-china-red text-white border-china-red shadow-md'
              : 'bg-white/60 text-ink-black/70 border-gold/30 hover:border-china-red/40',
          ]"
          @click="activeTab = tab.key"
        >
          <component :is="tab.icon" class="w-4 h-4" />
          {{ tab.label }}
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="c in filteredCompetitions"
          :key="c.id"
          class="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white animate-fade-in"
          @click="openDetail(c)"
        >
          <div
            class="relative h-44 overflow-hidden"
            :style="{ background: `linear-gradient(135deg, ${c.banner}, ${c.banner}dd)` }"
          >
            <div class="absolute inset-0 opacity-10">
              <svg viewBox="0 0 400 200" class="w-full h-full">
                <path d="M20 180 Q100 20 180 160 T340 120 T400 180" fill="none" stroke="#fff" stroke-width="2" />
                <circle cx="320" cy="50" r="28" fill="none" stroke="#fff" stroke-width="1.5" />
                <path d="M280 50 l30 -25 l30 25 l-30 25 Z" fill="none" stroke="#fff" stroke-width="1.5" />
              </svg>
            </div>
            <div class="absolute top-3 right-3">
              <span :class="['px-3 py-1 rounded-full text-xs font-bold font-serif-cn', statusMap[c.status].bg, statusMap[c.status].color]">
                {{ statusMap[c.status].label }}
              </span>
            </div>
            <div class="absolute bottom-0 left-0 right-0 p-5 text-white">
              <h2 class="font-brush text-3xl mb-1 drop-shadow-md">{{ c.title }}</h2>
              <p class="text-sm opacity-90 font-serif-cn">{{ c.subtitle }}</p>
            </div>
          </div>

          <div class="p-5">
            <div class="flex items-center gap-4 mb-4 text-sm text-ink-black/60 font-serif-cn">
              <div class="flex items-center gap-1.5">
                <Calendar class="w-4 h-4 text-china-red/70" />
                <span>{{ c.startDate }} ~ {{ c.endDate }}</span>
              </div>
            </div>

            <div class="flex items-center gap-6 mb-4">
              <div class="flex-1 text-center p-2 bg-china-red/5 rounded-lg">
                <div class="font-brush text-2xl text-china-red">{{ c.submissions }}</div>
                <div class="text-xs text-ink-black/50 font-serif-cn flex items-center justify-center gap-1">
                  <FileEdit class="w-3 h-3" /> 投稿数
                </div>
              </div>
              <div class="flex-1 text-center p-2 bg-gold/15 rounded-lg">
                <div class="font-brush text-2xl text-amber-700">{{ c.participants }}</div>
                <div class="text-xs text-ink-black/50 font-serif-cn flex items-center justify-center gap-1">
                  <Users class="w-3 h-3" /> 参赛者
                </div>
              </div>
            </div>

            <div class="p-3 bg-rice-paper/50 rounded-lg mb-4">
              <div class="flex items-start gap-2">
                <Target class="w-4 h-4 text-china-red/70 mt-0.5 flex-shrink-0" />
                <p class="text-sm text-ink-black/70 font-serif-cn line-clamp-2">{{ c.theme }}</p>
              </div>
            </div>

            <button
              :class="[
                'w-full py-2.5 rounded-lg font-serif-cn font-bold flex items-center justify-center gap-2 transition-all group-hover:gap-3',
                c.status === 'ongoing'
                  ? 'bg-gradient-to-r from-china-red to-red-600 text-white shadow-md hover:shadow-lg'
                  : c.status === 'upcoming'
                    ? 'bg-gradient-to-r from-gold to-amber-500 text-amber-900 shadow-md hover:shadow-lg'
                    : 'bg-gray-200 text-ink-black/60',
              ]"
            >
              {{ c.status === 'ongoing' ? '立即参赛' : c.status === 'upcoming' ? '了解详情' : '查看结果' }}
              <ChevronRight class="w-4 h-4 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </main>

    <Teleport to="body">
      <div
        v-if="selectedComp"
        class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        @click.self="closeDetail"
      >
        <div class="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-slide-up">
          <div
            class="relative h-48 flex-shrink-0 overflow-hidden"
            :style="{ background: `linear-gradient(135deg, ${selectedComp.banner}, ${selectedComp.banner}dd)` }"
          >
            <button
              class="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white/30 transition-colors"
              @click="closeDetail"
            >
              ✕
            </button>
            <div class="absolute top-4 left-4">
              <span :class="['px-3 py-1 rounded-full text-xs font-bold font-serif-cn', statusMap[selectedComp.status].bg, statusMap[selectedComp.status].color]">
                {{ statusMap[selectedComp.status].label }}
              </span>
            </div>
            <div class="absolute bottom-0 left-0 right-0 p-6 text-white">
              <h2 class="font-brush text-4xl mb-2 drop-shadow-md">{{ selectedComp.title }}</h2>
              <p class="text-lg opacity-95 font-serif-cn">{{ selectedComp.subtitle }}</p>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-6">
            <div class="grid grid-cols-3 gap-4 mb-6">
              <div class="p-4 bg-rice-paper/50 rounded-xl text-center border border-gold/20">
                <Calendar class="w-6 h-6 mx-auto text-china-red/70 mb-1" />
                <div class="text-xs text-ink-black/50 font-serif-cn mb-0.5">比赛时间</div>
                <div class="font-bold text-sm">{{ selectedComp.startDate.slice(5) }} ~ {{ selectedComp.endDate.slice(5) }}</div>
              </div>
              <div class="p-4 bg-china-red/5 rounded-xl text-center border border-china-red/10">
                <FileEdit class="w-6 h-6 mx-auto text-china-red mb-1" />
                <div class="text-xs text-ink-black/50 font-serif-cn mb-0.5">投稿总数</div>
                <div class="font-brush text-2xl text-china-red">{{ selectedComp.submissions }}</div>
              </div>
              <div class="p-4 bg-gold/15 rounded-xl text-center border border-gold/20">
                <Users class="w-6 h-6 mx-auto text-amber-700 mb-1" />
                <div class="text-xs text-ink-black/50 font-serif-cn mb-0.5">参赛人数</div>
                <div class="font-brush text-2xl text-amber-700">{{ selectedComp.participants }}</div>
              </div>
            </div>

            <div class="mb-6">
              <h3 class="font-brush text-xl text-china-red mb-3 flex items-center gap-2">
                <Target class="w-5 h-5" />
                比赛主题
              </h3>
              <div class="p-4 bg-gradient-to-br from-rice-paper to-amber-50/50 rounded-xl border border-gold/30">
                <p class="font-serif-cn text-ink-black/80 leading-relaxed">{{ selectedComp.theme }}</p>
                <p class="mt-2 text-sm text-china-red/80 font-serif-cn flex items-center gap-1.5">
                  <Star class="w-4 h-4 fill-current" />
                  主题关键词：{{ selectedComp.themeRequirement }}
                </p>
              </div>
            </div>

            <div class="mb-6">
              <h3 class="font-brush text-xl text-china-red mb-3 flex items-center gap-2">
                <Gift class="w-5 h-5" />
                奖项设置
              </h3>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div
                  v-for="(prize, i) in selectedComp.prizes"
                  :key="i"
                  :class="[
                    'p-4 rounded-xl border-2 text-center transition-all hover:scale-105',
                    i === 0
                      ? 'border-yellow-400 bg-gradient-to-br from-yellow-50 to-amber-50 shadow-md'
                      : i === 1
                        ? 'border-gray-300 bg-gradient-to-br from-gray-50 to-slate-50'
                        : i === 2
                          ? 'border-amber-500 bg-gradient-to-br from-amber-50 to-orange-50'
                          : 'border-gold/30 bg-rice-paper/50',
                  ]"
                >
                  <div class="text-3xl mb-1">
                    {{ i === 0 ? '🏆' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🎖️' }}
                  </div>
                  <div :class="['font-bold mb-1', i === 0 ? 'text-yellow-700' : i === 1 ? 'text-gray-600' : i === 2 ? 'text-amber-700' : 'text-china-red/80']">
                    {{ prize.rank }}
                  </div>
                  <div class="text-xs text-ink-black/70 font-serif-cn mb-2 leading-relaxed">{{ prize.reward }}</div>
                  <div class="text-xs text-ink-black/50 font-serif-cn">× {{ prize.count }} 名</div>
                </div>
              </div>
            </div>

            <div class="mb-6">
              <h3 class="font-brush text-xl text-china-red mb-3 flex items-center gap-2">
                <Award class="w-5 h-5" />
                参赛规则
              </h3>
              <div class="p-4 bg-white rounded-xl border border-gold/20">
                <ol class="space-y-2">
                  <li
                    v-for="(rule, i) in selectedComp.rules"
                    :key="i"
                    class="flex items-start gap-3 font-serif-cn text-ink-black/80"
                  >
                    <span class="flex-shrink-0 w-6 h-6 rounded-full bg-china-red/10 text-china-red text-sm font-bold flex items-center justify-center">
                      {{ i + 1 }}
                    </span>
                    <span class="pt-0.5">{{ rule }}</span>
                  </li>
                </ol>
              </div>
            </div>

            <div>
              <h3 class="font-brush text-xl text-china-red mb-3 flex items-center gap-2">
                <Trophy class="w-5 h-5" />
                实时排行榜 TOP 20
              </h3>
              <div class="bg-white rounded-xl border border-gold/20 overflow-hidden">
                <table class="w-full text-sm">
                  <thead class="bg-rice-paper/70">
                    <tr class="text-ink-black/60 font-serif-cn">
                      <th class="py-2.5 px-4 text-left w-16">排名</th>
                      <th class="py-2.5 px-4 text-left">作者</th>
                      <th class="py-2.5 px-4 text-left">作品</th>
                      <th class="py-2.5 px-4 text-right w-24">得分</th>
                      <th class="py-2.5 px-4 text-right w-24">票数</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="r in mockRankings"
                      :key="r.rank"
                      :class="[
                        'border-t border-gold/10 transition-colors hover:bg-china-red/5',
                        rankBadge(r.rank) ? `bg-gradient-to-r ${rankBadge(r.rank)!.bg}` : '',
                      ]"
                    >
                      <td class="py-2.5 px-4">
                        <div class="flex items-center gap-1">
                          <template v-if="rankBadge(r.rank)">
                            <component :is="rankBadge(r.rank)!.icon" :class="['w-5 h-5', rankBadge(r.rank)!.color]" />
                          </template>
                          <span :class="['font-bold', r.rank <= 3 ? 'text-lg' : 'text-ink-black/70']">{{ r.rank }}</span>
                        </div>
                      </td>
                      <td class="py-2.5 px-4">
                        <div class="flex items-center gap-2">
                          <span class="text-xl">{{ r.avatar }}</span>
                          <span class="font-serif-cn font-medium">{{ r.author }}</span>
                        </div>
                      </td>
                      <td class="py-2.5 px-4 font-serif-cn text-ink-black/80">{{ r.title }}</td>
                      <td class="py-2.5 px-4 text-right font-bold text-china-red">{{ r.score.toFixed(1) }}</td>
                      <td class="py-2.5 px-4 text-right text-ink-black/60 font-serif-cn">{{ r.votes.toLocaleString() }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="p-4 border-t border-gold/20 bg-rice-paper/30 flex gap-3">
            <button
              v-if="selectedComp.status === 'ongoing'"
              class="flex-1 py-3 rounded-xl bg-gradient-to-r from-china-red to-red-600 text-white font-bold font-serif-cn shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              @click="showSubmitModal = true"
            >
              <FileEdit class="w-5 h-5" />
              立即投稿参赛
            </button>
            <button
              v-else-if="selectedComp.status === 'upcoming'"
              class="flex-1 py-3 rounded-xl bg-gradient-to-r from-gold to-amber-500 text-amber-900 font-bold font-serif-cn shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              @click="router.push('/create')"
            >
              ✨ 提前准备作品
            </button>
            <button
              v-else
              class="flex-1 py-3 rounded-xl bg-gray-200 text-ink-black/60 font-bold font-serif-cn transition-all flex items-center justify-center gap-2"
              disabled
            >
              比赛已结束
            </button>
            <button
              class="px-6 py-3 rounded-xl border border-gold/40 text-ink-black/70 font-serif-cn hover:bg-white transition-colors"
              @click="closeDetail"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="showSubmitModal && selectedComp"
        class="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        @click.self="showSubmitModal = false"
      >
        <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col animate-slide-up">
          <div class="p-5 border-b border-gold/20 flex items-center justify-between">
            <h3 class="font-brush text-2xl text-china-red">选择作品投稿</h3>
            <button
              class="w-8 h-8 rounded-full hover:bg-china-red/10 text-ink-black/50 transition-colors"
              @click="showSubmitModal = false"
            >
              ✕
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-5">
            <div
              v-if="myArtworks.length === 0"
              class="py-16 text-center"
            >
              <div class="text-5xl mb-4">🎨</div>
              <p class="font-serif-cn text-ink-black/60 mb-4">您还没有剪纸作品</p>
              <button
                class="btn-red"
                @click="router.push('/create'); showSubmitModal = false; closeDetail();"
              >
                去创作一幅
              </button>
            </div>

            <div v-else class="grid grid-cols-3 gap-3">
              <div
                v-for="art in myArtworks"
                :key="art.id"
                :class="[
                  'relative rounded-xl overflow-hidden gold-border cursor-pointer transition-all p-2 bg-white',
                  selectedArtworkId === art.id ? 'ring-4 ring-china-red/40 scale-[1.02] shadow-lg' : 'hover:shadow-md',
                ]"
                @click="selectedArtworkId = art.id"
              >
                <div class="aspect-square bg-rice-paper rounded-lg overflow-hidden">
                  <img :src="art.imageData" :alt="art.name" class="w-full h-full object-contain" />
                </div>
                <div class="mt-2 text-center">
                  <div class="font-brush text-sm text-ink-black truncate">{{ art.name }}</div>
                  <div class="text-xs text-ink-black/50 font-serif-cn">{{ art.fold }}折 · {{ art.stars || '?' }}星</div>
                </div>
                <div
                  v-if="selectedArtworkId === art.id"
                  class="absolute top-2 right-2 w-7 h-7 rounded-full bg-china-red text-white flex items-center justify-center text-sm shadow-md"
                >
                  ✓
                </div>
              </div>
            </div>
          </div>

          <div class="p-4 border-t border-gold/20 flex gap-3 bg-rice-paper/30">
            <button
              class="flex-1 py-2.5 rounded-xl border border-gold/40 text-ink-black/70 font-serif-cn hover:bg-white transition-colors"
              @click="showSubmitModal = false"
            >
              取消
            </button>
            <button
              :disabled="!selectedArtworkId"
              :class="[
                'flex-1 py-2.5 rounded-xl font-bold font-serif-cn transition-all',
                selectedArtworkId
                  ? 'bg-gradient-to-r from-china-red to-red-600 text-white shadow-md hover:shadow-lg'
                  : 'bg-gray-200 text-ink-black/40 cursor-not-allowed',
              ]"
              @click="handleSubmit"
            >
              确认投稿
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
