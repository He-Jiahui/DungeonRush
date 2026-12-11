import { command } from '../timeline/contentBrowser';
import { assetReference } from '../timeline/assetReference';
import { curveEditor } from '../timeline/curveEditor';
import { sampleCurve } from './curve';
import type { UnitObject } from './catalog';
import { defaultStats } from '../core/stats';
import { GEAR_SLOTS, type GearSlot, type StatKey } from '../core/types';
import { slotLabel, statLabel } from '../ui/format';
import { levelStats, buildStats, autoTalents, LEVEL_CAP } from '../meta/progression';
import { ITEM_BASES, gradedItem, equipmentTemplates, STARTER_BASES, getItemBase, type ItemBase } from '../data/items';
import { mainPool } from '../data/gear/lines';
import { getClass } from '../core/registry';
import type { ClassKey } from '../core/types';
import { GRADE } from '../data/gear/budget';
import { MAX_REFINEMENT } from '../data/gear/attributes';
import { canWear } from '../meta/gear';
const tips: Partial<Record<StatKey, string>> = {
  maxHp: '生命上限，单位为点。生命降至零时倒地或死亡。',
  power: '威力点数，乘以技能系数参与伤害和治疗。',
  armor: '减伤比例，0.2 表示减少 20% 伤害。',
  haste: '施法与冷却速度，0.2 表示加快 20%。',
  crit: '暴击概率，0.1 表示 10%。',
  moveSpeed: '移动速度，单位为米／秒。',
  maxResource: '施法资源上限，单位为点。',
  resourceRegen: '每秒回复的资源点数。',
  poise: '失衡阈值，零表示不触发失衡。',
};
export function unitStatsPage(u: UnitObject, changed: () => void) {
  const host = document.getElementById('assetPageHost')!,
    d = document.createElement('section');
  const header = document.createElement('header'),
    h = document.createElement('h2');
  h.textContent = `${u.name} · 属性与成长`;
  header.append(
    h,
    command('返回单位', () =>
      document.dispatchEvent(new CustomEvent('dr-open-asset', { detail: { kind: 'unit', id: u.id } })),
    ),
  );
  d.append(header);
  d.className = 'stat-workspace';
  host.replaceChildren(d);
  document.body.dataset.page = 'stats';
  const stat = document.createElement('select'),
    mode = document.createElement('select'),
    base = document.createElement('input'),
    slider = document.createElement('input'),
    result = document.createElement('output'),
    plot = document.createElement('section');
  const all = defaultStats(u.stats);
  for (const id of Object.keys(all) as StatKey[]) stat.add(new Option(statLabel(id), id));
  stat.value = 'maxHp';
  mode.add(new Option('属性成长倍率', 'growth'));
  if (u.player) {
    mode.add(new Option('装备贡献倍率', 'gear'));
    mode.add(new Option('天赋贡献倍率', 'talent'));
  }
  const limit = u.player ? LEVEL_CAP : 50;
  slider.type = 'range';
  slider.min = '1';
  slider.max = String(limit);
  slider.value = '1';
  base.type = 'number';
  base.step = 'any';
  const worn = new Map<GearSlot, ItemBase>();
  let gearLevel = 20,
    upgrade = 0,
    refine = 0;
  const talent = document.createElement('input');
  talent.type = 'checkbox';
  talent.onchange = () => read();
  function label(text: string, c: HTMLElement) {
    const l = document.createElement('label');
    l.append(text, c);
    d.append(l);
  }
  label('属性', stat);
  label('基础值', base);
  label('曲线', mode);
  label(u.player ? '预览等级' : '预览层数', slider);
  if (u.player) {
    label('试算同等级天赋', talent);
    const role = getClass(u.base as ClassKey).role,
      choices = ITEM_BASES.filter((b) => !b.role || b.role === role);
    const section = document.createElement('details'),
      title = document.createElement('summary'),
      slots = document.createElement('div');
    title.textContent = '试穿装备';
    section.append(title);
    d.append(section);
    const control = (name: string, value: number, min: number, max: number, set: (n: number) => void) => {
      const l = document.createElement('label'),
        n = document.createElement('input');
      n.type = 'number';
      n.min = String(min);
      n.max = String(max);
      n.value = String(value);
      l.append(name, n);
      section.append(l);
      n.onchange = () => {
        if (n.checkValidity() && Number.isFinite(n.valueAsNumber)) {
          set(n.valueAsNumber);
          read();
        }
      };
    };
    control('物品等级', gearLevel, 1, 200, (n) => (gearLevel = n));
    control('强化档位', 0, 0, 12, (n) => (upgrade = n));
    control('副词条精炼', 0, 0, MAX_REFINEMENT, (n) => (refine = n));
    slots.className = 'fitting-slots';
    section.append(slots);
    const renderSlots = () => {
      slots.replaceChildren();
      for (const slot of GEAR_SLOTS) {
        const label = slotLabel(slot);
        const compatible = choices.filter(
          (item) => item.slot === slot && canWear(trialItem(item), u.base as ClassKey, role),
        );
        const card=assetReference(slots, {
          kind: 'gear',
          id: worn.get(slot)?.id ?? '',
          choices: [['', '卸下'], ...compatible.map((b) => [b.id, b.name] as [string, string])],
          label,
          compact: true,
          incompatible: `请拖入此职业可穿戴的${label}装备`,
          replace: (id) => {
            const item = compatible.find((b) => b.id === id);
            if (item) worn.set(slot, item);
            else worn.delete(slot);
            renderSlots();
            read();
          },
        });
        card.dataset.slot=slot;
      }
    };
    renderSlots();
    const loadStartingGear=()=>{
      for(const slot of GEAR_SLOTS){
        const item=getItemBase(STARTER_BASES[role][slot]);
        if(item)worn.set(slot,item);
      }
      section.open=true;renderSlots();read();
    };
    title.after(command('载入初始装备',loadStartingGear));
    d.addEventListener('dr-starter-slot',event=>{
      loadStartingGear();
      const slot=(event as CustomEvent<string>).detail;
      const card=[...slots.querySelectorAll<HTMLElement>('[data-slot]')].find(c=>c.dataset.slot===slot);
      if(card){card.tabIndex=-1;card.focus();card.scrollIntoView({block:'nearest'});}
    });
  }
  d.append(result, plot);
  function trialItem(base: ItemBase) {
    const t = equipmentTemplates.get(base.id),
      grade = t?.grade ?? 'blue',
      role = getClass(u.base as ClassKey).role;
    const attrs = t?.lines?.length ? t.lines : mainPool(base.slot, role, grade).slice(0, 1);
    const item = gradedItem(
      'preview-' + base.slot,
      base,
      grade,
      gearLevel,
      attrs.map((attr, i) => ({ attr, q: 1, rank: i ? refine : 0 })),
      Math.min(upgrade, GRADE[grade].upgradeCap),
    );
    if (grade === 'green' && t?.setId) item.setId = t.setId;
    if ((grade === 'gold' || grade === 'orange') && t?.specialId)
      item.specials = [{ id: t.specialId, roll: 0.5 }];
    return item;
  }
  function read() {
    const key = stat.value as StatKey,
      level = Number(slider.value),
      baseStats = defaultStats(u.stats);
    if (u.player) {
      const cls = { ...getClass(u.base as ClassKey), baseStats };
      const grown = levelStats(cls, level, u)[key] ?? 0;
      const gear = [...worn.values()].map(trialItem);
      const geared = buildStats({ cls, level, talents: {}, gear }, false, 0, u)[key] ?? 0;
      const final = talent.checked
        ? (buildStats({ cls, level, talents: autoTalents(cls.key, level), gear }, false, 0, u)[key] ?? 0)
        : geared;
      const fmt = (n: number) => Number(n.toFixed(2));
      result.textContent = `等级 ${level}　基础 ${fmt(baseStats[key] ?? 0)}　成长 ${fmt(grown - (baseStats[key] ?? 0))}　装备 ${fmt(geared - grown)}　天赋 ${fmt(final - geared)}　合计 ${fmt(final)}`;
      return;
    }
    const curve = u.growth?.[key];
    const grown = (baseStats[key] ?? 0) * (curve ? sampleCurve(curve, level) : 1);
    result.textContent = `层数 ${level}　基础 ${baseStats[key] ?? 0}　成长后 ${+grown.toFixed(2)}`;
  }
  function draw() {
    const key = stat.value as StatKey,
      source = mode.value as 'growth' | 'gear' | 'talent';
    base.value = String(u.stats[key] ?? all[key] ?? 0);
    base.title = tips[key] ?? `${statLabel(key)}，参与单位的实战属性计算。`;
    plot.replaceChildren();
    const note = document.createElement('p');
    note.textContent = base.title;
    plot.append(note);
    const keys = (source === 'growth' ? u.growth?.[key] : u.contributions?.[source]) ?? [
      { x: 1, y: 1 },
      { x: limit, y: 1 },
    ];
    curveEditor(
      plot,
      keys,
      mode.selectedOptions[0].text,
      { x: [1, limit], y: [0, Math.max(3, ...keys.map((k) => k.y))] },
      () => {
        if (source === 'growth') (u.growth ??= {})[key] = keys;
        else (u.contributions ??= {})[source] = keys;
        changed();
        read();
      },
    );
    read();
  }
  slider.oninput = read;
  stat.onchange = mode.onchange = draw;
  base.onchange = () => {
    if (Number.isFinite(base.valueAsNumber)) {
      u.stats[stat.value as StatKey] = base.valueAsNumber;
      changed();
      read();
    }
  };
  draw();
}
