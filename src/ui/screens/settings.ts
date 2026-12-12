import { choiceStrip } from '../choiceStrip';
import { controlTable } from './howto';
import { defaultTally, parseProfile } from '../../meta/profile';
import { autoLocale, LOCALES, setLocale, storedChoice } from '../../i18n';
import type { LocaleId } from '../../i18n/types';
import type { LabelKey } from '../../i18n/types';
import { t as tr } from '../../i18n';
/** Settings panel (hub tab and pause sub-page). Every change goes through app.updateSettings. */
import { CAMERA_MODES, type CameraMode, type Settings } from '../../core/types';
import { dragDegreesPer100px } from '../../core/cameraControl';
import type { UiCtx } from '../context';
import { h } from '../dom';
import { bindEditor } from './binds';
import { launchBackend, launchUrl } from '../../view/renderCanvas';

type NumKey = 'masterVolume' | 'sfxVolume' | 'musicVolume' | 'shake' | 'mouseSensitivity' | 'fov';
type BoolKey = 'threatProximity'|'reduceMotion' | 'reduceFlash' | 'invertY' | 'showDamageNumbers';

interface SliderSpec { key: NumKey; label: LabelKey; min: number; max: number; step: number; fmt: (v: number) => string; hint?: LabelKey }

const pct = (v: number): string => Math.round(v * 100) + '%';

const SLIDERS: Record<NumKey, SliderSpec> = {
  masterVolume: { key: 'masterVolume', label: 'settings.masterVolume', min: 0, max: 1, step: 0.01, fmt: pct },
  sfxVolume: { key: 'sfxVolume', label: 'settings.effectsVolume', min: 0, max: 1, step: 0.01, fmt: pct },
  musicVolume: { key: 'musicVolume', label: 'settings.musicVolume', min: 0, max: 1, step: 0.01, fmt: pct },
  shake: { key: 'shake', label: 'settings.screenShake', min: 0, max: 1, step: 0.05, fmt: pct, hint: 'settings.cameraShakeOnHeavyHits' },
  mouseSensitivity: { key: 'mouseSensitivity', label: 'settings.mouseSensitivity', min: 0.1, max: 5, step: 0.05,
    fmt: v => Math.round(dragDegreesPer100px(v)) + '°', hint: 'settings.dragDistance' },
  fov: { key: 'fov', label: 'settings.fieldOfView', min: 50, max: 100, step: 1, fmt: (v) => Math.round(v) + '\u00B0' },
};

const TOGGLES: Record<BoolKey, { label: LabelKey; hint: LabelKey }> = {
  threatProximity:{label:'hud.threatProximity',hint:'hud.threatHint'},
  reduceMotion:{label:'settings.reduceMotion',hint:'settings.reduceMotionHint'},
  reduceFlash: { label: 'settings.reduceFlashing', hint: 'settings.replacesScreenFlashesAndPulses' },
  invertY: { label: 'settings.invertCameraY', hint: 'settings.mouseUpLooksDown' },
  showDamageNumbers: { label: 'settings.damageNumbers', hint: 'settings.floatingNumbersOnHitsAnd' },
};

export function buildSettings(ctx: UiCtx, opts: { allowReset: boolean; openFolio?:()=>void; onReset?: () => void }): HTMLElement {
  const { app } = ctx;
  const s = (): Settings => app.profile.settings;

  const slider = (spec: SliderSpec): HTMLElement => {
    const id = 'dr-set-' + spec.key;
    const cur = Number.isFinite(s()[spec.key]) ? s()[spec.key] : spec.min;
    const out = h('output', { class: 'dr-set-val', for: id }, spec.fmt(cur));
    const input = h('input', {
      id, class: 'dr-range', type: 'range', min: String(Math.min(spec.min, cur)), max: String(Math.max(spec.max, cur)), step: String(spec.step),
      value: String(cur), 'data-k': 'set-' + spec.key, 'aria-valuetext':spec.fmt(cur),
      oninput: (e: Event) => {
        const v = Number((e.target as HTMLInputElement).value);
        if (!Number.isFinite(v)) return;
        out.textContent = spec.fmt(v);
        (e.target as HTMLInputElement).setAttribute('aria-valuetext', out.textContent);
        app.updateSettings({ [spec.key]: v } as Partial<Settings>);
      },
      onchange: () => ctx.sfx('click'),
    });
    return h('div', { class: 'dr-set-row' },
      h('label', { class: 'dr-set-label', for: id }, tr(spec.label), spec.hint ? h('small', null, tr(spec.hint)) : null),
      input, out);
  };

  const toggle = (key: BoolKey): HTMLElement => {
    const id = 'dr-set-' + key;
    const t = TOGGLES[key];
    return h('div', { class: 'dr-set-row' },
      h('label', { class: 'dr-set-label', for: id }, tr(t.label), h('small', null, tr(t.hint))),
      h('input', {
        id, class: 'dr-switch', type: 'checkbox', role: 'switch', checked: !!s()[key], 'data-k': 'set-' + key,
        onchange: (e: Event) => {
          ctx.sfx('click');
          app.updateSettings({ [key]: (e.target as HTMLInputElement).checked } as Partial<Settings>);
        },
      }),
      h('span', { class: 'dr-set-val' }),
    );
  };

  const recommendation=app.view.graphicsRecommendation?.();
  const gpu = document.getElementById('game')?.dataset.renderer === 'webgpu';
  const fallback = !gpu && launchBackend(location.search) === 'webgpu';
  const renderer = h('div', {class:'dr-set-row', 'data-k':'renderer'},
    h('span', {class:'dr-set-label'}, tr('settings.renderer', {name: gpu ? 'WebGPU' : 'WebGL 2'}),
      h('small', null, fallback ? tr('settings.rendererFallback') : tr('settings.rendererHint')),
      h('small', {class:'dr-webgl-warning'}, tr('settings.webglWarning'))),
    !app.session && (gpu || !!navigator.gpu) && h('button', {
      class:'dr-btn', type:'button', 'data-k':'switch-renderer',
      onclick: () => {
        if (app.session) return;
        const url = launchUrl(location.href, gpu ? 'webgl2' : 'webgpu');
        if (url === location.href) location.reload();
        else location.replace(url);
      },
    }, tr('settings.restartRenderer', {name:gpu ? 'WebGL 2' : 'WebGPU'})));
  const quality = h('div', { class: 'dr-set-row' },
    h('span', { class: 'dr-set-label', id: 'dr-set-quality' }, tr('settings.graphicsQuality'), h('small', null, tr('settings.shadowsBloomAndParticleDensity'))),
    h('div', { class: 'dr-seg', role: 'radiogroup', 'aria-labelledby': 'dr-set-quality' }, (['auto','low', 'medium', 'high'] as const).map((q) => {
      const selected=q===(s().deviceQuality?'auto':s().quality);
      const btn = h('button', {
        class: 'dr-seg-btn' + (selected ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(selected), 'data-k': 'set-q-' + q,
        onclick: () => {
          ctx.sfx('click');
          app.updateSettings(q==='auto'?{deviceQuality:true}:{quality:q,deviceQuality:false});
          for (const b of btn.parentElement?.children ?? []) {
            const on = b === btn;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-checked', String(on));
          }
        },
      }, q==='auto'?tr('settings.graphicsAuto'):tr(`settings.quality.${q}`));
      return btn;
    })),
    h('span', { class: 'dr-set-val' }),
  );

  const cameraMode = s().cameraMode ?? 'auto';
  const cameraHint = h('small', {'aria-live':'polite'}, tr(`settings.cameraHint.${cameraMode}`));
  const cameraOptions = choiceStrip<CameraMode>(ctx, {
    kind:'segments', key:'cameraMode', label:tr('settings.cameraMode'), value:cameraMode,
    options:CAMERA_MODES.map(value=>({value, label:tr(`settings.cameraMode.${value}`), title:tr(`settings.cameraHint.${value}`)})),
    onPick:mode=>{
      cameraHint.textContent = tr(`settings.cameraHint.${mode}`);
      app.updateSettings({cameraMode:mode});
    },
  });
  const detected = LOCALES.find(l => l.id === autoLocale())!;
  const language = choiceStrip<LocaleId | 'auto'>(ctx, { kind: 'segments', key: 'set-locale',
    label: tr('settings.language.label'), value: storedChoice(), onPick: setLocale,
    options: [{ value: 'auto', label: tr('settings.language.auto', {detected: detected.endonym}) },
      ...LOCALES.map(l => ({ value: l.id, label: l.status === 'preview' ? tr('settings.language.preview', {language: l.endonym}) : l.endonym }))],
  });
  const tallyToggle = (key: 'show' | 'roleView' | 'slips') => {
    const id = 'dr-set-tally-' + key;
    return h('div', {class:'dr-set-row'},
      h('label', {class:'dr-set-label',for:id}, tr(`settings.tally.${key}`)),
      h('input', {id,class:'dr-switch',type:'checkbox',role:'switch','data-k':'set-tally-'+key,
        checked:(s().tally ?? defaultTally())[key], onchange:(e:Event)=>{
          ctx.sfx('click');
          app.updateSettings({tally:{...(s().tally ?? defaultTally()),[key]:(e.target as HTMLInputElement).checked}});
        }}),h('span',{class:'dr-set-val'}));
  };
  const setting = <K extends 'companionLead'|'enemySigns'|'folioEntries',V extends NonNullable<Settings[K]>&string>(key:K,label:string,fallback:V,options:{value:V;label:string}[])=>h('div',{class:'dr-set-row'},h('span',{class:'dr-set-label'},label),choiceStrip(ctx,{kind:'segments',key,label,value:s()[key]??fallback,options,onPick:v=>app.updateSettings({[key]:v})}).el);
  const groups: HTMLElement[] = [h('section',{class:'dr-set-group'},h('h3',null,tr('settings.folio.title')),h('button',{class:'dr-btn',type:'button',onclick:opts.openFolio},tr('settings.folio.open')),
    setting('companionLead',tr('settings.lead'),'auto',[{value:'auto',label:tr('settings.lead.auto')},{value:'follow',label:tr('settings.lead.follow')}]),
    setting('folioEntries',tr('settings.folio.entries'),'found',[{value:'found',label:tr('settings.folio.entries.found')},{value:'all',label:tr('settings.folio.entries.all')}]),
    setting('enemySigns',tr('settings.signs'),'all',[{value:'all',label:tr('settings.signs.all')},{value:'elite',label:tr('settings.signs.elite')},{value:'off',label:tr('settings.signs.off')}])),
    bindEditor(ctx),
    h(
      'fieldset',
      { class: 'dr-set-group' },
      h('legend', null, tr('settings.language.label')),
      h('div', { class: 'dr-choice-field' }, language.el),
    ),
    h(
      'fieldset',
      { class: 'dr-set-group' },
      h('legend', null, tr('settings.audio')),
      slider(SLIDERS.masterVolume),
      slider(SLIDERS.sfxVolume),
      slider(SLIDERS.musicVolume),
    ),
    h(
      'fieldset',
      { class: 'dr-set-group' },
      h('legend', null, tr('settings.cameraControls')),
      h('div', {class:'dr-set-row'},
        h('span', {class:'dr-set-label'}, tr('settings.areaTargeting'), h('small', null, tr('settings.areaTargetingHint'))),
        choiceStrip<'auto'|'manual'>(ctx, {
          kind:'segments', key:'areaTargeting', label:tr('settings.areaTargeting'), value:s().areaTargeting ?? 'auto',
          options:[{value:'auto',label:tr('settings.areaAuto')},{value:'manual',label:tr('settings.areaManual')}],
          onPick:areaTargeting=>app.updateSettings({areaTargeting}),
        }).el),
      h('div', {class:'dr-set-row'},
        h('span', {class:'dr-set-label'}, tr('settings.cameraMode'), cameraHint),
        cameraOptions.el),
      slider(SLIDERS.mouseSensitivity),
      toggle('invertY'),
      slider(SLIDERS.fov),
      slider(SLIDERS.shake),
    ),
    h('fieldset', { class: 'dr-set-group' }, h('legend', null, tr('howto.controls')), controlTable(ctx)),
    h(
      'fieldset',
      { class: 'dr-set-group' },
      h('legend', null, tr('settings.displayComfort')),
      renderer,
      quality,
      recommendation && h('p',{class:'dr-muted'},tr('settings.graphicsRecommendation',{
        device:recommendation.device || tr('settings.thisDevice'),quality:tr(`settings.quality.${recommendation.quality}`),fps:recommendation.fps})),
      choiceStrip(ctx,{
        key:'set-frame-rate',label:tr('settings.frameRate'),value:String(s().frameRate??'adaptive'),
        options:['adaptive','30','60','90','display'].map(value=>({value,label:value==='adaptive'?tr('settings.graphicsAuto'):value==='display'?tr('settings.displaySync'):value+' FPS'})),
        onPick:v=>app.updateSettings({frameRate:v==='adaptive'||v==='display'?v:Number(v) as 30|60|90}),
      }).el,
      choiceStrip(ctx,{
        key:'set-resolution',label:tr('settings.renderResolution'),value:String(s().resolutionScale??1),
        options:[.5,.75,1].map(n=>({value:String(n),label:`${n*100}%`})),
        onPick:v=>app.updateSettings({resolutionScale:Number(v)}),
      }).el,
      choiceStrip(ctx,{
        key:'set-contour',label:tr('settings.actorContour'),value:s().actorContour??'soft',
        options:(['off','soft','strong'] as const).map(value=>({value,label:tr(`settings.contour.${value}`)})),
        onPick:actorContour=>app.updateSettings({actorContour}),
      }).el,
      choiceStrip(ctx,{
        key:'set-texture-detail',label:tr('settings.textureDetail'),value:s().textureDetail??'auto',
        options:(['auto','compact','full'] as const).map(value=>({value,label:value==='auto'?tr('settings.graphicsAuto'):tr(`settings.texture.${value}`)})),
        onPick:textureDetail=>app.updateSettings({textureDetail}),
      }).el,
      choiceStrip(ctx,{
        key:'set-dynamic-shadows',label:tr('settings.dynamicShadows'),value:s().dynamicShadows??'auto',
        options:(['auto','on','off'] as const).map(value=>({value,label:value==='auto'?tr('settings.graphicsAuto'):tr(`settings.graphics.${value}`)})),
        onPick:dynamicShadows=>app.updateSettings({dynamicShadows}),
      }).el,
      choiceStrip(ctx,{
        key:'set-post-effects',label:tr('settings.postEffects'),value:s().postEffects??'auto',
        options:(['auto','on','off'] as const).map(value=>({value,label:value==='auto'?tr('settings.graphicsAuto'):tr(`settings.graphics.${value}`)})),
        onPick:postEffects=>app.updateSettings({postEffects}),
      }).el,
      choiceStrip(ctx,{
        key:'set-edge-aa',label:tr('settings.edgeAA'),value:s().edgeAA??'auto',
        options:(['auto','fxaa','off'] as const).map(value=>({value,label:value==='auto'?tr('settings.graphicsAuto'):value==='fxaa'?'FXAA':tr('settings.graphics.off')})),
        onPick:edgeAA=>app.updateSettings({edgeAA}),
      }).el,
      choiceStrip(ctx, {
        key: 'set-number-mode',
        label: tr('settings.damageNumbers'),
        value: s().showDamageNumbers ? (s().numberMode ?? 'mine') : 'off',
        onPick: (value) => app.updateSettings({ numberMode: value, showDamageNumbers: value !== 'off' }),
        options: (['mine', 'all', 'key', 'off'] as const).map((value) => ({
          value,
          label: tr(`settings.mode.${value}`),
        })),
      }).el,
      choiceStrip(ctx, {
        key: 'set-fx-density',
        label: tr('settings.fxDensity'),
        value: s().fxDensity ?? 'focus',
        onPick: (value) => app.updateSettings({ fxDensity: value }),
        options: (['full', 'focus', 'essential'] as const).map((value) => ({
          value,
          label: tr(`settings.mode.${value}`),
        })),
      }).el,
      toggle('reduceMotion'),
      toggle('reduceFlash'),
      toggle('threatProximity'),
    ),
    h(
      'fieldset',
      { class: 'dr-set-group' },
      h('legend', null, tr('tally.name')),
      tallyToggle('show'),
      tallyToggle('roleView'),
      tallyToggle('slips'),
    ),
  ];
  if (opts.allowReset) {
    const status = h('p', { 'aria-live': 'polite' });
    const upload = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
    upload.onchange = async () => {
      const file = upload.files?.[0];
      upload.value = '';
      if (!file) return;
      try {
        if (file.size > 4 * 1024 * 1024) throw Error();
        const raw = await file.text();
        const obj = JSON.parse(raw);
        if (!obj?.roles || typeof obj.roles !== 'object') throw Error();
        const parsed = parseProfile(raw);
        if (!parsed.ok) throw Error();
        if (
          !(await ctx.modal.confirm({
            title: tr('lan.importTitle'),
            body: tr('lan.importBody'),
            confirm: tr('lan.import'),
            danger: true,
          }))
        )
          return;
        app.profile = parsed.profile;
        app.updateSettings({});
        app.lan?.profileChanged();
        opts.onReset?.();
        status.textContent = tr('lan.saved');
      } catch {
        status.textContent = tr('lan.invalidProfile');
      }
    };
    groups.push(
      h(
        'fieldset',
        { class: 'dr-set-group' },
        h('legend', null, tr('lan.portability')),
        h(
          'button',
          {
            class: 'dr-btn',
            type: 'button',
            onclick: () => {
              const url = URL.createObjectURL(
                new Blob([JSON.stringify(app.profile, null, 2)], { type: 'application/json' }),
              );
              const a = h('a', { href: url, download: 'dungeonrush-profile.json' });
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            },
          },
          tr('lan.export'),
        ),
        h('button', { class: 'dr-btn', type: 'button', onclick: () => upload.click() }, tr('lan.import')),
        upload,
        status,
      ),
    );

    groups.push(h('fieldset', { class: 'dr-set-group dr-danger-zone' }, h('legend', null, tr('settings.profile')),
      h('div', { class: 'dr-set-row' },
        h('span', { class: 'dr-set-label' }, tr('settings.resetAllProgress'), h('small', null, tr('settings.levelsTalentsGearShardsAnd'))),
        h('button', {
          class: 'dr-btn dr-btn-danger', type: 'button', 'data-k': 'reset',
          onclick: async () => {
            const ok = await ctx.modal.confirm({
              title: tr('settings.resetAllProgress2'),
              body: tr('settings.reset.body'),
              confirm: tr('settings.resetEverything'), danger: true,
            });
            if (!ok) return;
            app.profile = app.meta.resetProfile();
            app.commitProfile();
            app.updateSettings({});
            opts.onReset?.();
          },
        }, tr('settings.reset')),
        h('span', { class: 'dr-set-val' }),
      )));
  }
  return h('div', { class: 'dr-settings' }, groups);
}
