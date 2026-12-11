import { ModelStage } from '../objects/modelStage';
import type { UnitObject } from '../objects/catalog';
import { compatibleMotion, motionAssets } from './assets';
import { enemyLooks } from '../art/actorModels';
import { command } from './contentBrowser';
import {retargetPanel} from './retargetPanel';
import {bakedMotions} from '../objects/motionData';
import { importedModels } from '../objects/importedModel';
let stage: ModelStage | undefined,
  generation = 0;
export async function modelPage(host: HTMLElement, model: UnitObject, initial?: string) {
  const rev = ++generation;
  stage ??= new ModelStage();
  host.innerHTML = `<aside><h2>骨骼树</h2><label><input type="checkbox"> 显示骨架</label><div class="bone-tree"></div></aside>
    <section class="model-view"><h2></h2><div class="model-frame"></div><footer><button>播放</button><input type="range" min="0" value="0" aria-label="动作帧"><output></output></footer></section>
    <aside><h2>兼容动作</h2><input type="search" placeholder="搜索动作"><div class="motion-list"></div></aside>`;
  const canvasHost = host.querySelector<HTMLElement>('.model-frame')!;
  host.querySelector('.model-view h2')!.textContent = model.name;
  canvasHost.append(stage.canvas);
  const resize = () => stage!.resize(canvasHost.clientWidth, canvasHost.clientHeight);
  resize();
  await stage.show(model);
  if (rev !== generation || !canvasHost.isConnected) return;
  const observer = new ResizeObserver(() => {
    if (!canvasHost.isConnected) observer.disconnect();
    else resize();
  });
  observer.observe(canvasHost);
  host.querySelector<HTMLInputElement>('[type=checkbox]')!.onchange = (e) =>
    stage!.showSkeleton((e.target as HTMLInputElement).checked);
  const bones = stage.bones();
  const mats = document.createElement('details'),
    title = document.createElement('summary');
  title.textContent = '材质';
  mats.append(title);
  for (const name of stage.materials()) {
    const line = document.createElement('div');
    line.textContent = name;
    mats.append(line);
  }
  host.querySelector('aside')!.append(mats);
  for (const [i, b] of bones.entries()) {
    let depth = 0;
    for (let j = b.parent; j >= 0; j = bones[j].parent) depth++;
    const btn = command(b.name, () => stage!.highlight(i));
    btn.style.paddingLeft = `${8 + depth * 9}px`;
    host.querySelector('.bone-tree')!.append(btn);
  }
  const clips: [string, { duration: number; name?: string }][] =
    importedModels.get(model.model)?.motions.map((m) => [m.id, m]) ??
    Object.entries(motionAssets).filter(([id]) =>
      compatibleMotion(id, model.visual.archetype, enemyLooks.get(model.model)),
    );
  for(const m of bakedMotions.values())if(m.target===model.model)clips.push([m.id,m]);
  host.querySelector('aside:last-child')!.prepend(command('骨骼重定向…',()=>retargetPanel(model,m=>{
    clips.push([m.id,m]);clip=clips.at(-1)!;list();pose(0);
    document.dispatchEvent(new CustomEvent('dr-asset-created',{detail:{kind:'motion',id:m.id}}));
  })));
  const range = host.querySelector<HTMLInputElement>('[type=range]')!,
    play = host.querySelector<HTMLButtonElement>('footer button')!;
  let playing = false,
    clip = clips.find(([id]) => id === initial) ?? clips[0];
  if (importedModels.has(model.model)) {
    const label = document.createElement('label'),
      toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = stage.rootMotion;
    toggle.onchange = () => {
      stage!.rootMotion = toggle.checked;
      pose(Number(range.value));
    };
    label.append(toggle, '根运动');
    host.querySelector('aside')!.append(label);
  }
  function pose(n: number) {
    if (!clip) return;
    range.max = String(Math.max(1, Math.round(clip[1].duration * 60)));
    range.value = String(n);
    stage!.pose(clip[0], Number(range.value) / Number(range.max));
    host.querySelector('output')!.textContent = `${range.value} / ${range.max} F · ${clip[0]}`;
  }
  const search = host.querySelector<HTMLInputElement>('[type=search]')!;
  function list() {
    host.querySelector('.motion-list')!.replaceChildren(
      ...clips
        .filter(([id, m]) => (m.name ?? id).toLowerCase().includes(search.value.toLowerCase()))
        .map((c) =>
          command(c[1].name ?? c[0], () => {
            clip = c;
            pose(0);
          }),
        ),
    );
  }
  search.oninput = list;
  list();
  pose(0);
  range.oninput = () => pose(Number(range.value));
  play.onclick = () => {
    playing = !playing;
    play.textContent = playing ? '暂停' : '播放';
    const start = performance.now() - (Number(range.value) * 1000) / 60;
    const tick = (now: number) => {
      if (!playing || rev !== generation || !host.clientWidth || !canvasHost.isConnected) return;
      pose(Math.floor(((now - start) * 60) / 1000) % (Number(range.max) + 1));
      requestAnimationFrame(tick);
    };
    if (playing) requestAnimationFrame(tick);
  };
}
