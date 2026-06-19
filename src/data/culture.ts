export interface RegionalStyle {
  id: string
  name: string
  region: string
  shortName: string
  features: string[]
  history: string
  representativeWorks: {
    name: string
    description: string
    image: string
  }[]
  representativePerson: string
  characteristic: string
  color: string
}

export const regionalStyles: RegionalStyle[] = [
  {
    id: 'yangzhou',
    name: '扬州剪纸',
    region: '江苏扬州',
    shortName: '扬州',
    features: [
      '线条流畅细腻，犹如工笔白描',
      '题材以花鸟虫鱼、戏曲人物为主',
      '刀法挺秀，疏密有致',
      '以"刻"代"剪"，精细入微',
    ],
    history:
      '扬州剪纸源于唐代，盛于明清，距今已有1500余年历史。隋炀帝下江都时，民间剪纸已广为流传。清代嘉庆年间，扬州剪纸艺人包钧以"剪画"绝技闻名，被誉为"神剪"。',
    representativeWorks: [
      { name: '百花齐放', description: '以五十余种花卉组成的大型剪纸长卷', image: '' },
      { name: '百蝶图', description: '一百只形态各异的蝴蝶翩翩起舞', image: '' },
      { name: '红楼梦人物', description: '金陵十二钗经典人物造型', image: '' },
    ],
    representativePerson: '张永寿（1907-1989），中国工艺美术大师',
    characteristic: '清秀雅致',
    color: '#C41A1A',
  },
  {
    id: 'yuxian',
    name: '蔚县剪纸',
    region: '河北蔚县',
    shortName: '蔚县',
    features: [
      '全国唯一以阴刻为主、阳刻为辅的点彩剪纸',
      '色彩艳丽，对比强烈',
      '以戏曲脸谱为代表题材',
      '工艺流程：熏样→闷纸→刻制→染色',
    ],
    history:
      '蔚县剪纸起源于明代，清代道光年间形成独特的点彩风格。最初是过年过节窗户上的装饰，后发展为独立艺术品。京剧脸谱剪纸是蔚县一绝，多达数百种人物造型。',
    representativeWorks: [
      { name: '京剧脸谱系列', description: '生旦净末丑各色脸谱，色彩纷呈', image: '' },
      { name: '八仙过海', description: '道教八仙人物造型，神态各异', image: '' },
      { name: '二十四节气', description: '以民俗场景展现二十四节气文化', image: '' },
    ],
    representativePerson: '王老赏（1890-1951），一代宗师',
    characteristic: '绚丽多彩',
    color: '#E85D3A',
  },
  {
    id: 'shaanxi',
    name: '陕西剪纸',
    region: '陕北延安',
    shortName: '陕西',
    features: [
      '造型粗犷古朴，保留汉唐遗风',
      '题材以民俗生活、神话传说为主',
      '刀法豪放，线条粗壮有力',
      '充满黄土高原的质朴气息',
    ],
    history:
      '陕西剪纸是中国最古老的剪纸流派之一，可追溯至汉代。陕北黄土高原上的农村妇女代代相传，每逢节庆嫁娶必剪贴窗花。安塞剪纸被誉为"地上文物"，记录了黄河流域的民俗文化。',
    representativeWorks: [
      { name: '抓髻娃娃', description: '陕北民俗文化符号，驱邪纳吉', image: '' },
      { name: '生命树', description: '象征繁衍不息的古老图腾', image: '' },
      { name: '陕北民俗图', description: '秧歌、腰鼓、秋收等生活场景', image: '' },
    ],
    representativePerson: '白凤兰（1905-1990），安塞剪纸代表',
    characteristic: '粗犷豪放',
    color: '#9A1515',
  },
  {
    id: 'guangdong',
    name: '广东剪纸',
    region: '广东佛山/潮阳',
    shortName: '广东',
    features: [
      '佛山铜凿剪纸：金碧辉煌，铜箔衬底',
      '潮阳剪纸：结构严谨，层次分明',
      '题材以戏曲故事、吉祥图案为主',
      '吸收岭南画派艺术风格',
    ],
    history:
      '广东剪纸始于宋代，盛于明清。佛山剪纸以铜箔、锡箔、色纸为材料，独特的"铜凿"工艺金碧辉煌。潮阳剪纸则以家族传承为特色，女性艺人辈出，被誉为"剪纸之乡"。',
    representativeWorks: [
      { name: '九龙图', description: '九龙腾飞，气势磅礴', image: '' },
      { name: '岭南佳果', description: '荔枝、香蕉、菠萝等南国风情', image: '' },
      { name: '佛山秋色', description: '民间秋色巡游场景再现', image: '' },
    ],
    representativePerson: '邓本圻，佛山铜凿剪纸传人',
    characteristic: '金碧华丽',
    color: '#D4A843',
  },
  {
    id: 'xiaogan',
    name: '孝感雕花剪纸',
    region: '湖北孝感',
    shortName: '孝感',
    features: [
      '以"雕花"见长，图案繁复精致',
      '独创的"破刀"技艺，虚实相生',
      '题材多取《三国演义》《水浒传》等古典名著',
      '构图饱满，层次丰富',
    ],
    history:
      '孝感雕花剪纸起源于西周初期的"剪桐封弟"典故，唐代已相当成熟。清道光年间，孝感艺人创立独特的"破刀"技法，一张纸可雕刻数十层。被列入国家级非物质文化遗产名录。',
    representativeWorks: [
      { name: '三国演义人物谱', description: '桃园结义、三顾茅庐等经典情节', image: '' },
      { name: '百鸟朝凤', description: '凤凰居中，百鸟环绕', image: '' },
      { name: '福寿图', description: '福禄寿三星高照图案', image: '' },
    ],
    representativePerson: '胡均启，国家级非遗传承人',
    characteristic: '精致繁复',
    color: '#7A3E9D',
  },
  {
    id: 'shanxi',
    name: '山西剪纸',
    region: '山西中阳/广灵',
    shortName: '山西',
    features: [
      '广灵染色剪纸：墨色线条与彩色渲染结合',
      '中阳剪纸：保留原生态民间风格',
      '题材广泛，从神话到生活无所不包',
      '风格兼具北方粗犷与南方细腻',
    ],
    history:
      '山西剪纸承载着三晋大地数千年的文化底蕴。广灵染色剪纸始创于汉代，以阴刻为主、染色为辅，色彩饱和鲜艳。中阳剪纸被誉为"黄河母亲的剪纸艺术"，忠实记录了农耕文明的生活图景。',
    representativeWorks: [
      { name: '老鼠娶亲', description: '经典民俗故事，诙谐生动', image: '' },
      { name: '晋商大院', description: '乔家大院、王家大院建筑剪影', image: '' },
      { name: '戏曲窗花系列', description: '晋剧人物造型数十种', image: '' },
    ],
    representativePerson: '王计汝，中阳剪纸代表人物',
    characteristic: '朴实灵动',
    color: '#8B4513',
  },
]

export interface CulturalKnowledge {
  title: string
  content: string
  category: 'origin' | 'craft' | 'usage' | 'etiquette'
}

export const culturalKnowledge: CulturalKnowledge[] = [
  {
    title: '剪纸的起源',
    category: 'origin',
    content:
      '中国剪纸起源于汉代，距今已有2000多年历史。最早的实物是1967年在新疆吐鲁番阿斯塔那古墓出土的南北朝时期（公元386-581年）的五幅团花剪纸，采用折叠的方法剪成，是目前发现的世界上最早的剪纸艺术品。',
  },
  {
    title: '剪纸的制作工艺',
    category: 'craft',
    content:
      '传统剪纸有"剪"和"刻"两种主要技法。剪：用剪刀将图样剪制出来，一般一次只能剪1-2张。刻：将数层纸摞起固定，用刻刀按图样刻制，一次可加工数十张。工艺流程为：设计图样→熏样/拓样→钉纸→剪/刻→揭离→染色→装裱。',
  },
  {
    title: '剪纸的用途',
    category: 'usage',
    content:
      '剪纸的用途极为广泛：1. 窗花：贴在窗户上装饰，是最常见的形式；2. 门笺：挂在门楣上的长条形剪纸；3. 喜花：婚嫁喜事中使用；4. 礼花：寿诞贺礼上的装饰；5. 鞋花：刺绣底样；6. 灯花：灯笼装饰；7. 刺绣花样：各类刺绣的底稿。',
  },
  {
    title: '剪纸的文化寓意',
    category: 'etiquette',
    content:
      '剪纸是吉祥文化的载体：鱼谐音"余"，寓意年年有余；蝙蝠谐音"福"，五只蝙蝠为"五福临门"；莲花与鱼组合为"连年有余"；牡丹配白头翁为"富贵白头"；石榴多子寓意多子多福。红色剪纸象征喜庆、吉祥、辟邪。',
  },
  {
    title: '剪纸的工具',
    category: 'craft',
    content:
      '剪刀：传统剪纸用特制小剪刀，刀刃细长，尖部咬合紧密，便于精细剪裁。刻刀：刻纸专用，分为大、中、小三种型号，刀头形状各异。蜡盘：刻纸时垫在纸下，由蜂蜡、草木灰、牛油混合制成，保护刀刃。纸：红宣纸、大红纸、铜箔纸、锡箔纸等。',
  },
  {
    title: '剪纸的地域分布',
    category: 'origin',
    content:
      '中国剪纸分布广泛，风格南北迥异。北方剪纸（陕西、山西、河北）粗犷豪放，题材以民俗生活为主；南方剪纸（扬州、广东、浙江）细腻秀丽，多花鸟、戏曲人物。蔚县点彩、扬州刻纸、陕西抓髻娃娃、广东铜凿各具特色，被列入国家级非遗的剪纸项目多达十余项。',
  },
]
