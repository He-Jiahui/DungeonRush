# DungeonRush 正式战斗技能演出

七个原作提供 56 个独立技能演出，绑定到 12 个职业的正式动作。其他职业技能按施放形状、元素、引导和动作标签匹配同一套演出。角色、冷却、扣费、命中和伤害由 DungeonRush 战斗模拟决定。[完整映射](catalogue.mjs)

| 来源 | 演出数量 | 代表技能 |
|---|---:|---|
| AvatarCastingAbilitiesThreeJS | 4 | 沿施法方向延伸的火、水、土、风 |
| HandCastAbilityThreeJS | 9 | 凤凰、独轮机械、无人机 |
| LinearAbiltyCastingThreeJS | 6 | 光束、冰刺与陨石 |
| LinearAbiltyCastingExtendedThreeJS | 10 | 蛇形闪电、毒雾与装甲 |
| LinearAbilityExtThreeJS | 7 | 火门与环形法阵 |
| VFXPlaygroundGen2ThreeJS | 10 | 霜晶爆发、飞鲸与棱镜教堂 |
| VFXPlayground2Gen2ThreeJS | 10 | 引力场、剑雨与漩涡 |

## 渲染与联机

`ReferenceCasts` 从本地模拟和联机事件接收施法者、施法序号、朝向和落点。原作 `AbilityManager` 驱动模型、材质、粒子、灯光、地面痕迹和完整时间线。已有读条与打断逻辑驱动引导状态，原版光束在正式释放点结束蓄力。重连时根据权威快照中的阶段和经过时间恢复演出。

五组 GLSL 特效通过原版 Three.js r185.1 的 WebGLRenderer 绘制，两组 TSL 特效使用同版本的 WebGL2 节点后端。两种绘制都复用地下城当前颜色与深度缓冲。GLB、程序化纹理、Rock030 石材和原作 HDR 随游戏分包。各法术首次用到的源码、模型和材质按需加载。[发布来源与校验值](../../public/hd/fx-native/sources.json)

## 构建与验证

普通构建使用已提交的模块和资源。从原作重新生成时，将七个工程检出到 `references` 对应目录后运行：

```sh
npm ci --prefix scripts/reference-fx
node scripts/reference-fx/source-runtime.mjs
python3 scripts/reference-fx/compress-textures.py
```

重新生成原生材质或用 `bake.mjs` 烘焙冰霜地表后，运行最后一步（需 Pillow 和 NumPy）。它压缩石材和冰晶纹理，保留法线方向，并在 `sources.json` 中分别记录石材原图和发布文件的 SHA-256。已满足预算的文件不会重复编码。

下列命令验证所有正式技能的可达性、联网阶段恢复和逐招 GPU 输出。浏览器检查的两台镜位和不透明挡墙位于同一个渲染目标，结果输出到 `playtest-out/native-casts/check.json`。使用 `PLAYTEST_BROWSER` 可以指定本机 Chromium 路径。

```sh
node --import tsx --test tests/view/reference-casts.test.ts
node scripts/reference-fx/check-native.mjs
node scripts/reference-fx/check-native.mjs mage.ss.trailing mage.ss.well mage.hf.ult
```

`node scripts/reference-fx/compare-native.mjs` 直接加载七个源工程的能力类，在同台浏览器内先后捕获两次原作和一次 DungeonRush 正式施法，使用相同种子、摄像机轨迹与 1/60 秒步长。结果写入 `playtest-out/native-casts/comparisons/index.html`。每招提供并排动画、无损关键帧、原始 PNG 序列，以及以原作重复采样误差为基准的 RGB 差分。运行前先完成全量 `check-native.mjs`，并在本机 Python 环境安装 Pillow。

完成逐帧采集后，`python scripts/reference-fx/encode-comparisons.py` 编码并逐个解码核验 56 段 H.264 录像。打开 `playtest-out/native-casts/comparisons/videos.html` 可查看或下载。脚本支持 PATH 中的 FFmpeg、`CAST_FFMPEG` 指定的可执行文件或 Python 包 `imageio-ffmpeg`。
