import { StoryLine } from './story';

export interface ActNpcDef {
  id: string;
  name: string;
  char: string;
  lines: StoryLine[];
  /** Lines after the act's enemies / boss have been defeated. */
  postLines?: StoryLine[];
}

/** One story NPC per act, referencing the Ave Mujica / MyGO!!!!! cast. */
export const ACT_NPCS: ActNpcDef[] = [
  {
    id: 'npc_1',
    name: '若麦',
    char: '若麦',
    lines: [
      { speaker: '若麦', text: '哎呀，祥子又把流程表改得密密麻麻的～' },
      { speaker: '祥子', text: '流程不能出错。武道馆的演出，一步都不能乱。' },
      { speaker: '若麦', text: '可是戴着面具，观众根本看不到喵梦亲的脸耶？' },
      { speaker: '祥子', text: '面具就是 Ave Mujica 的规则。……至少现在，按剧本走。' },
    ],
    postLines: [
      { speaker: '若麦', text: '呼～后台总算收拾干净啦。' },
      { speaker: '祥子', text: '别松懈，下一场演出还在等着。' },
    ]
  },
  {
    id: 'npc_2',
    name: '初华',
    char: '初华',
    lines: [
      { speaker: '初华', text: '祥子，武道馆的星空……好漂亮。' },
      { speaker: '祥子', text: '你又在看星星了，初华。别分心，演出快开始了。' },
      { speaker: '初华', text: '只要站在祥子身边，我就什么都不怕。' },
      { speaker: '祥子', text: '……嗯。今晚，跟紧我的节奏。' },
    ],
    postLines: [
      { speaker: '初华', text: '观众都安静下来了……我们做到了。' },
      { speaker: '祥子', text: '嗯，继续保持这个节奏。' },
    ]
  },
  {
    id: 'npc_3',
    name: '睦',
    char: '睦',
    lines: [
      { speaker: '睦', text: '……祥子，面具摘下来的话，大家会不会就不认识我了？' },
      { speaker: '祥子', text: '为什么要摘？戴着面具，就不会有人看见不该看的东西。' },
      { speaker: '睦', text: '……可是，面具下面的我……该是什么样子呢。' },
      { speaker: '祥子', text: '别想太多，睦。只要弹好吉他，别出错就行。' },
    ],
    postLines: [
      { speaker: '睦', text: '……结束了呢。' },
      { speaker: '祥子', text: '睦，把面具备好吧，下一场要开始了。' },
    ]
  },
  {
    id: 'npc_4',
    name: '海铃',
    char: '海铃',
    lines: [
      { speaker: '海铃', text: '祥子，你一个人揽下了作曲、舞台和所有人的日程。' },
      { speaker: '祥子', text: '因为这是我的乐队。我不允许任何意外。' },
      { speaker: '海铃', text: '乐队这种东西，维持距离才最安全……我原本是这么想的。' },
      { speaker: '祥子', text: '那就继续维持距离。对我，也对你。' },
    ],
    postLines: [
      { speaker: '海铃', text: '后台的器材都检查完了。' },
      { speaker: '祥子', text: '很好。明天开始，重新安排巡演。' },
    ]
  },
  {
    id: 'npc_5',
    name: '立希',
    char: '立希',
    lines: [
      { speaker: '立希', text: '喂，祥子。听说你又开始巡演了。' },
      { speaker: '祥子', text: '立希……我没空叙旧，前面的舞台还在等我。' },
      { speaker: '立希', text: '海铃最近魂不守舍的，你知道原因吧？' },
      { speaker: '祥子', text: '……海铃的事，我不清楚。我还有演出要完成。' },
    ],
    postLines: [
      { speaker: '立希', text: '刚才那鼓声……是若麦吧？' },
      { speaker: '祥子', text: '嗯。我只是把该说的话，和她当面说清楚了。' },
    ]
  },
  {
    id: 'npc_6',
    name: '灯',
    char: '灯',
    lines: [
      { speaker: '灯', text: '祥子……下雨了，你带伞了吗？' },
      { speaker: '祥子', text: '灯。……我不需要伞，雨也不会让计划停下。' },
      { speaker: '灯', text: '有些话如果不说出口，是不是就会一直留在心里？' },
      { speaker: '祥子', text: '说出口又能改变什么……对不起，灯，我得走了。' },
    ],
    postLines: [
      { speaker: '灯', text: '雨好像变小了。' },
      { speaker: '祥子', text: '嗯，我们也该回去了，灯。' },
    ]
  },
  {
    id: 'npc_7',
    name: '初华',
    char: '初华',
    lines: [
      { speaker: '初华', text: '祥子，睦的吉他……今天好像没有声音。' },
      { speaker: '祥子', text: '她只是状态不好。我会处理好她的部分。' },
      { speaker: '初华', text: '可是你有没有听见，她在哭？' },
      { speaker: '祥子', text: '……演出不能停。至少现在，不能停。' },
    ],
    postLines: [
      { speaker: '初华', text: '舞台终于安静下来了……' },
      { speaker: '祥子', text: '睦……希望她真的没事。' },
    ]
  },
  {
    id: 'npc_8',
    name: '爽世',
    char: '爽世',
    lines: [
      { speaker: '爽世', text: '祥子……你一直守在门外啊。' },
      { speaker: '祥子', text: '爽世。睦在里面，对吗？她不肯见我。' },
      { speaker: '爽世', text: '小睦一直都很努力，只是不太会表达。' },
      { speaker: '祥子', text: '我知道。是我把她逼到这一步的……所以我不会走。' },
    ],
    postLines: [
      { speaker: '爽世', text: '小睦她……终于肯走出来了。' },
      { speaker: '祥子', text: 'Mortis 也安静下来了。谢谢你，爽世。' },
      { speaker: '爽世', text: '下次，别再让她一个人承受了。' },
      { speaker: '祥子', text: '嗯……我保证。' },
    ]
  },
  {
    id: 'npc_9',
    name: '立希',
    char: '立希',
    lines: [
      { speaker: '立希', text: '海铃说要重组 Ave Mujica……结果被你拒绝了。' },
      { speaker: '祥子', text: '不能再让睦受伤了。乐队……已经结束了。' },
      { speaker: '立希', text: '海铃那个人，嘴上说不在意，其实比谁都放不下。我说了很过分的话。' },
      { speaker: '祥子', text: '……那是你们之间的事。我没有余力回头。' },
    ],
    postLines: [
      { speaker: '立希', text: 'RiNG 打烊了，你也早点回去吧。' },
      { speaker: '祥子', text: '……我会的。谢谢你，立希。' },
    ]
  },
  {
    id: 'npc_10',
    name: '爱音',
    char: '爱音',
    lines: [
      { speaker: '爱音', text: '哇～祥子同学？这么晚还在街上？' },
      { speaker: '祥子', text: '爱音。……我正好在找你和灯。' },
      { speaker: '爱音', text: '诶诶？找我们？什么事呀？' },
      { speaker: '祥子', text: '我想和灯谈谈……关于 CRYCHIC 的事。' },
    ],
    postLines: [
      { speaker: '爱音', text: '街上安静下来啦，安全安全～' },
      { speaker: '祥子', text: '谢谢，爱音。我该走了。' },
    ]
  },
  {
    id: 'npc_11',
    name: '乐奈',
    char: '乐奈',
    lines: [
      { speaker: '乐奈', text: '抹茶芭菲……好吃。' },
      { speaker: '祥子', text: '乐奈……你怎么在这里？' },
      { speaker: '乐奈', text: '这间公寓里，有吉他的味道。海铃在模仿……不像。' },
      { speaker: '祥子', text: '模仿？……海铃她，到底在做什么。' },
    ],
    postLines: [
      { speaker: '乐奈', text: '吵闹的声音，没有了。' },
      { speaker: '祥子', text: '接下来，该去面对真正的问题了。' },
    ]
  },
  {
    id: 'npc_12',
    name: '爱音',
    char: '爱音',
    lines: [
      { speaker: '爱音', text: '若麦的直播间好热闹！祥子你也来看吗？' },
      { speaker: '祥子', text: '我只是来确认一件事。海铃来找若麦了，对吧。' },
      { speaker: '爱音', text: '海铃好像是要坦白什么……感觉会碰壁呢。' },
      { speaker: '祥子', text: '……若麦不会那么容易相信别人。我知道。' },
    ],
    postLines: [
      { speaker: '爱音', text: '海铃从直播间出来的时候，表情轻松了好多。' },
      { speaker: '祥子', text: '她终于把心里话说出来了。' },
    ]
  },
  {
    id: 'npc_13',
    name: '灯',
    char: '灯',
    lines: [
      { speaker: '灯', text: '祥子……你说不再让 Ave Mujica 复活了。' },
      { speaker: '祥子', text: '灯。我不想再让任何人因我受伤。' },
      { speaker: '灯', text: '可是 CRYCHIC 的时候，你也是这样一个人扛着。' },
      { speaker: '祥子', text: '……这一次不一样。至少，我想做正确的事。' },
    ],
    postLines: [
      { speaker: '灯', text: '舞台的灯，关掉了呢。' },
      { speaker: '祥子', text: '走吧，灯。' },
    ]
  },
  {
    id: 'npc_14',
    name: '灯',
    char: '灯',
    lines: [
      { speaker: '灯', text: '祥子来找我和爱音了……你说想重组 CRYCHIC？' },
      { speaker: '祥子', text: '嗯。睦变成这样，我有责任。我想弥补她。' },
      { speaker: '灯', text: '《春日影》的旋律……我还记得哦。' },
      { speaker: '祥子', text: '谢谢你，灯。……那就，重新开始吧。' },
    ],
    postLines: [
      { speaker: '灯', text: '教室安静下来了。' },
      { speaker: '祥子', text: '刚才说的话，我会好好记住的。' },
    ]
  },
  {
    id: 'npc_15',
    name: '爱音',
    char: '爱音',
    lines: [
      { speaker: '爱音', text: '诶？我只是把祥子的计划告诉初华而已……' },
      { speaker: '祥子', text: '爱音，初华她听完之后是什么反应？' },
      { speaker: '爱音', text: '脸色一下子变得好可怕……我是不是做错事了？' },
      { speaker: '祥子', text: '……不怪你。是我没有看见她真正的心情。' },
    ],
    postLines: [
      { speaker: '爱音', text: '刚才的气氛好可怕……不过现在没事了！' },
      { speaker: '祥子', text: '我还要去找初华。' },
    ]
  },
  {
    id: 'npc_16',
    name: '爽世',
    char: '爽世',
    lines: [
      { speaker: '爽世', text: '小睦的意识……消失了？怎么会……' },
      { speaker: '祥子', text: '爽世，冷静一点。睦她……还在里面，对吗？' },
      { speaker: '爽世', text: 'Mortis 只是想保护她而已……求求你们，把睦带回来。' },
      { speaker: '祥子', text: '我会把她带回来。这一次，我不会再控制她。' },
    ],
    postLines: [
      { speaker: '爽世', text: '初华小姐也平静下来了……' },
      { speaker: '祥子', text: '我会把睦带回来。一定。' },
    ]
  },
  {
    id: 'npc_17',
    name: '初华',
    char: '初华',
    lines: [
      { speaker: '初华', text: '祥子……这些歌词，是为你写的。' },
      { speaker: '祥子', text: '初华？这些是……' },
      { speaker: '初华', text: '如果不能用真名靠近你，至少让这些字替我说出口。' },
      { speaker: '祥子', text: '……把歌词给我。我来谱曲。' },
    ],
    postLines: [
      { speaker: '初华', text: '歌词，写完了……谢谢你，祥子。' },
      { speaker: '祥子', text: '我会把它变成歌的。' },
    ]
  },
  {
    id: 'npc_18',
    name: '睦',
    char: '睦',
    lines: [
      { speaker: '睦', text: '祥子……丰川家的宅邸，好大，也好冷。' },
      { speaker: '祥子', text: '睦。你怎么会来这里……' },
      { speaker: '睦', text: '你一个人面对这些，真的没关系吗？这一次，换我陪着你。' },
      { speaker: '祥子', text: '……谢谢你，睦。走吧，一起去把话说清楚。' },
    ],
    postLines: [
      { speaker: '睦', text: '宅邸的灯，暗下来了。' },
      { speaker: '祥子', text: '我们进去吧，睦。' },
    ]
  },
  {
    id: 'npc_19',
    name: '睦',
    char: '睦',
    lines: [
      { speaker: '睦', text: '祥子，Mortis 说，她其实也喜欢舞台。' },
      { speaker: '祥子', text: '是吗……那她也是 Ave Mujica 的一员。' },
      { speaker: '睦', text: '若麦说嫉妒我们……但她唱歌的样子，很耀眼。' },
      { speaker: '祥子', text: '那就一起把演出完成吧。不是为了剧本，是为了我们自己。' },
    ],
    postLines: [
      { speaker: '睦', text: '演出前的舞台，准备好了。' },
      { speaker: '祥子', text: '嗯，一起上台吧。' },
    ]
  },
  {
    id: 'npc_20',
    name: '灯',
    char: '灯',
    lines: [
      { speaker: '灯', text: '小豆岛的海风……咸咸的，很温柔。祥子，你终于笑了。' },
      { speaker: '祥子', text: '灯。谢谢你一直相信我会回来。' },
      { speaker: '灯', text: '去吧，初音在等你。' },
      { speaker: '祥子', text: '嗯。这一次，我会好好看着她、听她说话。' },
    ],
    postLines: [
      { speaker: '灯', text: '海风把大家的歌，带到很远的地方去了。' },
      { speaker: '祥子', text: '我们回家吧，初音。' },
      { speaker: '灯', text: '嗯，新的歌词，我已经想好了。' },
    ]
  }
];
