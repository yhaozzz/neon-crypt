/** Reusable boss-skill registry: every attack is a named skill with data parameters. */
export type BossSkillKind =
  | 'radialRing'
  | 'fanBurst'
  | 'dash'
  | 'guitarSmash'
  | 'guitarRain'
  | 'soloWave';

export interface BossSkillSpec {
  id: string;
  label: string;
  description: string;
  kind: BossSkillKind;
  params: Record<string, number | string>;
}

export interface WeightedSkill {
  skill: string;
  weight: number;
}

export interface BossSkillLoadout {
  phase1: WeightedSkill[];
  phase2: WeightedSkill[];
}

export const BOSS_SKILL_LIBRARY: Record<string, BossSkillSpec> = {
  amoris_drum_ring: {
    id: 'amoris_drum_ring',
    label: '击鼓传花',
    description: '向四周投掷鼓器，造成 2 点伤害',
    kind: 'radialRing',
    params: {
      count: 8,
      countP2: 12,
      speed: 230,
      speedP2: 265,
      style: 'drum',
      damage: 2,
      color: 0xe11d48
    }
  },
  amoris_drum_dash: {
    id: 'amoris_drum_dash',
    label: '鼓鼓冲撞',
    description: '冲向敌方，造成 2 点伤害',
    kind: 'dash',
    params: { speedP1: 400, speedP2: 500, durationMs: 320, contactDamage: 2, color: 0xe11d48 }
  },
  mortis_guitar_smash: {
    id: 'mortis_guitar_smash',
    label: '吉他打击',
    description: '前方扇形区域丢出大吉他砸向目标区域，沿途与落地造成伤害',
    kind: 'guitarSmash',
    params: { damage: 2, scale: 4, telegraphMs: 520, color: 0x34d399 }
  },
  mortis_guitar_rain: {
    id: 'mortis_guitar_rain',
    label: '吉他音波',
    description: '全屏出现掉落吉他打击，持续 5 秒，造成 1 点伤害',
    kind: 'guitarRain',
    params: { durationMs: 5000, damage: 1, color: 0x34d399 }
  },
  mortis_solo_wave: {
    id: 'mortis_solo_wave',
    label: '吉他独奏',
    description: '以自身为圆心扩散音波环，持续 3 秒，造成 1 点伤害',
    kind: 'soloWave',
    params: { durationMs: 3000, damage: 1, color: 0x34d399 }
  },
  mortis_dash: {
    id: 'mortis_dash',
    label: '冲撞',
    description: '黑化睦向前冲撞，造成 2 点伤害',
    kind: 'dash',
    params: { speedP1: 450, speedP2: 520, durationMs: 340, contactDamage: 2, color: 0x34d399 }
  },
  timoris_bass_ring: {
    id: 'timoris_bass_ring',
    label: '低音轰鸣',
    description: '释放缓慢沉重的贝斯环形音波',
    kind: 'radialRing',
    params: { count: 8, countP2: 11, speed: 190, style: 'bass', damage: 1, color: 0x6366f1 }
  },
  timoris_bass_fan: {
    id: 'timoris_bass_fan',
    label: '低音冲击',
    description: '扇形释放沉重的贝斯音波',
    kind: 'fanBurst',
    params: { count: 3, countP2: 4, speed: 235, spreadStep: 0.22, style: 'bass', damage: 1, color: 0x6366f1 }
  },
  doloris_guitar_fan: {
    id: 'doloris_guitar_fan',
    label: '星奏连音',
    description: '扇形射出主音吉他音符',
    kind: 'fanBurst',
    params: { count: 3, countP2: 5, speed: 325, spreadStep: 0.22, style: 'guitar', damage: 1, color: 0xf0c36a }
  },
  doloris_guitar_ring: {
    id: 'doloris_guitar_ring',
    label: '满月回旋',
    description: '向四周释放回旋的吉他音符',
    kind: 'radialRing',
    params: { count: 10, countP2: 14, speed: 250, style: 'guitar', damage: 1, color: 0xf0c36a }
  },
  generic_dash: {
    id: 'generic_dash',
    label: '突进',
    description: '向玩家方向突进',
    kind: 'dash',
    params: { speedP1: 360, speedP2: 440, durationMs: 300, contactDamage: 1, color: 0xc084fc }
  }
};

export const BOSS_SKILL_LOADOUTS: Record<string, BossSkillLoadout> = {
  nyamu: {
    phase1: [
      { skill: 'amoris_drum_ring', weight: 6 },
      { skill: 'amoris_drum_dash', weight: 4 }
    ],
    phase2: [
      { skill: 'amoris_drum_ring', weight: 4 },
      { skill: 'amoris_drum_dash', weight: 6 }
    ]
  },
  mutsumi: {
    phase1: [
      { skill: 'mortis_guitar_smash', weight: 5 },
      { skill: 'mortis_guitar_rain', weight: 3 },
      { skill: 'mortis_solo_wave', weight: 2 }
    ],
    phase2: [
      { skill: 'mortis_guitar_smash', weight: 4 },
      { skill: 'mortis_dash', weight: 6 }
    ]
  },
  mutsumi_normal: {
    phase1: [
      { skill: 'mortis_guitar_rain', weight: 5 },
      { skill: 'mortis_solo_wave', weight: 5 }
    ],
    phase2: [
      { skill: 'mortis_guitar_rain', weight: 5 },
      { skill: 'mortis_solo_wave', weight: 5 }
    ]
  },
  umiri: {
    phase1: [
      { skill: 'timoris_bass_ring', weight: 2 },
      { skill: 'timoris_bass_fan', weight: 1 },
      { skill: 'generic_dash', weight: 1 }
    ],
    phase2: [
      { skill: 'timoris_bass_ring', weight: 2 },
      { skill: 'timoris_bass_fan', weight: 1 },
      { skill: 'generic_dash', weight: 1 }
    ]
  },
  uika: {
    phase1: [
      { skill: 'doloris_guitar_fan', weight: 2 },
      { skill: 'doloris_guitar_ring', weight: 1 },
      { skill: 'generic_dash', weight: 1 }
    ],
    phase2: [
      { skill: 'doloris_guitar_fan', weight: 2 },
      { skill: 'doloris_guitar_ring', weight: 1 },
      { skill: 'generic_dash', weight: 1 }
    ]
  }
};

export function getBossSkill(id: string): BossSkillSpec | undefined {
  return BOSS_SKILL_LIBRARY[id];
}

export function getBossSkillLoadout(key: string): BossSkillLoadout {
  return BOSS_SKILL_LOADOUTS[key] ?? BOSS_SKILL_LOADOUTS.nyamu;
}

/** Random weighted pick, reusable by any boss / phase. */
export function pickWeightedSkill(loadout: BossSkillLoadout, phaseTwo: boolean): BossSkillSpec {
  const table = phaseTwo ? loadout.phase2 : loadout.phase1;
  const total = table.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * total;
  for (const entry of table) {
    roll -= entry.weight;
    if (roll <= 0) {
      return BOSS_SKILL_LIBRARY[entry.skill] ?? BOSS_SKILL_LIBRARY.amoris_drum_ring;
    }
  }
  return BOSS_SKILL_LIBRARY[table[0].skill];
}

export function skillNum(spec: BossSkillSpec | null | undefined, key: string, fallback: number): number {
  if (!spec) return fallback;
  const v = spec.params[key];
  return typeof v === 'number' ? v : fallback;
}

export function skillNumP2(
  spec: BossSkillSpec | null | undefined,
  baseKey: string,
  p2Key: string,
  phaseTwo: boolean,
  fallback: number
): number {
  if (!spec) return fallback;
  const v = phaseTwo ? spec.params[p2Key] : undefined;
  if (typeof v === 'number') return v;
  const base = spec.params[baseKey];
  return typeof base === 'number' ? base : fallback;
}
