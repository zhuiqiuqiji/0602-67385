import type { Stroke } from '@/composables/useCanvasEngine'

export type TemplateCategory = 'flower' | 'bird' | 'zodiac' | 'fu' | 'window'

export interface PaperTemplate {
  id: string
  name: string
  category: TemplateCategory
  description: string
  difficulty: 1 | 2 | 3 | 4 | 5
  preview: string
  strokes: Stroke[]
  fold: 2 | 4 | 6 | 8
  author: string
}

const CANVAS_CENTER = 300

function lineToStroke(points: [number, number][], lineWidth = 3): Stroke {
  return {
    points: points.map(([x, y]) => ({ x: CANVAS_CENTER + x, y: CANVAS_CENTER + y })),
    tool: 'brush',
    lineWidth,
  }
}

function circleStroke(cx: number, cy: number, r: number, lineWidth = 3, steps = 36): Stroke {
  const points: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2
    points.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r])
  }
  return lineToStroke(points, lineWidth)
}

function petalStrokes(cx: number, cy: number, len: number, width: number, angle: number): Stroke[] {
  const pts: [number, number][] = []
  const steps = 20
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const rad = Math.sin(t * Math.PI) * width
    const dist = t * len
    const a1 = angle
    const a2 = angle + Math.PI
    pts.push([
      cx + Math.cos(a1) * dist - Math.sin(a1) * rad,
      cy + Math.sin(a1) * dist + Math.cos(a1) * rad,
    ])
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps
    const rad = Math.sin(t * Math.PI) * width
    const dist = t * len
    const a1 = angle
    const a2 = angle + Math.PI
    pts.push([
      cx + Math.cos(a2) * dist - Math.sin(a1) * rad,
      cy + Math.sin(a2) * dist + Math.cos(a1) * rad,
    ])
  }
  return [lineToStroke(pts, 3)]
}

function flowerPattern(cx: number, cy: number, size: number, petals: number): Stroke[] {
  const result: Stroke[] = []
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2 - Math.PI / 2
    const petal = petalStrokes(cx, cy, size * 0.7, size * 0.18, angle)
    result.push(...petal)
  }
  result.push(circleStroke(cx, cy, size * 0.15, 3))
  return result
}

const fuCharacterStrokes: Stroke[] = [
  lineToStroke([[-80, -100], [80, -100]], 5),
  lineToStroke([[-80, -100], [-80, 100]], 5),
  lineToStroke([[80, -100], [80, 100]], 5),
  lineToStroke([[-80, 100], [80, 100]], 5),
  lineToStroke([[-40, -60], [40, -60]], 4),
  lineToStroke([[0, -60], [0, 60]], 4),
  lineToStroke([[-40, -20], [40, -20]], 4),
  lineToStroke([[-40, -20], [-40, 60]], 4),
  lineToStroke([[40, -20], [40, 60]], 4),
  lineToStroke([[-40, 60], [40, 60]], 4),
  lineToStroke([[-20, 20], [20, 20]], 4),
]

export const templates: PaperTemplate[] = [
  {
    id: 'plum-blossom',
    name: '梅花',
    category: 'flower',
    description: '傲雪凌霜的五瓣梅花，象征坚贞不屈',
    difficulty: 2,
    preview: '',
    strokes: flowerPattern(-40, -20, 60, 5),
    fold: 4,
    author: '剪艺坊',
  },
  {
    id: 'peony',
    name: '牡丹',
    category: 'flower',
    description: '国色天香牡丹花，富贵吉祥的象征',
    difficulty: 4,
    preview: '',
    strokes: [
      ...flowerPattern(0, 0, 80, 8),
      ...flowerPattern(0, 0, 50, 6),
      circleStroke(0, 0, 12, 3),
    ],
    fold: 8,
    author: '剪艺坊',
  },
  {
    id: 'lotus',
    name: '莲花',
    category: 'flower',
    description: '出淤泥而不染，清雅圣洁',
    difficulty: 3,
    preview: '',
    strokes: flowerPattern(0, 0, 70, 6),
    fold: 6,
    author: '古韵堂',
  },
  {
    id: 'chrysanthemum',
    name: '菊花',
    category: 'flower',
    description: '秋菊傲霜，隐逸高洁',
    difficulty: 3,
    preview: '',
    strokes: flowerPattern(0, 0, 75, 10),
    fold: 8,
    author: '古韵堂',
  },
  {
    id: 'magpie',
    name: '喜鹊登枝',
    category: 'bird',
    description: '喜鹊报春，喜上眉梢',
    difficulty: 4,
    preview: '',
    strokes: [
      lineToStroke([[-100, 40], [100, -10]], 3),
      lineToStroke([[-60, 50], [-80, 100], [-40, 60]], 3),
      lineToStroke([[40, 20], [60, 80], [20, 40]], 3),
      circleStroke(-30, -40, 20, 3),
      lineToStroke([[-20, -50], [-10, -60], [-5, -52]], 3),
      lineToStroke([[-50, -20], [-80, -50], [-60, -10]], 3),
      lineToStroke([[-10, -20], [20, -10], [50, -40]], 3),
    ],
    fold: 2,
    author: '巧手轩',
  },
  {
    id: 'phoenix',
    name: '凤凰',
    category: 'bird',
    description: '百鸟之王，祥瑞之兆',
    difficulty: 5,
    preview: '',
    strokes: [
      lineToStroke([[0, -80], [20, -40], [60, -20], [40, 20], [80, 60]], 3),
      lineToStroke([[0, -80], [-20, -40], [-60, -20], [-40, 20], [-80, 60]], 3),
      lineToStroke([[0, -80], [0, -20], [0, 40], [0, 100]], 4),
      circleStroke(0, -100, 15, 3),
      lineToStroke([[10, -95], [25, -110], [15, -85]], 3),
      ...flowerPattern(40, 80, 30, 5),
      ...flowerPattern(-40, 80, 30, 5),
    ],
    fold: 2,
    author: '巧手轩',
  },
  {
    id: 'dragon-zodiac',
    name: '辰龙',
    category: 'zodiac',
    description: '十二生肖之龙，腾云驾雾',
    difficulty: 5,
    preview: '',
    strokes: [
      lineToStroke([[-120, 0], [-80, -30], [-40, 20], [0, -20], [40, 30], [80, 0], [120, -40]], 4),
      circleStroke(-130, -10, 20, 3),
      lineToStroke([[-120, 5], [-100, -20], [-120, 30]], 3),
      lineToStroke([[-90, -40], [-100, -80], [-70, -50]], 3),
      lineToStroke([[-50, 40], [-60, 80], [-30, 50]], 3),
      lineToStroke([[30, 50], [20, 90], [50, 60]], 3),
      lineToStroke([[100, -50], [120, -90], [130, -40]], 3),
      circleStroke(-140, -20, 4, 2),
    ],
    fold: 2,
    author: '生肖阁',
  },
  {
    id: 'tiger-zodiac',
    name: '寅虎',
    category: 'zodiac',
    description: '十二生肖之虎，威震山林',
    difficulty: 4,
    preview: '',
    strokes: [
      circleStroke(0, 0, 80, 4),
      circleStroke(0, 0, 50, 3),
      lineToStroke([[-40, -60], [-60, -100], [-20, -70]], 3),
      lineToStroke([[40, -60], [60, -100], [20, -70]], 3),
      circleStroke(-30, -20, 10, 3),
      circleStroke(30, -20, 10, 3),
      lineToStroke([[-20, 30], [0, 50], [20, 30]], 3),
      lineToStroke([[-30, 5], [-10, 5]], 2),
      lineToStroke([[10, 5], [30, 5]], 2),
      lineToStroke([[-60, -10], [-45, -5]], 2),
      lineToStroke([[60, -10], [45, -5]], 2),
      lineToStroke([[-70, 20], [-55, 25]], 2),
      lineToStroke([[70, 20], [55, 25]], 2),
    ],
    fold: 2,
    author: '生肖阁',
  },
  {
    id: 'rabbit-zodiac',
    name: '卯兔',
    category: 'zodiac',
    description: '十二生肖之兔，灵动可爱',
    difficulty: 2,
    preview: '',
    strokes: [
      circleStroke(0, 20, 70, 3),
      lineToStroke([[-30, -50], [-40, -130], [-20, -60]], 3),
      lineToStroke([[30, -50], [40, -130], [20, -60]], 3),
      circleStroke(-25, 10, 8, 2),
      circleStroke(25, 10, 8, 2),
      lineToStroke([[-5, 30], [0, 40], [5, 30]], 2),
      lineToStroke([[0, 40], [-15, 60]], 2),
      lineToStroke([[0, 40], [15, 60]], 2),
    ],
    fold: 2,
    author: '生肖阁',
  },
  {
    id: 'fu-character',
    name: '福字',
    category: 'fu',
    description: '倒贴福字，福气临门',
    difficulty: 2,
    preview: '',
    strokes: fuCharacterStrokes,
    fold: 4,
    author: '福禄堂',
  },
  {
    id: 'double-happiness',
    name: '双喜',
    category: 'fu',
    description: '囍字临门，新婚大吉',
    difficulty: 3,
    preview: '',
    strokes: [
      lineToStroke([[-100, -100], [100, -100]], 4),
      lineToStroke([[-100, -100], [-100, 100]], 4),
      lineToStroke([[100, -100], [100, 100]], 4),
      lineToStroke([[-100, 100], [100, 100]], 4),
      lineToStroke([[-80, -70], [-10, -70]], 3),
      lineToStroke([[10, -70], [80, -70]], 3),
      lineToStroke([[-80, -70], [-80, 0]], 3),
      lineToStroke([[80, -70], [80, 0]], 3),
      lineToStroke([[-45, -70], [-45, 0]], 3),
      lineToStroke([[45, -70], [45, 0]], 3),
      lineToStroke([[-80, -35], [-10, -35]], 3),
      lineToStroke([[10, -35], [80, -35]], 3),
      lineToStroke([[-80, 0], [80, 0]], 3),
      lineToStroke([[-80, 0], [-80, 70]], 3),
      lineToStroke([[80, 0], [80, 70]], 3),
      lineToStroke([[-45, 0], [-45, 70]], 3),
      lineToStroke([[45, 0], [45, 70]], 3),
      lineToStroke([[-80, 35], [80, 35]], 3),
      lineToStroke([[-80, 70], [80, 70]], 3),
    ],
    fold: 2,
    author: '福禄堂',
  },
  {
    id: 'longevity',
    name: '寿字',
    category: 'fu',
    description: '松鹤延年，福寿绵长',
    difficulty: 3,
    preview: '',
    strokes: [
      lineToStroke([[-60, -100], [60, -100]], 4),
      lineToStroke([[-60, -100], [-60, -60]], 4),
      lineToStroke([[60, -100], [60, -60]], 4),
      lineToStroke([[-60, -60], [60, -60]], 4),
      lineToStroke([[0, -100], [0, -60]], 3),
      lineToStroke([[-80, -40], [80, -40]], 4),
      lineToStroke([[-80, -40], [-80, 100]], 4),
      lineToStroke([[80, -40], [80, 100]], 4),
      lineToStroke([[-80, 100], [80, 100]], 4),
      lineToStroke([[-50, 0], [50, 0]], 3),
      lineToStroke([[-50, 0], [-50, 60]], 3),
      lineToStroke([[50, 0], [50, 60]], 3),
      lineToStroke([[0, 0], [0, 60]], 3),
      lineToStroke([[-50, 60], [50, 60]], 3),
    ],
    fold: 2,
    author: '福禄堂',
  },
  {
    id: 'window-round',
    name: '团花窗棂',
    category: 'window',
    description: '圆形团花窗花，圆满团圆',
    difficulty: 2,
    preview: '',
    strokes: [
      circleStroke(0, 0, 120, 3),
      circleStroke(0, 0, 90, 2),
      ...flowerPattern(0, 0, 70, 8),
    ],
    fold: 8,
    author: '窗花轩',
  },
  {
    id: 'window-square',
    name: '方胜盘长',
    category: 'window',
    description: '盘长纹窗花，连绵不断',
    difficulty: 4,
    preview: '',
    strokes: [
      lineToStroke([[-100, -100], [100, -100], [100, 100], [-100, 100], [-100, -100]], 4),
      lineToStroke([[-70, -70], [70, -70], [70, 70], [-70, 70], [-70, -70]], 3),
      lineToStroke([[-100, -40], [-40, -40], [-40, 40], [-100, 40]], 2),
      lineToStroke([[100, -40], [40, -40], [40, 40], [100, 40]], 2),
      lineToStroke([[-40, -100], [-40, -70]], 2),
      lineToStroke([[40, -100], [40, -70]], 2),
      lineToStroke([[-40, 70], [-40, 100]], 2),
      lineToStroke([[40, 70], [40, 100]], 2),
      circleStroke(0, 0, 20, 2),
      circleStroke(0, 0, 8, 3),
    ],
    fold: 4,
    author: '窗花轩',
  },
  {
    id: 'window-diamond',
    name: '菱花镜',
    category: 'window',
    description: '八角菱花纹，剔透玲珑',
    difficulty: 3,
    preview: '',
    strokes: [
      lineToStroke([
        [0, -120], [85, -85], [120, 0], [85, 85], [0, 120], [-85, 85], [-120, 0], [-85, -85], [0, -120],
      ], 4),
      lineToStroke([
        [0, -80], [57, -57], [80, 0], [57, 57], [0, 80], [-57, 57], [-80, 0], [-57, -57], [0, -80],
      ], 3),
      ...flowerPattern(0, 0, 55, 6),
    ],
    fold: 8,
    author: '窗花轩',
  },
]

export const templateCategories: { key: TemplateCategory | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'flower', label: '花卉' },
  { key: 'bird', label: '鸟兽' },
  { key: 'zodiac', label: '生肖' },
  { key: 'fu', label: '福字' },
  { key: 'window', label: '窗花' },
]
