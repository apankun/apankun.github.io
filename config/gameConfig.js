// 游戏基础配置
const GameConfig = {
  // 游戏基础设置
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 950,
  MAX_LEVEL: 100,

  // 钩子系统配置
  HOOK: {
    BASE_SPEED: 220, // 钩子基础速度（像素/秒）
    SWING_ANGLE: 75, // 摆动角度（度）
    SWING_SPEED: 60, // 摆动速度（度/秒）
    MAX_LENGTH: 950, // 钩子最大长度（像素）
    START_X: 400 - 46, // 钩子起始X位置（左移7px）
    START_Y: 60, // 钩子起始Y位置（下移约30px）
    THICKNESS: 3, // 钩子线条粗细
    HOOK_SIZE: 8, // 钩头大小
  },

  // 道具配置
  ITEMS: {
    GOLD_SMALL: {
      type: "static",
      score: 120,
      weight: 5,
      width: 32,
      height: 26,
      color: "#FFD700",
      name: "小金块",
    },
    GOLD_MEDIUM: {
      type: "static",
      score: 250,
      weight: 10,
      width: 48,
      height: 40,
      color: "#FFA500",
      name: "中金块",
    },
    GOLD_LARGE: {
      type: "static",
      score: 650,
      weight: 20,
      width: 72,
      height: 68,
      color: "#FF8C00",
      name: "大金块",
    },
    DIAMOND: {
      type: "static",
      score: 800,
      weight: 8,
      width: 25,
      height: 25,
      color: "#87CEEB",
      name: "钻石",
    },
    ROCK_TINY: {
      type: "static",
      score: -80,
      weight: 8,
      width: 18,
      height: 18,
      color: "#A9A9A9",
      name: "碎石",
    },
    ROCK_SMALL: {
      type: "static",
      score: 10,
      weight: 15,
      width: 25,
      height: 25,
      color: "#696969",
      name: "小石头",
    },
    ROCK_MEDIUM: {
      type: "static",
      score: 25,
      weight: 25,
      width: 70,
      height: 70,
      color: "#556B2F",
      name: "中石头",
    },
    ROCK_LARGE: {
      type: "static",
      score: 40,
      weight: 40,
      width: 90,
      height: 90,
      color: "#2F4F4F",
      name: "大石头",
    },
    FISH_SMALL: {
      type: "moving",
      score: 200,
      weight: 3,
      width: 30,
      height: 15,
      color: "#FF6347",
      speed: 50,
      name: "小鱼",
    },
  },

  // 关卡配置（targetScore = 本关独立配额，与「本关内得分」比较，非跨关累计）
  LEVELS: [
    {
      id: 1,
      name: "第1关",
      timeLimit: 90,
      targetScore: 530,
      items: [
        { type: "GOLD_SMALL", count: 8 },
        { type: "GOLD_MEDIUM", count: 4 },
        { type: "GOLD_LARGE", count: 1 },
        { type: "ROCK_MEDIUM", count: 1 },
        { type: "ROCK_TINY", count: 1 },
      ],
    },
    {
      id: 2,
      name: "第2关",
      timeLimit: 60,
      targetScore: 950,
      items: [
        { type: "GOLD_SMALL", count: 5 },
        { type: "GOLD_MEDIUM", count: 2 },
        { type: "GOLD_LARGE", count: 1 },
        { type: "ROCK_SMALL", count: 4 },
        { type: "ROCK_MEDIUM", count: 1 },
      ],
    },
    {
      id: 3,
      name: "第3关",
      timeLimit: 60,
      targetScore: 1430,
      items: [
        { type: "GOLD_SMALL", count: 4 },
        { type: "GOLD_MEDIUM", count: 2 },
        { type: "GOLD_LARGE", count: 1 },
        { type: "FISH_SMALL", count: 5 },
        { type: "ROCK_SMALL", count: 3 },
      ],
    },
    {
      id: 4,
      name: "第4关",
      timeLimit: 60,
      targetScore: 1690,
      items: [
        { type: "GOLD_SMALL", count: 2 },
        { type: "GOLD_MEDIUM", count: 3 },
        { type: "GOLD_LARGE", count: 1 },
        { type: "DIAMOND", count: 1 },
        { type: "FISH_SMALL", count: 3 },
        { type: "ROCK_MEDIUM", count: 3 },
        { type: "ROCK_LARGE", count: 1 },
      ],
    },
    {
      id: 5,
      name: "第5关",
      timeLimit: 60,
      targetScore: 1910,
      items: [
        { type: "GOLD_SMALL", count: 3 },
        { type: "GOLD_MEDIUM", count: 3 },
        { type: "GOLD_LARGE", count: 1 },
        { type: "DIAMOND", count: 1 },
        { type: "FISH_SMALL", count: 4 },
        { type: "ROCK_MEDIUM", count: 4 },
      ],
    },
    {
      id: 6,
      name: "第6关",
      timeLimit: 60,
      targetScore: 2230,
      items: [
        { type: "GOLD_SMALL", count: 2 },
        { type: "GOLD_MEDIUM", count: 4 },
        { type: "GOLD_LARGE", count: 2 },
        { type: "DIAMOND", count: 1 },
        { type: "FISH_SMALL", count: 3 },
        { type: "ROCK_LARGE", count: 3 },
      ],
    },
    {
      id: 7,
      name: "第7关",
      timeLimit: 60,
      targetScore: 2330,
      items: [
        { type: "GOLD_SMALL", count: 2 },
        { type: "GOLD_MEDIUM", count: 2 },
        { type: "GOLD_LARGE", count: 3 },
        { type: "DIAMOND", count: 1 },
        { type: "ROCK_SMALL", count: 5 },
        { type: "ROCK_MEDIUM", count: 4 },
        { type: "ROCK_LARGE", count: 3 },
      ],
    },
    {
      id: 8,
      name: "第8关",
      timeLimit: 60,
      targetScore: 2860,
      items: [
        { type: "GOLD_SMALL", count: 2 },
        { type: "GOLD_MEDIUM", count: 3 },
        { type: "GOLD_LARGE", count: 1 },
        { type: "DIAMOND", count: 2 },
        { type: "FISH_SMALL", count: 8 },
        { type: "ROCK_MEDIUM", count: 2 },
      ],
    },
    {
      id: 9,
      name: "第9关",
      timeLimit: 60,
      targetScore: 3020,
      items: [
        { type: "GOLD_SMALL", count: 2 },
        { type: "GOLD_MEDIUM", count: 2 },
        { type: "GOLD_LARGE", count: 4 },
        { type: "DIAMOND", count: 1 },
        { type: "ROCK_LARGE", count: 5 },
        { type: "FISH_SMALL", count: 2 },
      ],
    },
    {
      id: 10,
      name: "第10关",
      timeLimit: 60,
      targetScore: 3920,
      items: [
        { type: "GOLD_SMALL", count: 2 },
        { type: "GOLD_MEDIUM", count: 2 },
        { type: "GOLD_LARGE", count: 3 },
        { type: "DIAMOND", count: 3 },
        { type: "FISH_SMALL", count: 5 },
        { type: "ROCK_LARGE", count: 4 },
      ],
    },
  ],

  // 存储键名
  STORAGE_KEYS: {
    HIGH_SCORE: "deepSeaTreasure_highScore",
    TOTAL_SCORE: "deepSeaTreasure_totalScore",
    COMPLETED_LEVELS: "deepSeaTreasure_completedLevels",
    SETTINGS: "deepSeaTreasure_settings",
  },
};
