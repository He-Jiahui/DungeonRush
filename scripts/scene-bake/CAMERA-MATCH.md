# 四个原作的镜头与正式副本的对照

原作录像由本地检出的四个项目实时渲染。每段抽取 24 张画布截图，以每秒 8 帧编码为 3 秒 WebM。游戏的正常走路录像由 `route-capture.mjs` 另行拍摄。所有画面保存在 [场景对照目录](../../playtest-out/reference-scenery)。

| 原作 | 原版视角 | DungeonRush 对应点及对照范围 |
|---|---|---|
| The Golden Line | 原作 `drone` 镜头沿列车行驶，里程基点 `1675`，昼夜时间 `0.24` | Ashwind Steppe 从 `(39,48)` 沿田缘向东。可比较谷地、麦穗、太阳和远山。作者 `07-sunset-in-the-fields.webp` 是列车外景镜头；游戏为第三人称步行。 |
| Stonehenge Solstice | `Avenue` 机位从外侧朝向石阵，轨道距离从 `93` 缩到 `70`。另取原作 `Centre` 机位 | Ashwind Steppe 的石阵中心在 `(128,31)`。单独的两组 PNG 读取原相机的眼位、方向、上方向、焦距和纵横比，乘以游戏内实际高清石阵的世界矩阵。普通第三人称机位和道路录像另存放在 `high`。 |
| LanternTown | `town_lo.glb`，在原作广场从 `P=(-1,-17)` 向喷泉走至 `(-0.5,-9)` | Tallowgate 从 `(100,19)` 经拱门朝 `(100,49)` 走。作者 `fountain.jpg` 与游戏路线可以核对棚架、灯火、铺路和喷泉，地块及镜头位置有改编。 |
| Unsung Vale | 原作 Dawn Terrace 自由镜头，从 `(-505,236,-40)` 移至 `(-493,234,-58)`，俯仰 `-0.1`，FOV `62°` | Crags 的台地、弦桥和水景沿 `(50,10)`、`(61,79)`、`(132,111)`、`(132,125)` 拍摄。作者 `film-valley.jpg` 属于全谷广角。游戏的风桥和步行地形经过重排。 |

**石阵大道机位。** 原版相机位于 `(71.1367,2.0884,-59.9027)`，映射后眼位为 `(128.0000,1.4201,94.2391)`，方向为 `(0,0.00519,-0.99999)`，两侧都使用 36° 垂直视场和 16∶9 画幅。变换采用 `T(128,0,31) × Ry(-130.1°) × S(0.68)`。两份场景各自使用其天空和光照设置。游戏另有近处石门，实际画面会遮住部分远景。[大道对照](../../playtest-out/reference-scenery/upstream/stonehenge-solstice/matched-camera.png) · [内部机位对照](../../playtest-out/reference-scenery/upstream/stonehenge-solstice/matched-camera-centre.png)

可以用 `node scripts/scene-bake/source-walks.mjs` 重录四个本地原作，用 `node scripts/scene-bake/match-solstice-camera.mjs` 和 `node scripts/scene-bake/match-solstice-camera.mjs --centre` 重拍两张游戏同机位。源项目的缓存资源由 `route-packs.mjs` 及上游构建准备。
