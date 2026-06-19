<script setup lang="ts">
import { computed } from 'vue'
import { templates, templateCategories, type PaperTemplate, type TemplateCategory } from '@/data/templates'

const props = defineProps<{
  visible: boolean
  currentFold?: 2 | 4 | 6 | 8
}>()

const emit = defineEmits<{
  close: []
  apply: [template: PaperTemplate]
}>()

const selectedCategory = ref<TemplateCategory | 'all'>('all')

function selectCategory(c: TemplateCategory | 'all') {
  selectedCategory.value = c
}

const filteredTemplates = computed(() => {
  let result = templates
  if (selectedCategory.value !== 'all') {
    result = result.filter(t => t.category === selectedCategory.value)
  }
  if (props.currentFold) {
    const prefer = result.filter(t => t.fold === props.currentFold)
    if (prefer.length > 0) return prefer
  }
  return result
})

function getDiffStars(d: number) {
  return Array.from({ length: 5 }, (_, i) => i < d)
}
</script>

<template>
  <Transition name="fade">
    <div v-if="visible" class="fixed inset-0 z-50 bg-ink-black/60 flex items-center justify-center p-4" @click.self="emit('close')">
      <div class="bg-rice-paper rounded-2xl paper-shadow max-w-5xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b border-gold/20">
          <div>
            <h2 class="font-brush text-3xl text-china-red">图案模板库</h2>
            <p class="font-serif-cn text-sm text-ink-black/50 mt-0.5">选择模板载入创作画布，可在此基础上自由修改</p>
          </div>
          <button
            class="w-9 h-9 flex items-center justify-center rounded-full hover:bg-china-red/10 text-ink-black/50 hover:text-china-red transition-colors"
            @click="emit('close')"
          >
            <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div class="flex gap-2 px-6 py-3 border-b border-ink-black/5 bg-china-red/5 flex-wrap">
          <button
            v-for="c in templateCategories"
            :key="c.key"
            class="px-4 py-1.5 rounded-full font-serif-cn text-sm transition-all"
            :class="
              selectedCategory === c.key
                ? 'bg-china-red text-white shadow'
                : 'bg-white text-ink-black/70 hover:bg-china-red/10 border border-gold/30'
            "
            @click="selectCategory(c.key)"
          >
            {{ c.label }}
          </button>
        </div>

        <div class="flex-1 overflow-auto px-6 py-5">
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            <div
              v-for="t in filteredTemplates"
              :key="t.id"
              class="group bg-white rounded-xl border border-gold/20 overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              @click="emit('apply', t)"
            >
              <div class="aspect-square bg-gradient-to-br from-china-red/10 via-china-red to-gold/5 relative flex items-center justify-center p-4">
                <div class="w-full h-full relative">
                  <svg viewBox="0 0 600 600" class="w-full h-full">
                    <defs>
                      <clipPath :id="'clip-' + t.id">
                        <g fill="none" stroke="#1A1A1A" stroke-width="12" stroke-linejoin="round" stroke-linecap="round">
                          <template v-for="(stroke, si) in t.strokes" :key="si">
                            <path
                              :d="
                                stroke.points.map((p, i) =>
                                  (i === 0 ? 'M' : 'L') + p.x + ',' + p.y,
                                ).join(' ')
                              "
                              fill="none"
                            />
                          </template>
                        </g>
                      </clipPath>
                    </defs>
                    <g :clip-path="`url(#clip-${t.id})`" transform="rotate(0 300 300)">
                      <template v-for="ri in t.fold" :key="'r-' + ri">
                        <g :transform="`rotate(${(360 / t.fold) * (ri - 1)} 300 300)`">
                          <rect x="0" y="0" width="600" height="600" fill="#C41A1A" />
                        </g>
                      </template>
                    </g>
                    <g fill="none" stroke="#1A1A1A" stroke-opacity="0.5" stroke-width="2">
                      <template v-for="(stroke, si) in t.strokes" :key="si">
                        <template v-for="ri in t.fold" :key="'rr-' + ri + '-' + si">
                          <g :transform="`rotate(${(360 / t.fold) * (ri - 1)} 300 300)`">
                            <path
                              :d="
                                stroke.points.map((p, i) =>
                                  (i === 0 ? 'M' : 'L') + p.x + ',' + p.y,
                                ).join(' ')
                              "
                            />
                          </g>
                        </template>
                      </template>
                    </g>
                  </svg>
                </div>
                <div class="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-0.5 text-xs font-serif-cn text-china-red shadow-sm">
                  {{ t.fold }}折
                </div>
              </div>
              <div class="p-3">
                <div class="flex items-center justify-between">
                  <h3 class="font-brush text-xl text-china-red">{{ t.name }}</h3>
                  <div class="flex gap-0.5" :title="'难度 ' + t.difficulty + ' 星'">
                    <svg
                      v-for="(active, i) in getDiffStars(t.difficulty)"
                      :key="i"
                      viewBox="0 0 24 24"
                      class="w-3 h-3"
                      :fill="active ? '#D4A843' : '#E5E7EB'"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </div>
                </div>
                <p class="text-xs text-ink-black/50 font-serif-cn mt-1 line-clamp-2">{{ t.description }}</p>
                <div class="flex items-center gap-2 mt-2">
                  <span class="text-xs text-ink-black/40 font-serif-cn">作者：{{ t.author }}</span>
                </div>
                <div
                  class="mt-3 py-1.5 text-center rounded-lg bg-gold/10 text-gold-dark text-sm font-brush opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  点击载入模板 →
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script lang="ts">
import { ref } from 'vue'
</script>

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
