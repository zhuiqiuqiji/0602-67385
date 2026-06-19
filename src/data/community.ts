import { ref } from 'vue'
import type { ScoreResult } from '@/composables/useScoring'

export interface CommunityPost {
  id: string
  author: string
  avatar: string
  artworkImage: string
  title: string
  description: string
  score: ScoreResult | null
  likes: number
  liked: boolean
  comments: number
  createdAt: number
  fold: number
  tags: string[]
}

export interface Competition {
  id: string
  title: string
  subtitle: string
  theme: string
  startDate: string
  endDate: string
  status: 'upcoming' | 'ongoing' | 'ended'
  prizes: {
    rank: string
    reward: string
    count: number
  }[]
  rules: string[]
  submissions: number
  participants: number
  banner: string
  themeRequirement: string
}

const STORAGE_POSTS = 'papercut-community-posts'
const STORAGE_COMPETITIONS = 'papercut-competitions'
const STORAGE_SUBMISSIONS = 'papercut-submissions'

export function useCommunity() {
  const posts = ref<CommunityPost[]>([])
  const competitions = ref<Competition[]>([])
  const submissions = ref<Record<string, string[]>>({})

  const mockAuthors = [
    { name: '剪艺大师', avatar: '👨‍🎨' },
    { name: '纸间行者', avatar: '👩‍🎨' },
    { name: '红笺墨客', avatar: '🧑‍🎨' },
    { name: '花间剪客', avatar: '👨‍🎤' },
    { name: '窗畔巧匠', avatar: '👩‍🔬' },
    { name: '剪纸老饕', avatar: '🧙‍♂️' },
    { name: '红纸寻梦', avatar: '👸' },
    { name: '一剪倾城', avatar: '💃' },
  ]

  const sampleTags = [
    ['花鸟', '入门'],
    ['生肖', '新春'],
    ['福字', '吉祥'],
    ['窗花', '传统'],
    ['人物', '挑战'],
    ['风景', '创意'],
    ['团花', '对称'],
    ['凤凰', '进阶'],
  ]

  function initMockPosts() {
    if (posts.value.length > 0) return
    const baseTime = Date.now()
    for (let i = 0; i < 16; i++) {
      const author = mockAuthors[i % mockAuthors.length]
      const stars = Math.max(2, Math.min(5, 3 + Math.floor(Math.random() * 3)))
      posts.value.push({
        id: `mock-${i}`,
        author: author.name,
        avatar: author.avatar,
        artworkImage: '',
        title: [
          '腊梅迎春', '喜鹊登梅', '龙飞九天', '团花似锦', '福到家门',
          '凤舞九天', '荷塘月色', '金玉满堂', '松鹤延年', '万象更新',
          '喜结良缘', '四季平安', '花开富贵', '竹报平安', '吉庆有余', '五福临门',
        ][i],
        description: [
          '刚学剪纸三个月，请大家指教～',
          '新春特辑，祝大家龙年大吉！',
          '参考古画创作，耗时三天',
          '八折团花，对称结构花了很多心思',
          '奶奶教的传统福字，传承非遗',
          '挑战高难度凤凰，终于完成了',
          '月色下的荷塘，诗意剪纸',
          '金鱼满堂，富贵吉祥',
          '松鹤延年送给爷爷的生日礼',
          '万物复苏的春天主题',
        ][i % 10],
        score: {
          completeness: 70 + Math.floor(Math.random() * 30),
          aesthetics: 70 + Math.floor(Math.random() * 30),
          overall: 72 + Math.floor(Math.random() * 28),
          stars,
          comment: ['初学乍练，继续加油', '小有所成，尚需磨练', '技艺渐精，颇有可观', '巧手天成，令人赞叹', '鬼斧神工，浑然天成'][stars - 1],
        },
        likes: Math.floor(Math.random() * 200),
        liked: false,
        comments: Math.floor(Math.random() * 30),
        createdAt: baseTime - i * 3600000 * (1 + Math.random() * 3),
        fold: [2, 4, 6, 8][i % 4],
        tags: sampleTags[i % sampleTags.length],
      })
    }
    savePosts()
  }

  function initMockCompetitions() {
    if (competitions.value.length > 0) return
    competitions.value = [
      {
        id: 'spring-2026',
        title: '2026新春剪纸大赛',
        subtitle: '百鸟报春 · 万象更新',
        theme: '以"春"为主题，创作一幅展现新春景象的剪纸作品',
        startDate: '2026-01-15',
        endDate: '2026-02-28',
        status: 'ongoing',
        prizes: [
          { rank: '金奖', reward: '5000元 + 非遗大师作品集', count: 1 },
          { rank: '银奖', reward: '2000元 + 精品剪纸套装', count: 3 },
          { rank: '铜奖', reward: '800元 + 宣纸礼盒', count: 5 },
          { rank: '优秀奖', reward: '非遗纪念徽章', count: 20 },
        ],
        rules: [
          '必须为原创作品，不得抄袭',
          '作品需围绕"春"主题展开',
          '支持二折、四折、六折、八折对称模式',
          '每人限提交3幅作品',
          '提交截止：2026年2月28日23:59',
        ],
        submissions: 1247,
        participants: 682,
        banner: '#C41A1A',
        themeRequirement: '春',
      },
      {
        id: 'dragon-year',
        title: '龙年生肖剪纸创意赛',
        subtitle: '龙腾四海 · 福泽万家',
        theme: '以十二生肖中的"龙"为主题，进行创意剪纸创作',
        startDate: '2026-02-10',
        endDate: '2026-03-15',
        status: 'upcoming',
        prizes: [
          { rank: '最佳创意奖', reward: '3000元 + 大师亲自点评', count: 1 },
          { rank: '最佳造型奖', reward: '1500元 + 刻刀套装', count: 1 },
          { rank: '人气奖', reward: '800元 + 宣纸大礼包', count: 3 },
          { rank: '入围奖', reward: '电子证书', count: 50 },
        ],
        rules: [
          '必须包含龙的元素，鼓励创意发挥',
          '可以结合其他文化符号如祥云、水波等',
          '作品必须为原创',
          '可自由选择对称模式',
          '严禁使用AI生成图片作为作品提交',
        ],
        submissions: 0,
        participants: 0,
        banner: '#D4A843',
        themeRequirement: '龙',
      },
      {
        id: 'heritage-week',
        title: '非遗传承周 · 传统窗花复刻赛',
        subtitle: '匠心传承 · 古韵今风',
        theme: '复刻传统窗花纹样，或在传统基础上进行创新设计',
        startDate: '2025-11-08',
        endDate: '2025-12-15',
        status: 'ended',
        prizes: [
          { rank: '传承大奖', reward: '8000元 + 非遗展览入选', count: 1 },
          { rank: '匠心奖', reward: '3000元 + 定制刻刀', count: 2 },
          { rank: '创新奖', reward: '1500元 + 宣纸套装', count: 5 },
          { rank: '纪念奖', reward: '活动纪念邮票', count: 100 },
        ],
        rules: [
          '需要参考至少一种传统窗花纹样进行创作',
          '附创作说明，介绍所参考的传统纹样',
          '鼓励创新演绎，但需保留传统内核',
          '作品尺寸不小于20×20cm',
        ],
        submissions: 3589,
        participants: 1876,
        banner: '#9A1515',
        themeRequirement: '窗花',
      },
    ]
    localStorage.setItem(STORAGE_COMPETITIONS, JSON.stringify(competitions.value))
  }

  function savePosts() {
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts.value))
  }

  function loadPosts() {
    try {
      const data = localStorage.getItem(STORAGE_POSTS)
      if (data) {
        posts.value = JSON.parse(data)
      }
      if (posts.value.length === 0) initMockPosts()
    } catch {
      initMockPosts()
    }
  }

  function loadCompetitions() {
    try {
      const data = localStorage.getItem(STORAGE_COMPETITIONS)
      if (data) competitions.value = JSON.parse(data)
    } catch {}
    if (competitions.value.length === 0) initMockCompetitions()
  }

  function loadSubmissions() {
    try {
      const data = localStorage.getItem(STORAGE_SUBMISSIONS)
      if (data) submissions.value = JSON.parse(data)
    } catch {
      submissions.value = {}
    }
  }

  function toggleLike(postId: string) {
    const post = posts.value.find(p => p.id === postId)
    if (!post) return
    post.liked = !post.liked
    post.likes += post.liked ? 1 : -1
    savePosts()
  }

  function addPost(post: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'liked' | 'comments'>) {
    const newPost: CommunityPost = {
      ...post,
      id: `post-${Date.now().toString(36)}`,
      createdAt: Date.now(),
      likes: 0,
      liked: false,
      comments: 0,
    }
    posts.value.unshift(newPost)
    savePosts()
    return newPost
  }

  function submitToCompetition(competitionId: string, postId: string) {
    if (!submissions.value[competitionId]) {
      submissions.value[competitionId] = []
    }
    if (!submissions.value[competitionId].includes(postId)) {
      submissions.value[competitionId].push(postId)
      const comp = competitions.value.find(c => c.id === competitionId)
      if (comp) {
        comp.submissions++
        comp.participants++
      }
      localStorage.setItem(STORAGE_SUBMISSIONS, JSON.stringify(submissions.value))
      localStorage.setItem(STORAGE_COMPETITIONS, JSON.stringify(competitions.value))
    }
    return true
  }

  function getCompetitionsByPost(postId: string): Competition[] {
    const ids = Object.keys(submissions.value).filter(k => submissions.value[k].includes(postId))
    return competitions.value.filter(c => ids.includes(c.id))
  }

  function deletePost(postId: string) {
    posts.value = posts.value.filter(p => p.id !== postId)
    savePosts()
  }

  loadPosts()
  loadCompetitions()
  loadSubmissions()

  return {
    posts,
    competitions,
    submissions,
    toggleLike,
    addPost,
    submitToCompetition,
    getCompetitionsByPost,
    deletePost,
    loadPosts,
  }
}
