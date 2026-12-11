import { command, dialogPage } from '../timeline/contentBrowser';
import type { UnitObject } from './catalog';
import { ModelStage } from './modelStage';
import { modelMotions } from './modelLibrary';
import { sourceModel } from './modelCatalog';
import { importedModels } from './importedModel';
import { motionRig, sourceDuration } from './retargetMotion';

let preview: ModelStage | undefined;

/** The candidate and its mappings stay private to the dialog until Apply. */
export async function previewReplacement(unit: UnitObject, target: UnitObject, apply: () => void) {
  if (unit.model === target.id) return;
  const model = target.id;
  const imported = importedModels.get(sourceModel(model));
  const visual = structuredClone(imported ? unit.visual : target.visual);
  const motions = { ...unit.motions }, sockets = { ...unit.socketBones };
  const clips = new Map(modelMotions({ model, visual }));
  const dialog = dialogPage('替换模型 · ' + target.name);
  dialog.classList.add('model-replacement');
  const body = document.createElement('div');
  body.className = 'replacement-body';
  body.innerHTML = `<section><div class="replacement-stage"></div><div class="replacement-transport">
    <select aria-label="试播目标动作"></select><button type="button">播放</button>
    <input type="range" min="0" max="1" step=".001" value="0" aria-label="替换预览进度"></div></section>
    <aside><h3>动作映射</h3></aside>`;
  dialog.append(body);
  const pane = body.querySelector('aside')!;
  const screen = body.querySelector<HTMLElement>('.replacement-stage')!;
  const audition = body.querySelector('select')!, play = body.querySelector('button')!, range = body.querySelector('input')!;
  const applyButton = command('应用模型替换', () => {
    Object.assign(unit, { model, visual, motions, socketBones: sockets });
    dialog.close();
    apply();
  });
  applyButton.disabled = true;
  dialog.append(applyButton);
  const stage = preview ??= new ModelStage();
  screen.append(stage.canvas);
  const resize = () => stage.resize(screen.clientWidth, screen.clientHeight);
  const observer = new ResizeObserver(resize);
  observer.observe(screen);
  let anim = 0;
  dialog.addEventListener('close', () => { cancelAnimationFrame(anim); observer.disconnect(); });
  try {
    resize();
    await stage.show({ model, player: unit.player, visual });
    if (!dialog.open) return;
    const bones = stage.bones().map(b => b.name);
    const oldRig = await motionRig(unit);
    const missing = oldRig.bones.map(b => b.name).filter(b => !bones.includes(b));
    oldRig.dispose();
    if (!dialog.open) return;
    for (const [id, name] of clips) audition.add(new Option(name, id));
    audition.value = [...Object.values(motions), ...clips.keys()].find(id => clips.has(id)) ?? '';
    const pose = () => { if (audition.value) stage.pose(audition.value, Number(range.value)); };
    audition.onchange = () => { range.value = '0'; pose(); };
    range.oninput = pose;
    play.disabled = range.disabled = !clips.size;
    play.onclick = () => {
      if (anim) { cancelAnimationFrame(anim); anim = 0; play.textContent = '播放'; return; }
      play.textContent = '暂停';
      let last = performance.now();
      const tick = (now: number) => {
        const duration = Math.max(.01, sourceDuration(audition.value) ?? 1);
        range.value = String((Number(range.value) + (now - last) / (1000 * duration)) % 1);
        last = now; pose(); anim = requestAnimationFrame(tick);
      };
      anim = requestAnimationFrame(tick);
    };
    const selectRow = (label: string, empty: string, options: Map<string,string>, current: string, change: (id:string)=>void) => {
      const row = document.createElement('label'), select = document.createElement('select');
      row.append(label, select); pane.append(row);
      select.add(new Option(empty, ''));
      for (const [id, name] of options) select.add(new Option(name, id));
      select.value = options.has(current) ? current : '';
      select.onchange = () => change(select.value);
    };
    const oldClips = new Map(modelMotions(unit));
    for (const [slot, id] of Object.entries(unit.motions)) {
      const keep = clips.has(id);
      if (!keep) delete motions[slot];
      selectRow(`${slot} · ${oldClips.get(id) ?? id} · ${keep ? '可复用' : '待映射'}`, '使用模型默认动作', clips, id, next => {
        if (next) { motions[slot] = next; audition.value = next; pose(); }
        else delete motions[slot];
      });
    }
    if (!Object.keys(unit.motions).length) pane.append('当前单位使用默认动作');
    const boneList = document.createElement('details'), title = document.createElement('summary');
    title.textContent = `原骨架中未匹配的骨骼（${missing.length}）`;
    boneList.append(title, missing.join('、')); pane.append(boneList);
    const options = new Map((imported ? bones : []).map(name => [name, name]));
    for (const [slot, name] of Object.entries(unit.socketBones ?? {})) {
      const key = slot as keyof typeof sockets;
      if (!options.has(name)) delete sockets[key];
      selectRow(`${slot} 挂点 · ${name}`, '自动映射', options, name, next => {
        if (next) { sockets[key] = next; stage.highlight(bones.indexOf(next)); }
        else delete sockets[key];
      });
    }
    pose(); applyButton.disabled = false;
  } catch (error) {
    if (dialog.open) pane.append('无法预览模型 · ' + String(error));
  }
}
