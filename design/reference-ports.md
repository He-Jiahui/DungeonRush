# DungeonRush 参考项目移植清单

从主菜单的「出战」选 Ashwind Steppe（`dg.steppe`），深度选 1。营地往前是 Drove Road 麦田和 Leaning Ring 巨石阵。在长草甸的北岔路靠近晶核，按当前交互键开始五波守核。主路经 Cinderhorn 到终点 Orrun。法师选 Starscribe 可装备 Trailing Star 和 Gravity Well，切换 Hoarfrost 后用终极技能 Whiteout 看冰穹。

## 来源和游戏入口

| 本地参考项目 | 提交 | 正式入口与适配 |
|---|---|---|
| `golden-line` | `956bb2fe3ecd` | Steppe 的 Drove Road。基于本地原作开场取样林带，沿用原来从 `279ad16b` 烘焙的天空、麦田材质和远林。玩家沿副本道路步行。 |
| `stonehenge-solstice` | `fa8720e58d43` | Steppe 石圈，高清档加载原作石块几何，基础档保留可辨认的轮廓。石圈位置纳入行走区域和相机碰撞。 |
| `LanternTown` | `35caee91a7f8` | Tallowgate 的城门至喷泉，高清包提供街面纹理与庭院数据。营地推车、火盆沿用已有移植。 |
| `unsung-vale` | `9f61b0d80b18` | Crags 的台地、瀑布和水雾。峡谷通行、跨桥与风偏使用副本规则。 |
| `SoldierThirdPersonThreeJS` | `814a5631aaff` | Vesperblade 步跑、基本攻击三段、踢击。动作以 DungeonRush 骨架和命中时点重现，模型沿用游戏角色。 |
| `opengame` | `12523d740e96` | `jingyang-ridge` 的读招和落空反击接入 Cinderhorn。`starlight-bastion` 的五波守核接入 Steppe 北岔路。 |
| `AvatarCastingAbilitiesThreeJS` | `4f8bb5a03bdb` | 4 种元素主演出接职业战斗技能。 |
| `HandCastAbilityThreeJS` | `3431252f7ad8` | 9 个主演出接职业战斗技能，使用 DungeonRush 的职业栏输入。 |
| `LinearAbiltyCastingThreeJS` | `97f1de19617e` | 6 个主演出。Nova Beam 接法师 Trailing Star，沿实际攻击方向释放。 |
| `LinearAbiltyCastingExtendedThreeJS` | `8c377c886ac2` | 10 个主演出，原素材参数随对应职业高清包载入。 |
| `LinearAbilityExtThreeJS` | `bf58757ab9b6` | 7 个主演出，按目标、施法者或地面定位。 |
| `VFXPlaygroundGen2ThreeJS` | `1cbd239b918f` | 10 个主演出。Cryo Dendrite Nova 接法师 Whiteout，冰纹覆盖实际作用区。 |
| `VFXPlayground2Gen2ThreeJS` | `71133a7df710` | 10 个主演出。Event Horizon 接法师 Gravity Well，按实际落点播放。 |
| `PixelSRPG-Forge` | `5ff74c28ea96` | 仅作图标参考。项目说明将素材集的 MIT 条款与单张素材授权分开，现有文件不足以核实选中技能图标的发行许可，因此保留 DungeonRush 图集。 |

每个职业高清包内的技能 JSON 记录来源、版本、原作名称、演出设置与 DungeonRush 技能 ID。三招法师技能含实时三维效果，其余 53 招在游戏世界内播放由原程序渲染的 16 帧图集。绕到侧面观看时，图集的透视与原版实时三维存在差异。[逐招映射](../src/view/vfx/referenceBindings.json) · [原版取材和适配差异](../scripts/reference-fx/README.md)

四条路线各有高画质 800×450 和低画质 440×800 的四个固定镜头。游戏实拍按项目保存在 `playtest-out/reference-scenery/high` 和 `low-narrow`。阵列为适配地图缩放至原作的 0.68 倍，Crags 瀑布按副本湖面调整了落点。

## 运行和验证

- `npm run dev` 可从本机或同网段打开。高画质进入相应副本时请求 `hd/index.json` 和当前场景需要的资源。文件以 SHA-256 标记版本，同一页面再次进入时复用已加载数据。
- `npm run build:pages`、`npm run verify:pages` 验证网页构建、高清清单和所有文件摘要。该构建可以部署在 `/DungeonRush/` 子路径。`node scripts/check-reference-route.mjs` 从选本页测试高清、损坏资源降级与低画质窄屏，并保存截图及运行统计。
- `npm run package:lan` 生成含全部高清包的局域网发行 ZIP。`npm run smoke:lan` 从解压后的包启动服务器并验证资源、握手和回放。`npm run playtest:lan -- dg.steppe` 用本机独立浏览器会话检查同步。

## 本机验收记录

| 检查 | 本次结果 |
|---|---|
| 灰风草原深度 1，种子 7 | 初始角色自动实战 Solo 494 秒、AI 队伍 394 秒，均零死亡。联机权威模拟 394 秒完成，远端应用 399 次快照，主机与客户端结算相同。 |
| 高清资源交付 | 正式选本页首次请求高清包，成功后重复进入复用，模拟损坏后基础档可移动、下次进本重试。440×800 低档无需下载高清场景。 |
| 联机浏览器 | 本机两个独立 Chrome 客户端实测互见移动 0.95 米、3.35 米。完整大厅脚本最后一次因自动重连后尚缺座位快照，在移动起点断言处中断。 |
| 场景和角色 | 四份原作录像与四份游戏内行走录像。石阵额外校准了两组相同的镜头位置、朝向和视场角。Soldier 三斩与踢击逐个对照实际命中姿势。 |
| 技能 | 三招主要法术共 12 张阶段图。五名角色同时播放演出，Quadro P1000、Edge 158、中档 700×400、32 帧取样，中位 7.3 毫秒、p95 为 8.3 毫秒。 |
| 自动化 | 本轮全仓检查当时 1,267 项中 1,229 项通过、38 项失败。其后修正了 Cinderfall 的渲染测试夹具，专项两项均通过。完整运行曾覆盖不同工作区改动时点。 |

针对四项通关耗时异常，移除本次新增石阵、喷泉和场地改动后重复测量。Steppe 深度 1 和两项首领时长在 Git `e112e0c` 上已超阈值。Crags 的单人输出职业在该提交用时 676 秒，工作区实测 744 秒，超过 690 秒时限，去除新场景障碍后仍为 744 秒。
