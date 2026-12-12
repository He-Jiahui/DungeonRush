import {dataGroups,gameplayEntries,gameplayValue,overrideGameplay,fullGameplay,type DataValue} from '../objects/gameplayData';
import {dataRoots} from '../objects/dataSchema';
import {assetTree,installModules} from '../editor/shell';
import {fieldAssets,fieldCommand,fieldTable} from '../editor/fieldTable';
import {nativeClasses,type NativeClass} from '../montage/model';
import {asMontage,axisProjection,type SkillAsset} from '../montage/projection';
import {emptyMontage,showcaseA,showcaseB,showcaseC} from '../montage/showcases';
import {triggerEditor} from '../editor/triggerEditor';
import {classCatalog} from '../montage/logic/classes';
import type {NotifyClass} from '../montage/model';
import {montageDetails} from '../editor/montageDetails';
import {montageTimeline} from '../editor/montageTimeline';
import {addSection,chooseCue,copy,paste,remove,track,insertAsset,type Studio} from '../editor/montageCommands';
import {collapsePhase,deleteLane,item} from '../editor/montageEdits';
import {inspectData} from '../objects/dataInspector';
import {worldContent,sceneAsset,saveWorldAsset,nativeSceneId} from '../objects/worldContent';
import {scenePage} from '../objects/scenePage';
import {dungeonPage} from '../objects/dungeonPage';
import {BLUEPRINTS} from '../run/dungeons';
import {summonInspector} from './summonInspector';
import {volumeEditor} from './volumeEditor';
import {statusPage} from '../objects/statusPage';
import {allStatuses,getStatus,hasStatusDef} from '../core/registry';
import {statusName} from '../ui/content';
import {statusAssets,readStatusAsset,storeStatusAsset,nativeStatus} from '../objects/statusLibrary';
import { installFlowPanel } from './flowPanel';
import { editPhase, minimumRecovery, moveAxisItems, setClipDuration, trimAxisItem, type Edge } from './timingEdits';
import { editorAxis, editTracks, laneKeys, removeItems, removeLane, removePhase, splitRepeats } from './trackEdits';
import { detailsFilter, installEditorMenus, installOutline } from './editorChrome';
import {skillProperties} from './skillProperties';
import { jsonSheet } from './jsonSheet';
import {clipDetails,clipEnvelope,syncClipFields} from '../editor/clipDetails';
import {studioMontage,effectEnd} from '../editor/clipTiming';
import { currentObject, editObjectJSON } from '../objects/workbench';
import {installContextMenus} from './contextMenus';
import {battles,storeBattle,eraseBattle} from '../objects/battleAssets';
import {battlePage} from '../objects/battlePage';
import {sourceModel,putModel,modelRecords} from '../objects/modelCatalog';
import {editorModels,modelMotions} from '../objects/modelLibrary';
import {motionRig,bakeRetarget,sourceDuration as motionLength} from '../objects/retargetMotion';
import {nativeMotionRecords,nativeSource,nativeMotionFamily,shippedMotions,hasNativeMotion,installNativeMotion} from './assets';
import {formationEditor,type Formation} from './formation';
import { contentBrowser, chooseAsset, dialogPage, command, dropRef, refKey, type AssetEntry, type AssetRef } from './contentBrowser';
import { assetLinks } from './assetLinks';
import { units } from '../objects/install';
import { iconArt, statusArtId } from '../ui/iconArt';
import { glyph, skillGlyphDef, symbol } from '../ui/glyphs';
import { illustration } from '../ui/astraArt';
import { modelPage,leaveModelPage } from './modelPage';
import { ITEM_BASES,equipmentTemplates } from '../data/items';
import { gearPage } from '../objects/gearPage';
import {gearPowers} from '../data/gear/powers';
import {importModel,importedModels,modelServer} from '../objects/importedModel';
import {activeProject,currentAsset} from '../objects/project';
import {bakedMotions} from '../objects/motionData';
import {replaceReferences,builtInAsset} from '../objects/assetOperations';
import {askValues} from '../objects/workbench';
import {previewObjectDrafts} from '../objects/workbench';
import {installEquipment,gearIconId,equipmentReplacements,getItemBase} from '../data/items';
import {compatibleEquipment} from '../data/gear/replacements';
import {RigLibrary} from '../view/rig';
import {PRESETS} from '../audio/presets';
import {readPackage,uploadModel} from '../objects/modelPackage';
import { assetReference,configureReferences } from './assetReference';
import { showWorkspace } from './workspace';
import { motionThumb } from '../objects/modelStage';
import { trackDialog, laneColors } from './trackDialog';
import { axisTracks, trackOf, itemKind, trackKindNames, type AxisTrack, type TrackKind } from './axis';
import {flowAssetId,type SkillFlow} from './flows';
import { activate, currentTarget, remoteRevision,rememberDeleted,undoDeleted } from '../objects/connection';
import { validateProject } from '../objects/projectValidation';
import { serverPanel } from '../objects/serverPanel';
import type { ProjectConfig } from '../objects/project';
import nativeAxes from '../data/skill-axes';
import { projectObjects, fileDownload, acceptSavedObjects } from '../objects/workbench';
import {
  packSkill,
  importObjects,
  setupObjects,
  openObject,
  createSkill,
  saveSkillObject,
  menu,
  speedValue,
  trimValues,
  favorite,
  starred,
  fxIds,
  thumb,
  objectFields,
  button,
  libraryTiming,
} from '../objects/workbench';
import { authored, fxObject, sourceDuration } from '../objects/catalog';
import { recipe, selectionNames, schools, shape as makeShape } from '../objects/recipes';
import { anchors, axes, clipSpan, clipTime, eventTime, type SkillAxis, type AxisClip, type BattleKey, type HitFeedback } from './axis';
import { effectPayloads } from '../core/effectPayloads';
import { motionAssets, parts, spells, compatibleMotion } from './assets';
import { validateAxis,validateSkill } from './validate';
import { category, definition, modelForSkill, Preview, type Scenario } from './preview';
import { createCanvasView } from '../view';
import { abilityName } from '../ui/content';
import { CLIPS } from '../view/anim';
import { CORE_CASTS, CLASS_CASTS, CORE_RELEASES, CLASS_RELEASES } from '../view/presets';
import { enemyLooks } from '../art/actorModels';
import type { EffectDef, Settings } from '../core/types';
import { CLASS_ROLE,type ClassKey } from '../core/types';
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const input = (id: string) => el<HTMLInputElement>(id),
  select = (id: string) => el<HTMLSelectElement>(id);
const baseline = new Map([...axes].map(([id, a]) => [id, structuredClone(a)]));
const drafts = new Map<string, SkillAxis>();
const pretty = (v: unknown) => JSON.stringify(v, null, 2) + '\n';
let axis = structuredClone(axes.get(currentAsset('skill','tank.slam'))!),
  selected = 'skill',
  asset = 'slash',
  frame = 0,
  playing = false,
  acc = 0,
  last = 0;
let undo: SkillAxis[] = [],
  redo: SkillAxis[] = [],
  previewAxis = axis;
const surface = await createCanvasView(document.querySelector<HTMLCanvasElement>('.screen canvas')!, 'editor');
const preview = new Preview(surface.canvas, surface.view);
preview.load(previewAxis);
function status(s: string, error = false) {
  const o = el('status');
  o.textContent = s;
  o.classList.toggle('error', error);
}
function opts(s: HTMLSelectElement, entries: [string, string][], value?: string) {
  s.replaceChildren(...entries.map(([id, name]) => new Option(name, id)));
  if (value !== undefined) s.value = value;
}
const entries = (v: readonly string[]): [string, string][] => v.map((x) => [x, x]);
function report(e: unknown) {
  status(e instanceof Error ? e.message : String(e), true);
}
function skillList() {
  const q = input('find').value.toLowerCase(),
    g = select('group').value;
  opts(
    select('skills'),
    [...baseline.keys()]
      .filter(
        (id) => currentAsset('skill',id)===id && (!g || category(id) === g) && `${id} ${abilityName(definition(id))}`.toLowerCase().includes(q),
      )
      .map((id) => [id, `${abilityName(definition(id))} · ${id}`]),
    axis.id,
  );
}
function changeSkill(id: string) {
  multi.clear();
  if (axis.id !== id) skillViews.set(axis.id,{ selected,frame,undo,redo,activeLane,camera:preview.cameraPose(),zoom:input('axisZoom').value });
  activeLane = '';
  if (preview) preview.unit = undefined;
  select('skills').value = id;
  axis = structuredClone(drafts.get(id) ?? baseline.get(id)!);
  preview.formation=formations.get(id);
  const saved = skillViews.get(id);
  selected = saved?.selected ?? 'skill';
  undo = saved?.undo ?? [];
  redo = saved?.redo ?? [];
  frame = saved?.frame ?? 0;
  activeLane = saved?.activeLane ?? '';
  input('axisZoom').value=saved?.zoom??'1';
  if(saved)preview.restoreCamera(saved.camera);
  load();
  render();
  status(drafts.has(id) ? '已恢复草稿' : '已载入');
}
let activeFlow: SkillFlow | undefined;
let playbackRequest = 0;
let scrubRequest = 0;
let reloadTimer = 0;
function load() {
  activeFlow = undefined;
  if (preview) preview.flow = undefined;
  stop();
  previewAxis = axis;
  preview?.load(axis);
  clearTimeout(reloadTimer);
  reloadTimer = window.setTimeout(() => {
    if (previewAxis === axis && !playing) seek(frame);
  }, 180);
}
function edit(fn: (a: SkillAxis) => void, replace = false) {
  let next = structuredClone(axis);
  const linked=new Map<string,{id:string;payload:string}>();
  for(const e of next.events){
    const asset=e.eventAsset&&battles.get(e.eventAsset.id);
    if(asset){e.effect=structuredClone(asset.effect);linked.set(e.key,{id:asset.id,payload:JSON.stringify(asset.effect)});}
  }
  if (replace) fn(next);
  else next = editTracks(next, fn);
  for(const e of next.events){
    const before=linked.get(e.key);
    if(before&&e.eventAsset?.id===before.id&&JSON.stringify(e.effect)!==before.payload)delete e.eventAsset;
  }
  if (next.motion) {
    if (next.recovery !== axis.recovery) {
      const last = Math.floor(next.recovery * 60 + 1e-8);
      next.motion.link = Math.min(next.motion.link, last);
      next.motion.dodge = Math.min(next.motion.dodge, last);
    }
    next.motion.windup = next.windup * 60;
    next.motion.recover = next.recovery * 60;
  }
  if(next.montage){
    next.montage.defaults.display=next.display;
    next.montage.defaults.name=next.rules?.name??next.montage.defaults.name;
    next.montage.defaults.flows=[...next.flows??[],...next.montage.defaults.flows?.filter(f=>f.id==='$repeat')??[]];
  }
  change(next);
}
function change(next:SkillAxis){
  undo.push(axis);
  if (undo.length > 60) undo.shift();
  redo = [];
  axis = next;
  drafts.set(axis.id, axis);
  document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'skill',id:axis.id,name:axis.display?.name??abilityName(definition(axis.id))}}));
  load();
  render();
  status('草稿已修改');
}
function history(from: SkillAxis[], to: SkillAxis[]) {
  const a = from.pop();
  if (a) {
    multi.clear();
    to.push(axis);
    axis = a;
    drafts.set(a.id, a);
    document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'skill',id:a.id,name:a.display?.name??abilityName(definition(a.id))}}));
    load();
    render();
    status('草稿已修改');
  }
}
function eventSpan(key:BattleKey){
  const e=(key.eventAsset&&battles.get(key.eventAsset.id)?.effect)??key.effect;
  return e.type==='summon'?e.lifetime??undefined:e.type==='hitVolume'&&e.duration>0?e.duration:undefined;
}
const soundLabels = { stone:'石质', metal:'金属', body:'肉身', spirit:'灵体', off:'关闭' };
const numberLabels = { bold:'突出', quiet:'轻量' };
function mixLabel(f?: HitFeedback) {
  if (!f) return '自动';
  return [f.holdMs !== undefined && `${f.holdMs} ms`, f.shake !== undefined && `震动 ×${f.shake}`,
    f.sound && `音色 ${soundLabels[f.sound]}`, f.number && `数字 ${numberLabels[f.number]}`].filter(Boolean).join(' · ') || '自动';
}
function endTime() {
  const current = previewAxis;
  if (activeFlow)
    return Math.max(
      2,
      activeFlow.steps.reduce((total, id) => {
        const a = axes.get(id)!;
        return total + a.windup + a.recovery + (a.channel?.duration ?? 0) + 0.1;
      }, 0) + 1,
    );
  return Math.max(
    1.2,
    (current.montage?.length??0)+.2,
    ...current.montage?.sections.map((s,i)=>current.montage!.length*(s.loops??1)/(s.rate??1))??[],
    current.windup + current.recovery + (current.channel?.duration ?? 0) + 0.5,
    current.windup + (current.channel?.interval ?? 0) + .2,
    (current.motion?.buffer ?? 0) / 60 + .2,
    ...current.events.map(e=>eventTime(current,e)+(eventSpan(e)??0)+.2),
    ...current.clips.map((c) => clipTime(current, c) + clipSpan(c) + 0.2),
  );
}
function stop() {
  cancelAnimationFrame(scrubRequest);
  cancelAnimationFrame(playbackRequest);
  playing = false;
  el('play').textContent = '播放';
}
function currentPreview() {
  preview.scenario = select('scenario').value as Scenario;
  preview.scenarioValue=input('scenarioValue').valueAsNumber;
  preview.distance = Number(input('distance').value);
  preview.quality = select('quality').value as Settings['quality'];
  input('audition').disabled = preview.quality === 'low';
  preview.shape = input('shapes').checked;
  preview.selectedEvent = selected;
  return preview;
}
function seek(n: number) {
  try {
    validateSkill(previewAxis);
    frame = Math.max(0, Math.min(Math.round(n), Math.ceil(endTime() * 60)));
    currentPreview().seek(frame, playing);
    clock();
  } catch (e) {
    stop();
    report(e);
  }
}
function play() {
  if (playing) {
    stop();
    return;
  }
  if (frame >= Math.ceil(endTime() * 60)) frame = 0;
  seek(frame);
  if (el('status').classList.contains('error')) return;
  playing = true;
  acc = 0;
  last = performance.now();
  el('play').textContent = '暂停';
  playbackRequest = requestAnimationFrame(tick);
}
function tick(now: number) {
  if (!playing) return;
  if (preview.preparing) {
    last = now;
    playbackRequest = requestAnimationFrame(tick);
    return;
  }
  acc += Math.min(0.1, (now - last) / 1000) * 60 * Number(select('speed').value);
  last = now;
  if (acc >= 1) {
    const steps = Math.floor(acc);
    acc -= steps;
    const end = Math.ceil(endTime() * 60);
    const next = frame + steps;
    seek(input('loop').checked ? next % (end + 1) : Math.min(next, end));
    if (!input('loop').checked && next >= end) stop();
  }
  if (playing) playbackRequest = requestAnimationFrame(tick);
}
function clock() {
  syncClipFields(frame);
  if(activeFlow?.edges){
    const debug=preview.graphFrame;
    for(const b of document.querySelectorAll<HTMLElement>('.flow-graph [data-state]'))b.classList.toggle('running',b.dataset.state===debug?.state);
    for(const line of document.querySelectorAll<SVGPathElement>('.flow-graph path[data-edge]')){
      const index=Number(line.dataset.edge);
      const reason=debug?.reasons[index]??'等待起手';line.classList.toggle('last-transition',debug?.taken===index);
      line.querySelector('title')!.textContent=reason||'条件已满足';
    }
    const note=document.querySelector<HTMLElement>('.flow-inspector [data-conditions]');
    if(note)note.textContent=debug?activeFlow.edges.map((edge,i)=>({edge,reason:debug.reasons[i]})).filter(({edge})=>edge.from===debug.state||edge.from==='*')
      .map(({edge,reason})=>`${edge.to} · ${reason||'条件已满足'}`).join('\n'):'';
  }
  el('flowNow').textContent = activeFlow ? activeFlow.name + ' · ' + (preview?.flowState ?? '') : '';
  el('time').textContent = `${frame} F · ${(frame / 60).toFixed(3)} s`;
  input('scrub').value = String(frame);
  const cursor=preview.ruler;
  el('lanes').style.setProperty('--playhead', `${((cursor?.time??frame/60) / endTime()) * 100}%`);
  el('activeSection').textContent=cursor?.name??'';
  el('log').textContent =
    preview?.events
      .slice(-9)
      .map((e) => `${e.frame}F ${e.type}${e.key ? ' · ' + e.key : ''}${e.contact ? ' · ' + mixLabel(e.feedback) : ''}`)
      .join('　') ?? '';
}
const assetsPerPage = 8;
function choicesFor(kind: string): [string, string][] {
  if(kind==='timing')return Object.entries(windowLabels);
  if(kind==='presentation')return [['camera','镜头震动与推拉'],['soundCue','空间音效'],['hitPause','打击停顿'],...choicesFor('fx')];
  if (kind === 'fx') {
    const draftFx=projectObjects().filter(o=>o.kind==='fx');
    return [...new Map([...fxIds().map(k=>[k,fxObject(k)?.name??parts[k as keyof typeof parts]??k] as [string,string]),...draftFx.map(o=>[o.id,o.name] as [string,string])])];
  }
  if (kind === 'battle') return [...battles.values()].map(e=>[e.id,e.name]);
  return modelMotions(modelForSkill(axis.id));
}
function thumbnail(kind: string, id: string, refresh = false) {
  return kind === 'fx' ? thumb(id, refresh) : motionThumb(modelForSkill(axis.id), id, refresh);
}
let activeLane = '';
const formations=new Map<string,Formation>();
let multi = new Set<string>();
const windowLabels={link:'连段取消窗口',dodge:'闪避取消窗口',buffer:'输入缓冲窗口'};
const skillViews = new Map<string,{selected:string;frame:number;undo:SkillAxis[];redo:SkillAxis[];activeLane:string;camera:ReturnType<Preview['cameraPose']>;zoom:string}>();
function studio():Studio{
  const parent=nativeAxes.find(a=>a.id===axis.id),{value,finish}=studioMontage(axis);
  return {value,parent:parent&&asMontage(parent),selected,multi,frame,end:Math.ceil(Math.max(endTime(),effectEnd(value)+.2)*60),entries:assetEntries,open:openAsset,error:report,
    edit(op,key){
      try{
        const m=structuredClone(value);op(m);finish(m);
        const next=axisProjection(m);
        if(key){selected=key;multi.clear();}
        change(next);
      }catch(e){report(e);}
    },
    select(key,extend){
      if(extend){if(item(value,selected))multi.add(selected);multi.add(key);}else multi.clear();
      selected=key;fields();lanes();currentPreview().seek(frame);
    },
    seek(n){stop();seek(n);},
    preview(section,all){
      const m=structuredClone(value);m.entry=section;
      if(all){for(const s of m.sections)delete s.next;m.notifies=m.notifies.filter(n=>!['Branch','Jump'].includes(n.class));}
      stop();previewAxis=axisProjection(m);currentPreview().load(previewAxis);seek(0);play();
    }};
}
function selectionInfo(h:Studio){
  const lane=[...h.value.tracks,...h.value.slots].find(t=>h.selected==='lane:'+t.id);
  const phase=h.value.sections.find(s=>s.tag&&s.id===s.tag&&h.selected===s.tag+'-span');
  return {lane,phase};
}
function fields(){
  const h=studio(),{lane,phase}=selectionInfo(h);
  montageDetails(el('fields'),phase?{...h,selected:'section:'+phase.id}:h);
  clipDetails(el('fields'),h);
  el<HTMLButtonElement>('copy').disabled=!item(h.value,selected);
  const del=el<HTMLButtonElement>('del');
  del.disabled=!lane&&!phase&&!item(h.value,selected)&&!selected.startsWith('section:');
  del.textContent=lane?'删除轨道':phase?'删除阶段':'删除片段';
  if(lane){
    const nav=el('fields').querySelector('nav')!;
    nav.prepend(command(lane.muted?'启用轨道':'静音轨道',()=>h.edit(m=>{
      const row=[...m.tracks,...m.slots].find(t=>t.id===lane.id)!;row.muted=!row.muted;
    })),command('删除轨道',()=>del.click()));
  }
}
function lanes(){
  const h=studio();input('scrub').max=String(h.end);montageTimeline(el('lanes'),h);clipEnvelope(el('lanes'),h);clock();
}
function render() {
  el('skillId').textContent = axis.id;
  el('name').textContent = axis.display?.name??abilityName({...definition(axis.id),display:undefined});
  fields();
  lanes();
  el('lanes').querySelector<HTMLElement>('.block.sel')?.scrollIntoView({block:'nearest',inline:'nearest'});
  el<HTMLButtonElement>('undo').disabled = !undo.length;
  el<HTMLButtonElement>('redo').disabled = !redo.length;
}
el('copy').onclick=()=>{const h=studio();copy(h);paste(h);};
el('del').onclick=()=>{
  const h=studio(),{lane,phase}=selectionInfo(h);
  if(lane){
    const count='segments'in lane?lane.segments.length:h.value.notifies.filter(n=>n.track===lane.id).length;
    if(count&&!confirm(`删除「${lane.name}」及其 ${count} 个片段？`))return;
    h.edit(m=>deleteLane(m,lane.id),'skill');
  }else if(phase){
    if(confirm('移除阶段时长并把后续片段前移？阶段内的事件将移动到边界。'))h.edit(m=>collapsePhase(m,phase.id),'skill');
  }else remove(h);
};
el('addTrack').onclick=()=>track(studio());
el('addSection').onclick=()=>addSection(studio());
for(const k of ['addNotify','addState'])el(k).onclick=()=>{
  const h=studio(),n=item(h.value,selected);
  const row=h.value.tracks.find(t=>'lane:'+t.id===selected)??h.value.tracks.find(t=>t.id===(n&&'class'in n?n.track:'battle'))??h.value.tracks[0];
  if(row)chooseCue(h,row.id,frame,k==='addState');else track(h);
};
el('lanes').onwheel=e=>{
  if(e.ctrlKey){e.preventDefault();const z=input('axisZoom');z.value=String(Number(z.value)+(e.deltaY>0?-.25:.25));lanes();}
};
function unique() {
  return globalThis.crypto?.randomUUID?.() ?? `key-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function download() {
  try {
    validateSkill(axis);
    const url = URL.createObjectURL(new Blob([pretty(asMontage(axis))], { type: 'application/json' })),
      b = document.createElement('a');
    b.href = url;
    b.download = axis.id + '.json';
    b.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status('已导出 ' + b.download);
  } catch (e) {
    report(e);
  }
}
el('save').onclick = () => {
  if(['unit','fx','stats'].includes(document.body.dataset.page!)) el('objSave').click();
  else void saveSuite(selectedAsset()).catch(report);
};
el('saveAll').onclick=()=>void saveSuite().catch(report);
input('axisZoom').oninput=lanes;
el('export').onclick = download;
el('import').onclick = () => input('file').click();
input('file').onchange = async () => {
  try {
    const f = input('file').files?.[0];
    if (!f) return;
    const a: unknown = await readPackage(f);
    if (a && typeof a === 'object' && 'axes' in a && 'objects' in a) {
      const project = a as ProjectConfig;
      validateProject(project);
      if (window.confirm('将整套备份载入编辑器并替换当前草稿？保存后才会写入服务器。'))
        await activate(currentTarget(), { project, etag: remoteRevision, draft: true });
      return;
    }
    if (a && typeof a === 'object' && 'objects' in a && Array.isArray(a.objects)) {
      importObjects(a.objects,'battleAssets' in a?a.battleAssets as import('../objects/battleAssets').BattleLibrary:undefined);
      return;
    }
    const record=a as SkillAsset;validateSkill(record);
    if(record.id!==axis.id){if(!baseline.has(record.id))throw Error('请先创建技能资产');changeSkill(record.id);}
    change(axisProjection(asMontage(record)));
    select('group').value = '';
    input('find').value = '';
    skillList();
    status('已导入草稿 ' + record.id);
  } catch (e) {
    report(e);
  } finally {
    input('file').value = '';
  }
};
el('undo').onclick = () => history(undo, redo);
el('redo').onclick = () => history(redo, undo);
el('play').onclick = () => {
  status('预览');
  if (previewAxis !== axis) {
    load();
    frame = 0;
  }
  play();
};
el('prev').onclick = () => {
  stop();
  seek(frame - 1);
};
el('next').onclick = () => {
  stop();
  seek(frame + 1);
};
input('scrub').oninput = () => {
  stop();
  const requested = Number(input('scrub').value);
  scrubRequest = requestAnimationFrame(() => seek(requested));
};
input('audition').onchange = () => preview.audition(input('audition').checked);
for (const k of ['scenario','scenarioValue', 'distance', 'quality', 'shapes'])
  el(k).onchange = () => {
    input('scenarioValue').hidden=!['hold','release','health'].includes(select('scenario').value);
    if (document.body.dataset.page === 'flow' && activeFlow) {
      stop();
      currentPreview().load(axis);
      seek(0);
      return;
    }
    load();
    seek(frame);
  };
input('find').oninput = skillList;
select('group').onchange = skillList;
select('skills').onchange = () => changeSkill(select('skills').value);
el('skillPack').onclick = () => {
  try {
    packSkill(axis);
  } catch (e) {
    report(e);
  }
};
const openFlow = installFlowPanel(
  () => [...baseline.keys()].filter(id=>currentAsset('skill',id)===id).map((id) => drafts.get(id) ?? baseline.get(id)!),
  (root, index, flow) => {
    const next = structuredClone(drafts.get(root) ?? baseline.get(root)!);
    next.flows![index] = flow;
    validateSkill(next);
    if (axis.id !== root) changeSkill(root);
    edit((a) => (a.flows = next.flows));
  },
  ({ root, flow }, autoplay) => {
    if (autoplay && activeFlow === flow && axis.id === root) {
      stop();
      if (frame > 0) seek(0);
      status('连招试放');
      play();
      return;
    }
    changeSkill(root);
    clearTimeout(reloadTimer);
    activeFlow = flow;
    const p = currentPreview();
    p.flow = flow;
    p.load(axis);
    lanes();
    frame = 0;
    el('name').textContent = flow.name;
    status(autoplay ? '连招试放' : '连招预览');
    seek(0);
    if (autoplay) play();
  },
  () => {
    stop(); activeFlow = undefined; preview.flow = undefined;
    el('name').textContent = '连招预览'; el('skillId').textContent = ''; el('flowNow').textContent = '';
  },
  fileDownload,
);
el('flowHome').onclick = () => {
  stop();
  drawer.filter('flow');
  openFlow();
};
function refreshObjects() {
  for (const [id, a] of axes) if (!baseline.has(id)) baseline.set(id, structuredClone(a));
  skillList();
  render();
}
function suite(): ProjectConfig {
  const objects = projectObjects();
  for (const object of objects) {
    const draft = drafts.get(object.id);
    if (object.kind === 'skill' && draft) object.axis = structuredClone(draft);
  }
  const bySkill = new Map(objects.flatMap((o) => (o.kind === 'skill' ? [[o.id, o.axis] as const] : [])));
  return {
    version: 1,
    axes: nativeAxes.map((row) => drafts.get(row.id) ?? bySkill.get(row.id) ?? baseline.get(row.id)!),
    ...(activeProject.replacements?.length?{replacements:structuredClone(activeProject.replacements)}:{}),
    objects,
    ...(activeProject.gameplay?{gameplay:activeProject.gameplay}:{}),
    ...(activeProject.worldContent&&(activeProject.worldContent.scenes.length||activeProject.worldContent.dungeons.length)?{worldContent:structuredClone(activeProject.worldContent)}:{}),
    ...(statusAssets.size?{statuses:structuredClone([...statusAssets.values()])}:{}),
    ...(equipmentTemplates.size?{equipment:[...equipmentTemplates.values()].map(v=>structuredClone(v))}:{}),
    ...(equipmentReplacements.size?{equipmentReplacements:[...equipmentReplacements.values()].map(v=>structuredClone(v))}:{}),
    ...(importedModels.size?{models:[...importedModels.values()]}:{}),
    ...(bakedMotions.size?{motions:[...bakedMotions.values()]}:{}),
    ...(activeProject.battleAssets?{battleAssets:structuredClone(activeProject.battleAssets)}:{}),
    ...(activeProject.notifyClasses?{notifyClasses:structuredClone(activeProject.notifyClasses)}:{}),
    ...(modelRecords.size?{modelAssets:[...modelRecords.values()].map(r=>structuredClone(r))}:{}),
    ...(nativeMotionRecords.size?{motionAssets:[...nativeMotionRecords.values()].map(r=>structuredClone(r))}:{}),
    ...(gearPowers.sets.length||gearPowers.specials.length?{gearPowers:structuredClone(gearPowers)}:{}),
  };
}
setupObjects({
  saveSuite: () => saveSuite(selectedAsset()),
  current: () => axis,
  skill: (id) => {
    refreshObjects();
    changeSkill(id);
  },
  changed: refreshObjects,
  pause: stop,
  previewUnit: (u) => {
    const id = u.abilities.find((id) => axes.has(id));
    if (id) {
      changeSkill(id);
      currentPreview().unit = u;
      load();
      seek(0);
    }
  },
});
const assetPageHost = document.createElement('section');
assetPageHost.id = 'assetPageHost'; document.body.append(assetPageHost);
const opened = new Map<string,AssetEntry>();
const dirtyTabs=new Set<string>();
let tabKey='';
function selectedAsset():AssetRef {
  const r=opened.get(tabKey)!;
  return r.kind==='flow'||r.kind==='curve'?{kind:'skill',id:axis.id}:r;
}
const unitCatalog = () => {
  const all = units();
  for (const o of projectObjects()) if (o.kind==='unit') all.set(o.id,o);
  return all;
};
let drawerModels:ReturnType<typeof editorModels>;
let drawerUnits:ReturnType<typeof unitCatalog>;
function assetEntries(): AssetEntry[] {
  const list: AssetEntry[] = [];
  for (const [id,base] of baseline) {
    if(currentAsset('skill',id)!==id)continue;
    const a=drafts.get(id)??base;
    list.push({kind:'skill',id,name:a.display?.name??(a.rules?.name!==base.rules?.name?a.rules?.name??abilityName(definition(id)):abilityName({...definition(id),display:undefined})),folder:category(id)});
    for (const [i,f] of (a.flows??[]).entries()) list.push({kind:'flow',id:flowAssetId(id,f,i),name:f.name,folder:f.owner});
    if(a.powerEnvelope)list.push({kind:'curve',id,name:id+' · 强度',folder:'技能曲线'});
  }
  for(const [id,[name,type]] of Object.entries(nativeClasses))list.push({kind:'notify',id,name,folder:type==='state'?'状态':'即时'});
  for(const c of classCatalog().values())list.push({kind:'notify',id:c.id,name:c.name,folder:c.id.startsWith('battle.')?'战斗事件':'自定义',categories:[c.kind]});
  for(const id of PRESETS.keys())list.push({kind:'sound',id,name:id,folder:id.split('.')[0]});
  drawerUnits=unitCatalog();drawerModels=editorModels();
  for(const u of drawerUnits.values()) {
    list.push({kind:'unit',id:u.id,name:u.name,folder:u.player?'主控单位 / 职业':u.npc?.category==='proxy'?'NPC / 技能马甲':u.npc?.category==='summon'?'NPC / 召唤物':'NPC / 敌人'});
  }
  for(const m of drawerModels.values())list.push({kind:'model',id:m.id,name:m.name,folder:modelRecords.get(m.id)?.source?'模型副本':importedModels.has(m.id)?'导入的模型':m.visual.archetype});
  const fx = new Map(choicesFor('fx')); for(const o of projectObjects()) if(o.kind==='fx')fx.set(o.id,o.name);
  const effectDrafts = new Map(projectObjects().filter(o => o.kind === 'fx').map(o => [o.id,o]));
  for(const [id,name] of fx) {
    const o = effectDrafts.get(id) ?? fxObject(id);
    const period = o?.duration ?? sourceDuration(id), tail = o?.tail ?? 0;
    const info = o?.loop ? `循环 ${+period.toFixed(3)}s + ${+tail.toFixed(3)}s 拖尾` : `特效 · ${+(period+tail).toFixed(3)} s`;
    list.push({kind:'fx',id,name,info,folder:id.split('/')[0]===id?'特效':id.split('/')[0]});
  }
  for(const id of Object.keys(motionAssets))if(hasNativeMotion(id))list.push({kind:'motion',id,name:nativeMotionRecords.get(id)?.name??id,folder:Object.hasOwn(shippedMotions,id)?'动作':'动作副本'});
  for(const m of bakedMotions.values())list.push({kind:'motion',id:m.id,name:m.name,folder:'重定向动作'});
  for(const m of importedModels.values()){
    for(const a of m.motions)list.push({kind:'motion',id:a.id,name:a.name,folder:m.name});
  }
  for(const e of battles.values())list.push({kind:'battle',id:e.id,name:e.name,folder:'战斗事件'});
  const environment=worldContent();
  for(const [id,name] of new Map([...BLUEPRINTS.map(b=>[nativeSceneId(b.info.id),b.info.name] as const),...environment.scenes.map(s=>[s.id,s.name] as const)]))list.push({kind:'scene',id,name,folder:'场景流程'});
  for(const d of environment.dungeons)list.push({kind:'dungeon',id:d.id,name:d.name,folder:'已注册地下城'});
  for(const d of allStatuses()){
    const categories=[d.kind==='buff'?'正面效果':'负面效果'];
    if(d.aura||d.tags?.includes('aura'))categories.push('光环');
    if(d.dot||d.authoredModifiers?.some(m=>m.mode==='periodic'&&m.action==='damage'))categories.push('持续伤害');
    if(d.hot||d.authoredModifiers?.some(m=>m.mode==='periodic'&&m.action==='heal'))categories.push('持续治疗');
    list.push({kind:'status',id:d.id,name:statusAssets.get(d.id)?.name??statusName(d.id),folder:categories[0],categories});
  }
  for(const it of ITEM_BASES)list.push({kind:'gear',id:it.id,name:it.name,folder:it.slot});
  for(const data of gameplayEntries()){const val=gameplayValue(data.key);const name=val&&typeof val==='object'&&!Array.isArray(val)&&typeof val.name==='string'?val.name:data.id;list.push({kind:'gameplay',id:data.key,name,folder:dataGroups[data.group]});}
  return list;
}
let locateTree:ReturnType<typeof assetTree>|undefined;
function markTab(r:AssetEntry) {
  tabKey=refKey(r);
  opened.set(refKey(r),r);
  locateTree?.(r);
  paintTabs();
}
function paintTabs(){
  el('dirtyCount').textContent=`已修改 ${new Set([...dirtyTabs,...[...drafts.keys()].map(id=>'skill/'+id)]).size} 个资产`;
  el('assetTabs').replaceChildren(...[...opened.values()].map(v=>{
    const container=document.createElement('span');container.className='document-tab';
    const b=command(v.name,()=>openAsset(v));b.title=v.id;b.ariaCurrent=String(refKey(v)===tabKey);b.dataset.tab=refKey(v);b.dataset.kind=v.kind;
    if(dirtyTabs.has(refKey(v))||v.kind==='skill'&&drafts.has(v.id)){b.textContent+='  •';b.title+='（有未保存的修改）';}
    const close=command('×',()=>{
      if(opened.size===1)return;
      const current=refKey(v)===tabKey;opened.delete(refKey(v));
      if(current)openAsset([...opened.values()].at(-1)!);else paintTabs();
    });close.className='tab-close';close.ariaLabel='关闭标签 '+v.name;close.disabled=opened.size===1;
    container.append(b,close);return container;
  }));
}
document.addEventListener('dr-document-dirty',e=>{
  const item=(e as CustomEvent<AssetEntry>).detail;
  dirtyTabs.add(refKey(item));
  if(opened.has(refKey(item)))opened.set(refKey(item),item);
  else if(item.kind==='unit'||item.kind==='fx'){opened.set(refKey(item),item);tabKey=refKey(item);}
  paintTabs();
  if(document.body.classList.contains('drawer-open'))drawer.refresh();
});
function editClass(cls:NotifyClass){
  triggerEditor(cls,next=>{
    if(!('parameters'in next))return;
    activeProject.notifyClasses=[...(activeProject.notifyClasses??[]).filter(v=>v.id!==next.id),next];
    const entry:AssetEntry={kind:'notify',id:next.id,name:next.name};
    dirtyTabs.add(refKey(entry));markTab(entry);drawer.refresh();load();
  });
}
document.addEventListener('dr-notify',e=>openAsset({kind:'notify',id:(e as CustomEvent<string>).detail}));
function openAsset(r:AssetRef, key?:string) {
  if(['fx','unit','stats'].includes(document.body.dataset.page!)){
    try{previewObjectDrafts();}catch(e){report(e);return;}
  }
  const entry = 'name' in r ? r as AssetEntry : assetEntries().find(v=>refKey(v)===refKey(r));
  if(!entry)return report('找不到资产 '+r.id);
  if(r.kind==='sound'){inspectGameplay({...entry,kind:'gameplay',id:'audio/'+r.id});return;}
  if(r.kind==='notify'){
    const cls=classCatalog().get(r.id);
    if(cls)return editClass(cls.id.startsWith('battle.')?{...cls,id:'notify.custom.'+unique()}:cls);
    const [name,type]=nativeClasses[r.id as NativeClass];
    const d=dialogPage(name+' · '+r.id); d.append(type==='state'?'通知状态':type==='instant'?'即时通知':'即时通知 / 通知状态');return;
  }
  if(r.kind==='curve'){openAsset({kind:'skill',id:r.id});return;}
  if(r.kind==='gameplay'){
    if(r.id.startsWith('ability/')){const skill=assetEntries().find(v=>v.kind==='skill'&&v.id===r.id.slice(8));if(skill){inspectAxis(skill);return;}}
    inspectGameplay(entry);return;
  }
  stop(); leaveModelPage();markTab(entry); assetPageHost.replaceChildren();
  if (r.kind==='skill') {
    showWorkspace('skill'); if(axis.id!==r.id)changeSkill(r.id); else {load();render();}
    if(key)studio().select(key); seek(frame);
  } else if(r.kind==='unit'||r.kind==='fx'){
    openObject(r.kind,r.id);
    if(key&&r.kind==='fx'){const layer=el('objectProperties').querySelector<HTMLSelectElement>('[aria-label="选择发射器"]');if(layer){layer.selectedIndex=Number(key);layer.dispatchEvent(new Event('change'));layer.focus();}}
    if(key&&r.kind==='unit'){
      const state=[...el('objectProperties').querySelectorAll('button')];
      const obj=currentObject();
      if(obj?.kind==='unit'&&(obj.lifecycle?.states.some(s=>s.id===key)||obj.animation?.states.some(s=>s.id===key))){
        const title=obj.lifecycle?.states.some(s=>s.id===key)?'敌人生命周期':'动作动画状态机';
        state.find(b=>b.textContent===title)?.click();
        document.querySelector<HTMLButtonElement>('.machine-map [data-state="'+CSS.escape(key)+'"] button')?.click();
        return;
      }
      if(key.startsWith('starter/')){
        [...el('objectProperties').querySelectorAll('button')].find(b=>b.textContent==='属性与成长曲线')?.click();
        assetPageHost.querySelector('.stat-workspace')?.dispatchEvent(new CustomEvent('dr-starter-slot',{detail:key.slice(8)}));
        return;
      }
      const field=key.startsWith('skill/')?[...el('objItems').querySelectorAll('button')].find(b=>b.title===key.slice(6)):[...el('objectProperties').querySelectorAll<HTMLElement>('[data-field]')].find(n=>n.dataset.field===key);
      if(field){field.tabIndex=-1;field.focus();field.scrollIntoView({block:'nearest'});}
    }
  }
  else if(r.kind==='flow'){openFlow('',entry.id);if(key)[...document.querySelectorAll<HTMLButtonElement>('.flow-graph [data-state]')].find(n=>n.dataset.state===key)?.click();}
  else if(r.kind==='scene'||r.kind==='dungeon'){
    document.body.dataset.page=r.kind;
    const changed=(name:string)=>document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:r.kind,id:r.id,name}}));
    if(r.kind==='scene')scenePage(assetPageHost,r.id,changed,key);
    else dungeonPage(assetPageHost,r.id,changed);
  }
  else if(r.kind==='status'){
    document.body.dataset.page='status';statusPage(assetPageHost,r.id,name=>document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'status',id:r.id,name}})));
  }
  else if(r.kind==='battle'){
    document.body.dataset.page='battle';
    battlePage(assetPageHost,r.id,()=>document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'battle',id:r.id,name:battles.get(r.id)!.name}})),()=>{
      openAsset({kind:'skill',id:axis.id});insertAsset(studio(),r);
    });
  }
  else if(r.kind==='model'||r.kind==='motion'){
    document.body.dataset.page='model';
    const m=r.kind==='model'?editorModels().get(r.id):modelForMotion(r.id);
    if(m)void modelPage(assetPageHost,m,r.kind==='motion'?r.id:undefined).catch(report);
  } else {
    document.body.dataset.page='gear'; const item=ITEM_BASES.find(x=>x.id===r.id)!;
    gearPage(assetPageHost,item,()=>{document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'gear',id:r.id,name:equipmentTemplates.get(r.id)?.name??item.name}}));status('装备草稿已修改');drawer.refresh();},id=>openAsset({kind:'gear',id}));
  }
}
function inspectAxis(r:AssetEntry){
  const value=drafts.get(r.id)??baseline.get(r.id)!;
  inspectData({title:r.name+' · 完整技能轴',key:'axis/'+r.id,value:structuredClone(value) as unknown as DataValue,schema:dataRoots.axis,commit:next=>{
    validateAxis(next);if(next.id!==r.id)throw Error('轴标识不匹配');openAsset(r);
    edit(a=>{for(const k of Object.keys(a))Reflect.deleteProperty(a,k);Object.assign(a,structuredClone(next));}, true);
  }});
}
function inspectGameplay(r:AssetEntry){
  const group=r.id.split('/')[0],d=inspectData({title:r.name+' · '+dataGroups[group as keyof typeof dataGroups],key:r.id,schema:dataRoots[group],value:gameplayValue(r.id),commit:async value=>{
    const p=suite();p.gameplay=overrideGameplay(p.gameplay,r.id,value);validateProject(p);
    await activate(currentTarget(),{project:p,etag:remoteRevision,draft:true});
  }});
  if(group==='ability'){const id=r.id.slice(8),a=assetEntries().find(v=>v.kind==='skill'&&v.id===id);if(a)d.querySelector('footer')!.prepend(command('编辑生效的技能轴',()=>{d.close();inspectAxis(a);}));}
}
function showLinks(r:AssetEntry) {
  const snapshot=suite();
  const links=assetLinks([...baseline].map(([id,a])=>drafts.get(id)??a),[...unitCatalog().values()],snapshot.objects.filter(o=>o.kind==='fx'),snapshot);
  const d=dialogPage(r.name+' · 引用关系');
  for(const [label,reverse] of [['引用的资产',false],['使用此资产',true]] as const){
    const h=document.createElement('h3');h.textContent=label;d.append(h);
    const matches=links.filter(l=>refKey(reverse?l.ref:l.owner)===refKey(r));
    if(!matches.length)d.append('无');
    for(const l of matches){const target=reverse?l.owner:l.ref;d.append(command(`${l.field} · ${target.id}`,()=>{d.close();openAsset(target,reverse?l.clip:undefined);}));}
  }
}
function removeAsset(r:AssetEntry) {
  const p=suite(),uses=assetLinks(p.axes.concat(p.objects.flatMap(o=>o.kind==='skill'?[o.axis]:[])),[...unitCatalog().values()],p.objects.filter(o=>o.kind==='fx'),p)
    .filter(l=>refKey(l.ref)===refKey(r)&&refKey(l.owner)!==refKey(r));
  const d=dialogPage(`删除 ${r.name}`);const info=document.createElement('p');
  const native=builtInAsset(p,r);
  const legacy=p.replacements?.filter(row=>row.to.kind===r.kind&&row.to.id===r.id)??[];
  info.textContent=uses.length?`还有 ${uses.length} 处引用，请先选择替换资产。`:'此资产没有其他使用位置。';d.append(info);
  for(const l of uses){const row=document.createElement('div');row.textContent=l.owner.id+' · '+l.field;d.append(row);}
  for(const l of legacy){const row=document.createElement('div');row.textContent='历史引用 · '+l.from.id;d.append(row);}
  if(native)d.append('旧存档和游戏内置引用将使用选定的替代资产。');
  const commit=async(replacement?:string)=>{
    const copy=structuredClone(p);
    if(replacement && r.kind!=='gear'){
      const saved=new Set(copy.objects.filter(o=>o.kind==='unit').map(o=>o.id));
      for(const owner of uses.map(l=>l.owner))if(owner.kind==='unit'&&!saved.has(owner.id)){
        const u=unitCatalog().get(owner.id);if(u){copy.objects.push(structuredClone(u));saved.add(owner.id);}
      }
    }
    if(replacement){
      try{replaceReferences(copy,r,replacement);}
      catch(error){info.textContent=String(error);return;}
      if(native&&(r.kind==='skill'||r.kind==='unit'||r.kind==='fx'))(copy.replacements??=[]).push({from:{kind:r.kind,id:r.id},to:{kind:r.kind,id:replacement}});
    }
    copy.objects=copy.objects.filter(o=>o.id!==r.id||o.kind!==r.kind);
    if(r.kind==='status')copy.statuses=copy.statuses?.filter(s=>s.id!==r.id);
    if(copy.worldContent){
      if(r.kind==='scene')copy.worldContent.scenes=copy.worldContent.scenes.filter(s=>s.id!==r.id);
      if(r.kind==='dungeon')copy.worldContent.dungeons=copy.worldContent.dungeons.filter(s=>s.id!==r.id);
    }
    if(r.kind==='gear'){
      const old=getItemBase(r.id),next=replacement&&getItemBase(replacement);
      if(!old||!next||!compatibleEquipment(old,next)){info.textContent='请选择同部位且原职业可以穿戴的替代装备';return;}
      copy.equipment=copy.equipment?.filter(v=>v.id!==r.id);
      const {id,slot,name,icon,iconAsset,role,main,secondaries}=old;
      (copy.equipmentReplacements??=[]).push({previous:{id,slot,name,icon,iconAsset,role,main,secondaries:[...secondaries]},to:{kind:'gear',id:next.id}});
    }
    if(r.kind==='model'){
      const record=modelRecords.get(r.id);
      copy.modelAssets=(copy.modelAssets??[]).filter(v=>v.id!==r.id);
      if(importedModels.has(r.id))copy.models=copy.models?.filter(v=>v.id!==r.id);
      else if(!record?.source)copy.modelAssets.push({id:r.id,name:r.name,removed:true,...(replacement?{source:{kind:'model' as const,id:replacement}}:{})});
    }
    if(r.kind==='battle')eraseBattle(copy.battleAssets??={items:[],removed:[]},r.id);
    if(r.kind==='motion'){
      const imported=copy.models?.find(m=>m.motions.some(c=>c.id===r.id));
      if(imported)imported.motions=imported.motions.filter(c=>c.id!==r.id);
      copy.motions=copy.motions?.filter(v=>v.id!==r.id);
      copy.motionAssets=(copy.motionAssets??[]).filter(v=>v.id!==r.id);
      if(Object.hasOwn(shippedMotions,r.id)){
        if(!replacement||!hasNativeMotion(replacement)){info.textContent='请选择可供当前骨架采样的原生替代动作';return;}
        copy.motionAssets.push({id:r.id,name:r.name,source:{kind:'motion',id:nativeSource(replacement)},removed:true});
      }
    }
    try{validateProject(copy);await rememberDeleted({project:p,etag:remoteRevision,draft:true});await activate(currentTarget(),{project:copy,etag:remoteRevision,draft:true});}
    catch(e){info.textContent=String(e);}
  };
  const runtimeMotion=r.kind==='motion'&&Object.hasOwn(shippedMotions,r.id);
  const equipment=r.kind==='gear'?getItemBase(r.id):undefined;
  if(equipment)d.append('选择替代模板后，新掉落和初始装备使用该模板。已获得装备按原词条和强化档位读取。');
  if(runtimeMotion)d.append('此动作属于内置动作库。请选择同类骨架动作承接游戏中的默认播放。');
  const needsReplacement=uses.length||runtimeMotion||equipment||native||legacy.length;
  const unit=r.kind==='unit'?unitCatalog().get(r.id):undefined;
  const roomSkill=(id:string)=>{const obj=authored.get('skill/'+id);return (obj?.kind==='skill'?obj.base:id).startsWith('beat.');};
  d.append(command(needsReplacement?'替换全部引用并删除…':'删除资产',()=>{
    if(!needsReplacement)void commit();else chooseAsset('选择替换资产',assetEntries().filter(a=>a.kind===r.kind&&a.id!==r.id&&
      (!unit||drawerUnits.get(a.id)?.player===unit.player&&(!unit.player||CLASS_ROLE[unit.base as ClassKey]===CLASS_ROLE[drawerUnits.get(a.id)!.base as ClassKey]))&&
      (r.kind!=='skill'||roomSkill(r.id)===roomSkill(a.id))&&(!equipment||compatibleEquipment(equipment,getItemBase(a.id)!))&&(!runtimeMotion||
      (hasNativeMotion(a.id)&&nativeSource(a.id)!==r.id&&nativeMotionFamily(nativeSource(a.id))===nativeMotionFamily(r.id)))),a=>void commit(a.id));
  }));
}
function modelForMotion(id:string,models=editorModels()){
  const target=bakedMotions.get(id)?.target;
  if(target)return models.get(target);
  const imported=importedModels.get(id.split('/')[0]);if(imported)return models.get(imported.id);
  const preferred=models.get(modelForSkill(axis.id).model);
  const fits=(u:NonNullable<typeof preferred>)=>!importedModels.has(sourceModel(u.model))&&compatibleMotion(id,u.visual.archetype,enemyLooks.get(sourceModel(u.model)));
  return preferred&&fits(preferred)?preferred:[...models.values()].find(fits);
}
async function copyMotion(id:string,name:string){
  if(hasNativeMotion(id)){
    const copy={id:'motion.'+unique(),name,source:{kind:'motion' as const,id:nativeSource(id)}};
    installNativeMotion(copy);return copy;
  }
  const original=bakedMotions.get(id);
  if(original){const m={...structuredClone(original),id:'rt.'+unique(),name};bakedMotions.set(m.id,m);return m;}
  const model=modelForMotion(id),duration=motionLength(id);
  if(!model||!duration)throw Error('没有可用于复制此动作的骨架');
  const src=await motionRig(model);
  try{
    const dst=await motionRig(model);
    try{const m=bakeRetarget(src,dst,id,model.model,name,new Map(dst.bones.map(b=>[b.name,b.name])),duration);bakedMotions.set(m.id,m);return m;}
    finally{dst.dispose();}
  }finally{src.dispose();}
}
function referenceName(r:AssetRef){
  if(!r.id)return;
  if(r.kind==='fx')return fxObject(r.id)?.name??parts[r.id as keyof typeof parts];
  if(r.kind==='skill')return (drafts.get(r.id)??baseline.get(r.id))?.display?.name??(definition(r.id)&&abilityName(definition(r.id)));
  if(r.kind==='status'&&hasStatusDef(r.id))return statusName(r.id);
  if(r.kind==='battle')return battles.get(r.id)?.name;
}
function studioIcon(r:AssetRef){
    if(r.kind==='status'&&hasStatusDef(r.id))return iconArt(statusArtId(statusAssets.get(r.id)?.base??r.id),getStatus(r.id).icon??'✦');
    if(r.kind==='scene'||r.kind==='dungeon'){
      const scene=r.kind==='scene'?r.id:worldContent().dungeons.find(d=>d.id===r.id)?.stages[0];
      const source=worldContent().scenes.find(s=>s.id===scene)?.source??(scene?.startsWith('scene:')?scene.slice(6):undefined);
      if(source)return illustration('route.'+source,'',true)??undefined;
    }
    if(r.kind==='battle'){
      const event=battles.get(r.id)?.effect.type;
      const marks={damage:'arc',heal:'bloom',status:'sigil',projectile:'bolt',shield:'shield',hitVolume:'ring',zone:'ring',dash:'dash'} as const;
      return glyph(symbol(marks[event as keyof typeof marks]??'burst','#cfad78'),battles.get(r.id)?.name??r.id,32);
    }
    if(r.kind==='skill'){
      const def=definition(r.id);
      if(!def)return;
      const art=(drafts.get(r.id)??baseline.get(r.id))?.display?.iconAsset??'skill.'+r.id;
      return iconArt(art,()=>glyph(skillGlyphDef(def),abilityName(def),32));
    }
    if(r.kind==='gear')return iconArt(gearIconId(r.id),ITEM_BASES.find(v=>v.id===r.id)?.icon??'◇');
    if(['fx','motion','unit','model'].includes(r.kind)){
      const img=document.createElement('img');img.alt='';img.draggable=false;
      const m=r.kind==='model'?(drawerModels??editorModels()).get(r.id):r.kind==='motion'?modelForMotion(r.id,drawerModels):r.kind==='unit'?(drawerUnits??units()).get(r.id):undefined;
      const imported=m&&importedModels.get(sourceModel(m.model));
      const job=m?motionThumb(m,r.kind==='motion'?r.id:imported?.motions[0]?.id??'idle'):thumbnail(r.kind,r.id);
      void job.then(url=>{img.src=url;}).catch(()=>{});return img;
    }
    return undefined;
}
const drawer=contentBrowser({entries:assetEntries,open:openAsset,starred:r=>starred(refKey(r)),
  icon:studioIcon,
  context:(ev,r,refresh)=>{
    const actions:[string,()=>void][]=[['打开编辑',()=>openAsset(r)],['资产属性',()=>{
      const d=dialogPage(r.name+' · 资产属性');
      for(const [label,value] of [['名称',r.name],['资产 ID',r.id],['目录',r.folder??'内容']]){const row=document.createElement('p');row.textContent=`${label}　${value}`;d.append(row);}
      d.append(command('编辑属性',()=>{d.close();openAsset(r);}),command('查看引用',()=>{d.close();showLinks(r);}));
    }],['查看引用',()=>showLinks(r)]];
    if(r.kind==='gameplay'&&r.id.startsWith('ability/'))actions.push(['编辑继承模板',()=>inspectGameplay(r)]);
    if(r.kind==='skill')actions.push(['编辑完整技能轴',()=>inspectAxis(r)],['导出依赖包',()=>packSkill(drafts.get(r.id)??baseline.get(r.id)!)]);
    if(r.kind==='unit'||r.kind==='fx')actions.push(['导出依赖包',()=>{openAsset(r);el('objPack').click();}]);
    if(r.kind==='battle')actions.push(['编辑完整效果字段',()=>{const value=battles.get(r.id)!;inspectData({title:r.name,key:'battle/'+r.id,schema:dataRoots.effect,value:structuredClone(value.effect) as unknown as DataValue,commit:next=>{const effect=next as unknown as EffectDef;const sample={...structuredClone(axis),events:[{key:'inspect',phase:'release',at:0,effect}],tracks:undefined};validateAxis(sample);storeBattle({...value,effect});refresh();openAsset(r);}}); }]);
    if(r.kind==='scene'||r.kind==='dungeon')actions.push(['克隆',()=>{const source=r.kind==='scene'?sceneAsset(r.id):worldContent().dungeons.find(d=>d.id===r.id)!;const copy={...structuredClone(source),id:r.kind+'.'+unique(),name:source.name+' 副本'};saveWorldAsset(copy);refresh();openAsset({kind:r.kind,id:copy.id});dirtyTabs.add(r.kind+'/'+copy.id);paintTabs();}]);
    if(r.kind==='status')actions.push(['克隆',()=>{const original=readStatusAsset(r.id);const copy={...original,id:'st.custom.'+unique(),name:original.name+' 副本'};storeStatusAsset(copy);refresh();openAsset({kind:'status',id:copy.id});dirtyTabs.add('status/'+copy.id);paintTabs();}]);
    if(r.kind==='battle'){
      const value=battles.get(r.id)!;
      actions.push(['克隆',()=>{const copy={...structuredClone(value),id:'event.'+unique(),name:r.name+' 副本'};storeBattle(copy);refresh();openAsset({kind:'battle',id:copy.id});}],
        ['重命名',()=>askValues('战斗事件名称',[['名称',r.name]],([name])=>{storeBattle({...value,name});refresh();})],['删除',()=>removeAsset(r)]);
    }
    if(r.kind==='motion'){
      actions.push(['克隆',()=>{void copyMotion(r.id,r.name+' 副本').then(m=>{document.dispatchEvent(new CustomEvent('dr-asset-created',{detail:{kind:'motion',id:m.id}}));openAsset({kind:'motion',id:m.id});}).catch(report);}]);
    }
    if(r.kind==='model'){
      actions.push(['克隆',()=>{const m={id:'model.'+unique(),name:r.name+' 副本',source:{kind:'model' as const,id:sourceModel(r.id)}};putModel(m);refresh();openAsset({kind:'model',id:m.id});dirtyTabs.add('model/'+m.id);paintTabs();}]);
    }
    if(r.kind==='motion'&&hasNativeMotion(r.id))
      actions.push(['重命名',()=>askValues('动作名称',[['名称',r.name]],([name])=>{
        installNativeMotion({id:r.id,name,source:{kind:'motion',id:nativeSource(r.id)}});refresh();markTab({kind:'motion',id:r.id,name});dirtyTabs.add(refKey(r));paintTabs();
      })]);
    const editableMotion=r.kind==='motion'?(bakedMotions.get(r.id)??importedModels.get(r.id.split('/')[0])?.motions.find(m=>m.id===r.id)):undefined;
    if(editableMotion){
      actions.push(['重命名',()=>askValues('动作名称',[['名称',r.name]],([name])=>{
        if(!name.trim())throw Error('名称不能为空');
        editableMotion.name=name.trim();refresh();
        document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'motion',id:r.id,name:editableMotion.name}}));
        if(tabKey===refKey(r))openAsset({kind:'motion',id:r.id});
      })]);
    }
    if(r.kind==='flow'){
      const source=[...baseline].map(([id,a])=>drafts.get(id)??a).find(a=>a.flows?.some((f,i)=>flowAssetId(a.id,f,i)===r.id))!;
      const change=(action:'clone'|'delete'|'rename',name=r.name)=>{
        showWorkspace('skill');changeSkill(source.id);
        edit(a=>{a.flows=(a.flows??[]).map((f,i)=>({...f,id:flowAssetId(a.id,f,i)}));const i=a.flows.findIndex(f=>f.id===r.id);
          if(action==='delete')a.flows.splice(i,1);else if(action==='rename')a.flows[i].name=name;else a.flows.push({...structuredClone(a.flows[i]),id:'flow.'+unique(),name});});
        drawer.refresh();
      };
      actions.push(['克隆',()=>change('clone',r.name+' 副本')],['重命名',()=>askValues('连招名称',[['名称',r.name]],([name])=>change('rename',name))],['删除',()=>{const d=dialogPage('删除连招');d.append('所属技能　'+source.id,command('删除此连招',()=>{d.close();change('delete');}));}]);
    }
    if(r.kind==='skill') actions.push(['克隆',()=>createSkill(drafts.get(r.id)??baseline.get(r.id)!,id=>openAsset({kind:'skill',id}))]);
    if(r.kind==='unit'||r.kind==='fx')actions.push(['克隆',()=>{openAsset(r);el('objClone').click();}]);
    if(r.kind==='fx'){
      const timing=(what:'speed'|'trim')=>{
        openAsset(r);
        if(currentObject()?.id===r.id && document.body.dataset.page==='fx')
          libraryTiming(r.id,what,refresh);
      };
      actions.push(['加速',()=>timing('speed')],['裁剪',()=>timing('trim')]);
    }
    if(r.kind==='gear')actions.push(['克隆',()=>{openAsset(r);[...assetPageHost.querySelectorAll('button')].find(b=>b.textContent==='克隆装备')?.click();}]);
    if(['skill','unit','fx','gear','model','status','scene','dungeon'].includes(r.kind))actions.push(['重命名',()=>{
      askValues('资产显示名称',[['名称',r.name]],([name])=>{
        if(!name.trim())throw Error('名称不能为空');
        if(r.kind==='skill'){openAsset(r);edit(a=>{(a.display??={}).name=name;if(a.rules)a.rules.name=name;});const o=authored.get('skill/'+r.id);if(o)o.name=name;}
        else if(r.kind==='gear'){const g=ITEM_BASES.find(g=>g.id===r.id)!;installEquipment({...g,...equipmentTemplates.get(r.id),name,drop:equipmentTemplates.get(r.id)?.drop??{minDepth:1,maxDepth:50,weight:1,source:'any'}});}
        else if(r.kind==='model'){const m=importedModels.get(r.id);if(m)m.name=name;else putModel({...modelRecords.get(r.id),id:r.id,name});}
        else if(r.kind==='status'||r.kind==='scene'||r.kind==='dungeon'){
          if(r.kind==='status')storeStatusAsset({...readStatusAsset(r.id),name});
          else saveWorldAsset({...(r.kind==='scene'?sceneAsset(r.id):worldContent().dungeons.find(d=>d.id===r.id)!),name});
          dirtyTabs.add(refKey(r));openAsset({...r,name} as AssetEntry);paintTabs();
        }
        else {openAsset(r);const n=el('objectProperties').querySelector<HTMLInputElement>('input');if(n){n.value=name;n.dispatchEvent(new Event('change'));}}
        refresh();
      });
    }]);
    if((r.kind==='motion'&&(editableMotion||hasNativeMotion(r.id)))||['model','gear','skill','unit','fx','dungeon'].includes(r.kind)||
       r.kind==='scene'&&!BLUEPRINTS.some(b=>nativeSceneId(b.info.id)===r.id)||
       r.kind==='status'&&statusAssets.has(r.id)&&!nativeStatus(r.id))actions.push(['删除',()=>removeAsset(r)]);
    actions.push([starred(refKey(r))?'取消收藏':'收藏',()=>{favorite(refKey(r));refresh();document.dispatchEvent(new Event('dr-project-saved'));}]);menu(ev,actions);
  }});
configureReferences({open:openAsset,locate:drawer.locate,icon:studioIcon,name:referenceName});
document.addEventListener('dr-model-source',e=>{
  const {id,source}=(e as CustomEvent<{id:string;source:string}>).detail,record=modelRecords.get(id);
  if(!record?.source)return;
  const next={...record,source:{kind:'model' as const,id:source}},candidate=suite();
  candidate.modelAssets=(candidate.modelAssets??[]).map(m=>m.id===id?next:m);
  try{validateProject(candidate);putModel(next);dirtyTabs.add('model/'+id);drawer.refresh();openAsset({kind:'model',id});}
  catch(error){report(error);}
});
installContextMenus(drawer.locate,openAsset);
document.addEventListener('dr-favorite-change',()=>{drawer.refresh();document.dispatchEvent(new Event('dr-project-saved'));});
document.addEventListener('dr-asset-created',e=>{activeProject.motions=[...bakedMotions.values()];const r=(e as CustomEvent<AssetRef>).detail;if(r)dirtyTabs.add(refKey(r));drawer.refresh();paintTabs();status('重定向动作草稿已更新');});
el('drawerToggle').onclick=()=>drawer.show(!document.body.classList.contains('drawer-open'));
el('formation').onclick=()=>formationEditor(formations.get(axis.id),preview.distance,assetEntries().filter(r=>r.kind==='unit'),f=>{
  if(f)formations.set(axis.id,f);else formations.delete(axis.id);
  preview.formation=f;stop();currentPreview().load(axis);seek(0);play();
});
el('browseCurrent').onclick=()=>{const current=opened.get(tabKey);if(current)drawer.locate(current);};
const contentDock=el('contentDrawer'),glb=document.createElement('input');glb.type='file';glb.accept='.glb';glb.hidden=true;
async function loadModel(file:File){
  try{
    const target=currentTarget();modelServer(target.origin);
    const m=await importModel(file,uploadModel);
    activeProject.models=[...importedModels.values()];drawer.locate({kind:'model',id:m.id});openAsset({kind:'model',id:m.id});status('已导入模型，保存整套配置后生效');
  }catch(e){report(e);}
}
modelServer(currentTarget().origin);
glb.onchange=()=>{if(glb.files?.[0])void loadModel(glb.files[0]);glb.value='';};
contentDock.querySelector('.drawer-commands')!.append(command('完整项目字段',()=>{inspectData({title:'项目草稿 · 完整字段',key:'project',value:structuredClone(suite()) as unknown as DataValue,commit:async next=>{const p=next as unknown as ProjectConfig;validateProject(p);await activate(currentTarget(),{project:p,etag:remoteRevision,draft:true});}});}),command('导入 GLB',()=>glb.click()),glb);
contentDock.querySelector('.drawer-commands')!.append(command('＋ 添加',()=>{
  const d=dialogPage('新建资产');
  function createMontage(example?:ReturnType<typeof showcaseA>){
    d.close();const template=baseline.get('tank.slam')!;
    createSkill(template,id=>{
      openAsset({kind:'skill',id});
      const name=axis.display?.name??id,m=example??emptyMontage(id,name);
      for(const t of m.triggers??[])for(const ev of t.events)if(ev.key===m.id)ev.key=id;
      m.id=id;m.defaults.name=name;m.defaults.display={name};
      change(axisProjection(m));selected='timing';render();
    });
  }
  d.append(command('空白蒙太奇',()=>createMontage()),command('示例 A · 三连击',()=>createMontage(showcaseA())),
    command('示例 B · 蓄力重击',()=>createMontage(showcaseB())),command('示例 C · 加速引导',()=>createMontage(showcaseC())),
    command('通知类',()=>{d.close();editClass({id:'notify.custom.'+unique(),name:'新通知',kind:'instant',parameters:[]});}),
    command('技能',()=>{d.close();createSkill(axis,id=>openAsset({kind:'skill',id}));}),
    command('场景',()=>{d.close();chooseAsset('选择场景模板',assetEntries().filter(v=>v.kind==='scene'),r=>askValues('新建场景',[['名称',r.name+' 副本']],([name])=>{const id='scene.'+unique();saveWorldAsset({...structuredClone(sceneAsset(r.id)),id,name});drawer.filter('scene');openAsset({kind:'scene',id});dirtyTabs.add('scene/'+id);paintTabs();}));}),
    command('地下城',()=>{d.close();chooseAsset('选择首个场景',assetEntries().filter(v=>v.kind==='scene'),r=>askValues('新建地下城',[['名称',r.name+' 地下城']],([name])=>{const id='dungeon.'+unique();saveWorldAsset({id,name,description:name,stages:[r.id],timeLimit:600,difficulty:[{depth:1,hp:1,damage:1}],penalties:[]});drawer.filter('dungeon');openAsset({kind:'dungeon',id});dirtyTabs.add('dungeon/'+id);paintTabs();}));}),
    command('状态效果',()=>{d.close();askValues('新建状态',[['名称','新状态']],([name])=>{const id='st.custom.'+unique();storeStatusAsset({id,name,description:'',kind:'buff',duration:5});drawer.filter('status');openAsset({kind:'status',id});dirtyTabs.add('status/'+id);paintTabs();});}),
    command('特效',()=>{d.close();openObject('fx');el('objNew').click();}),
    command('单位',()=>{d.close();openObject('unit');el('objNew').click();}),
    command('连招状态机',()=>{d.close();showWorkspace('skill');
      const owners=assetEntries().filter(r=>r.kind==='unit');
      chooseAsset('选择连招所属单位',owners,u=>askValues('新建连招',[['名称',u.name+'连招']],([name])=>{
        if(!name.trim())throw Error('请输入连招名称');
        edit(a=>{(a.flows??=[]).push({id:'flow.'+unique(),owner:u.id,name,trigger:'attack',steps:[a.id],window:1,edges:[]});});
        openFlow(name);drawer.filter('flow');
      }));
    }),command('装备',()=>{d.close();const all=assetEntries().filter(r=>r.kind==='gear');chooseAsset('选择装备模板',all,r=>{openAsset(r);[...assetPageHost.querySelectorAll('button')].find(b=>b.textContent==='克隆装备')?.click();});}));
}));
if(sessionStorage.getItem('dr.asset-delete.undo'))contentDock.querySelector('footer')!.append(command('撤销删除',()=>{
  void undoDeleted().catch(report);
}));
contentDock.ondragover=e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault();};
contentDock.ondrop=e=>{const f=e.dataTransfer?.files[0];if(f){e.preventDefault();void loadModel(f);}};
el('unitHome').onclick = () => {drawer.filter('unit');openAsset({kind:'unit',id:unitCatalog().keys().next().value!});};
el('fxHome').onclick = () => {drawer.filter('fx');openAsset({kind:'fx',id:fxIds().includes(asset)?asset:fxIds()[0]});};
for (const [kind,label] of [['status','Buff'],['scene','场景'],['dungeon','关卡'],['gear','装备'],['model','模型']] as const) {
  const btn = command(label, () => drawer.filter(kind));
  btn.title = '筛选' + label + '资产';
  el('flowHome').parentElement!.append(btn);
}
el('drawerToggle').title = 'Ctrl + K 全局搜索 · Ctrl + Space 显示或收起';
function editCurrentJSON() {
  const page = document.body.dataset.page;
  if(page==='flow')return el('flowJson').click();
  const r = opened.get(tabKey);
  if (page === 'skill') return jsonSheet({kind:'skill',id:axis.id}, asMontage(axis), v => {
    const source=v as SkillAsset;
    if(source.version!==1&&source.version!==2)throw Error('未知技能版本');
    validateSkill(source);
    multi.clear();
    selected='skill';
    change(axisProjection(asMontage(source)));
  }, fileDownload);
  const obj = currentObject();
  if (obj && (page === 'unit' || page === 'fx' || page === 'stats'))
    return jsonSheet(obj, obj, v => editObjectJSON(v as typeof obj), fileDownload);
  if (!r) return;
  const data = suite();
  const notify = (name:string) => {
    document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{...r,name}}));
    openAsset({...r,name} as AssetEntry);
  };
  if(r.kind==='gear'){
    type Gear=import('../data/items').EquipmentTemplate;
    assetPageHost.querySelector('aside')?.dispatchEvent(new CustomEvent('dr-gear-json',{detail:{
      show:(value:Gear,apply:(t:Gear)=>void)=>jsonSheet(r,value,v=>{
        const next=v as Gear;
        data.equipment=[...(data.equipment??[]).filter(g=>g.id!==r.id),next];
        validateProject(data);
        apply(next);
      },fileDownload),
    }}));
    return;
  }
  if (r.kind === 'status') return jsonSheet(r, readStatusAsset(r.id), v => {
    const next = v as ReturnType<typeof readStatusAsset>;
    data.statuses = [...(data.statuses??[]).filter(s=>s.id!==r.id),next];
    validateProject(data);
    storeStatusAsset(next);
    notify(next.name);
  }, fileDownload);
  if (r.kind === 'scene' || r.kind === 'dungeon') {
    const world = data.worldContent = structuredClone(worldContent());
    const entry = r.kind === 'scene' ? sceneAsset(r.id) : world.dungeons.find(d=>d.id===r.id)!;
    return jsonSheet(r, entry, v => {
      const next = v as typeof entry;
      if ('stages' in next && r.kind === 'dungeon') world.dungeons = [...world.dungeons.filter(d=>d.id!==r.id),next];
      else if ('regions' in next && r.kind === 'scene') world.scenes = [...world.scenes.filter(s=>s.id!==r.id),next];
      else throw Error('场景或关卡结构不匹配');
      validateProject(data);
      saveWorldAsset(next);
      notify(next.name);
    }, fileDownload);
  }
  if (r.kind === 'battle') return jsonSheet(r, battles.get(r.id), v => {
    const next = v as import('../objects/battleAssets').BattleAsset;
    const library = data.battleAssets ??= {items:[],removed:[]};
    library.items = [...library.items.filter(b=>b.id!==r.id),next];
    validateProject(data);
    storeBattle(next);
    notify(next.name);
  }, fileDownload);
  status('此页可通过「项目服务器」导出整套配置');
}
el('flowHome').parentElement!.append(command('JSON',editCurrentJSON));
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')|| (e.target instanceof HTMLElement && e.target.matches('input,textarea,select,[contenteditable]')))return;
  if(e.ctrlKey&&e.code==='Space'){e.preventDefault();el('drawerToggle').click();}
  else if (document.body.dataset.page === 'skill' && (e.key === 'Delete' || e.key === 'Backspace') &&
      !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey &&
      !(e.target instanceof Element && e.target.closest('#contentDrawer, #assetTabs, #objectMenu'))) {
    e.preventDefault();
    el('del').click();
  }
  else if(['fx','unit'].includes(document.body.dataset.page!)&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'objSave':e.key.toLowerCase()==='y'||e.shiftKey?'objRedo':'objUndo').click();
  }
  else if(document.body.dataset.page==='gear'&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'save':e.key.toLowerCase()==='y'||e.shiftKey?'gearRedo':'gearUndo').click();
  }
  else if(['scene','dungeon'].includes(document.body.dataset.page!)&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'save':e.key.toLowerCase()==='y'||e.shiftKey?'worldRedo':'worldUndo').click();
  }
  else if(document.body.dataset.page==='flow'&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'save':e.key.toLowerCase()==='y'||e.shiftKey?'flowRedo':'flowUndo').click();
  }
  else if(document.body.dataset.page==='battle'&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'save':e.key.toLowerCase()==='y'||e.shiftKey?'battleRedo':'battleUndo').click();
  }
  else if(document.body.dataset.page==='skill'&&e.ctrlKey&&['s','z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();el(({s:'save',z:e.shiftKey?'redo':'undo',y:'redo',d:'copy'} as Record<string,string>)[e.key.toLowerCase()]).click();
  }
});
document.addEventListener('dr-open-asset',ev=>openAsset((ev as CustomEvent<AssetRef>).detail));
el('skillHome').onclick = () => {
  drawer.filter('skill');markTab({kind:'skill',id:axis.id,name:abilityName(definition(axis.id))});
  showWorkspace('skill');
  refreshObjects();
  if (preview) preview.unit = undefined;
  load();
  seek(frame);
};
el('newSkill').onclick = () => createSkill(axis, changeSkill);
opts(select('group'), [['', '全部技能'], ...entries([...new Set([...axes.keys()].map(category))])]);
skillList();
render();
markTab({kind:'skill',id:axis.id,name:abilityName(definition(axis.id))});
installEditorMenus();
installModules(drawer.hooks);
fieldAssets(assetEntries);
locateTree=assetTree(drawer.hooks,r=>authored.has(refKey(r))||r.id.includes('.custom.')||r.id.startsWith('event.'));
locateTree(opened.get(tabKey)!);
el('linksHome').onclick=()=>showLinks(opened.get(tabKey)!);
function triggers(vars=false){
  stop();const h=studio();
  triggerEditor(h.value,v=>{if('version'in v){openAsset({kind:'skill',id:v.id});change(axisProjection(v));}},vars);
}
el('triggerHome').onclick=()=>triggers();
document.addEventListener('keydown',e=>{if(!document.querySelector('dialog[open]')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){
  e.preventDefault();triggers(true);
}});
el('testSkill').onclick=()=>{openAsset({kind:'skill',id:axis.id});seek(0);play();};
for(const name of ['dr-copy','dr-paste'])document.addEventListener(name,()=>fieldCommand(name));
installOutline(el('lanes'));
detailsFilter(el('fields'),document.querySelector('.details-filter')!);
drawer.show(false);
status(`${axes.size} 个技能`);
const saveSuite = serverPanel(
  suite,
  status,
  (data) => fileDownload('DungeonRush-project.json',{...data,gameplay:fullGameplay()}),
  (data,current) => {
    acceptSavedObjects(data.objects.filter(r=>!current||refKey(r)===refKey(current)));
    for (const saved of [...data.axes, ...data.objects.flatMap((o) => (o.kind === 'skill' ? [o.axis] : []))]) {
      if(current&&(current.kind!=='skill'||current.id!==saved.id))continue;
      baseline.set(saved.id, saved);
      if (JSON.stringify(drafts.get(saved.id)) === JSON.stringify(saved)) drafts.delete(saved.id);
    }
    for(const r of [...opened.values()]){
      if(current&&refKey(r)!==refKey(current))continue;
      if(r.kind==='skill' && drafts.has(r.id))continue;
      if(r.kind==='fx'||r.kind==='unit'){
        const current=projectObjects().find(o=>o.kind===r.kind&&o.id===r.id),saved=data.objects.find(o=>o.kind===r.kind&&o.id===r.id);
        if(JSON.stringify(current)!==JSON.stringify(saved))continue;
      }
      if(r.kind==='gear'&&JSON.stringify(equipmentTemplates.get(r.id))!==JSON.stringify(data.equipment?.find(t=>t.id===r.id)))continue;
      dirtyTabs.delete(refKey(r));
    }
    paintTabs();
  },
);
requestAnimationFrame(() => {
  const q = new URL(location.href).searchParams.get('flow');
  if (q) openFlow(q);
  else seek(0);
});
// Newly loaded shaders, models and resized targets can finish while the playhead is paused.
setInterval(() => {
  if (!playing && !document.hidden && ['skill','flow'].includes(document.body.dataset.page!)) preview?.paint();
}, 160);
