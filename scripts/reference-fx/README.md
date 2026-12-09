# DungeonRush 正式战斗技能演出

七个上游项目合计 56 个主演出，每个演出都绑定到一个可装备或可由连招触发的职业技能，覆盖 12 个职业。[逐项技能与投放位置](catalogue.mjs) · [游戏端绑定](../../src/view/vfx/referenceBindings.json)

| 来源 | 主演出 | 正式战斗中的用法 |
|---|---:|---|
| AvatarCastingAbilitiesThreeJS | 4 | 火、水、土、风沿技能瞄准方向释放 |
| HandCastAbilityThreeJS | 9 | 直线、定点和召唤演出，对应已有技能键及目标 |
| LinearAbiltyCastingThreeJS | 6 | 飞弹、光束、落点和地面场 |
| LinearAbiltyCastingExtendedThreeJS | 10 | 召唤、毒雾、引力、地刺和多段打击 |
| LinearAbilityExtThreeJS | 7 | 火冠、地刺、门、环和法阵 |
| VFXPlaygroundGen2ThreeJS | 10 | 各职业大招与范围技能 |
| VFXPlayground2Gen2ThreeJS | 10 | 引力场、剑雨、漩涡与职业大招 |

## 三招实机对照

- **Nova Beam → Trailing Star**。原作的六套 GLSL pass、螺旋带、冲击环、管面与默认 uniform 从本地源码导出。游戏端以实际瞄准朝向和 26 米直线定位，用 0.5 秒施法和实际释放事件驱动手中光球、放射、灼烧、收束。普通材质版本在低画质或资源尚未到达时使用。
- **Event Horizon → Gravity Well**。按上游 6.30 秒时间线的坍缩、停顿、白洞和冲击波比例映射到正式 4 秒地面场，最大半径 5 米。三维黑核、吸积环及冲击壳与上游画面帧叠加。
- **Cryo Dendrite Nova → Whiteout**。上游 2048 像素程序化霜纹提供三层枝脉遮罩，配合六簇共 48 枚实例冰晶、冰穹、中心光核和上游碎裂帧，在 8 米半径内随 4 秒引导展开。中断会即时收束该施法者的表现。

其余 53 招使用各自的上游模型、材质、粒子和时间线，在隔离舞台逐帧渲染为 16 帧图集。游戏端按角色技能、瞄准点与模拟时钟播放摄影机朝向的图层。因此，任意视角的立体遮挡与远近视差会与原作场景有差异。Cyber Serpent 的几何输入换成了程序化蛇形，单轮机器人和无人机沿用源代码可在缺少外部模型时绘制的部分。摄像头手势、演示沙盒输入、编辑器和移动载具操作属于上游交互模式。

## 构建与核验

```sh
node scripts/reference-fx/beam.mjs
node scripts/reference-fx/bake.mjs
node --import tsx --test tests/view/reference-casts.test.ts
node scripts/reference-fx/proof.mjs
```

烘焙读取 `references` 当前检出版本。每项预设在职业包 JSON 中记录 `source`、`revision`、`key`、`ability` 和源工程参数。标准游戏构建直接使用已烘焙资源。图集和预设由当前职业和实际遇到的队友技能按需加载，低画质使用常驻职业表现与三招轻量三维版。局域网接收端消费已有施法、释放、中断、死亡等事件。

实机脚本在 Emberfall 里通过 `tryUseAbility` 释放上述三招，生成 12 张分阶段 PNG 及 [`comparison.html`](../../playtest-out/reference-fx/comparison.html)。五人测试通过生产客户端的事件入口重放同屏释放，在 [`measurements.json`](../../playtest-out/reference-fx/measurements.json) 写入测试视口、GPU、浏览器、样本数、中位数及 p95。`PLAYTEST_BROWSER` 可以指定 Chromium 可执行文件。
