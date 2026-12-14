export interface StoryLine {
  /** Speaker name, omitted for narration. */
  speaker?: string;
  text: string;
}

export interface StoryAct {
  title: string;
  subtitle: string;
  lines: StoryLine[];
}

/** Short story prologues for each act, loosely inspired by the Ave Mujica arc. */
export const STORY_ACTS: StoryAct[] = [
  {
    title: '第一幕 · 假面舞会',
    subtitle: 'Masquerade Overture',
    lines: [
      { text: '月光之下，五位少女戴上了假面——' },
      { speaker: '祥子', text: '以 Ave Mujica 之名，假面舞会现在开始。' },
      { speaker: '祥子', text: '在我的舞台上，没有人能抢走聚光灯。' }
    ]
  },
  {
    title: '第二幕 · 潮声孤岛',
    subtitle: 'Doloris · Thalassa',
    lines: [
      { text: '潮声拍打着孤岛，那里藏着初华不愿提起的过去。' },
      { speaker: '初华', text: '只要戴上假面，我就能成为任何人……对吧？' },
      { speaker: '祥子', text: '别回头，Doloris。演出还没有结束。' }
    ]
  },
  {
    title: '第三幕 · 无声剧场',
    subtitle: 'Mortis · The Stage',
    lines: [
      { text: '睦的沉默背后，名为 Mortis 的人格正悄然苏醒。' },
      { speaker: '睦', text: '大幕拉开的时候……该由谁来扮演「我」呢？' },
      { text: '舞台上没有台词，只有紧握吉他的指尖在颤抖。' }
    ]
  },
  {
    title: '第四幕 · 霓虹假面',
    subtitle: 'Amoris · On Air',
    lines: [
      { text: '直播间的霓虹灯亮起，若麦把一切都当成了获取流量的舞台。' },
      { speaker: '若麦', text: '观众想看什么，喵梦亲就演什么～' },
      { text: '只是假面戴得太久，连她自己都快忘了哪张脸才是真的。' }
    ]
  },
  {
    title: '第五幕 · 月下长街',
    subtitle: 'Timoris · Midnight City',
    lines: [
      { text: '深夜的长街，海铃提着贝斯，独自穿过一盏盏路灯。' },
      { speaker: '海铃', text: '乐队不过是互相需要的关系……至少，我原本是这么想的。' },
      { text: '月光把影子拉得很长，仿佛在追问她的答案。' }
    ]
  },
  {
    title: '终幕 · 猩红圆舞曲',
    subtitle: 'Oblivionis · Crimson Finale',
    lines: [
      { text: '最后的舞台上，猩红灯光亮起，若麦早已等候多时。' },
      { speaker: '若麦', text: '祥子，假面舞会的终幕——就由我喵梦亲来主持吧！' },
      { speaker: '祥子', text: '那就用你的鼓点，为这场圆舞曲画上句号。' }
    ]
  }
];
