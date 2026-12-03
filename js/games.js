
// 简单的游戏清单。新增游戏：在此添加一个对象即可。
window.GAMES = [
  {
    id: '2048',
    name: '2048',
    desc: '合并数字，冲击 2048！支持键盘与滑动手势。',
    cat: ['classic','puzzle', 'casual'],
    tags: ['合并','休闲','纯前端'],
    src: 'games/2048/index.html',
    cover: { emoji: '🔢', bg: '#FEE2E2', fg: '#DC2626' },
    featured: true, rank: 4,
    addedAt: '2026-01-01',
    bestKey: 'best-2048'
  },
  {
    id: 'snake',
    name: '贪吃蛇系列',
    desc: 'V1经典模式与V2穿墙障碍版，两种不同体验。',
    cat: ['classic','action', 'casual', 'art', 'strategy'],
    tags: ['像素','怀旧','多版本'],
    src: 'games/snake/index.html',
    cover: { emoji: '🐍', bg: '#DCFCE7', fg: '#16A34A' },
    featured: true, rank: 4,
    addedAt: '2026-04-17',
    bestKey: 'best-snake-v2'
  },
  {
    id: 'tetris',
    name: '俄罗斯方块系列',
    desc: 'V1经典模式与V2高级版（Hold/Ghost/连消）。',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['下落','消除','多版本'],
    src: 'games/tetris/index.html',
    cover: { emoji: '🧩', bg: '#E0E7FF', fg: '#4F46E5' },
    featured: true, rank: 4,
    addedAt: '2026-04-17',
    bestKey: 'best-tetris-v2'
  },
  {
    id: 'brick',
    name: '打砖块系列',
    desc: 'V1~V11共11个版本，从经典到Boss战、元素反应等高级玩法。',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['弹球','反应力','多版本'],
    src: 'games/brick/index.html',
    cover: { emoji: '🧱', bg: '#FFF7ED', fg: '#EA580C' },
    featured: true, rank: 4,
    addedAt: '2026-04-17',
    bestKey: 'best-brick'
  },
  {
    id: 'pong',
    name: '乒乓球系列',
    desc: 'V1双人对战与V2人机对战，经典街机游戏。',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['双人','街机','多版本'],
    src: 'games/pong/index.html',
    cover: { emoji: '🏓', bg: '#ECFDF5', fg: '#059669' },
    featured: true, rank: 4,
    addedAt: '2026-04-17',
    bestKey: 'best-pong'
  },
  {
    id: 'minesweeper',
    name: '扫雷系列',
    desc: 'V1简单模式与V2困难模式，经典益智游戏。',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['益智','推理','多版本'],
    src: 'games/minesweeper/index.html',
    cover: { emoji: '💣', bg: '#FEE2E2', fg: '#DC2626' },
    featured: true, rank: 4,
    addedAt: '2026-04-17',
    bestKey: 'best-minesweeper'
  },
  {
    id: 'flappy',
    name: 'Flappy系列',
    desc: 'V1经典模式与V2夜间飞行，挑战你的反应极限。',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['跳跃','反应力','多版本'],
    src: 'games/flappy/index.html',
    cover: { emoji: '🐦', bg: '#DBEAFE', fg: '#2563EB' },
    featured: true, rank: 4,
    addedAt: '2026-04-17',
    bestKey: 'best-flappy'
  },
  {
    id: 'memory',
    name: '记忆翻牌系列',
    desc: 'V1 4×4与V2 6×4，考验你的记忆力。',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['记忆','配对','多版本'],
    src: 'games/memory/index.html',
    cover: { emoji: '🃏', bg: '#F3E8FF', fg: '#9333EA' },
    featured: false, rank: 2,
    addedAt: '2026-04-17',
    bestKey: 'best-memory'
  },
  {
    id: 'space-invaders',
    name: '太空侵略者系列',
    desc: 'V1经典模式与V2快速突袭，保护地球！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['射击','街机','多版本'],
    src: 'games/space-invaders/index.html',
    cover: { emoji: '👾', bg: '#0F172A', fg: '#22C55E' },
    featured: true, rank: 4,
    addedAt: '2026-04-17',
    bestKey: 'best-invaders'
  },
  {
    id: 'sudoku',
    name: '数独系列',
    desc: 'V1简单与V2困难，经典数字逻辑谜题。',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['数字','逻辑','多版本'],
    src: 'games/sudoku/index.html',
    cover: { emoji: '🔢', bg: '#F1F5F9', fg: '#475569' },
    featured: false, rank: 2,
    addedAt: '2026-04-17',
    bestKey: 'best-sudoku'
  },
  {
    id: 'wordle',
    name: '猜词系列',
    desc: 'V1英文5字母与V2中文成语，每天一个新词。',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['猜词','文字','多版本'],
    src: 'games/wordle/index.html',
    cover: { emoji: '📝', bg: '#121213', fg: '#538D4E' },
    featured: true, rank: 4,
    addedAt: '2026-04-17',
    bestKey: 'best-wordle'
  },
  {
    id: 'asteroids',
    name: '小行星系列',
    desc: 'V1经典模式与V2护盾模式，太空射击经典。',
    cat: ['classic','action', 'strategy'],
    tags: ['射击','太空','多版本'],
    src: 'games/asteroids/index.html',
    cover: { emoji: '☄️', bg: '#0F172A', fg: '#F59E0B' },
    featured: false, rank: 2,
    addedAt: '2026-04-17',
    bestKey: 'best-asteroids'
  },
  // ========== 2026-04-18 新增创新游戏 ==========
  {
    id: 'gravity-flip',
    name: '重力翻转系列',
    desc: 'V1经典模式与V2多障碍模式，空格翻转重力方向！',
    cat: ['creative','action', 'strategy', 'simulation'],
    tags: ['重力','物理','创新'],
    src: 'games/gravity-flip/index.html',
    cover: { emoji: '🔄', bg: '#1E1B4B', fg: '#A78BFA' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-gravity-flip'
  },
  {
    id: 'color-match',
    name: '色彩匹配系列',
    desc: 'V1经典模式与V2时间挑战，快速匹配颜色得分！',
    cat: ['creative','puzzle', 'casual', 'art', 'strategy', 'simulation'],
    tags: ['颜色','反应力','创新'],
    src: 'games/color-match/index.html',
    cover: { emoji: '🎨', bg: '#FDF2F8', fg: '#DB2777' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-color-match'
  },
  {
    id: 'time-loop',
    name: '时间循环系列',
    desc: 'V1单人模式与V2影子模式，倒转时间重来！',
    cat: ['creative','puzzle', 'strategy', 'simulation'],
    tags: ['时间','策略','创新'],
    src: 'games/time-loop/index.html',
    cover: { emoji: '⏰', bg: '#0C4A6E', fg: '#38BDF8' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-time-loop'
  },
  {
    id: 'shadow-chase',
    name: '影子追逐系列',
    desc: 'V1追逐模式与V2躲避模式，考验你的反应力！',
    cat: ['creative','action', 'strategy', 'simulation'],
    tags: ['追逐','躲避','创新'],
    src: 'games/shadow-chase/index.html',
    cover: { emoji: '👤', bg: '#1F2937', fg: '#9CA3AF' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-shadow-chase'
  },
  {
    id: 'pulse-wave',
    name: '脉冲波系列',
    desc: 'V1经典模式与V2多波模式，发射脉冲消灭敌人！',
    cat: ['creative','action', 'casual', 'strategy', 'simulation'],
    tags: ['脉冲','射击','创新'],
    src: 'games/pulse-wave/index.html',
    cover: { emoji: '💫', bg: '#4C1D95', fg: '#C084FC' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-pulse-wave'
  },
  {
    id: 'neon-runner',
    name: '霓虹跑酷系列',
    desc: 'V1经典模式与V2无尽模式，穿越霓虹障碍！',
    cat: ['creative','action', 'art', 'strategy', 'simulation'],
    tags: ['跑酷','反应力','创新'],
    src: 'games/neon-runner/index.html',
    cover: { emoji: '🏃', bg: '#0D0221', fg: '#FF00FF' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-neon-runner'
  },
  {
    id: 'bubble-pop',
    name: '气泡消除系列',
    desc: 'V1经典模式与V2连锁模式，消除气泡得分！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['消除','休闲','创新'],
    src: 'games/bubble-pop/index.html',
    cover: { emoji: '🫧', bg: '#E0F7FA', fg: '#00BCD4' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-bubble-pop'
  },
  {
    id: 'magnet-maze',
    name: '磁力迷宫系列',
    desc: 'V1单人模式与V2双球模式，利用磁力通关！',
    cat: ['creative','puzzle', 'strategy', 'simulation'],
    tags: ['磁力','迷宫','创新'],
    src: 'games/magnet-maze/index.html',
    cover: { emoji: '🧲', bg: '#FFF3E0', fg: '#FF6D00' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-magnet-maze'
  },
  {
    id: 'light-beam',
    name: '光线反射系列',
    desc: 'V1镜面反射与V2棱镜分光，引导光线到目标！',
    cat: ['creative','puzzle', 'art', 'strategy'],
    tags: ['光线','反射','创新'],
    src: 'games/light-beam/index.html',
    cover: { emoji: '💡', bg: '#1A1A2E', fg: '#FFD700' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-light-beam'
  },
  {
    id: 'rhythm-tap',
    name: '节奏点击系列',
    desc: 'V1经典下落与V2多轨道，考验你的节奏感！',
    cat: ['creative','action', 'casual', 'strategy', 'simulation'],
    tags: ['节奏','音乐','创新'],
    src: 'games/rhythm-tap/index.html',
    cover: { emoji: '🎵', bg: '#1E1E1E', fg: '#FF4081' },
    featured: true, rank: 4,
    addedAt: '2026-04-18',
    bestKey: 'best-rhythm-tap'
  },
  // ========== 2026-04-19 新增经典游戏 ==========
  {
    id: 'breakout-v2',
    name: '打砖块进阶系列',
    desc: 'V1三重球模式与V2 Boss模式，更多挑战！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['弹球','反应力','多版本'],
    src: 'games/breakout-v2/index.html',
    cover: { emoji: '🔵', bg: '#1a0a2e', fg: '#00E5FF' },
    featured: true, rank: 4,
    addedAt: '2026-04-19',
    bestKey: 'best-breakout-v2'
  },
  {
    id: 'pinball',
    name: '弹球大师系列',
    desc: 'V1经典弹球与V2三球模式，体验不同乐趣！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['弹球','物理','多版本'],
    src: 'games/pinball/index.html',
    cover: { emoji: '🎱', bg: '#1a1a2e', fg: '#00E5FF' },
    featured: false, rank: 2,
    addedAt: '2026-04-19',
    bestKey: 'best-pinball'
  },
  {
    id: 'frogger',
    name: '青蛙过河系列',
    desc: 'V1经典模式与V2计时挑战，体验不同难度！',
    cat: ['classic','action', 'strategy'],
    tags: ['跳跃','策略','多版本'],
    src: 'games/frogger/index.html',
    cover: { emoji: '🐸', bg: '#1a3a1a', fg: '#22C55E' },
    featured: false, rank: 2,
    addedAt: '2026-04-19',
    bestKey: 'best-frogger'
  },
  {
    id: 'connect-four',
    name: '四子棋系列',
    desc: 'V1双人对战与V2人机对战，经典策略游戏！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['策略','棋类','多版本'],
    src: 'games/connect-four/index.html',
    cover: { emoji: '🔴', bg: '#1a4a7a', fg: '#EF4444' },
    featured: true, rank: 4,
    addedAt: '2026-04-19',
    bestKey: 'best-connect-four'
  },
  {
    id: 'pacman-mini',
    name: '吃豆人迷你系列',
    desc: 'V1经典模式与V2极速模式，90秒极速挑战！',
    cat: ['classic','action', 'strategy'],
    tags: ['追逐','迷宫','多版本'],
    src: 'games/pacman-mini/index.html',
    cover: { emoji: '🟡', bg: '#1a1a1a', fg: '#FFD700' },
    featured: false, rank: 2,
    addedAt: '2026-04-19',
    bestKey: 'best-pacman-mini'
  },
  // ========== 2026-04-19 新增原创创新游戏 ==========
  {
    id: 'ice-slime',
    name: '冰史莱姆系列',
    desc: 'V1融冰寻路与V2三球竞赛，原创点击解谜！',
    cat: ['creative','puzzle', 'casual', 'strategy', 'simulation'],
    tags: ['解谜','寻路','创新'],
    src: 'games/ice-slime/index.html',
    cover: { emoji: '🧊', bg: '#1a3a5e', fg: '#4a90d9' },
    featured: true, rank: 4,
    addedAt: '2026-04-19',
    bestKey: 'best-ice-slime'
  },
  {
    id: 'gravity-merge',
    name: '引力合并系列',
    desc: 'V1单向引力与V2双向引力，原创2048变体！',
    cat: ['creative','puzzle', 'casual', 'strategy', 'simulation'],
    tags: ['合并','引力','创新'],
    src: 'games/gravity-merge/index.html',
    cover: { emoji: '🌀', bg: '#0a1628', fg: '#22C55E' },
    featured: true, rank: 4,
    addedAt: '2026-04-19',
    bestKey: 'best-gravity-merge'
  },
  {
    id: 'tower-blocks',
    name: '积木塔系列',
    desc: 'V1精准切割与V2障碍挑战，原创叠放游戏！',
    cat: ['creative','action', 'strategy'],
    tags: ['叠放','精准','创新'],
    src: 'games/tower-blocks/index.html',
    cover: { emoji: '🏗️', bg: '#1a1a2e', fg: '#3B82F6' },
    featured: false, rank: 2,
    addedAt: '2026-04-19',
    bestKey: 'best-tower-blocks'
  },
  {
    id: 'mirror-draw',
    name: '镜像画线系列',
    desc: 'V1双轴镜像与V2四象限镜像，创意绘画游戏！',
    cat: ['creative','art', 'strategy'],
    tags: ['绘画','对称','创新'],
    src: 'games/mirror-draw/index.html',
    cover: { emoji: '🖌️', bg: '#0a0a1a', fg: '#22C55E' },
    featured: false, rank: 3,
    addedAt: '2026-04-19',
    bestKey: 'best-mirror-draw'
  },
  {
    id: 'chain-reaction',
    name: '链式反应系列',
    desc: 'V1单色连锁与V2双色连锁，策略爆炸游戏！',
    cat: ['creative','puzzle', 'strategy', 'simulation'],
    tags: ['爆炸','连锁','创新'],
    src: 'games/chain-reaction/index.html',
    cover: { emoji: '💥', bg: '#0a0a1a', fg: '#22C55E' },
    featured: true, rank: 4,
    addedAt: '2026-04-19',
    bestKey: 'best-chain-reaction'
  },
  // ========== 2026-04-22 新增经典游戏 ==========
  {
    id: 'whack-a-mole',
    name: '打地鼠系列',
    desc: 'V1经典模式与V2闪电模式，考验你的反应力！',
    cat: ['classic','action', 'casual', 'strategy', 'simulation'],
    tags: ['反应力','点击','多版本'],
    src: 'games/whack-a-mole/index.html',
    cover: { emoji: '🐹', bg: '#3d2a14', fg: '#ffb347' },
    featured: true, rank: 4,
    addedAt: '2026-04-22',
    bestKey: 'best-whack-v2'
  },
  {
    id: 'simon',
    name: '西蒙记忆系列',
    desc: 'V1经典模式与V2反向模式，考验你的记忆力！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['记忆','序列','多版本'],
    src: 'games/simon/index.html',
    cover: { emoji: '🧠', bg: '#252540', fg: '#00d4aa' },
    featured: true, rank: 4,
    addedAt: '2026-04-22',
    bestKey: 'best-simon-v2'
  },
  {
    id: 'aim-trainer',
    name: '瞄准训练系列',
    desc: 'V1靶心训练与V2移动目标，提升你的精准度！',
    cat: ['classic','action', 'strategy'],
    tags: ['射击','精准','多版本'],
    src: 'games/aim-trainer/index.html',
    cover: { emoji: '🎯', bg: '#0a1628', fg: '#ff4444' },
    featured: true, rank: 4,
    addedAt: '2026-04-22',
    bestKey: 'best-aim-v2'
  },
  {
    id: 'reaction-time',
    name: '反应测试系列',
    desc: 'V1简单反应与V2选择反应，测试你的神经速度！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['反应','测试','多版本'],
    src: 'games/reaction-time/index.html',
    cover: { emoji: '⚡', bg: '#2a1440', fg: '#00ff88' },
    featured: false, rank: 2,
    addedAt: '2026-04-22',
    bestKey: 'best-reaction-v2'
  },
  {
    id: 'typing-game',
    name: '打字游戏系列',
    desc: 'V1单词模式与V2句子模式，提升打字速度！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['打字','速度','多版本'],
    src: 'games/typing-game/index.html',
    cover: { emoji: '⌨️', bg: '#143014', fg: '#44ff44' },
    featured: false, rank: 2,
    addedAt: '2026-04-22',
    bestKey: 'best-typing-v2'
  },
  // ========== 2026-04-22 新增创新游戏 ==========
  {
    id: 'orbit-dodge',
    name: '轨道闪避系列',
    desc: 'V1单轨道与V2多轨道，在旋转中躲避障碍！',
    cat: ['creative','action', 'strategy', 'simulation'],
    tags: ['轨道','躲避','创新'],
    src: 'games/orbit-dodge/index.html',
    cover: { emoji: '🔄', bg: '#1a1a30', fg: '#ff00aa' },
    featured: true, rank: 4,
    addedAt: '2026-04-22',
    bestKey: 'best-orbit-v2'
  },
  {
    id: 'color-drain',
    name: '颜色抽取系列',
    desc: 'V1经典消除与V2链式消除，策略性颜色游戏！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['颜色','消除','创新'],
    src: 'games/color-drain/index.html',
    cover: { emoji: '🎨', bg: '#2a1830', fg: '#ff6600' },
    featured: true, rank: 4,
    addedAt: '2026-04-22',
    bestKey: 'best-drain-v2'
  },
  {
    id: 'wave-rider',
    name: '波浪骑士系列',
    desc: 'V1经典滑行与V2障碍模式，驾驭波浪前进！',
    cat: ['creative','action', 'strategy', 'simulation'],
    tags: ['波浪','滑行','创新'],
    src: 'games/wave-rider/index.html',
    cover: { emoji: '🌊', bg: '#102030', fg: '#00ccff' },
    featured: true, rank: 4,
    addedAt: '2026-04-22',
    bestKey: 'best-wave-v2'
  },
  {
    id: 'hex-match',
    name: '六边形匹配系列',
    desc: 'V1旋转匹配与V2滑动匹配，旋转六边形对齐颜色！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['六边形','匹配','创新'],
    src: 'games/hex-match/index.html',
    cover: { emoji: '⬡', bg: '#182028', fg: '#ffaa00' },
    featured: false, rank: 2,
    addedAt: '2026-04-22',
    bestKey: 'best-hex-v2'
  },
  {
    id: 'pulse-catch',
    name: '脉冲捕捉系列',
    desc: 'V1单脉冲与V2多脉冲，在最佳时机点击捕捉！',
    cat: ['creative','action', 'casual', 'strategy'],
    tags: ['脉冲','时机','创新'],
    src: 'games/pulse-catch/index.html',
    cover: { emoji: '💫', bg: '#151a30', fg: '#ff00aa' },
    featured: true, rank: 4,
    addedAt: '2026-04-22',
    bestKey: 'best-pulse-v2'
  },
  // ========== 2026-04-24 新增经典游戏 ==========
  {
    id: 'doodle-jump',
    name: '涂鸦跳跃系列',
    desc: 'V1经典模式与V2道具模式，向上跳跃挑战高度！',
    cat: ['classic','action', 'casual', 'art', 'strategy', 'simulation'],
    tags: ['跳跃','反应力','多版本'],
    src: 'games/doodle-jump/index.html',
    cover: { emoji: '🦘', bg: '#1a1a2e', fg: '#fbbf24' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-doodle-jump'
  },
  {
    id: 'fruit-ninja',
    name: '水果忍者系列',
    desc: 'V1经典模式与V2街机模式，滑动切水果！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['切水果','反应力','多版本'],
    src: 'games/fruit-ninja/index.html',
    cover: { emoji: '🍉', bg: '#1a1a2e', fg: '#ef4444' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-fruit-ninja'
  },
  {
    id: 'temple-run',
    name: '神庙逃亡系列',
    desc: 'V1经典模式与V2加速模式，左右躲避障碍！',
    cat: ['classic','action', 'strategy'],
    tags: ['跑酷','躲避','多版本'],
    src: 'games/temple-run/index.html',
    cover: { emoji: '🏛️', bg: '#1a1a2e', fg: '#22c55e' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-temple-run'
  },
  {
    id: 'candy-crush',
    name: '糖果传奇系列',
    desc: 'V1经典模式与V2时间模式，交换消除糖果！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['消除','策略','多版本'],
    src: 'games/candy-crush/index.html',
    cover: { emoji: '🍬', bg: '#1a1a2e', fg: '#ec4899' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-candy-crush'
  },
  {
    id: 'angry-birds',
    name: '愤怒的小鸟系列',
    desc: 'V1经典模式与V2精准模式，弹弓击倒目标！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['物理','射击','多版本'],
    src: 'games/angry-birds/index.html',
    cover: { emoji: '🐦', bg: '#87CEEB', fg: '#fbbf24' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-angry-birds'
  },
  // ========== 2026-04-24 新增原创创新游戏 ==========
  {
    id: 'quantum-shift',
    name: '量子位移系列',
    desc: 'V1双世界与V2三世界，切换平行世界躲避障碍！',
    cat: ['creative','action', 'strategy'],
    tags: ['量子','平行世界','创新'],
    src: 'games/quantum-shift/index.html',
    cover: { emoji: '🔄', bg: '#0f172a', fg: '#a78bfa' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-quantum-shift'
  },
  {
    id: 'time-freeze',
    name: '时间冻结系列',
    desc: 'V1经典模式与V2能量限制，冻结时间规划路径！',
    cat: ['creative','action', 'strategy'],
    tags: ['时间','策略','创新'],
    src: 'games/time-freeze/index.html',
    cover: { emoji: '⏰', bg: '#0c4a6e', fg: '#38bdf8' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-time-freeze'
  },
  {
    id: 'gravity-switch',
    name: '重力切换系列',
    desc: 'V1平台模式与V2迷宫模式，切换重力方向！',
    cat: ['creative','action', 'strategy', 'simulation'],
    tags: ['重力','物理','创新'],
    src: 'games/gravity-switch/index.html',
    cover: { emoji: '🔄', bg: '#1e1b4b', fg: '#a78bfa' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-gravity-switch'
  },
  {
    id: 'laser-maze',
    name: '激光迷宫系列',
    desc: 'V1镜面反射与V2多色模式，引导激光到目标！',
    cat: ['creative','puzzle', 'art', 'strategy'],
    tags: ['激光','反射','创新'],
    src: 'games/laser-maze/index.html',
    cover: { emoji: '💡', bg: '#0a0a0a', fg: '#22c55e' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-laser-maze'
  },
  {
    id: 'particle-fusion',
    name: '粒子融合系列',
    desc: 'V1经典模式与V2连锁模式，合并粒子升级！',
    cat: ['creative','puzzle', 'art', 'strategy', 'simulation'],
    tags: ['粒子','合并','创新'],
    src: 'games/particle-fusion/index.html',
    cover: { emoji: '⚛️', bg: '#0a0a1a', fg: '#22c55e' },
    featured: true, rank: 4,
    addedAt: '2026-04-24',
    bestKey: 'best-particle-fusion'
  },
  // ========== 2026-04-26 新增经典游戏 ==========
  {
    id: 'tic-tac-toe',
    name: '井字棋系列',
    desc: 'V1双人对战与V2人机对战(AI)，经典策略游戏！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['棋类','策略','多版本'],
    src: 'games/tic-tac-toe/index.html',
    cover: { emoji: '❌', bg: '#1a2a1a', fg: '#4caf50' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-ttt-v2'
  },
  {
    id: 'hangman',
    name: '猜字游戏系列',
    desc: 'V1英文单词与V2中文成语，猜字挑战！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['猜字','文字','多版本'],
    src: 'games/hangman/index.html',
    cover: { emoji: '🔤', bg: '#2a1a2a', fg: '#e040a0' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-hangman-v2'
  },
  {
    id: 'fifteen-puzzle',
    name: '数字华容道系列',
    desc: 'V1 4×4经典与V2 5×5挑战，滑动数字归位！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['滑块','益智','多版本'],
    src: 'games/fifteen-puzzle/index.html',
    cover: { emoji: '🔢', bg: '#1a1a2e', fg: '#5c6bc0' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-puzzle-v2'
  },
  {
    id: 'maze-run',
    name: '迷宫系列',
    desc: 'V1经典迷宫与V2迷雾迷宫，找到出口！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['迷宫','探索','多版本'],
    src: 'games/maze-run/index.html',
    cover: { emoji: '🌿', bg: '#0a1a0a', fg: '#00e676' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-maze-v2'
  },
  {
    id: 'lunar-lander',
    name: '登月舱系列',
    desc: 'V1经典着陆与V2限时着陆，安全降落月球！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['物理','着陆','多版本'],
    src: 'games/lunar-lander/index.html',
    cover: { emoji: '🚀', bg: '#0a0a1a', fg: '#ffd600' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-lunar-v2'
  },
  // ========== 2026-04-26 新增创新游戏 ==========
  {
    id: 'pixel-painter',
    name: '像素画家系列',
    desc: 'V1自由绘制与V2限时挑战，创意像素画！',
    cat: ['creative','art', 'strategy'],
    tags: ['绘画','像素','创新'],
    src: 'games/pixel-painter/index.html',
    cover: { emoji: '🎨', bg: '#1a1a2e', fg: '#e040fb' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-pixel-v2'
  },
  {
    id: 'echo-radar',
    name: '回声雷达系列',
    desc: 'V1单目标与V2多目标，用回声定位目标！',
    cat: ['creative','puzzle', 'strategy'],
    tags: ['雷达','定位','创新'],
    src: 'games/echo-radar/index.html',
    cover: { emoji: '📡', bg: '#0a0a1a', fg: '#00e5ff' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-echo-v2'
  },
  {
    id: 'shield-defense',
    name: '护盾防御系列',
    desc: 'V1鼠标护盾与V2旋转护盾，保护核心！',
    cat: ['creative','action', 'strategy'],
    tags: ['护盾','防御','创新'],
    src: 'games/shield-defense/index.html',
    cover: { emoji: '🛡️', bg: '#1a0a2e', fg: '#7c4dff' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-shield-v2'
  },
  {
    id: 'sync-pulse',
    name: '同步脉冲系列',
    desc: 'V1单轨道与V2双轨道，把握节奏点击！',
    cat: ['creative','action', 'casual', 'strategy', 'simulation'],
    tags: ['节奏','反应','创新'],
    src: 'games/sync-pulse/index.html',
    cover: { emoji: '💓', bg: '#1a0a2e', fg: '#e040fb' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-sync-v2'
  },
  {
    id: 'crystal-catch',
    name: '水晶收集系列',
    desc: 'V1收集模式与V2追逐模式，收集闪耀水晶！',
    cat: ['creative','action', 'strategy'],
    tags: ['收集','躲避','创新'],
    src: 'games/crystal-catch/index.html',
    cover: { emoji: '💎', bg: '#0a1a2e', fg: '#00bcd4' },
    featured: true, rank: 4,
    addedAt: '2026-04-26',
    bestKey: 'best-crystal-v2'
  },
  // ========== 2026-04-27 新增经典游戏 ==========
  {
    id: 'checkers',
    name: '跳棋系列',
    desc: 'V1双人对战与V2人机对战，经典国际跳棋！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['棋类','策略','多版本'],
    src: 'games/checkers/index.html',
    cover: { emoji: '⚫', bg: '#2a1a1a', fg: '#c0392b' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-checkers'
  },
  {
    id: 'reversi',
    name: '黑白棋系列',
    desc: 'V1双人对战与V2人机对战，经典策略棋类！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['棋类','翻转','多版本'],
    src: 'games/reversi/index.html',
    cover: { emoji: '⚪', bg: '#1a3a1a', fg: '#2ecc71' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-reversi-v2'
  },
  {
    id: 'solitaire',
    name: '纸牌接龙',
    desc: '经典模式与拉斯维加斯模式，经典纸牌游戏！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['纸牌','策略','多版本'],
    src: 'games/solitaire/index.html',
    cover: { emoji: '🃏', bg: '#0d6e3f', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-solitaire'
  },
  {
    id: 'galaga',
    name: 'Galaga射击系列',
    desc: 'V1经典模式与V2极速模式，经典街机射击！',
    cat: ['classic','action', 'strategy'],
    tags: ['射击','街机','多版本'],
    src: 'games/galaga/index.html',
    cover: { emoji: '🐝', bg: '#0a0a2e', fg: '#00ffcc' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-galaga'
  },
  {
    id: 'bomberman',
    name: '炸弹人系列',
    desc: 'V1经典模式与V2道具模式，放置炸弹消灭敌人！',
    cat: ['classic','action', 'casual', 'strategy'],
    tags: ['炸弹','策略','多版本'],
    src: 'games/bomberman/index.html',
    cover: { emoji: '💣', bg: '#1a1a1a', fg: '#ff6600' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-bomberman'
  },
  // ========== 2026-04-27 新增创新游戏 ==========
  {
    id: 'tower-defense',
    name: '塔防系列',
    desc: 'V1经典模式与V2Boss模式，建造塔楼防守阵地！',
    cat: ['creative','strategy'],
    tags: ['塔防','策略','创新'],
    src: 'games/tower-defense/index.html',
    cover: { emoji: '🏰', bg: '#1a2a1a', fg: '#44aa44' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-tower-defense'
  },
  {
    id: 'portal-maze',
    name: '传送门迷宫系列',
    desc: 'V1单人模式与V2双人模式，穿越传送门通关！',
    cat: ['creative','puzzle', 'strategy'],
    tags: ['迷宫','传送门','创新'],
    src: 'games/portal-maze/index.html',
    cover: { emoji: '🌀', bg: '#0a0a2a', fg: '#ff44aa' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-portal-maze'
  },
  {
    id: 'space-fold',
    name: '时空折叠系列',
    desc: 'V1单维折叠与V2多维穿越，原创空间解谜！',
    cat: ['creative','action', 'strategy'],
    tags: ['空间','传送','创新'],
    src: 'games/space-fold/index.html',
    cover: { emoji: '🌌', bg: '#050510', fg: '#a855f7' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-space-fold-v1'
  },
  {
    id: 'orbit-merge',
    name: '轨道融合系列',
    desc: 'V1轨道模式与V2自由模式，合并星球进化！',
    cat: ['creative','puzzle', 'strategy', 'simulation'],
    tags: ['合并','星球','创新'],
    src: 'games/orbit-merge/index.html',
    cover: { emoji: '🪐', bg: '#050510', fg: '#8855ff' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-orbit-merge'
  },
  {
    id: 'pixel-farm',
    name: '像素农场系列',
    desc: 'V1自由农场与V2经营模式，种植收获赚钱！',
    cat: ['creative','puzzle', 'art', 'strategy'],
    tags: ['种植','经营','创新'],
    src: 'games/pixel-farm/index.html',
    cover: { emoji: '🌾', bg: '#3e2723', fg: '#4caf50' },
    featured: true, rank: 4,
    addedAt: '2026-04-27',
    bestKey: 'best-pixel-farm-v1'
  },
  // ========== 2026-05-16 新增经典游戏 ==========
  {
    id: 'hanoi',
    name: '汉诺塔系列',
    desc: 'V1经典模式与V2计时挑战，移动圆盘到目标柱子！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['益智','逻辑','多版本'],
    src: 'games/hanoi/index.html',
    cover: { emoji: '🏔️', bg: '#1a1a2e', fg: '#4fc3f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-hanoi'
  },
  {
    id: 'rps',
    name: '猜拳大师系列',
    desc: 'V1经典模式三局两胜与V2连胜模式，挑战最高连胜！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['猜拳','策略','多版本'],
    src: 'games/rps/index.html',
    cover: { emoji: '✊', bg: '#0d1117', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-rps-v2'
  },
  {
    id: 'mastermind',
    name: '密码破译系列',
    desc: 'V1简单模式4颜色8尝试与V2困难模式5颜色10尝试！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['推理','逻辑','多版本'],
    src: 'games/mastermind/index.html',
    cover: { emoji: '🔐', bg: '#16213e', fg: '#e94560' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-mastermind-v2'
  },
  {
    id: 'pool',
    name: '台球大师系列',
    desc: 'V1经典6球与V2多球10球，体验台球乐趣！',
    cat: ['classic','action', 'casual', 'strategy', 'simulation'],
    tags: ['台球','物理','多版本'],
    src: 'games/pool/index.html',
    cover: { emoji: '🎱', bg: '#0a3324', fg: '#22c55e' },
    featured: false, rank: 2,
    addedAt: '2026-05-16',
    bestKey: 'best-pool'
  },
  {
    id: 'simon-says',
    name: 'Simon记忆系列',
    desc: 'V1经典记忆与V2逆向记忆，考验你的记忆力！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['记忆','序列','多版本'],
    src: 'games/simon-says/index.html',
    cover: { emoji: '🧠', bg: '#111111', fg: '#9c27b0' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-simon-v2'
  },
  // ========== 2026-05-16 新增创新游戏 ==========
  {
    id: 'color-switch',
    name: '色彩穿梭系列',
    desc: 'V1经典匹配与V2极速挑战，快速匹配颜色与文字！',
    cat: ['creative','puzzle', 'casual', 'art', 'strategy', 'simulation'],
    tags: ['颜色','反应力','创新'],
    src: 'games/color-switch/index.html',
    cover: { emoji: '🌈', bg: '#000000', fg: '#ff0' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-color-switch'
  },
  {
    id: 'light-chase',
    name: '光影猎手系列',
    desc: 'V1追逐模式与V2幽灵模式，捕捉若隐若现的光影！',
    cat: ['creative','action', 'art', 'strategy'],
    tags: ['追逐','光影','创新'],
    src: 'games/light-chase/index.html',
    cover: { emoji: '💡', bg: '#0a0a0a', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-light-chase'
  },
  {
    id: 'gravity-pinball',
    name: '重力弹球系列',
    desc: 'V1标准重力向下与V2重力反转，操控弹球击碎砖块！',
    cat: ['creative','action', 'strategy', 'simulation'],
    tags: ['重力','弹球','创新'],
    src: 'games/gravity-pinball/index.html',
    cover: { emoji: '🔽', bg: '#1a0a2e', fg: '#00e5ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-gravity-pinball'
  },
  {
    id: 'word-blocks',
    name: '文字堆叠系列',
    desc: 'V1经典拼写与V2限时挑战，在压力下拼写更多单词！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['文字','拼写','创新'],
    src: 'games/word-blocks/index.html',
    cover: { emoji: '📝', bg: '#1a1a2e', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-word-blocks'
  },
  {
    id: 'memory-matrix',
    name: '记忆矩阵系列',
    desc: 'V1标准3×3与V2复杂4×4，记住目标位置并点击！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['记忆','矩阵','创新'],
    src: 'games/memory-matrix/index.html',
    cover: { emoji: '🗂️', bg: '#0f172a', fg: '#a78bfa' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-memory-matrix'
  },
  // ========== 2026-05-16 新增经典游戏 ==========
  {
    id: 'breakout-escape',
    name: '逃脱打砖块系列',
    desc: 'V1经典模式与V2逃脱模式(球速更快)，经典弹球进化！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['弹球','逃脱','多版本'],
    src: 'games/breakout-escape/index.html',
    cover: { emoji: '🔵', bg: '#0a0a1a', fg: '#ff6b6b' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-breakout-escape'
  },
  {
    id: 'balloon-pop',
    name: '气球大作战系列',
    desc: 'V1经典模式与V2连锁模式，发射弓箭击破气球！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['气球','射箭','多版本'],
    src: 'games/balloon-pop/index.html',
    cover: { emoji: '🎈', bg: '#0d1b2a', fg: '#ffd93d' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-balloon-pop'
  },
  {
    id: 'helicopter-2',
    name: '直升机突击系列',
    desc: 'V1经典模式与V2燃料限制模式，驾驶直升机穿越山洞！',
    cat: ['classic','action', 'strategy'],
    tags: ['飞行','射击','多版本'],
    src: 'games/helicopter-2/index.html',
    cover: { emoji: '🚁', bg: '#0a1628', fg: '#4fc3f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-helicopter-2'
  },
  {
    id: 'jigsaw-puzzle',
    name: '滑动拼图系列',
    desc: 'V1 3×3经典与V2 4×4挑战，滑动数字归位！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['滑块','益智','多版本'],
    src: 'games/jigsaw-puzzle/index.html',
    cover: { emoji: '🧩', bg: '#1a1a2e', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-jigsaw-puzzle'
  },
  {
    id: 'mahjong-tiles',
    name: '麻将配对系列',
    desc: 'V1标准4×4与V2挑战6×4，经典麻将牌配对！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['麻将','配对','多版本'],
    src: 'games/mahjong-tiles/index.html',
    cover: { emoji: '🀄', bg: '#1a3a2e', fg: '#ffd700' },
    featured: false, rank: 2,
    addedAt: '2026-05-16',
    bestKey: 'best-mahjong-tiles'
  },
  // ========== 2026-05-16 新增原创创新游戏 ==========
  {
    id: 'void-surge',
    name: '虚空涌动系列',
    desc: 'V1经典模式与V2混沌模式，点击射击消灭虚空实体！',
    cat: ['creative','action', 'casual', 'strategy'],
    tags: ['虚空','射击','创新'],
    src: 'games/void-surge/index.html',
    cover: { emoji: '🌀', bg: '#050510', fg: '#a855f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-void-surge'
  },
  {
    id: 'plasma-field',
    name: '等离子场系列',
    desc: 'V1经典模式与V2连锁模式，点击生成脉冲环消灭目标！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['脉冲','连锁','创新'],
    src: 'games/plasma-field/index.html',
    cover: { emoji: '⚡', bg: '#0a0a0a', fg: '#00ffcc' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-plasma-field'
  },
  {
    id: 'void-runner',
    name: '虚空奔跑者系列',
    desc: 'V1传送门模式与V2相位模式，穿越虚空障碍奔跑！',
    cat: ['creative','action', 'strategy'],
    tags: ['跑酷','虚空','创新'],
    src: 'games/void-runner/index.html',
    cover: { emoji: '🏃', bg: '#050510', fg: '#ff00aa' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-void-runner'
  },
  {
    id: 'phase-shift-2',
    name: '相位偏移系列',
    desc: 'V1双相位与V2三相位，切换相位穿越障碍！',
    cat: ['creative','action', 'strategy'],
    tags: ['相位','穿越','创新'],
    src: 'games/phase-shift-2/index.html',
    cover: { emoji: '🔮', bg: '#0a0a1a', fg: '#22c55e' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-phase-shift-2'
  },
  {
    id: 'wave-collapse',
    name: '波函数坍缩系列',
    desc: 'V1经典3×3与V2量子5×5，量子力学主题解谜！',
    cat: ['creative','puzzle', 'strategy', 'simulation'],
    tags: ['量子','坍缩','创新'],
    src: 'games/wave-collapse/index.html',
    cover: { emoji: '🔬', bg: '#0f172a', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-16',
    bestKey: 'best-wave-collapse'
  },
  // ========== 2026-05-17 新增经典游戏 ==========
  {
    id: 'lights-out',
    name: '灭灯游戏系列',
    desc: 'V1 3×3简单与V2 4×4困难，点击翻转相邻灯状态！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['逻辑','翻转','多版本'],
    src: 'games/lights-out/index.html',
    cover: { emoji: '💡', bg: '#0a0a1a', fg: '#00ffcc' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-lo-v2'
  },
  {
    id: 'stacker',
    name: '堆叠大师系列',
    desc: 'V1经典模式与V2极速模式，精准对齐上层方块！',
    cat: ['classic','action', 'strategy'],
    tags: ['堆叠','精准','多版本'],
    src: 'games/stacker/index.html',
    cover: { emoji: '🏗️', bg: '#1a0a0a', fg: '#ff6b6b' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-stacker-v2'
  },
  {
    id: 'marble-pinball',
    name: '弹珠台系列',
    desc: 'V1单球经典与V2三球挑战，操控挡板弹球得分！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['弹球','物理','多版本'],
    src: 'games/marble-pinball/index.html',
    cover: { emoji: '🎱', bg: '#0a0a1a', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-pinball-v2'
  },
  {
    id: 'air-hockey-2',
    name: '空气曲棍球系列',
    desc: 'V1双人对战与V2人机对战，体验街机冰球乐趣！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['曲棍球','对战','多版本'],
    src: 'games/air-hockey-2/index.html',
    cover: { emoji: '🏒', bg: '#0a1520', fg: '#00e5ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-airhockey2'
  },
  {
    id: 'blackjack-21',
    name: '21点系列',
    desc: 'V1经典模式与V2计时挑战（60秒），比电脑赢更多局！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['扑克','策略','多版本'],
    src: 'games/blackjack-21/index.html',
    cover: { emoji: '🃏', bg: '#0d1a0d', fg: '#22c55e' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-blackjack-v2'
  },
  // ========== 2026-05-17 新增原创创新游戏 ==========
  {
    id: 'neon-grid',
    name: '霓虹网格系列',
    desc: 'V1经典模式与V2混沌模式，收集光点躲避敌人！',
    cat: ['creative','action', 'art', 'strategy'],
    tags: ['霓虹','网格','创新'],
    src: 'games/neon-grid/index.html',
    cover: { emoji: '🌆', bg: '#000000', fg: '#0ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-neon-grid-v2'
  },
  {
    id: 'gravity-ball',
    name: '引力弹球系列',
    desc: 'V1引力吸引标准与V2黑洞吞噬，操控球拍应对特殊球路！',
    cat: ['creative','action', 'strategy', 'simulation'],
    tags: ['引力','黑洞','创新'],
    src: 'games/gravity-ball/index.html',
    cover: { emoji: '🌀', bg: '#0a0015', fg: '#a855f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-gravity-ball-v2'
  },
  {
    id: 'color-flood',
    name: '颜色洪流系列',
    desc: 'V1经典挑战与V2极速60秒，连通变色消灭全部格子！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['颜色','连通','创新'],
    src: 'games/color-flood/index.html',
    cover: { emoji: '🌊', bg: '#0a0a1a', fg: '#fbbf24' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-color-flood-v2'
  },
  {
    id: 'pulse-defense',
    name: '脉冲塔防系列',
    desc: 'V1经典波次防守与V2无尽挑战，放置炮塔消灭入侵者！',
    cat: ['creative','strategy', 'casual', 'simulation'],
    tags: ['塔防','脉冲','创新'],
    src: 'games/pulse-defense/index.html',
    cover: { emoji: '🛡️', bg: '#0a0a1a', fg: '#f97316' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-pulse-defense-v2'
  },
  {
    id: 'space-rift',
    name: '时空裂隙系列',
    desc: 'V1传送门穿梭与V2相位穿越，原创建空跑酷！',
    cat: ['creative','action', 'strategy'],
    tags: ['传送','相位','创新'],
    src: 'games/space-rift/index.html',
    cover: { emoji: '🌀', bg: '#050510', fg: '#667eea' },
    featured: true, rank: 4,
    addedAt: '2026-05-17',
    bestKey: 'best-space-rift-v2'
  },

  // ========== 2026-05-18 新增经典游戏 ==========
  {
    id: 'submarine-battle',
    name: '潜艇大战',
    desc: 'V1经典模式与V2深海狂潮，操控潜艇击沉敌舰！',
    cat: ['classic','action'],
    tags: ['射击','潜艇','多版本'],
    src: 'games/submarine-battle/index.html',
    cover: { emoji: '🚤', bg: '#071020', fg: '#4fc3f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-submarine-battle'
  },
  {
    id: 'monkey-archer',
    name: '猴子射箭',
    desc: 'V1经典模式与V2靶王挑战，弹弓发射弓箭击中目标！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['射箭','物理','多版本'],
    src: 'games/monkey-archer/index.html',
    cover: { emoji: '🏹', bg: '#1a2e0a', fg: '#a0d060' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-monkey-archer'
  },
  {
    id: 'penguin-slide',
    name: '企鹅滑冰',
    desc: 'V1冰上计时与V2障碍冲刺，企鹅冰面收集鱼儿！',
    cat: ['classic','action'],
    tags: ['滑冰','收集','多版本'],
    src: 'games/penguin-slide/index.html',
    cover: { emoji: '🐧', bg: '#1a3a5c', fg: '#aaddff' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-penguin-slide'
  },
  {
    id: 'pirate-cannon',
    name: '海盗船炮战',
    desc: 'V1经典模式与V2疯狂连射，大炮发射注意风力！',
    cat: ['classic','action', 'simulation'],
    tags: ['大炮','物理','多版本'],
    src: 'games/pirate-cannon/index.html',
    cover: { emoji: '🏴‍☠️', bg: '#0a2040', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-pirate-cannon'
  },
  {
    id: 'joust',
    name: '骑士比武',
    desc: 'V1双人对战与V2人机对战，骑枪比武谁与争锋！',
    cat: ['classic','action'],
    tags: ['骑士','对战','多版本'],
    src: 'games/joust/index.html',
    cover: { emoji: '⚔️', bg: '#1a0a00', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-joust-v2'
  },
  // ========== 2026-05-18 新增原创创新游戏 ==========
  {
    id: 'void-merge',
    name: '虚空合并',
    desc: 'V1单向融合与V2双向引力，虚空2048变体！',
    cat: ['creative','puzzle', 'casual', 'simulation'],
    tags: ['合并','虚空','创新'],
    src: 'games/void-merge/index.html',
    cover: { emoji: '🌀', bg: '#050510', fg: '#a78bfa' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-void-merge'
  },
  {
    id: 'phase-chain',
    name: '相位链式',
    desc: 'V1经典相位与V2混沌相位，点击连锁相同颜色！',
    cat: ['creative','puzzle', 'casual'],
    tags: ['连锁','相位','创新'],
    src: 'games/phase-chain/index.html',
    cover: { emoji: '🔮', bg: '#0a0a20', fg: '#00e5ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-phase-chain'
  },
  {
    id: 'pulse-bridge',
    name: '脉冲桥梁',
    desc: 'V1搭建桥梁与V2无尽模式，跟随脉冲节奏搭桥！',
    cat: ['creative','action'],
    tags: ['脉冲','搭桥','创新'],
    src: 'games/pulse-bridge/index.html',
    cover: { emoji: '💓', bg: '#0a0a0a', fg: '#00ffcc' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-pulse-bridge'
  },
  {
    id: 'orbit-climb',
    name: '轨道攀升',
    desc: 'V1经典攀升与V2多轨道，点击切换轨道攀升！',
    cat: ['creative','action', 'casual', 'simulation'],
    tags: ['轨道','攀升','创新'],
    src: 'games/orbit-climb/index.html',
    cover: { emoji: '🪐', bg: '#050510', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-orbit-climb'
  },
  {
    id: 'color-trap',
    name: '颜色陷阱',
    desc: 'V1经典陷阱与V2极速模式，颜色Stroop测试！',
    cat: ['creative','puzzle', 'simulation'],
    tags: ['颜色','反应','创新'],
    src: 'games/color-trap/index.html',
    cover: { emoji: '🎨', bg: '#1a1a2e', fg: '#fff' },
    featured: true, rank: 4,
    addedAt: '2026-05-18',
    bestKey: 'best-color-trap'
  },
  // ========== 2026-05-19 新增经典游戏 ==========
  {
    id: 'sokoban',
    name: '推箱子系列',
    desc: 'V1经典5关与V2机关4关，经典益智推箱子！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['推箱','益智','多版本'],
    src: 'games/sokoban/index.html',
    cover: { emoji: '🧩', bg: '#1a1a2e', fg: '#e6a23c' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-sokoban-v1'
  },
  {
    id: '24points',
    name: '24点系列',
    desc: 'V1经典四则运算与V2计时挑战，用四张牌算24！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['数学','计算','多版本'],
    src: 'games/24points/index.html',
    cover: { emoji: '🧮', bg: '#0f172a', fg: '#fbbf24' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-24points'
  },
  {
    id: 'spot-difference',
    name: '找不同系列',
    desc: 'V1简单5处与V2困难8处，找到图片中的所有不同！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['观察','找茬','多版本'],
    src: 'games/spot-difference/index.html',
    cover: { emoji: '🔍', bg: '#1a1a2e', fg: '#e94560' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-spot-v2'
  },
  {
    id: 'huarong',
    name: '华容道系列',
    desc: 'V1曹操居中与V2 5×5挑战，滑动方块释放曹操！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['滑块','益智','多版本'],
    src: 'games/huarong/index.html',
    cover: { emoji: '🏯', bg: '#1a1a2e', fg: '#e94560' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-huarong-v1'
  },
  {
    id: 'link-puzzle',
    name: '连连看系列',
    desc: 'V1简单4×4与V2困难6×6，连接相同图案消除！',
    cat: ['classic','puzzle', 'casual', 'art', 'strategy'],
    tags: ['配对','消除','多版本'],
    src: 'games/link-puzzle/index.html',
    cover: { emoji: '🔗', bg: '#0f172a', fg: '#e94560' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-link-puzzle-v1'
  },
  // ========== 2026-05-19 新增原创创新游戏 ==========
  {
    id: 'magnetic-bubble',
    name: '磁力泡泡系列',
    desc: 'V1吸引模式与V2排斥模式，点击生成泡泡体验磁力！',
    cat: ['creative','action', 'casual', 'strategy', 'simulation'],
    tags: ['磁力','物理','创新'],
    src: 'games/magnetic-bubble/index.html',
    cover: { emoji: '🧲', bg: '#0a0a1a', fg: '#ff6b6b' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-magnetic-bubble'
  },
  {
    id: 'wave-match',
    name: '波浪消消乐系列',
    desc: 'V1单向波浪与V2双向波浪，点击生成方块用波浪消除！',
    cat: ['creative','puzzle', 'casual', 'strategy', 'simulation'],
    tags: ['波浪','消除','创新'],
    src: 'games/wave-match/index.html',
    cover: { emoji: '🌊', bg: '#0a0a1a', fg: '#4ecdc4' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-wave-match'
  },
  {
    id: 'number-push',
    name: '数字推推乐系列',
    desc: 'V1经典4×4与V2障碍5×5，点击推数字碰撞合并到2048！',
    cat: ['creative','puzzle', 'casual', 'strategy', 'simulation'],
    tags: ['合并','2048','创新'],
    src: 'games/number-push/index.html',
    cover: { emoji: '🔢', bg: '#0f172a', fg: '#fbbf24' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-num-push-v1'
  },
  {
    id: 'particle-bubbles',
    name: '粒子泡泡系列',
    desc: 'V1经典粒子与V2连锁粒子，粒子泡泡物理模拟！',
    cat: ['creative','action', 'art', 'strategy', 'simulation'],
    tags: ['粒子','物理','创新'],
    src: 'games/particle-bubbles/index.html',
    cover: { emoji: '✨', bg: '#050510', fg: '#a855f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-particle-bubbles'
  },
  {
    id: 'color-beat',
    name: '色彩节拍系列',
    desc: 'V1单色节拍与V2双色节拍，跟随节奏点击得分！',
    cat: ['creative','action', 'casual', 'art', 'strategy'],
    tags: ['节奏','音乐','创新'],
    src: 'games/color-beat/index.html',
    cover: { emoji: '🎵', bg: '#0a0a1a', fg: '#22d3ee' },
    featured: true, rank: 4,
    addedAt: '2026-05-19',
    bestKey: 'best-color-beat'
  },
  // ========== 2026-05-20 新增经典游戏 ==========
  {
    id: 'nim-game',
    name: '尼姆博弈系列',
    desc: 'V1经典模式与V2多堆模式，经典数学博弈游戏！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['数学','博弈','多版本'],
    src: 'games/nim-game/index.html',
    cover: { emoji: '🎲', bg: '#0a1628', fg: '#f59e0b' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-nim-v1'
  },
  {
    id: 'word-search',
    name: '单词搜索系列',
    desc: 'V1简单6×6与V2困难8×8，找出所有隐藏单词！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['单词','搜索','多版本'],
    src: 'games/word-search/index.html',
    cover: { emoji: '🔤', bg: '#0a1628', fg: '#22c55e' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-word-search-v1'
  },
  {
    id: 'peg-solitaire',
    name: '孔明棋系列',
    desc: 'V1经典十字阵与V2计时挑战，跳到只剩最后一颗！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['跳棋','益智','多版本'],
    src: 'games/peg-solitaire/index.html',
    cover: { emoji: '🔮', bg: '#0a1628', fg: '#3b82f6' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-peg-solitaire-v1'
  },
  {
    id: 'yahtzee',
    name: '快艇骰子系列',
    desc: 'V1经典模式与V2限时模式，掷出最佳组合！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['骰子','组合','多版本'],
    src: 'games/yahtzee/index.html',
    cover: { emoji: '🎲', bg: '#0a1628', fg: '#fbbf24' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-yahtzee-v1'
  },
  {
    id: 'set-card',
    name: 'SET图形匹配系列',
    desc: 'V1经典模式与V2极速模式，找出3张匹配卡！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['图形','匹配','多版本'],
    src: 'games/set-card/index.html',
    cover: { emoji: '🃏', bg: '#0a1628', fg: '#ef4444' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-set-card-v1'
  },
  // ========== 2026-05-20 新增创新游戏 ==========
  {
    id: 'swirl-dodge',
    name: '漩涡闪避系列',
    desc: 'V1单漩涡模式与V2双漩涡模式，在旋转中生存！',
    cat: ['creative','action', 'strategy', 'simulation'],
    tags: ['躲避','反应','创新'],
    src: 'games/swirl-dodge/index.html',
    cover: { emoji: '🌀', bg: '#0a0a1a', fg: '#ff00aa' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-swirl-dodge-v1'
  },
  {
    id: 'echo-locate',
    name: '回声定位系列',
    desc: 'V1单目标模式与V2多目标模式，用声波定位目标！',
    cat: ['creative','puzzle', 'strategy', 'simulation'],
    tags: ['声波','定位','创新'],
    src: 'games/echo-locate/index.html',
    cover: { emoji: '📡', bg: '#0a1628', fg: '#00e5ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-echo-locate-v1'
  },
  {
    id: 'morph-grid',
    name: '形态网格系列',
    desc: 'V1经典模式与V2连锁模式，点击格子变换形态消除！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['网格','消除','创新'],
    src: 'games/morph-grid/index.html',
    cover: { emoji: '🔲', bg: '#0a1628', fg: '#8b5cf6' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-morph-grid-v1'
  },
  {
    id: 'rift-jump',
    name: '裂隙跳跃系列',
    desc: 'V1经典模式与V2加速模式，穿越裂隙空间！',
    cat: ['creative','action', 'strategy'],
    tags: ['跳跃','跑酷','创新'],
    src: 'games/rift-jump/index.html',
    cover: { emoji: '🌀', bg: '#050510', fg: '#7c3aed' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-rift-jump-v1'
  },
  {
    id: 'phantom-path',
    name: '幻影路径系列',
    desc: 'V1经典模式与V2多重幻影，记住光点闪烁的路径！',
    cat: ['creative','puzzle', 'casual', 'art', 'strategy'],
    tags: ['记忆','路径','创新'],
    src: 'games/phantom-path/index.html',
    cover: { emoji: '👻', bg: '#0a0a1a', fg: '#22c55e' },
    featured: true, rank: 4,
    addedAt: '2026-05-20',
    bestKey: 'best-phantom-path-v1'
  },
  // ========== 2026-05-26 新增经典游戏 ==========
  {
    id: 'darts',
    name: '飞镖系列',
    desc: 'V1经典301与V2自由投掷，点击瞄准投掷飞镖！',
    cat: ['classic','action', 'casual', 'strategy'],
    tags: ['飞镖','精准','多版本'],
    src: 'games/darts/index.html',
    cover: { emoji: '🎯', bg: '#1a0a0a', fg: '#ff4444' },
    featured: true, rank: 4,
    addedAt: '2026-05-26',
    bestKey: 'best-darts-v1'
  },
  {
    id: 'pachinko',
    name: '弹珠机系列',
    desc: 'V1经典模式与V2多通道，弹珠下落弹跳得分！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['弹珠','物理','多版本'],
    src: 'games/pachinko/index.html',
    cover: { emoji: '🎪', bg: '#0a1a2e', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-26',
    bestKey: 'best-pachinko-v1'
  },
  {
    id: 'bowling',
    name: '保龄球系列',
    desc: 'V1经典10帧与V2极速5帧，滑动投球全中！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['保龄球','体育','多版本'],
    src: 'games/bowling/index.html',
    cover: { emoji: '🎳', bg: '#1a1a2e', fg: '#3b82f6' },
    featured: true, rank: 4,
    addedAt: '2026-05-26',
    bestKey: 'best-bowling-v1'
  },
  {
    id: 'boggle',
    name: '字母方块系列',
    desc: 'V1 3×3与V2 4×4，从字母格中找出单词！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['单词','字母','多版本'],
    src: 'games/boggle/index.html',
    cover: { emoji: '🔤', bg: '#1a2e1a', fg: '#22c55e' },
    featured: false, rank: 2,
    addedAt: '2026-05-26',
    bestKey: 'best-boggle-v1'
  },
  {
    id: 'shell-game',
    name: '三杯猜球系列',
    desc: 'V1经典3杯与V2困难5杯，记住球的位置！',
    cat: ['classic','puzzle', 'casual', 'strategy', 'simulation'],
    tags: ['记忆','猜球','多版本'],
    src: 'games/shell-game/index.html',
    cover: { emoji: '🥤', bg: '#2e1a0a', fg: '#ffa500' },
    featured: true, rank: 4,
    addedAt: '2026-05-26',
    bestKey: 'best-shell-v1'
  },
  // ========== 2026-05-26 新增创新游戏 ==========
  {
    id: 'pixel-life',
    name: '像素生命系列',
    desc: 'V1生命游戏与V2领地模式，细胞自动体进化！',
    cat: ['creative','puzzle', 'art', 'strategy', 'simulation'],
    tags: ['生命游戏','细胞','创新'],
    src: 'games/pixel-life/index.html',
    cover: { emoji: '🧬', bg: '#0a1a0a', fg: '#4ade80' },
    featured: true, rank: 4,
    addedAt: '2026-05-26',
    bestKey: 'best-pixel-life-v1'
  },
  {
    id: 'sand-fall',
    name: '沙粒下落系列',
    desc: 'V1自由模式与V2挑战模式，沙粒物理堆积模拟！',
    cat: ['creative','simulation', 'strategy'],
    tags: ['沙粒','物理','创新'],
    src: 'games/sand-fall/index.html',
    cover: { emoji: '🏖️', bg: '#2e2a1a', fg: '#fbbf24' },
    featured: true, rank: 4,
    addedAt: '2026-05-26',
    bestKey: 'best-sand-v1'
  },
  {
    id: 'prism-split',
    name: '棱镜分光系列',
    desc: 'V1单色分光与V2多色分光，用棱镜引导光线！',
    cat: ['creative','puzzle', 'art', 'strategy'],
    tags: ['光线','棱镜','创新'],
    src: 'games/prism-split/index.html',
    cover: { emoji: '🔺', bg: '#0a0a2e', fg: '#a78bfa' },
    featured: true, rank: 4,
    addedAt: '2026-05-26',
    bestKey: 'best-prism-v1'
  },
  {
    id: 'dna-match',
    name: '碱基配对系列',
    desc: 'V1经典配对与V2限时配对，匹配ATCG碱基对！',
    cat: ['creative','puzzle', 'casual', 'strategy'],
    tags: ['DNA','碱基','创新'],
    src: 'games/dna-match/index.html',
    cover: { emoji: '🧬', bg: '#0a2e1a', fg: '#34d399' },
    featured: false, rank: 2,
    addedAt: '2026-05-26',
    bestKey: 'best-dna-v1'
  },
  {
    id: 'wind-drift',
    name: '风力漂流系列',
    desc: 'V1单风向与V2变风向，操控叶片随风飘行！',
    cat: ['creative','action', 'strategy'],
    tags: ['风力','漂流','创新'],
    src: 'games/wind-drift/index.html',
    cover: { emoji: '🍃', bg: '#1a2e2e', fg: '#67e8f9' },
    featured: true, rank: 4,
    addedAt: '2026-05-26',
    bestKey: 'best-wind-v1'
  },
  // ========== 2026-05-27 新增经典游戏 ==========
  {
    id: 'roulette',
    name: '轮盘系列',
    desc: 'V1经典301模式与V2极速轮盘，感受赌场风情！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['轮盘','赌博','休闲'],
    src: 'games/roulette/index.html',
    cover: { emoji: '🎰', bg: '#1a0a2e', fg: '#FFD700' },
    featured: true, rank: 4,
    addedAt: '2026-05-27',
    bestKey: 'best-roulette-v1'
  },
  {
    id: 'dominoes',
    name: '多米诺系列',
    desc: 'V1经典对战与V2连锁冲刺，感受骨牌魅力！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['多米诺','策略','休闲'],
    src: 'games/dominoes/index.html',
    cover: { emoji: '🁢', bg: '#1a3a2e', fg: '#3ee58c' },
    featured: true, rank: 4,
    addedAt: '2026-05-27',
    bestKey: 'best-dominoes-v1'
  },
  {
    id: 'slot-machine',
    name: '老虎机系列',
    desc: 'V1经典3轴与V2钻石5轴，转动好运赢取大奖！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['老虎机','赌博','休闲'],
    src: 'games/slot-machine/index.html',
    cover: { emoji: '🎰', bg: '#1a0030', fg: '#FFD700' },
    featured: true, rank: 4,
    addedAt: '2026-05-27',
    bestKey: 'best-slot-v1'
  },
  {
    id: 'crossword',
    name: '填字系列',
    desc: 'V1经典填字与V2极速模式，挑战你的词汇量！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['填字','词汇','休闲'],
    src: 'games/crossword/index.html',
    cover: { emoji: '✏️', bg: '#1a2a1a', fg: '#22C55E' },
    featured: false, rank: 2,
    addedAt: '2026-05-27',
    bestKey: 'best-crossword-v1'
  },
  {
    id: 'labyrinth',
    name: '迷宫探索系列',
    desc: 'V1经典迷宫与V2迷雾模式，探索未知路径！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['迷宫','探索','创新'],
    src: 'games/labyrinth/index.html',
    cover: { emoji: '🗺️', bg: '#1a1a3a', fg: '#3cd0ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-27',
    bestKey: 'best-labyrinth-v1'
  },
  // ========== 2026-05-31 新增经典游戏 ==========
  {
    id: 'tic-tac-relay',
    name: '井字棋接力系列',
    desc: 'V1经典接力每3步翻转1子与V2极速混乱每2步翻转，策略突变！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['井字棋','接力','多版本'],
    src: 'games/tic-tac-relay/index.html',
    cover: { emoji: '🏁', bg: '#1a1a2e', fg: '#ff6b6b' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-tic-tac-relay'
  },
  {
    id: 'memory-sequence',
    name: '记忆序列系列',
    desc: 'V1经典4×4网格与V2极速扩展网格，复现闪烁序列！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['记忆','序列','多版本'],
    src: 'games/memory-sequence/index.html',
    cover: { emoji: '🧩', bg: '#0f172a', fg: '#a78bfa' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-memory-sequence'
  },
  {
    id: 'rps-battle',
    name: '猜拳大战系列',
    desc: 'V1经典HP对战与V2连击必杀模式，猜拳进化版！',
    cat: ['classic','action', 'casual', 'strategy'],
    tags: ['猜拳','对战','多版本'],
    src: 'games/rps-battle/index.html',
    cover: { emoji: '✊', bg: '#0d1117', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-rps-battle'
  },
  {
    id: 'crossy-road',
    name: '过马路系列',
    desc: 'V1经典3命模式与V2极速60秒限时，穿越车流河流！',
    cat: ['classic','action', 'strategy'],
    tags: ['过马路','躲避','多版本'],
    src: 'games/crossy-road/index.html',
    cover: { emoji: '🐔', bg: '#1a3a1a', fg: '#22c55e' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-crossy-road'
  },
  {
    id: 'mini-golf',
    name: '迷你高尔夫系列',
    desc: 'V1经典9洞与V2一杆挑战随机布局，精准击球！',
    cat: ['classic','action', 'casual', 'art', 'strategy', 'simulation'],
    tags: ['高尔夫','物理','多版本'],
    src: 'games/mini-golf/index.html',
    cover: { emoji: '⛳', bg: '#0a2e1a', fg: '#4ade80' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-mini-golf'
  },
  // ========== 2026-05-31 新增创新游戏 ==========
  {
    id: 'gravity-writer',
    name: '引力写字系列',
    desc: 'V1临摹模式与V2自由模式，放置引力点让球画出轨迹！',
    cat: ['creative','puzzle', 'art', 'strategy', 'simulation'],
    tags: ['引力','轨迹','创新'],
    src: 'games/gravity-writer/index.html',
    cover: { emoji: '✍️', bg: '#0c1829', fg: '#ffc857' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-gravity-writer'
  },
  {
    id: 'pulse-maze',
    name: '脉冲迷宫系列',
    desc: 'V1经典9×9与V2混沌11×11，引导脉冲穿越迷宫！',
    cat: ['creative','puzzle', 'strategy'],
    tags: ['脉冲','迷宫','创新'],
    src: 'games/pulse-maze/index.html',
    cover: { emoji: '⚡', bg: '#0a0a1a', fg: '#00ffcc' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-pulse-maze'
  },
  {
    id: 'dimension-shift-2',
    name: '维度转换系列',
    desc: 'V1双维度与V2三维度，切换维度穿越障碍！',
    cat: ['creative','action', 'strategy'],
    tags: ['维度','穿越','创新'],
    src: 'games/dimension-shift-2/index.html',
    cover: { emoji: '🌀', bg: '#050510', fg: '#a855f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-dimension-shift'
  },
  {
    id: 'electron-matrix',
    name: '电子矩阵系列',
    desc: 'V1经典捕获与V2连锁模式，鼠标引导能量场捕获电子！',
    cat: ['creative','action', 'strategy'],
    tags: ['电子','捕获','创新'],
    src: 'games/electron-matrix/index.html',
    cover: { emoji: '⬡', bg: '#0a0a0a', fg: '#39ff14' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-electron-matrix'
  },
  {
    id: 'sound-ball',
    name: '声波弹球系列',
    desc: 'V1经典声波与V2多波模式，声波脉冲推动球体消除方块！',
    cat: ['creative','action', 'casual', 'strategy', 'simulation'],
    tags: ['声波','弹球','创新'],
    src: 'games/sound-ball/index.html',
    cover: { emoji: '🔊', bg: '#0a0a1a', fg: '#3cd0ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-sound-ball'
  },
  // ========== 2026-05-27 新增创新游戏 ==========
  {
    id: 'gravity-painter',
    name: '引力画师系列',
    desc: 'V1单引力与V2多引力模式，用物理轨迹创作艺术！',
    cat: ['creative','puzzle', 'art', 'strategy', 'simulation'],
    tags: ['引力','物理','创新'],
    src: 'games/gravity-painter/index.html',
    cover: { emoji: '🎨', bg: '#0c1829', fg: '#ffc857' },
    featured: true, rank: 4,
    addedAt: '2026-05-27',
    bestKey: 'best-gravity-painter-v1'
  },
  {
    id: 'spectrum-shift',
    name: '光谱漂移系列',
    desc: 'V1色彩匹配与V2链式反应，在光谱中寻找规律！',
    cat: ['creative','action', 'casual', 'art', 'strategy', 'simulation'],
    tags: ['光谱','颜色','创新'],
    src: 'games/spectrum-shift/index.html',
    cover: { emoji: '🌈', bg: '#0c1a2e', fg: '#ff00aa' },
    featured: true, rank: 4,
    addedAt: '2026-05-27',
    bestKey: 'best-spectrum-v1'
  },
  {
    id: 'neural-link',
    name: '神经链接系列',
    desc: 'V1网络构建与V2脉冲传递，构建你的神经网络！',
    cat: ['creative','puzzle', 'strategy'],
    tags: ['神经网络','连线','创新'],
    src: 'games/neural-link/index.html',
    cover: { emoji: '🧠', bg: '#0a0a1a', fg: '#3cd0ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-27',
    bestKey: 'best-neural-v1'
  },
  {
    id: 'chrono-split',
    name: '时空分裂系列',
    desc: 'V1时间膨胀与V2双线时空，探索时间与空间的奥秘！',
    cat: ['creative','puzzle', 'strategy'],
    tags: ['时间','空间','创新'],
    src: 'games/chrono-split/index.html',
    cover: { emoji: '⏳', bg: '#0a1a1a', fg: '#00ff88' },
    featured: true, rank: 4,
    addedAt: '2026-05-27',
    bestKey: 'best-chrono-v1'
  },
  {
    id: 'mosaic-puzzle',
    name: '马赛克拼图系列',
    desc: 'V1旋转消除与V2图案匹配，创作你的马赛克艺术！',
    cat: ['creative','puzzle', 'casual', 'art', 'strategy'],
    tags: ['六边形','拼图','创新'],
    src: 'games/mosaic-puzzle/index.html',
    cover: { emoji: '🟫', bg: '#1a1a0a', fg: '#ffa500' },
    featured: false, rank: 2,
    addedAt: '2026-05-27',
    bestKey: 'best-mosaic-v1'
  },
  // ========== 2026-05-31 第二批新增经典游戏 ==========
  {
    id: 'minesweeper-rush',
    name: '扫雷竞速系列',
    desc: 'V1限时60秒与V2无尽模式，快速标记地雷！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['扫雷','竞速','多版本'],
    src: 'games/minesweeper-rush/index.html',
    cover: { emoji: '💣', bg: '#1a1a2e', fg: '#e94560' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-minesweeper-rush'
  },
  {
    id: 'klondike',
    name: '纸牌接龙经典系列',
    desc: 'V1经典一次翻牌与V2困难三次翻牌，经典纸牌！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['接龙','纸牌','多版本'],
    src: 'games/klondike/index.html',
    cover: { emoji: '🃏', bg: '#0d3b0d', fg: '#ffd700' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-klondike'
  },
  {
    id: 'battleship-2',
    name: '海战棋系列',
    desc: 'V1经典5舰与V2快节奏3舰，推理对手位置！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['战舰','推理','多版本'],
    src: 'games/battleship-2/index.html',
    cover: { emoji: '🚢', bg: '#071020', fg: '#4fc3f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-battleship-v2'
  },
  {
    id: 'conway-life',
    name: '生命游戏系列',
    desc: 'V1经典观赏模式与V2挑战模式，细胞自动机演化！',
    cat: ['classic','puzzle', 'strategy', 'simulation'],
    tags: ['生命','演化','多版本'],
    src: 'games/conway-life/index.html',
    cover: { emoji: '🧬', bg: '#0a1a0a', fg: '#4ade80' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-conway-life'
  },
  {
    id: 'pipe-mania',
    name: '接水管系列',
    desc: 'V1经典限时60秒与V2无尽模式，旋转管道接通水路！',
    cat: ['classic','puzzle', 'strategy'],
    tags: ['水管','旋转','多版本'],
    src: 'games/pipe-mania/index.html',
    cover: { emoji: '🔧', bg: '#1a1a0a', fg: '#e6a23c' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-pipe-mania'
  },
  // ========== 2026-05-31 第二批新增创新游戏 ==========
  {
    id: 'gravity-pool',
    name: '引力台球系列',
    desc: 'V1单星引力与V2双星引力，黑洞扭曲球路击球入洞！',
    cat: ['creative','action', 'casual', 'strategy', 'simulation'],
    tags: ['引力','台球','创新'],
    src: 'games/gravity-pool/index.html',
    cover: { emoji: '🌀', bg: '#0a0a1a', fg: '#a78bfa' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-gravity-pool'
  },
  {
    id: 'chromatic-tower',
    name: '色彩之塔系列',
    desc: 'V1堆叠匹配与V2融合消除，相同颜色融合升级！',
    cat: ['creative','puzzle', 'casual', 'art', 'strategy'],
    tags: ['堆叠','颜色','创新'],
    src: 'games/chromatic-tower/index.html',
    cover: { emoji: '🗼', bg: '#0a0a1a', fg: '#ff6b6b' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-chromatic-tower'
  },
  {
    id: 'echo-maze-2',
    name: '回声迷宫系列',
    desc: 'V1单频探测与V2多频探测，声波探路找出口！',
    cat: ['creative','puzzle', 'strategy', 'simulation'],
    tags: ['声波','迷宫','创新'],
    src: 'games/echo-maze-2/index.html',
    cover: { emoji: '🌀', bg: '#050510', fg: '#00e5ff' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-echo-maze-2'
  },
  {
    id: 'temporal-dash-2',
    name: '时序冲刺系列',
    desc: 'V1时间回溯(按R倒退)与V2预知模式(按P看未来)，穿越障碍！',
    cat: ['creative','action', 'strategy'],
    tags: ['时间','回溯','创新'],
    src: 'games/temporal-dash-2/index.html',
    cover: { emoji: '⏳', bg: '#0a1a1a', fg: '#00ff88' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-temporal-dash-2'
  },
  {
    id: 'fractal-match',
    name: '分形匹配系列',
    desc: 'V1经典4×4配对与V2生成5×4配对，分形图案记忆挑战！',
    cat: ['creative','puzzle', 'casual', 'art', 'strategy'],
    tags: ['分形','配对','创新'],
    src: 'games/fractal-match/index.html',
    cover: { emoji: '🧩', bg: '#0a0a1a', fg: '#a855f7' },
    featured: true, rank: 4,
    addedAt: '2026-05-31',
    bestKey: 'best-fractal-match'
  },
  // ========== 2026-06-04 新增经典游戏 ==========
  {
    id: 'ferris-wheel',
    name: '摩天轮系列',
    desc: 'V1经典模式与V2极速模式，精准停靠赢得高分！',
    cat: ['classic','action', 'strategy'],
    tags: ['时机','精准','多版本'],
    src: 'games/ferris-wheel/index.html',
    cover: { emoji: '🎡', bg: '#1a1a3e', fg: '#ffc857' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-ferris-wheel'
  },
  {
    id: 'plinko',
    name: '弹珠下落系列',
    desc: 'V1经典模式与V2多球模式，弹珠弹跳赢取高分！',
    cat: ['classic','action', 'strategy', 'simulation'],
    tags: ['弹珠','物理','多版本'],
    src: 'games/plinko/index.html',
    cover: { emoji: '🎰', bg: '#0a1628', fg: '#ffd700' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-plinko'
  },
  {
    id: 'type-rush',
    name: '打字冲刺系列',
    desc: 'V1英文单词与V2中文成语，打字消灭下落文字！',
    cat: ['classic','puzzle', 'casual', 'strategy', 'simulation'],
    tags: ['打字','反应力','多版本'],
    src: 'games/type-rush/index.html',
    cover: { emoji: '⌨️', bg: '#0d1a0d', fg: '#44ff44' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-type-rush'
  },
  {
    id: 'number-memory',
    name: '数字记忆系列',
    desc: 'V1数字记忆与V2序列记忆，挑战你的记忆极限！',
    cat: ['classic','puzzle', 'casual', 'strategy'],
    tags: ['记忆','数字','多版本'],
    src: 'games/number-memory/index.html',
    cover: { emoji: '🧠', bg: '#0f172a', fg: '#a78bfa' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-number-memory'
  },
  {
    id: 'reactor',
    name: '反应堆系列',
    desc: 'V1经典模式与V2连锁模式，点击消灭能量球！',
    cat: ['classic','action', 'casual', 'strategy', 'simulation'],
    tags: ['反应','点击','多版本'],
    src: 'games/reactor/index.html',
    cover: { emoji: '⚡', bg: '#1a0a2e', fg: '#00e5ff' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-reactor'
  },
  // ========== 2026-06-04 新增创新游戏 ==========
  {
    id: 'gravity-garden',
    name: '引力花园系列',
    desc: 'V1种植模式与V2风暴模式，用引力培育花朵！',
    cat: ['creative','puzzle', 'art', 'strategy', 'simulation'],
    tags: ['引力','物理','创新'],
    src: 'games/gravity-garden/index.html',
    cover: { emoji: '🌸', bg: '#0a1a0a', fg: '#f472b6' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-gravity-garden'
  },
  {
    id: 'sonic-puzzle',
    name: '声波拼图系列',
    desc: 'V1频率匹配与V2混音挑战，用声波解谜！',
    cat: ['creative','puzzle', 'casual', 'strategy', 'simulation'],
    tags: ['声波','频率','创新'],
    src: 'games/sonic-puzzle/index.html',
    cover: { emoji: '🔊', bg: '#0a0a1a', fg: '#3cd0ff' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-sonic-puzzle'
  },
  {
    id: 'dim-fold',
    name: '维度折叠系列',
    desc: 'V1折叠解谜与V2混沌模式，折叠空间通关！',
    cat: ['creative','puzzle', 'strategy'],
    tags: ['折叠','空间','创新'],
    src: 'games/dim-fold/index.html',
    cover: { emoji: '📐', bg: '#0a0a2e', fg: '#a78bfa' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-dim-fold'
  },
  {
    id: 'particle-choir',
    name: '粒子合唱系列',
    desc: 'V1和谐模式与V2混乱模式，操控粒子歌唱！',
    cat: ['creative','action', 'art', 'strategy', 'simulation'],
    tags: ['粒子','引导','创新'],
    src: 'games/particle-choir/index.html',
    cover: { emoji: '🎵', bg: '#0a0a1a', fg: '#ff4081' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-particle-choir'
  },
  {
    id: 'mirror-world',
    name: '镜面世界系列',
    desc: 'V1对称模式与V2非对称模式，镜面中穿越！',
    cat: ['creative','action', 'art', 'strategy'],
    tags: ['镜像','对称','创新'],
    src: 'games/mirror-world/index.html',
    cover: { emoji: '🪞', bg: '#0a0a1a', fg: '#38bdf8' },
    featured: true, rank: 5,
    addedAt: '2026-06-04',
    bestKey: 'best-mirror-world'
  },
  {
    "id": "air-hockey",
    "name": "空气曲棍球系列",
    "desc": "空气曲棍球系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/air-hockey/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-air-hockey"
  },
  {
    "id": "ant-crush",
    "name": "蚂蚁消灭 - Ant Crusher",
    "desc": "蚂蚁消灭 - Ant Crusher · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/ant-crush/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-ant-crush"
  },
  {
    "id": "arkanoid",
    "name": "太空打砖块",
    "desc": "太空打砖块 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/arkanoid/index.html",
    "cover": {
      "emoji": "🚀",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-arkanoid"
  },
  {
    "id": "asteroids-escape",
    "name": "小行星突围",
    "desc": "小行星突围 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/asteroids-escape/index.html",
    "cover": {
      "emoji": "☄️",
      "bg": "#FFEDD5",
      "fg": "#EA580C"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-asteroids-escape"
  },
  {
    "id": "balloon-shoot",
    "name": "射气球",
    "desc": "射气球 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/balloon-shoot/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-balloon-shoot"
  },
  {
    "id": "battleship",
    "name": "海战棋系列",
    "desc": "海战棋系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/battleship/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-battleship"
  },
  {
    "id": "berzerk",
    "name": "Berzerk 机器人迷宫",
    "desc": "Berzerk 机器人迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/berzerk/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-berzerk"
  },
  {
    "id": "billiards",
    "name": "台球击球",
    "desc": "台球击球 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual"
    ],
    "tags": [
      "休闲",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/billiards/index.html",
    "cover": {
      "emoji": "🎱",
      "bg": "#DCFCE7",
      "fg": "#15803D"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-billiards"
  },
  {
    "id": "bingo",
    "name": "宾果转盘",
    "desc": "宾果转盘 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual"
    ],
    "tags": [
      "休闲",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/bingo/index.html",
    "cover": {
      "emoji": "🎯",
      "bg": "#DCFCE7",
      "fg": "#15803D"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-bingo"
  },
  {
    "id": "breakout",
    "name": "Breakout 打砖块",
    "desc": "Breakout 打砖块 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/breakout/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-breakout"
  },
  {
    "id": "breakout-3d",
    "name": "3D打砖块系列",
    "desc": "3D打砖块系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/breakout-3d/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-breakout-3d"
  },
  {
    "id": "breakout-simple",
    "name": "打砖块 精简版",
    "desc": "打砖块 精简版 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/breakout-simple/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-breakout-simple"
  },
  {
    "id": "bubble-shooter",
    "name": "泡泡龙系列",
    "desc": "泡泡龙系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/bubble-shooter/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-bubble-shooter"
  },
  {
    "id": "card-war",
    "name": "纸牌战争系列",
    "desc": "纸牌战争系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/card-war/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-card-war"
  },
  {
    "id": "cell-split",
    "name": "分裂细胞系列",
    "desc": "分裂细胞系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/cell-split/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-cell-split"
  },
  {
    "id": "centipede",
    "name": "蜈蚣射击系列",
    "desc": "蜈蚣射击系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/centipede/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-centipede"
  },
  {
    "id": "chromatic-shift",
    "name": "色彩位移",
    "desc": "色彩位移 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/chromatic-shift/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-chromatic-shift"
  },
  {
    "id": "claw-machine",
    "name": "抓娃娃机",
    "desc": "抓娃娃机 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/claw-machine/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-claw-machine"
  },
  {
    "id": "coin-flip",
    "name": "硬币翻转",
    "desc": "硬币翻转 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/coin-flip/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-coin-flip"
  },
  {
    "id": "columns",
    "name": "消消乐系列",
    "desc": "消消乐系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/columns/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-columns"
  },
  {
    "id": "concentration",
    "name": "记忆翻牌",
    "desc": "记忆翻牌 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/concentration/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-concentration"
  },
  {
    "id": "constellation",
    "name": "星座连线",
    "desc": "星座连线 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/constellation/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#FCE7F3",
      "fg": "#DB2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-constellation"
  },
  {
    "id": "data-stream",
    "name": "数据流系列",
    "desc": "数据流系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/data-stream/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-data-stream"
  },
  {
    "id": "defender",
    "name": "地球保卫战系列",
    "desc": "地球保卫战系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/defender/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-defender"
  },
  {
    "id": "dimension-shift",
    "name": "维度切换系列",
    "desc": "维度切换系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/dimension-shift/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-dimension-shift"
  },
  {
    "id": "dna-helix",
    "name": "DNA 螺旋",
    "desc": "DNA 螺旋 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/dna-helix/index.html",
    "cover": {
      "emoji": "🧬",
      "bg": "#FCE7F3",
      "fg": "#DB2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-dna-helix"
  },
  {
    "id": "drift-racer",
    "name": "漂移赛车系列",
    "desc": "漂移赛车系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/drift-racer/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-drift-racer"
  },
  {
    "id": "echo-chamber",
    "name": "回声室 - Echo Chamber",
    "desc": "回声室 - Echo Chamber · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/echo-chamber/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-echo-chamber"
  },
  {
    "id": "echo-mirror",
    "name": "回声镜像",
    "desc": "回声镜像 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/echo-mirror/index.html",
    "cover": {
      "emoji": "🪞",
      "bg": "#EDE9FE",
      "fg": "#7C3AED"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-echo-mirror"
  },
  {
    "id": "element-fusion",
    "name": "元素融合系列",
    "desc": "元素融合系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/element-fusion/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-element-fusion"
  },
  {
    "id": "fractal-zoom",
    "name": "分形探索系列",
    "desc": "分形探索系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/fractal-zoom/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-fractal-zoom"
  },
  {
    "id": "gravity-well",
    "name": "引力井系列",
    "desc": "引力井系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/gravity-well/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-gravity-well"
  },
  {
    "id": "helicopter",
    "name": "直升机系列",
    "desc": "直升机系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/helicopter/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-helicopter"
  },
  {
    "id": "hilo",
    "name": "高低猜牌",
    "desc": "高低猜牌 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual"
    ],
    "tags": [
      "休闲",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/hilo/index.html",
    "cover": {
      "emoji": "🃏",
      "bg": "#DCFCE7",
      "fg": "#15803D"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-hilo"
  },
  {
    "id": "ink-splash",
    "name": "墨迹飞溅",
    "desc": "墨迹飞溅 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/ink-splash/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-ink-splash"
  },
  {
    "id": "jump-rope",
    "name": "跳绳",
    "desc": "跳绳 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/jump-rope/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-jump-rope"
  },
  {
    "id": "magnetic-ball",
    "name": "磁力球",
    "desc": "磁力球 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/magnetic-ball/index.html",
    "cover": {
      "emoji": "🧲",
      "bg": "#FCE7F3",
      "fg": "#DB2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-magnetic-ball"
  },
  {
    "id": "magnetron",
    "name": "磁力陷阱 - Magnetron",
    "desc": "磁力陷阱 - Magnetron · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/magnetron/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-magnetron"
  },
  {
    "id": "mahjong-match",
    "name": "麻将配对系列",
    "desc": "麻将配对系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/mahjong-match/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-mahjong-match"
  },
  {
    "id": "marble-shooter",
    "name": "弹珠台系列",
    "desc": "弹珠台系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/marble-shooter/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-marble-shooter"
  },
  {
    "id": "match-3",
    "name": "消消乐系列",
    "desc": "消消乐系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/match-3/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-match-3"
  },
  {
    "id": "minigolf",
    "name": "迷你高尔夫",
    "desc": "迷你高尔夫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual"
    ],
    "tags": [
      "休闲",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/minigolf/index.html",
    "cover": {
      "emoji": "⛳",
      "bg": "#DCFCE7",
      "fg": "#15803D"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-minigolf"
  },
  {
    "id": "neural-net",
    "name": "神经脉络",
    "desc": "神经脉络 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/neural-net/index.html",
    "cover": {
      "emoji": "🧠",
      "bg": "#FCE7F3",
      "fg": "#DB2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-neural-net"
  },
  {
    "id": "phase-portal",
    "name": "相位传送门",
    "desc": "相位传送门 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/phase-portal/index.html",
    "cover": {
      "emoji": "🌀",
      "bg": "#FFEDD5",
      "fg": "#EA580C"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-phase-portal"
  },
  {
    "id": "phase-shift",
    "name": "相位偏移系列",
    "desc": "相位偏移系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/phase-shift/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-phase-shift"
  },
  {
    "id": "pixel-constellation",
    "name": "像素星座 - Pixel Constellation",
    "desc": "像素星座 - Pixel Constellation · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/pixel-constellation/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-pixel-constellation"
  },
  {
    "id": "pixel-ecology",
    "name": "像素生态系列",
    "desc": "像素生态系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/pixel-ecology/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-pixel-ecology"
  },
  {
    "id": "pool-game",
    "name": "桌球挑战",
    "desc": "桌球挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual"
    ],
    "tags": [
      "休闲",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/pool-game/index.html",
    "cover": {
      "emoji": "🎱",
      "bg": "#DCFCE7",
      "fg": "#15803D"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-pool-game"
  },
  {
    "id": "qbert",
    "name": "Q*bert 跳跃",
    "desc": "Q*bert 跳跃 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/qbert/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-qbert"
  },
  {
    "id": "qix",
    "name": "Qix 画线占地",
    "desc": "Qix 画线占地 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/qix/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-qix"
  },
  {
    "id": "quantum-garden",
    "name": "量子花园",
    "desc": "量子花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/quantum-garden/index.html",
    "cover": {
      "emoji": "🌱",
      "bg": "#EDE9FE",
      "fg": "#7C3AED"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-quantum-garden"
  },
  {
    "id": "quantum-jump",
    "name": "量子跳跃系列",
    "desc": "量子跳跃系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/quantum-jump/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-quantum-jump"
  },
  {
    "id": "rhythm-collector",
    "name": "节拍收集 Rhythm Collector",
    "desc": "节拍收集 Rhythm Collector · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/rhythm-collector/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-rhythm-collector"
  },
  {
    "id": "shadow-path",
    "name": "暗影之路",
    "desc": "暗影之路 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/shadow-path/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-shadow-path"
  },
  {
    "id": "signal-decoder",
    "name": "信号解码系列",
    "desc": "信号解码系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/signal-decoder/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-signal-decoder"
  },
  {
    "id": "sliding-puzzle",
    "name": "华容道系列",
    "desc": "华容道系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/sliding-puzzle/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-sliding-puzzle"
  },
  {
    "id": "slots",
    "name": "幸运老虎机",
    "desc": "幸运老虎机 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual"
    ],
    "tags": [
      "休闲",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/slots/index.html",
    "cover": {
      "emoji": "🎰",
      "bg": "#DCFCE7",
      "fg": "#15803D"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-slots"
  },
  {
    "id": "sound-wave",
    "name": "音波冲浪系列",
    "desc": "音波冲浪系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/sound-wave/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-sound-wave"
  },
  {
    "id": "sound-wave-v2",
    "name": "声波操控系列",
    "desc": "声波操控系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/sound-wave-v2/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-sound-wave-v2"
  },
  {
    "id": "space-shooter",
    "name": "太空射击",
    "desc": "太空射击 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/space-shooter/index.html",
    "cover": {
      "emoji": "👾",
      "bg": "#FFEDD5",
      "fg": "#EA580C"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-space-shooter"
  },
  {
    "id": "spectrum",
    "name": "光谱采样",
    "desc": "光谱采样 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/spectrum/index.html",
    "cover": {
      "emoji": "🌈",
      "bg": "#F1F5F9",
      "fg": "#475569"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-spectrum"
  },
  {
    "id": "spiral-escape",
    "name": "螺旋逃生系列",
    "desc": "螺旋逃生系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/spiral-escape/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-spiral-escape"
  },
  {
    "id": "switch-cascade",
    "name": "开关瀑布 - Switch Cascade",
    "desc": "开关瀑布 - Switch Cascade · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/switch-cascade/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-switch-cascade"
  },
  {
    "id": "temporal-dash",
    "name": "时空冲刺",
    "desc": "时空冲刺 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/temporal-dash/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#FFEDD5",
      "fg": "#EA580C"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-temporal-dash"
  },
  {
    "id": "tether-ball",
    "name": "系绳球系列",
    "desc": "系绳球系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/tether-ball/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-tether-ball"
  },
  {
    "id": "time-split",
    "name": "时间分裂系列",
    "desc": "时间分裂系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/time-split/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-time-split"
  },
  {
    "id": "tron",
    "name": "光速对战系列",
    "desc": "光速对战系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/tron/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-tron"
  },
  {
    "id": "virus-sim",
    "name": "病毒模拟系列",
    "desc": "病毒模拟系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/virus-sim/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-virus-sim"
  },
  {
    "id": "void-path",
    "name": "虚空轨迹",
    "desc": "虚空轨迹 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/void-path/index.html",
    "cover": {
      "emoji": "🕳️",
      "bg": "#FFEDD5",
      "fg": "#EA580C"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-void-path"
  },
  {
    "id": "void-pong",
    "name": "虚空乒乓 Void Pong",
    "desc": "虚空乒乓 Void Pong · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/void-pong/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-void-pong"
  },
  {
    "id": "vortex-spin",
    "name": "漩涡旋转系列",
    "desc": "漩涡旋转系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/vortex-spin/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-vortex-spin"
  },
  {
    "id": "whack-mole",
    "name": "打地鼠系列",
    "desc": "打地鼠系列 · 纯静态小游戏，打开即玩。",
    "cat": [
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立版本"
    ],
    "src": "games/whack-mole/index.html",
    "cover": {
      "emoji": "🎮",
      "bg": "#E0E7FF",
      "fg": "#4F46E5"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-whack-mole"
  },
  {
    "id": "art-1",
    "name": "像素花园",
    "desc": "像素花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-1/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-1"
  },
  {
    "id": "art-2",
    "name": "霓虹花园",
    "desc": "霓虹花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-2/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-2"
  },
  {
    "id": "art-3",
    "name": "光谱花园",
    "desc": "光谱花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-3/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-3"
  },
  {
    "id": "art-4",
    "name": "墨迹花园",
    "desc": "墨迹花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-4/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-4"
  },
  {
    "id": "art-5",
    "name": "渐变花园",
    "desc": "渐变花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-5/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-5"
  },
  {
    "id": "art-6",
    "name": "镜像花园",
    "desc": "镜像花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-6/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-6"
  },
  {
    "id": "art-7",
    "name": "分形花园",
    "desc": "分形花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-7/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-7"
  },
  {
    "id": "art-8",
    "name": "星尘花园",
    "desc": "星尘花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-8/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-8"
  },
  {
    "id": "art-9",
    "name": "潮汐花园",
    "desc": "潮汐花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-9/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-9"
  },
  {
    "id": "art-10",
    "name": "回声花园",
    "desc": "回声花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-10/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-10"
  },
  {
    "id": "art-11",
    "name": "棱镜花园",
    "desc": "棱镜花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-11/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-11"
  },
  {
    "id": "art-12",
    "name": "萤火花园",
    "desc": "萤火花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-12/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-12"
  },
  {
    "id": "art-13",
    "name": "涟漪花园",
    "desc": "涟漪花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-13/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-13"
  },
  {
    "id": "art-14",
    "name": "雾影花园",
    "desc": "雾影花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-14/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-14"
  },
  {
    "id": "art-15",
    "name": "琉璃花园",
    "desc": "琉璃花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-15/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-15"
  },
  {
    "id": "art-16",
    "name": "极光花园",
    "desc": "极光花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-16/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-16"
  },
  {
    "id": "art-17",
    "name": "幻彩花园",
    "desc": "幻彩花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-17/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-17"
  },
  {
    "id": "art-18",
    "name": "笔触花园",
    "desc": "笔触花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-18/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-18"
  },
  {
    "id": "art-19",
    "name": "流光花园",
    "desc": "流光花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-19/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-19"
  },
  {
    "id": "art-20",
    "name": "碎影花园",
    "desc": "碎影花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-20/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-20"
  },
  {
    "id": "art-21",
    "name": "像素迷宫",
    "desc": "像素迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-21/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-21"
  },
  {
    "id": "art-22",
    "name": "霓虹迷宫",
    "desc": "霓虹迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-22/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-22"
  },
  {
    "id": "art-23",
    "name": "光谱迷宫",
    "desc": "光谱迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-23/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-23"
  },
  {
    "id": "art-24",
    "name": "墨迹迷宫",
    "desc": "墨迹迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-24/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-24"
  },
  {
    "id": "art-25",
    "name": "渐变迷宫",
    "desc": "渐变迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-25/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-25"
  },
  {
    "id": "art-26",
    "name": "镜像迷宫",
    "desc": "镜像迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-26/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-26"
  },
  {
    "id": "art-27",
    "name": "分形迷宫",
    "desc": "分形迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-27/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-27"
  },
  {
    "id": "art-28",
    "name": "星尘迷宫",
    "desc": "星尘迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-28/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-28"
  },
  {
    "id": "art-29",
    "name": "潮汐迷宫",
    "desc": "潮汐迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-29/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-29"
  },
  {
    "id": "art-30",
    "name": "回声迷宫",
    "desc": "回声迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-30/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-30"
  },
  {
    "id": "art-31",
    "name": "棱镜迷宫",
    "desc": "棱镜迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-31/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-31"
  },
  {
    "id": "art-32",
    "name": "萤火迷宫",
    "desc": "萤火迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-32/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-32"
  },
  {
    "id": "art-33",
    "name": "涟漪迷宫",
    "desc": "涟漪迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-33/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-33"
  },
  {
    "id": "art-34",
    "name": "雾影迷宫",
    "desc": "雾影迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-34/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-34"
  },
  {
    "id": "art-35",
    "name": "琉璃迷宫",
    "desc": "琉璃迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-35/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-35"
  },
  {
    "id": "art-36",
    "name": "极光迷宫",
    "desc": "极光迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-36/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-36"
  },
  {
    "id": "art-37",
    "name": "幻彩迷宫",
    "desc": "幻彩迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-37/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-37"
  },
  {
    "id": "art-38",
    "name": "笔触迷宫",
    "desc": "笔触迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-38/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-38"
  },
  {
    "id": "art-39",
    "name": "流光迷宫",
    "desc": "流光迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-39/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-39"
  },
  {
    "id": "art-40",
    "name": "碎影迷宫",
    "desc": "碎影迷宫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-40/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-40"
  },
  {
    "id": "art-41",
    "name": "像素矩阵",
    "desc": "像素矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-41/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-41"
  },
  {
    "id": "art-42",
    "name": "霓虹矩阵",
    "desc": "霓虹矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-42/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-42"
  },
  {
    "id": "art-43",
    "name": "光谱矩阵",
    "desc": "光谱矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-43/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-43"
  },
  {
    "id": "art-44",
    "name": "墨迹矩阵",
    "desc": "墨迹矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-44/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-44"
  },
  {
    "id": "art-45",
    "name": "渐变矩阵",
    "desc": "渐变矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-45/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-45"
  },
  {
    "id": "art-46",
    "name": "镜像矩阵",
    "desc": "镜像矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-46/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-46"
  },
  {
    "id": "art-47",
    "name": "分形矩阵",
    "desc": "分形矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-47/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-47"
  },
  {
    "id": "art-48",
    "name": "星尘矩阵",
    "desc": "星尘矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-48/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-48"
  },
  {
    "id": "art-49",
    "name": "潮汐矩阵",
    "desc": "潮汐矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-49/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-49"
  },
  {
    "id": "art-50",
    "name": "回声矩阵",
    "desc": "回声矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-50/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-50"
  },
  {
    "id": "art-51",
    "name": "棱镜矩阵",
    "desc": "棱镜矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-51/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-51"
  },
  {
    "id": "art-52",
    "name": "萤火矩阵",
    "desc": "萤火矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-52/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-52"
  },
  {
    "id": "art-53",
    "name": "涟漪矩阵",
    "desc": "涟漪矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-53/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-53"
  },
  {
    "id": "art-54",
    "name": "雾影矩阵",
    "desc": "雾影矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-54/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-54"
  },
  {
    "id": "art-55",
    "name": "琉璃矩阵",
    "desc": "琉璃矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-55/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-55"
  },
  {
    "id": "art-56",
    "name": "极光矩阵",
    "desc": "极光矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-56/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-56"
  },
  {
    "id": "art-57",
    "name": "幻彩矩阵",
    "desc": "幻彩矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-57/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-57"
  },
  {
    "id": "art-58",
    "name": "笔触矩阵",
    "desc": "笔触矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-58/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-58"
  },
  {
    "id": "art-59",
    "name": "流光矩阵",
    "desc": "流光矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-59/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-59"
  },
  {
    "id": "art-60",
    "name": "碎影矩阵",
    "desc": "碎影矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-60/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-60"
  },
  {
    "id": "art-61",
    "name": "像素回廊",
    "desc": "像素回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-61/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-61"
  },
  {
    "id": "art-62",
    "name": "霓虹回廊",
    "desc": "霓虹回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-62/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-62"
  },
  {
    "id": "art-63",
    "name": "光谱回廊",
    "desc": "光谱回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-63/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-63"
  },
  {
    "id": "art-64",
    "name": "墨迹回廊",
    "desc": "墨迹回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-64/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-64"
  },
  {
    "id": "art-65",
    "name": "渐变回廊",
    "desc": "渐变回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-65/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-65"
  },
  {
    "id": "art-66",
    "name": "镜像回廊",
    "desc": "镜像回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-66/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-66"
  },
  {
    "id": "art-67",
    "name": "分形回廊",
    "desc": "分形回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-67/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-67"
  },
  {
    "id": "art-68",
    "name": "星尘回廊",
    "desc": "星尘回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-68/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-68"
  },
  {
    "id": "art-69",
    "name": "潮汐回廊",
    "desc": "潮汐回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-69/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-69"
  },
  {
    "id": "art-70",
    "name": "回声回廊",
    "desc": "回声回廊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/art-70/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-art-70"
  },
  {
    "id": "simulation-1",
    "name": "粒子花园",
    "desc": "粒子花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-1/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-1"
  },
  {
    "id": "simulation-2",
    "name": "沙粒花园",
    "desc": "沙粒花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-2/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-2"
  },
  {
    "id": "simulation-3",
    "name": "生态花园",
    "desc": "生态花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-3/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-3"
  },
  {
    "id": "simulation-4",
    "name": "星轨花园",
    "desc": "星轨花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-4/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-4"
  },
  {
    "id": "simulation-5",
    "name": "天气花园",
    "desc": "天气花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-5/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-5"
  },
  {
    "id": "simulation-6",
    "name": "流体花园",
    "desc": "流体花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-6/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-6"
  },
  {
    "id": "simulation-7",
    "name": "细胞花园",
    "desc": "细胞花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-7/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-7"
  },
  {
    "id": "simulation-8",
    "name": "磁场花园",
    "desc": "磁场花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-8/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-8"
  },
  {
    "id": "simulation-9",
    "name": "引力花园",
    "desc": "引力花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-9/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-9"
  },
  {
    "id": "simulation-10",
    "name": "物理花园",
    "desc": "物理花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-10/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-10"
  },
  {
    "id": "simulation-11",
    "name": "弹跳花园",
    "desc": "弹跳花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-11/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-11"
  },
  {
    "id": "simulation-12",
    "name": "扩散花园",
    "desc": "扩散花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-12/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-12"
  },
  {
    "id": "simulation-13",
    "name": "碰撞花园",
    "desc": "碰撞花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-13/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-13"
  },
  {
    "id": "simulation-14",
    "name": "重力花园",
    "desc": "重力花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-14/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-14"
  },
  {
    "id": "simulation-15",
    "name": "波浪花园",
    "desc": "波浪花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-15/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-15"
  },
  {
    "id": "simulation-16",
    "name": "轨迹花园",
    "desc": "轨迹花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-16/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-16"
  },
  {
    "id": "simulation-17",
    "name": "能量花园",
    "desc": "能量花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-17/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-17"
  },
  {
    "id": "simulation-18",
    "name": "生长花园",
    "desc": "生长花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-18/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-18"
  },
  {
    "id": "simulation-19",
    "name": "循环花园",
    "desc": "循环花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-19/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-19"
  },
  {
    "id": "simulation-20",
    "name": "汽泡花园",
    "desc": "汽泡花园 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-20/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-20"
  },
  {
    "id": "simulation-21",
    "name": "粒子矩阵",
    "desc": "粒子矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-21/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-21"
  },
  {
    "id": "simulation-22",
    "name": "沙粒矩阵",
    "desc": "沙粒矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-22/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-22"
  },
  {
    "id": "simulation-23",
    "name": "生态矩阵",
    "desc": "生态矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-23/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-23"
  },
  {
    "id": "simulation-24",
    "name": "星轨矩阵",
    "desc": "星轨矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-24/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-24"
  },
  {
    "id": "simulation-25",
    "name": "天气矩阵",
    "desc": "天气矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-25/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-25"
  },
  {
    "id": "simulation-26",
    "name": "流体矩阵",
    "desc": "流体矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-26/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-26"
  },
  {
    "id": "simulation-27",
    "name": "细胞矩阵",
    "desc": "细胞矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-27/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-27"
  },
  {
    "id": "simulation-28",
    "name": "磁场矩阵",
    "desc": "磁场矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-28/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-28"
  },
  {
    "id": "simulation-29",
    "name": "引力矩阵",
    "desc": "引力矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-29/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-29"
  },
  {
    "id": "simulation-30",
    "name": "物理矩阵",
    "desc": "物理矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-30/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-30"
  },
  {
    "id": "simulation-31",
    "name": "弹跳矩阵",
    "desc": "弹跳矩阵 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/simulation-31/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-simulation-31"
  },
  {
    "id": "casual-1",
    "name": "翻牌记忆",
    "desc": "翻牌记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-1/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-1"
  },
  {
    "id": "casual-2",
    "name": "骰子记忆",
    "desc": "骰子记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-2/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-2"
  },
  {
    "id": "casual-3",
    "name": "色彩记忆",
    "desc": "色彩记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-3/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-3"
  },
  {
    "id": "casual-4",
    "name": "转盘记忆",
    "desc": "转盘记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-4/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-4"
  },
  {
    "id": "casual-5",
    "name": "抛币记忆",
    "desc": "抛币记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-5/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-5"
  },
  {
    "id": "casual-6",
    "name": "找茬记忆",
    "desc": "找茬记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-6/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-6"
  },
  {
    "id": "casual-7",
    "name": "记忆记忆",
    "desc": "记忆记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-7/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-7"
  },
  {
    "id": "casual-8",
    "name": "配对记忆",
    "desc": "配对记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-8/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-8"
  },
  {
    "id": "casual-9",
    "name": "消消记忆",
    "desc": "消消记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-9/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-9"
  },
  {
    "id": "casual-10",
    "name": "接球记忆",
    "desc": "接球记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-10/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-10"
  },
  {
    "id": "casual-11",
    "name": "猜数记忆",
    "desc": "猜数记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-11/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-11"
  },
  {
    "id": "casual-12",
    "name": "轻松记忆",
    "desc": "轻松记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-12/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-12"
  },
  {
    "id": "casual-13",
    "name": "快乐记忆",
    "desc": "快乐记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-13/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-13"
  },
  {
    "id": "casual-14",
    "name": "懒人记忆",
    "desc": "懒人记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-14/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-14"
  },
  {
    "id": "casual-15",
    "name": "迷你记忆",
    "desc": "迷你记忆 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-15/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-15"
  },
  {
    "id": "casual-16",
    "name": "翻牌快猜",
    "desc": "翻牌快猜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-16/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-16"
  },
  {
    "id": "casual-17",
    "name": "骰子快猜",
    "desc": "骰子快猜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-17/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-17"
  },
  {
    "id": "casual-18",
    "name": "色彩快猜",
    "desc": "色彩快猜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-18/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-18"
  },
  {
    "id": "casual-19",
    "name": "转盘快猜",
    "desc": "转盘快猜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/casual-19/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-casual-19"
  },
  {
    "id": "action-1",
    "name": "冲刺闪避",
    "desc": "冲刺闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-1/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-1"
  },
  {
    "id": "action-2",
    "name": "闪避闪避",
    "desc": "闪避闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-2/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-2"
  },
  {
    "id": "action-3",
    "name": "弹幕闪避",
    "desc": "弹幕闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-3/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-3"
  },
  {
    "id": "action-4",
    "name": "竞速闪避",
    "desc": "竞速闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-4/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-4"
  },
  {
    "id": "action-5",
    "name": "跳跃闪避",
    "desc": "跳跃闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-5/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-5"
  },
  {
    "id": "action-6",
    "name": "追逐闪避",
    "desc": "追逐闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-6/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-6"
  },
  {
    "id": "action-7",
    "name": "跃迁闪避",
    "desc": "跃迁闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-7/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-7"
  },
  {
    "id": "action-8",
    "name": "突围闪避",
    "desc": "突围闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-8/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-8"
  },
  {
    "id": "action-9",
    "name": "疾风闪避",
    "desc": "疾风闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-9/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-9"
  },
  {
    "id": "action-10",
    "name": "闪电闪避",
    "desc": "闪电闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-10/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-10"
  },
  {
    "id": "action-11",
    "name": "烈焰闪避",
    "desc": "烈焰闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-11/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-11"
  },
  {
    "id": "action-12",
    "name": "星际闪避",
    "desc": "星际闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-12/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-12"
  },
  {
    "id": "action-13",
    "name": "极速闪避",
    "desc": "极速闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-13/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-13"
  },
  {
    "id": "action-14",
    "name": "狂奔闪避",
    "desc": "狂奔闪避 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/action-14/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-action-14"
  },
  {
    "id": "creative-1",
    "name": "画板工坊",
    "desc": "画板工坊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/creative-1/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-creative-1"
  },
  {
    "id": "creative-2",
    "name": "图案工坊",
    "desc": "图案工坊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/creative-2/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-creative-2"
  },
  {
    "id": "creative-3",
    "name": "拼贴工坊",
    "desc": "拼贴工坊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/creative-3/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-creative-3"
  },
  {
    "id": "creative-4",
    "name": "织网工坊",
    "desc": "织网工坊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/creative-4/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-creative-4"
  },
  {
    "id": "creative-5",
    "name": "万花筒工坊",
    "desc": "万花筒工坊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/creative-5/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-creative-5"
  },
  {
    "id": "creative-6",
    "name": "音符工坊",
    "desc": "音符工坊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/creative-6/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-creative-6"
  },
  {
    "id": "creative-7",
    "name": "剪纸工坊",
    "desc": "剪纸工坊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/creative-7/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-creative-7"
  },
  {
    "id": "creative-8",
    "name": "折纸工坊",
    "desc": "折纸工坊 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/creative-8/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-creative-8"
  },
  {
    "id": "x1",
    "name": "云端寻宝",
    "desc": "云端寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x1/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x1"
  },
  {
    "id": "x2",
    "name": "海底寻宝",
    "desc": "海底寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x2/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x2"
  },
  {
    "id": "x3",
    "name": "森林寻宝",
    "desc": "森林寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x3/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x3"
  },
  {
    "id": "x4",
    "name": "沙漠寻宝",
    "desc": "沙漠寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x4/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x4"
  },
  {
    "id": "x5",
    "name": "星空寻宝",
    "desc": "星空寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x5/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x5"
  },
  {
    "id": "x6",
    "name": "雪山寻宝",
    "desc": "雪山寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x6/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x6"
  },
  {
    "id": "x7",
    "name": "古城寻宝",
    "desc": "古城寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x7/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x7"
  },
  {
    "id": "x8",
    "name": "遗迹寻宝",
    "desc": "遗迹寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x8/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x8"
  },
  {
    "id": "x9",
    "name": "矿洞寻宝",
    "desc": "矿洞寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x9/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x9"
  },
  {
    "id": "x10",
    "name": "港湾寻宝",
    "desc": "港湾寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x10/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x10"
  },
  {
    "id": "x11",
    "name": "岛屿寻宝",
    "desc": "岛屿寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x11/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x11"
  },
  {
    "id": "x12",
    "name": "峡谷寻宝",
    "desc": "峡谷寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x12/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x12"
  },
  {
    "id": "x13",
    "name": "草原寻宝",
    "desc": "草原寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x13/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x13"
  },
  {
    "id": "x14",
    "name": "极地寻宝",
    "desc": "极地寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x14/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x14"
  },
  {
    "id": "x15",
    "name": "熔岩寻宝",
    "desc": "熔岩寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x15/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x15"
  },
  {
    "id": "x16",
    "name": "雨林寻宝",
    "desc": "雨林寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x16/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x16"
  },
  {
    "id": "x17",
    "name": "湖泊寻宝",
    "desc": "湖泊寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x17/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x17"
  },
  {
    "id": "x18",
    "name": "冰川寻宝",
    "desc": "冰川寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x18/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x18"
  },
  {
    "id": "x19",
    "name": "火山寻宝",
    "desc": "火山寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x19/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x19"
  },
  {
    "id": "x20",
    "name": "洞穴寻宝",
    "desc": "洞穴寻宝 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x20/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x20"
  },
  {
    "id": "x21",
    "name": "云端探险",
    "desc": "云端探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x21/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x21"
  },
  {
    "id": "x22",
    "name": "海底探险",
    "desc": "海底探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x22/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x22"
  },
  {
    "id": "x23",
    "name": "森林探险",
    "desc": "森林探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x23/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x23"
  },
  {
    "id": "x24",
    "name": "沙漠探险",
    "desc": "沙漠探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x24/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x24"
  },
  {
    "id": "x25",
    "name": "星空探险",
    "desc": "星空探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x25/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x25"
  },
  {
    "id": "x26",
    "name": "雪山探险",
    "desc": "雪山探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x26/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x26"
  },
  {
    "id": "x27",
    "name": "古城探险",
    "desc": "古城探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x27/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x27"
  },
  {
    "id": "x28",
    "name": "遗迹探险",
    "desc": "遗迹探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x28/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x28"
  },
  {
    "id": "x29",
    "name": "矿洞探险",
    "desc": "矿洞探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x29/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x29"
  },
  {
    "id": "x30",
    "name": "港湾探险",
    "desc": "港湾探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x30/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x30"
  },
  {
    "id": "x31",
    "name": "岛屿探险",
    "desc": "岛屿探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x31/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x31"
  },
  {
    "id": "x32",
    "name": "峡谷探险",
    "desc": "峡谷探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x32/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x32"
  },
  {
    "id": "x33",
    "name": "草原探险",
    "desc": "草原探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x33/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x33"
  },
  {
    "id": "x34",
    "name": "极地探险",
    "desc": "极地探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x34/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x34"
  },
  {
    "id": "x35",
    "name": "熔岩探险",
    "desc": "熔岩探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x35/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x35"
  },
  {
    "id": "x36",
    "name": "雨林探险",
    "desc": "雨林探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x36/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x36"
  },
  {
    "id": "x37",
    "name": "湖泊探险",
    "desc": "湖泊探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x37/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x37"
  },
  {
    "id": "x38",
    "name": "冰川探险",
    "desc": "冰川探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x38/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x38"
  },
  {
    "id": "x39",
    "name": "火山探险",
    "desc": "火山探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x39/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x39"
  },
  {
    "id": "x40",
    "name": "洞穴探险",
    "desc": "洞穴探险 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x40/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x40"
  },
  {
    "id": "x41",
    "name": "云端收集",
    "desc": "云端收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x41/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x41"
  },
  {
    "id": "x42",
    "name": "海底收集",
    "desc": "海底收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x42/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x42"
  },
  {
    "id": "x43",
    "name": "森林收集",
    "desc": "森林收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x43/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x43"
  },
  {
    "id": "x44",
    "name": "沙漠收集",
    "desc": "沙漠收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x44/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x44"
  },
  {
    "id": "x45",
    "name": "星空收集",
    "desc": "星空收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x45/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x45"
  },
  {
    "id": "x46",
    "name": "雪山收集",
    "desc": "雪山收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x46/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x46"
  },
  {
    "id": "x47",
    "name": "古城收集",
    "desc": "古城收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x47/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x47"
  },
  {
    "id": "x48",
    "name": "遗迹收集",
    "desc": "遗迹收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x48/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x48"
  },
  {
    "id": "x49",
    "name": "矿洞收集",
    "desc": "矿洞收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x49/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x49"
  },
  {
    "id": "x50",
    "name": "港湾收集",
    "desc": "港湾收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x50/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x50"
  },
  {
    "id": "x51",
    "name": "岛屿收集",
    "desc": "岛屿收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x51/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x51"
  },
  {
    "id": "x52",
    "name": "峡谷收集",
    "desc": "峡谷收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x52/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x52"
  },
  {
    "id": "x53",
    "name": "草原收集",
    "desc": "草原收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x53/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x53"
  },
  {
    "id": "x54",
    "name": "极地收集",
    "desc": "极地收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x54/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x54"
  },
  {
    "id": "x55",
    "name": "熔岩收集",
    "desc": "熔岩收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x55/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x55"
  },
  {
    "id": "x56",
    "name": "雨林收集",
    "desc": "雨林收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x56/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x56"
  },
  {
    "id": "x57",
    "name": "湖泊收集",
    "desc": "湖泊收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x57/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x57"
  },
  {
    "id": "x58",
    "name": "冰川收集",
    "desc": "冰川收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x58/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x58"
  },
  {
    "id": "x59",
    "name": "火山收集",
    "desc": "火山收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x59/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x59"
  },
  {
    "id": "x60",
    "name": "洞穴收集",
    "desc": "洞穴收集 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x60/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x60"
  },
  {
    "id": "x61",
    "name": "云端守卫",
    "desc": "云端守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x61/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x61"
  },
  {
    "id": "x62",
    "name": "海底守卫",
    "desc": "海底守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x62/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x62"
  },
  {
    "id": "x63",
    "name": "森林守卫",
    "desc": "森林守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x63/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x63"
  },
  {
    "id": "x64",
    "name": "沙漠守卫",
    "desc": "沙漠守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x64/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x64"
  },
  {
    "id": "x65",
    "name": "星空守卫",
    "desc": "星空守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x65/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x65"
  },
  {
    "id": "x66",
    "name": "雪山守卫",
    "desc": "雪山守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x66/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x66"
  },
  {
    "id": "x67",
    "name": "古城守卫",
    "desc": "古城守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x67/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x67"
  },
  {
    "id": "x68",
    "name": "遗迹守卫",
    "desc": "遗迹守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x68/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x68"
  },
  {
    "id": "x69",
    "name": "矿洞守卫",
    "desc": "矿洞守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x69/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x69"
  },
  {
    "id": "x70",
    "name": "港湾守卫",
    "desc": "港湾守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x70/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x70"
  },
  {
    "id": "x71",
    "name": "岛屿守卫",
    "desc": "岛屿守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x71/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x71"
  },
  {
    "id": "x72",
    "name": "峡谷守卫",
    "desc": "峡谷守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x72/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x72"
  },
  {
    "id": "x73",
    "name": "草原守卫",
    "desc": "草原守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x73/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x73"
  },
  {
    "id": "x74",
    "name": "极地守卫",
    "desc": "极地守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x74/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x74"
  },
  {
    "id": "x75",
    "name": "熔岩守卫",
    "desc": "熔岩守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x75/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x75"
  },
  {
    "id": "x76",
    "name": "雨林守卫",
    "desc": "雨林守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x76/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x76"
  },
  {
    "id": "x77",
    "name": "湖泊守卫",
    "desc": "湖泊守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x77/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x77"
  },
  {
    "id": "x78",
    "name": "冰川守卫",
    "desc": "冰川守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x78/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x78"
  },
  {
    "id": "x79",
    "name": "火山守卫",
    "desc": "火山守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x79/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x79"
  },
  {
    "id": "x80",
    "name": "洞穴守卫",
    "desc": "洞穴守卫 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x80/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x80"
  },
  {
    "id": "x81",
    "name": "云端解谜",
    "desc": "云端解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x81/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x81"
  },
  {
    "id": "x82",
    "name": "海底解谜",
    "desc": "海底解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x82/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x82"
  },
  {
    "id": "x83",
    "name": "森林解谜",
    "desc": "森林解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x83/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x83"
  },
  {
    "id": "x84",
    "name": "沙漠解谜",
    "desc": "沙漠解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x84/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x84"
  },
  {
    "id": "x85",
    "name": "星空解谜",
    "desc": "星空解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x85/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x85"
  },
  {
    "id": "x86",
    "name": "雪山解谜",
    "desc": "雪山解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x86/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x86"
  },
  {
    "id": "x87",
    "name": "古城解谜",
    "desc": "古城解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x87/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x87"
  },
  {
    "id": "x88",
    "name": "遗迹解谜",
    "desc": "遗迹解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x88/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x88"
  },
  {
    "id": "x89",
    "name": "矿洞解谜",
    "desc": "矿洞解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x89/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x89"
  },
  {
    "id": "x90",
    "name": "港湾解谜",
    "desc": "港湾解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x90/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x90"
  },
  {
    "id": "x91",
    "name": "岛屿解谜",
    "desc": "岛屿解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x91/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x91"
  },
  {
    "id": "x92",
    "name": "峡谷解谜",
    "desc": "峡谷解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x92/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x92"
  },
  {
    "id": "x93",
    "name": "草原解谜",
    "desc": "草原解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x93/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x93"
  },
  {
    "id": "x94",
    "name": "极地解谜",
    "desc": "极地解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x94/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x94"
  },
  {
    "id": "x95",
    "name": "熔岩解谜",
    "desc": "熔岩解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x95/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x95"
  },
  {
    "id": "x96",
    "name": "雨林解谜",
    "desc": "雨林解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x96/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x96"
  },
  {
    "id": "x97",
    "name": "湖泊解谜",
    "desc": "湖泊解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x97/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x97"
  },
  {
    "id": "x98",
    "name": "冰川解谜",
    "desc": "冰川解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x98/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x98"
  },
  {
    "id": "x99",
    "name": "火山解谜",
    "desc": "火山解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x99/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x99"
  },
  {
    "id": "x100",
    "name": "洞穴解谜",
    "desc": "洞穴解谜 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x100/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x100"
  },
  {
    "id": "x101",
    "name": "云端竞速",
    "desc": "云端竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x101/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x101"
  },
  {
    "id": "x102",
    "name": "海底竞速",
    "desc": "海底竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x102/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x102"
  },
  {
    "id": "x103",
    "name": "森林竞速",
    "desc": "森林竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x103/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x103"
  },
  {
    "id": "x104",
    "name": "沙漠竞速",
    "desc": "沙漠竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x104/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x104"
  },
  {
    "id": "x105",
    "name": "星空竞速",
    "desc": "星空竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x105/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x105"
  },
  {
    "id": "x106",
    "name": "雪山竞速",
    "desc": "雪山竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x106/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x106"
  },
  {
    "id": "x107",
    "name": "古城竞速",
    "desc": "古城竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x107/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x107"
  },
  {
    "id": "x108",
    "name": "遗迹竞速",
    "desc": "遗迹竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x108/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x108"
  },
  {
    "id": "x109",
    "name": "矿洞竞速",
    "desc": "矿洞竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x109/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x109"
  },
  {
    "id": "x110",
    "name": "港湾竞速",
    "desc": "港湾竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x110/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x110"
  },
  {
    "id": "x111",
    "name": "岛屿竞速",
    "desc": "岛屿竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x111/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x111"
  },
  {
    "id": "x112",
    "name": "峡谷竞速",
    "desc": "峡谷竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x112/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x112"
  },
  {
    "id": "x113",
    "name": "草原竞速",
    "desc": "草原竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x113/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x113"
  },
  {
    "id": "x114",
    "name": "极地竞速",
    "desc": "极地竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x114/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x114"
  },
  {
    "id": "x115",
    "name": "熔岩竞速",
    "desc": "熔岩竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x115/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x115"
  },
  {
    "id": "x116",
    "name": "雨林竞速",
    "desc": "雨林竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x116/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x116"
  },
  {
    "id": "x117",
    "name": "湖泊竞速",
    "desc": "湖泊竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x117/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x117"
  },
  {
    "id": "x118",
    "name": "冰川竞速",
    "desc": "冰川竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x118/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x118"
  },
  {
    "id": "x119",
    "name": "火山竞速",
    "desc": "火山竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x119/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x119"
  },
  {
    "id": "x120",
    "name": "洞穴竞速",
    "desc": "洞穴竞速 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x120/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x120"
  },
  {
    "id": "x121",
    "name": "云端挑战",
    "desc": "云端挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x121/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x121"
  },
  {
    "id": "x122",
    "name": "海底挑战",
    "desc": "海底挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x122/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x122"
  },
  {
    "id": "x123",
    "name": "森林挑战",
    "desc": "森林挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x123/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x123"
  },
  {
    "id": "x124",
    "name": "沙漠挑战",
    "desc": "沙漠挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x124/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x124"
  },
  {
    "id": "x125",
    "name": "星空挑战",
    "desc": "星空挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x125/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x125"
  },
  {
    "id": "x126",
    "name": "雪山挑战",
    "desc": "雪山挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x126/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x126"
  },
  {
    "id": "x127",
    "name": "古城挑战",
    "desc": "古城挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x127/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x127"
  },
  {
    "id": "x128",
    "name": "遗迹挑战",
    "desc": "遗迹挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x128/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x128"
  },
  {
    "id": "x129",
    "name": "矿洞挑战",
    "desc": "矿洞挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x129/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x129"
  },
  {
    "id": "x130",
    "name": "港湾挑战",
    "desc": "港湾挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x130/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x130"
  },
  {
    "id": "x131",
    "name": "岛屿挑战",
    "desc": "岛屿挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x131/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x131"
  },
  {
    "id": "x132",
    "name": "峡谷挑战",
    "desc": "峡谷挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x132/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x132"
  },
  {
    "id": "x133",
    "name": "草原挑战",
    "desc": "草原挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x133/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x133"
  },
  {
    "id": "x134",
    "name": "极地挑战",
    "desc": "极地挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x134/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x134"
  },
  {
    "id": "x135",
    "name": "熔岩挑战",
    "desc": "熔岩挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x135/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x135"
  },
  {
    "id": "x136",
    "name": "雨林挑战",
    "desc": "雨林挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x136/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x136"
  },
  {
    "id": "x137",
    "name": "湖泊挑战",
    "desc": "湖泊挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x137/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x137"
  },
  {
    "id": "x138",
    "name": "冰川挑战",
    "desc": "冰川挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x138/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x138"
  },
  {
    "id": "x139",
    "name": "火山挑战",
    "desc": "火山挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x139/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x139"
  },
  {
    "id": "x140",
    "name": "洞穴挑战",
    "desc": "洞穴挑战 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x140/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x140"
  },
  {
    "id": "x141",
    "name": "云端任务",
    "desc": "云端任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x141/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x141"
  },
  {
    "id": "x142",
    "name": "海底任务",
    "desc": "海底任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x142/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x142"
  },
  {
    "id": "x143",
    "name": "森林任务",
    "desc": "森林任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x143/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x143"
  },
  {
    "id": "x144",
    "name": "沙漠任务",
    "desc": "沙漠任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "art",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x144/index.html",
    "cover": {
      "emoji": "🎨",
      "bg": "#E0E7FF",
      "fg": "#8b5cf6"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x144"
  },
  {
    "id": "x145",
    "name": "星空任务",
    "desc": "星空任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "puzzle",
      "casual"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x145/index.html",
    "cover": {
      "emoji": "🧩",
      "bg": "#E0E7FF",
      "fg": "#db2777"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x145"
  },
  {
    "id": "x146",
    "name": "雪山任务",
    "desc": "雪山任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "action",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x146/index.html",
    "cover": {
      "emoji": "⚡",
      "bg": "#E0E7FF",
      "fg": "#ef4444"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x146"
  },
  {
    "id": "x147",
    "name": "古城任务",
    "desc": "古城任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "creative",
      "art"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x147/index.html",
    "cover": {
      "emoji": "✨",
      "bg": "#E0E7FF",
      "fg": "#ec4899"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x147"
  },
  {
    "id": "x148",
    "name": "遗迹任务",
    "desc": "遗迹任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "simulation",
      "creative"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x148/index.html",
    "cover": {
      "emoji": "🔬",
      "bg": "#E0E7FF",
      "fg": "#06b6d4"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x148"
  },
  {
    "id": "x149",
    "name": "矿洞任务",
    "desc": "矿洞任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "strategy",
      "puzzle"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x149/index.html",
    "cover": {
      "emoji": "♟️",
      "bg": "#E0E7FF",
      "fg": "#f59e0b"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x149"
  },
  {
    "id": "x150",
    "name": "港湾任务",
    "desc": "港湾任务 · 纯静态小游戏，打开即玩。",
    "cat": [
      "casual",
      "classic"
    ],
    "tags": [
      "纯前端",
      "打开即玩",
      "独立作品"
    ],
    "src": "games/x150/index.html",
    "cover": {
      "emoji": "☕",
      "bg": "#E0E7FF",
      "fg": "#10b981"
    },
    "featured": true,
    "rank": 3,
    "addedAt": "2026-12-03",
    "bestKey": "best-x150"
  }
];
