import { StoryLine } from './story';

/** Pre-boss showdown dialogue between Sakiko and the boss of each boss act. */
export const BOSS_INTROS: Record<number, StoryLine[]> = {
  5: [
    { speaker: '若麦', text: '哟，祥子～后台的舞台，就由喵梦亲来热场吧！' },
    { speaker: '祥子', text: '若麦……你果然还是不肯按剧本走。' },
    { speaker: '若麦', text: '剧本那种东西，哪有即兴演出有趣嘛～' },
    { speaker: '祥子', text: '那就用你的鼓声，把话敲清楚吧。' }
  ],
  8: [
    { speaker: '睦', text: '……祥子，你为什么要来这里？' },
    { speaker: '祥子', text: '睦……我来接你回去。' },
    { speaker: 'Mortis', text: '不许靠近。我会保护睦，不让任何人再伤害她。' },
    { speaker: '祥子', text: 'Mortis……那就让我证明，我不会再伤害她。' }
  ],
  12: [
    { speaker: '海铃', text: '祥子……我已经不想再逃了。' },
    { speaker: '祥子', text: '海铃，你一直在和别人保持距离。' },
    { speaker: '海铃', text: '至少这一次，让我把真心话说完。' },
    { speaker: '祥子', text: '……嗯，我听着。' }
  ],
  16: [
    { speaker: '初华', text: '小祥……为什么，你的眼里总有别人？' },
    { speaker: '祥子', text: '初华……我从来没有好好看见过你。' },
    { speaker: '初华', text: '那就留在我的舞台上，哪里都不要去！' },
    { speaker: '祥子', text: '对不起……但我必须往前走。' }
  ],
  20: [
    { speaker: '若麦', text: '终幕的钟声响起啦～四个人一起上，没问题吧？' },
    { speaker: '祥子', text: '若麦、睦、海铃、初华……你们都来了。' },
    { speaker: '初华', text: '小祥，这一次，我们不会再放你一个人走。' },
    { speaker: '睦', text: '……一起，把演出完成吧。' },
    { speaker: '海铃', text: '舞台已经准备好了。开始吧，祥子。' },
    { speaker: '祥子', text: '嗯——这就是最后的假面舞会！' }
  ]
};
