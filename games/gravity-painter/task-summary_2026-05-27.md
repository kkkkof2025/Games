# 引力画师系列 — 完整游戏目录创建

## 任务目标
在 `X:\c\github\Games\games\gravity-painter\` 下创建完整的小游戏项目，包含 7 个文件。

## 完成的文件

| 文件 | 状态 | 说明 |
|------|------|------|
| `index.html` | ✅ 新建 | 标题"引力画师系列"，Google Fonts，中文 UI |
| `css/site.css` | ✅ 复制 | 从 darts 游戏完整复制 |
| `js/game-registry.js` | ✅ 新建 | `GravityPainterArcade.GameRegistry`，原型模式 |
| `js/game-host.js` | ✅ 新建 | `GravityPainterArcade.GameHost`，管理游戏生命周期 |
| `js/gravity-painter-v1.js` | ✅ 新建 | V1 引力画笔，完整物理引擎 |
| `js/gravity-painter-v2.js` | ✅ 重写 | V2 多重力画笔，连锁加成，修复编码损坏 |
| `js/main.js` | ✅ 验证 | 引导脚本，注册两个版本 |

## 关键修复

### 1. 命名空间不匹配
- **问题**: `game-registry.js` / `game-host.js` 使用 `DartsArcade` 命名空间，但 `main.js` 期望 `GravityPainterArcade`
- **修复**: 两个文件均改为 `GravityPainterArcade`

### 2. V2 文件编码损坏（Mojibake）
- **问题**: 网关重载后 V2 文件所有中文字符串变成乱码（如 `寮曞姏鐢荤瑪`）
- **修复**: 完整重写 `gravity-painter-v2.js`，所有中文字符串正确编码

### 3. V1 导出路径
- **问题**: V1 直接导出到 `window.createGravityPainterV1`，但 main.js 从 `GravityPainterArcade.createGravityPainterV1` 读取
- **修复**: V1 改为 `global.GravityPainterArcade.createGravityPainterV1 = function...`

## V1 引力画笔 — 实现细节
- 中心引力源（F=G*m/r²），10 颗颜料球/关，5 关
- 3 个目标区域，击中后涂色，100 分/个
- canvas 960×540，localStorage 最高分 `best-gravity-painter-v1`

## V2 多重力画笔 — 实现细节
- 玩家点击放置最多 3 个引力源，右键移除
- 8 颗颜料球/关，5 关
- 同一球击中多个目标：150 分/个，连锁倍率 ×1.5^n
- H 键切换放置/发射模式
- localStorage 最高分 `best-gravity-painter-v2`

## 验证
```
node __check.js
OK  game-registry.js
OK  game-host.js
OK  gravity-painter-v1.js
OK  gravity-painter-v2.js
OK  main.js
```

所有 5 个 JS 文件语法检查通过。
