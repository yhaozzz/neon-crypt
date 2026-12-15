export interface StoryLine {
  /** Speaker name, omitted for narration. */
  speaker?: string;
  text: string;
}

export type StoryScene =
  | 'backstage'
  | 'stage'
  | 'rain'
  | 'residential'
  | 'ring'
  | 'street'
  | 'apartment'
  | 'neon'
  | 'music'
  | 'crimson'
  | 'void'
  | 'mansion'
  | 'island';

export interface StoryCast {
  name: string;
  x: number;
  scale: number;
  flip?: boolean;
  tint?: number;
  alpha?: number;
}

export interface StoryAct {
  title: string;
  subtitle: string;
  scene: StoryScene;
  cast: StoryCast[];
  lines: StoryLine[];
}

/** 二十幕剧情开场：按《剧情.md》的五部分×四幕拆分，每幕配对应场景与出场人物。 */
export const STORY_ACTS: StoryAct[] = [
  {
    title: '第一幕 · 假面之下的完美剧本',
    subtitle: 'The Perfect Script',
    scene: 'backstage',
    cast: [
      { name: '初华', x: 170, scale: 4 },
      { name: '睦', x: 325, scale: 4 },
      { name: '祥子', x: 480, scale: 4 },
      { name: '海铃', x: 635, scale: 4 },
      { name: '若麦', x: 790, scale: 4 }
    ],
    lines: [
      { text: '后台的灯光亮起，五张假面在镜前一字排开。' },
      { speaker: '祥子', text: 'Ave Mujica——由我来编写完美的剧本。' },
      { speaker: '祥子', text: '只要一切按计划进行，就没有什么好怕的。' }
    ]
  },
  {
    title: '第二幕 · 武道馆的倒计时',
    subtitle: 'Budokan Countdown',
    scene: 'stage',
    cast: [
      { name: '祥子', x: 320, scale: 5 },
      { name: '若麦', x: 650, scale: 5, flip: true }
    ],
    lines: [
      { speaker: '若麦', text: '戴着面具，观众根本看不到喵梦亲的可爱耶～' },
      { speaker: '祥子', text: '时机未到。按我说的做就好。' },
      { speaker: '若麦', text: '……「时机未到」啊。' }
    ]
  },
  {
    title: '第三幕 · 聚光灯下的摘面具',
    subtitle: 'Masks Fall',
    scene: 'stage',
    cast: [
      { name: '初华', x: 180, scale: 4 },
      { name: '祥子', x: 420, scale: 4 },
      { name: '若麦', x: 560, scale: 4 },
      { name: '海铃', x: 760, scale: 4 }
    ],
    lines: [
      { text: '武道馆的聚光灯下，若麦走向舞台中央摘下了面具。' },
      { speaker: '若麦', text: '在最棒的舞台、最好的时机——现在不摘，何时摘？' },
      { speaker: '祥子', text: '住手……！不、不要——！' }
    ]
  },
  {
    title: '第四幕 · 裂缝之后',
    subtitle: 'After the Crack',
    scene: 'backstage',
    cast: [
      { name: '祥子', x: 320, scale: 5 },
      { name: '若麦', x: 650, scale: 5, flip: true }
    ],
    lines: [
      { text: '演出结束，后台只剩下暴怒的祥子与若无其事的若麦。' },
      { speaker: '若麦', text: '观众很开心不是吗？有什么关系嘛。' },
      { speaker: '祥子', text: '……从今天起，一切都要更严格地管理。' }
    ]
  },
  {
    title: '第五幕 · 巡演中的静默',
    subtitle: 'Silent Tour',
    scene: 'backstage',
    cast: [
      { name: '祥子', x: 330, scale: 5 },
      { name: '睦', x: 640, scale: 5, flip: true }
    ],
    lines: [
      { text: '巡演继续，睦越来越沉默。' },
      { speaker: '祥子', text: '不该接的节目别接，避不开的交给我，别出错就行。' },
      { text: '她把睦的痛苦，当成了一个需要管理的技术问题。' }
    ]
  },
  {
    title: '第六幕 · 仙台的雨夜',
    subtitle: 'Rainy Night in Sendai',
    scene: 'rain',
    cast: [
      { name: '祥子', x: 330, scale: 5 },
      { name: '睦', x: 640, scale: 5, flip: true }
    ],
    lines: [
      { text: '仙台车站，雨声掩盖了两人的争吵。' },
      { speaker: '睦', text: '……那天，也是这样的雨……' },
      { speaker: '祥子', text: '睦？你刚才说什么？' }
    ]
  },
  {
    title: '第七幕 · 断弦的第三话',
    subtitle: 'Broken String',
    scene: 'stage',
    cast: [
      { name: '睦', x: 400, scale: 5 },
      { name: 'Mortis', x: 560, scale: 5, flip: true, tint: 0x6a3050, alpha: 0.6 },
      { name: '祥子', x: 720, scale: 5, flip: true }
    ],
    lines: [
      { text: '第三话的演唱中，睦弹错了音，当场僵在舞台中央。' },
      { speaker: '睦', text: '对、对不起……我的吉他，没有声音……' },
      { text: '名为 Mortis 的人格，在崩溃的瞬间睁开了眼睛。' }
    ]
  },
  {
    title: '第八幕 · 栅栏外的守候',
    subtitle: 'Behind the Fence',
    scene: 'residential',
    cast: [
      { name: '祥子', x: 340, scale: 5 },
      { name: 'Mortis', x: 650, scale: 5, flip: true, tint: 0x7a4a66, alpha: 0.75 }
    ],
    lines: [
      { text: '风雨中，祥子守在睦家门外，隔着栅栏抱住受伤的自己。' },
      { speaker: '祥子', text: '睦……我就在这里，不会走的。' },
      { text: '这是祥子第一次，控制不了任何事。' }
    ]
  },
  {
    title: '第九幕 · RiNG 的重组请求',
    subtitle: 'Reunion at RiNG',
    scene: 'ring',
    cast: [
      { name: '祥子', x: 300, scale: 4 },
      { name: '睦', x: 470, scale: 4 },
      { name: '海铃', x: 670, scale: 5, flip: true }
    ],
    lines: [
      { text: '睦的危机平息后，海铃在 RiNG 拦住了祥子与睦。' },
      { speaker: '海铃', text: '重组 Ave Mujica 吧。我可以把日程都安排好。' },
      { speaker: '祥子', text: '不行。到此为止了。' }
    ]
  },
  {
    title: '第十幕 · 立希的那句话',
    subtitle: 'Those Words',
    scene: 'street',
    cast: [{ name: '海铃', x: 480, scale: 5 }],
    lines: [
      { text: '海铃把被拒绝的事告诉了立希。' },
      { speaker: '立希', text: '海铃本身……就让人难以信任。' },
      { speaker: '海铃', text: '……原来在别人眼里，我是随时都会跑的人啊。' }
    ]
  },
  {
    title: '第十一幕 · 公寓里的假弹',
    subtitle: 'Lip-Sync Rehearsal',
    scene: 'apartment',
    cast: [
      { name: '海铃', x: 330, scale: 5 },
      { name: 'Mortis', x: 640, scale: 5, flip: true, tint: 0x8a6a80, alpha: 0.85 }
    ],
    lines: [
      { text: '海铃把 Mortis 带回公寓，教她模仿睦的吉他。' },
      { speaker: '海铃', text: '只要看起来像睦的演奏，乐队就还有重组的可能。' },
      { text: '可假弹的声音，骗不过她自己。' }
    ]
  },
  {
    title: '第十二幕 · 向若麦坦白',
    subtitle: 'Confession to Nyamu',
    scene: 'neon',
    cast: [
      { name: '海铃', x: 320, scale: 5 },
      { name: '若麦', x: 650, scale: 5, flip: true }
    ],
    lines: [
      { text: '海铃向若麦坦白：第一支乐队，因为自己管得太多而解散。' },
      { speaker: '若麦', text: '抱歉啦，现在的我可没办法相信你。' },
      { text: '她第一次想抓住什么，却没有人愿意接住。' }
    ]
  },
  {
    title: '第十三幕 · 不再复活的乐队',
    subtitle: 'No Resurrection',
    scene: 'stage',
    cast: [{ name: '祥子', x: 480, scale: 5 }],
    lines: [
      { text: '睦的崩溃让祥子明白——自己保护睦的方式，正是伤害。' },
      { speaker: '祥子', text: 'Ave Mujica……我不会再复活它了。' },
      { text: '空荡荡的舞台，只剩一盏灯还没关。' }
    ]
  },
  {
    title: '第十四幕 · 重组 CRYCHIC 的提议',
    subtitle: 'CRYCHIC Proposal',
    scene: 'music',
    cast: [{ name: '祥子', x: 480, scale: 5 }],
    lines: [
      { text: '祥子找到爱音与灯，提出了一个她自认为「为睦好」的决定。' },
      { speaker: '祥子', text: '我想……重组 CRYCHIC。' },
      { text: '这颗炸弹，很快传到了初华耳中。' }
    ]
  },
  {
    title: '第十五幕 · 不准抢走小祥',
    subtitle: "Don't Take Sakiko",
    scene: 'crimson',
    cast: [{ name: '初华', x: 480, scale: 5 }],
    lines: [
      { text: '得知真相的初华怒火中烧，又因自己的念头而惊恐。' },
      { speaker: '初华', text: '不准——不准从我身边抢走小祥！' },
      { text: '她害怕的从来不是乐队解散，而是被丢下。' }
    ]
  },
  {
    title: '第十六幕 · 深渊与离场',
    subtitle: 'The Abyss',
    scene: 'void',
    cast: [
      { name: '睦', x: 360, scale: 5 },
      { name: 'Mortis', x: 500, scale: 5, flip: true, tint: 0x5a3048, alpha: 0.6 },
      { name: '祥子', x: 700, scale: 5, flip: true }
    ],
    lines: [
      { text: '内心世界里，Mortis 失手将睦推入深渊。' },
      { speaker: '祥子', text: '睦——！！' },
      { text: '初华的依赖与祥子的承担撞在一起，谁也没能接住谁。' }
    ]
  },
  {
    title: '第十七幕 · 写满祥子的歌词',
    subtitle: 'Lyrics for Sakiko',
    scene: 'music',
    cast: [
      { name: '初华', x: 330, scale: 5 },
      { name: '若麦', x: 650, scale: 5, flip: true }
    ],
    lines: [
      { text: '初华把无法言说的心意写成了歌词。' },
      { speaker: '若麦', text: '这写的……全是祥子嘛。' },
      { text: '那不是求救，而是唯一能递到祥子面前的东西。' }
    ]
  },
  {
    title: '第十八幕 · 丰川宅邸前的谴责',
    subtitle: 'Outside the Togawa Manor',
    scene: 'mansion',
    cast: [
      { name: '祥子', x: 280, scale: 4 },
      { name: '初华', x: 480, scale: 4 },
      { name: '若麦', x: 690, scale: 5, flip: true }
    ],
    lines: [
      { text: '丰川宅邸外，若麦带着初华拦住了祥子。' },
      { speaker: '若麦', text: '你逃避的样子，我们全都看见了！' },
      { speaker: '祥子', text: '……把歌词给我。这一次，由我来谱曲。' }
    ]
  },
  {
    title: '第十九幕 · 嫉妒与和解',
    subtitle: 'Jealousy & Reconciliation',
    scene: 'stage',
    cast: [
      { name: '若麦', x: 320, scale: 5 },
      { name: '睦', x: 640, scale: 5, flip: true },
      { name: 'Mortis', x: 730, scale: 5, flip: true, tint: 0x8a6a80, alpha: 0.7 }
    ],
    lines: [
      { text: '重组演出前，若麦向 Mortis 说出了心里话。' },
      { speaker: '若麦', text: '我啊，一直很嫉妒你们的才能——但也最喜欢你们了。' },
      { text: '精神世界中，睦与 Mortis 终于握住了彼此的手。' }
    ]
  },
  {
    title: '第二十幕 · 小豆岛的初音',
    subtitle: 'Hatsune of Shodoshima',
    scene: 'island',
    cast: [
      { name: '祥子', x: 320, scale: 5 },
      { name: '初华', x: 650, scale: 5, flip: true }
    ],
    lines: [
      { text: '定治当众叫出了「初音」的名字，一切秘密被撕开。' },
      { speaker: '祥子', text: '初音——我们走。' },
      { text: '小豆岛的海风里，她第一次看见了她真正的样子。' }
    ]
  }
];
