# 祥子大小姐驾到，统统闪开！(Neon Crypt)

基于 **TypeScript + Phaser 3 + Vite** 开发的 2D 俯视角动作肉鸽（Action Roguelite）网页游戏。所有图形与音效均通过代码程序化生成，零外部素材依赖。

- **在线游玩（GitHub Pages）**：https://yhaozzz.github.io/neon-crypt/

## 操作方式

- **移动**：`W A S D` 或 方向键
- **瞄准与射击**：鼠标移动瞄准，左键点击/长按射击
- **冲刺（带无敌帧）**：`空格键 (Space)`
- **三选一强化**：鼠标点击卡片或按数字键 `1`、`2`、`3`

## 角色素材

角色立绘取自 Mujica 像素立绘（`src/assets/characters/`）：

- **主角**：祥子（蓝发）
- **敌人**：睦（绿发 · 追击者）、初华（金发 · 射手）、海铃（黑发 · 冲刺者）
- **Boss**：若麦（紫发 · 猩红守望者）

全部角色均由单帧立绘驱动程序化动画：待机呼吸、弹跳行走、转身挤压翻转、射击后坐力、冲刺残影与受击挤压等。

## 核心特性

- **二十幕主题地牢**：按《剧情.md》Ave Mujica 故事线五部分×四幕改编的 20 个章节，每幕都有对应的剧情开场动画与主题地板/墙体/障碍物/灯光/天气——后台、武道馆舞台、仙台雨夜车站、RiNG livehouse、公寓、霓虹直播间、音乐教室、丰川宅邸、小豆岛等（第二十幕为多阶段 Boss **若麦 · 猩红守望者**）。
- **伙伴 Boss 战**：第五幕 若麦（鼓）、第八幕 睦/Mortis（七弦吉他）、第十二幕 海铃（贝斯）、第十六幕 初华（主音吉他）各自作为阶段 Boss 登场；第二十幕四人同时在场，共同迎战祥子。
- **差异化敌人攻击动作**：睦（追击）蓄力下蹲→猛扑挥爪，初华（远程）后仰聚光→金色爆发，海铃（冲刺）颤抖蓄力→斩击冲刺。
- **三选一局内强化**：每清空一个房间可从 *极速连射*、*重型口径*、*分裂弹幕*、*穿透弹头*、*疾风之靴*、*相位冲刺*、*生命核心* 中选择一项叠加。
- **永久强化商店（LocalStorage）**：击杀敌人与 Boss 获得碎片，可在主菜单购买永久属性提升。
- **程序化音画**：Canvas 动态生成贴图 + Web Audio API 实时合成复古电子音效。

## 项目结构

```
src/
├─ assets/
│  └─ characters/        # 像素立绘、面具变体、MyGO 角色、装饰图层 PNG
├─ data/                 # 纯数据（易扩展/易复用）
│  ├─ story.ts           # 20 幕剧情开场台词、场景与出场人物
│  ├─ npcDialogues.ts    # 20 个 NPC 的战前/战后对话
│  ├─ bossDialogues.ts   # Boss 登场前的对手戏
│  └─ bossSkills.ts      # Boss 技能库、参数与权重配置（技能素材化）
├─ skills/               # 可复用技能模块（任何角色/Boss 都能调用）
│  ├─ projectiles.ts     # 环形弹幕 / 扇形弹幕 / 瞄准弹
│  ├─ GuitarRainSkill.ts # 落点预警 + 缩圈 + 律动细节的吉他雨
│  ├─ BigGuitarSkill.ts  # 大吉他瞄准、飞行伤害、落地碎裂
│  ├─ SoloWaveSkill.ts   # 以自身为圆心的扩散音波环
│  ├─ skillFx.ts         # 命中碎裂、冲击环、碎片通用特效
│  └─ types.ts
├─ entities/             # Player / Enemy / Boss / Projectile
├─ systems/              # 动画工具、音频合成、存档、换装合成、地牢生成、贴图生成
├─ scenes/               # Boot / Menu / Game / Upgrade / GameOver
├─ types/                # 共享类型
├─ main.ts
```

**新增 Boss 技能**：在 `data/bossSkills.ts` 注册技能参数（`radialRing` / `fanBurst` / `dash` / `guitarSmash` / `guitarRain` / `soloWave`），再加入某 Boss 的权重表即可复用；新的技能类型在 `skills/` 中实现并接入 `Boss` 执行器。

## 本地开发

```bash
npm install
npm run dev
```

构建生产版本：

```bash
npm run build
```
