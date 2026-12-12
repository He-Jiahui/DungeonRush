import { ModelStage } from './modelStage';
import { EffectStage } from './fxStage';
import type { UnitObject, FxObject } from './catalog';
import { motionAssets } from '../timeline/assets';
import {bakedMotions} from './motionData';
import {importedModels} from './importedModel';
import {sourceModel} from './modelCatalog';
import { navigationHint } from '../timeline/viewportControls';

export class ObjectPreview {
  private model?: ModelStage;
  private effect?: EffectStage;
  private opening?: Promise<EffectStage>;
  private revision = 0;
  private frame = 0;
  private fxTimes=new Map<string,number>();
  private solo=new Map<string,number>();
  private cameras=new Map<string,ReturnType<ModelStage['cameraPose']>>();
  private unitPoses=new Map<string,{clip:string;phase:number}>();
  private showing?:{key:string;kind:'unit'|'fx'};
  private initialFxCamera?:ReturnType<EffectStage['cameraPose']>;
  soloLayer(fx:FxObject,i:number){
    if(this.solo.get(fx.id)===i)this.solo.delete(fx.id);else this.solo.set(fx.id,i);
    void this.show(fx);
  }
  isSolo(id:string,i:number){return this.solo.get(id)===i;}
  constructor(private host: HTMLElement, private controls: HTMLElement, private error: (s: string) => void) {
    new ResizeObserver(() => this.resize()).observe(host);
  }
  private resize() {
    if (!this.host.clientWidth || !this.host.clientHeight) return;
    if (this.host.firstChild === this.model?.canvas) this.model.resize(this.host.clientWidth, this.host.clientHeight);
    if (this.host.firstChild === this.effect?.canvas) this.effect.resize(this.host.clientWidth, this.host.clientHeight);
  }
  async show(o: UnitObject | FxObject) {
    const revision = ++this.revision;
    if(this.showing){
      const last=this.showing.kind==='unit'?this.model:this.effect;
      if(last)this.cameras.set(this.showing.key,last.cameraPose());
    }
    const key=o.kind+'/'+o.id;this.showing=undefined;
    cancelAnimationFrame(this.frame);
    this.controls.replaceChildren();
    this.host.removeAttribute('data-preview-id');
    try {
      if (o.kind === 'unit') {
        this.model ??= new ModelStage();
        this.host.replaceChildren(this.model.canvas);
        this.resize();
        await this.model.show(o);
        if (revision !== this.revision) return;
        const camera=this.cameras.get(key);if(camera)this.model.restoreCamera(camera);
        const idle = o.motions.idle ?? 'idle';
        if (Object.hasOwn(motionAssets, idle)||bakedMotions.has(idle)||importedModels.has(sourceModel(o.model))) this.model.pose(idle, .24);
        const label = document.createElement('span'), reset = document.createElement('button');
        label.textContent = navigationHint;
        reset.textContent = '重置视角';
        reset.onclick = () => this.model?.frame();
        const clips=document.createElement('select'),play=document.createElement('button'),range=document.createElement('input');
        clips.ariaLabel='试听单位动作';range.type='range';range.min='0';range.max='1';range.step='.001';range.value='.24';range.ariaLabel='单位动作进度';
        const mappings={idle,...o.motions};
        for(const [slot,id] of Object.entries(mappings))clips.add(new Option(`${slot} · ${bakedMotions.get(id)?.name??id}`,id));
        play.textContent='播放动作';let running=false;
        const remembered=this.unitPoses.get(key);
        if(remembered&&[...clips.options].some(option=>option.value===remembered.clip)){clips.value=remembered.clip;range.value=String(remembered.phase);}
        const pose=()=>{this.model?.pose(clips.value,Number(range.value));this.unitPoses.set(key,{clip:clips.value,phase:Number(range.value)});};
        pose();
        clips.onchange=()=>{range.value='0';pose();};range.oninput=pose;
        play.onclick=()=>{running=!running;play.textContent=running?'暂停':'播放动作';let last=performance.now();
          const step=(now:number)=>{if(!running||revision!==this.revision||!this.host.clientHeight)return;const id=clips.value;
            const dur=bakedMotions.get(id)?.duration??importedModels.get(sourceModel(o.model))?.motions.find(m=>m.id===id)?.duration??motionAssets[id as keyof typeof motionAssets]?.duration??1;
            range.value=String((Number(range.value)+(now-last)/1000/Math.max(.001,dur))%1);last=now;pose();this.frame=requestAnimationFrame(step);};
          cancelAnimationFrame(this.frame);if(running)this.frame=requestAnimationFrame(step);};
        this.controls.replaceChildren(clips,play,range,reset);reset.title=label.textContent;
      } else {
        this.opening ??= EffectStage.open(true);
        const stage = this.effect = await this.opening;
        if (revision !== this.revision) return;
        this.initialFxCamera??=stage.cameraPose();stage.restoreCamera(this.cameras.get(key)??this.initialFxCamera);
        this.host.replaceChildren(stage.canvas);
        this.resize();
        const draft=structuredClone(o),solo=this.solo.get(o.id);
        if(solo!==undefined&&draft.layers[solo])draft.layers.forEach((l,i)=>{l.muted=i!==solo;});
        const duration = await stage.load(o.id, draft);
        if (revision !== this.revision) return;
        this.controls.innerHTML = `<button>播放</button><input type="range" min="0" step="any" aria-label="特效预览时间"><output></output>`;
        const play = this.controls.querySelector('button')!, range = this.controls.querySelector('input')!,
          time = this.controls.querySelector('output')!;
        range.max = String(duration);
        let at = 0, running = false, last = 0;
        const seek = (s: number) => {
          at = s;
          this.fxTimes.set(o.id,s);
          range.value = String(s);
          document.getElementById('objectProperties')?.querySelectorAll('[data-envelope]').forEach(row=>
            row.dispatchEvent(new CustomEvent('dr-fx-time',{detail:s})));
          time.textContent = `${s.toFixed(2)} / ${duration.toFixed(2)} s`;
          stage.seek(s);
        };
        const stop = () => { running = false; cancelAnimationFrame(this.frame); play.textContent = '播放'; };
        const tick = (now: number) => {
          if (!running || revision !== this.revision || !this.host.clientWidth) return stop();
          const t = at + Math.min(.1, (now - last) / 1000);
          last = now;
          seek(o.loop && t >= duration ? 0 : Math.min(t, duration));
          if (at >= duration) stop();
          else this.frame = requestAnimationFrame(tick);
        };
        play.onclick = () => {
          if (running) return stop();
          if (at >= duration) seek(0);
          running = true; play.textContent = '暂停'; last = performance.now();
          this.frame = requestAnimationFrame(tick);
        };
        range.oninput = () => {
          stop();
          const requested = Number(range.value);
          this.frame = requestAnimationFrame(() => seek(requested));
        };
        for(const dir of [-1,1]) {
          const step=document.createElement('button');
          step.textContent=dir<0?'◀│':'│▶';
          step.ariaLabel=dir<0?'特效上一帧':'特效下一帧';
          step.onclick=()=>{stop();seek(Math.min(duration,Math.max(0,(Math.round(60*at)+dir)/60)));};
          this.controls.insertBefore(step,range);
        }
        seek(Math.min(duration,this.fxTimes.get(o.id)??Math.min(duration*.35,.36)));
      }
      this.host.dataset.previewId = o.id;
      this.showing={key,kind:o.kind};
    } catch (err) {
      if (!this.effect) this.opening = undefined;
      if (revision === this.revision) this.error(String(err));
    }
  }
}
