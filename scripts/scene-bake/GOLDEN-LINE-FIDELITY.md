# Golden Line 同机位复核

2026-12-10，在 Edge 158、WebGPU、800×450、DPR 1 下，对比原页 `956bb2fe3ecd` 与 DungeonRush 的原生铁路图层。原页独立启动三次，修复后的游戏图层独立启动两次。指标为所有像素、所有 RGB 通道的平均绝对误差，范围为 0–255。每个时刻的容差取三次原页捕获之间最大的两两误差。

| 开场经过时间 | 原页重复容差 | 旧版 `cb74fc5` 对原页的最大误差 | 修复后第一次 | 修复后第二次 |
|---|---:|---:|---:|---:|
| 0 秒 | 0.00003148 | 2.69067315 | 0.00003519 | 0.00002222 |
| 0.5 秒 | 0.00001204 | 2.40130926 | 0.00001574 | 0.00001296 |
| 1 秒 | 0.00006759 | 2.45897500 | 0.00004630 | 0.00004167 |

首次对照中约 6.8/255 的读数混合了加载标题、不同的原作摄影预设，以及重新构图时已累计的动画时间。复核改用原作公开的暂停和录制接口，固定开场预设和连续 60 Hz 轨迹。双方在相同列车里程等待地形 Worker 完成，并绘制相同数量的静止帧。记录同时保留含原页界面的截图和只含场景的测量图。

修复使首次进入、时间回退和大步跳转触发原作的蒸汽历史、曝光和天空探针初始化。着色器使用主机模拟时间。精确的 1/60 秒输入使蒸汽每帧执行四个 1/240 秒子步，消除了时间戳相减的舍入误差偶尔多触发一次粒子发射子步的问题。相机和列车处于同一地形块时沿用列车原有的加载焦点。三个取样点的相机、投影、列车里程、模拟时间、曝光、已加载地形块均对齐；原生画布与 WebGL 合成截图的平均误差为零。

按逐帧容差，首次修复版通过 1/3，第二次通过 2/3。在两次集成捕获中都超出三份原页像素范围的 RGB 通道，三个时刻分别位于 1、2、0 个像素上，超出幅度最多 1 个色阶。仅凭这一组数据无法确定这几个色阶差异的来源。数值范围限于开场镜头。正式 Pages 选本、键盘移动和返回大厅另在 Edge 中验证。

## 复现

在项目根目录运行下列 PowerShell 命令。`--baseline` 读取 `cb74fc5` 的旧适配器及资源，第二步复用同一组原页图片和逐帧镜位。

```powershell
$env:DR_CAPTURE_LABEL='settled-source'
node scripts/scene-bake/check-golden-line.mjs --fidelity --baseline
$env:DR_FIDELITY_REFERENCE='settled-source'
$env:DR_CAPTURE_LABEL='settled-game'
node scripts/scene-bake/check-golden-line.mjs --fidelity
$env:DR_CAPTURE_LABEL='settled-game-repeat'
node scripts/scene-bake/check-golden-line.mjs --fidelity
```

`playtest-out/golden-line/fidelity/<组名>/` 保存无损 PNG、原页/游戏/五倍放大差分对照图、各帧状态、完整镜头轨迹及分区域统计。`comparison-0.jpg` 至 `comparison-2.jpg` 中，上排为原页和游戏，下排为原页重复差分和原页对游戏差分。原始 PNG 用于计算。
