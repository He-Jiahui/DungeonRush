import { backpack, gearForRole, INVENTORY_CAP, refineItem, refinementCost, storedLootCount, type BackpackEntry } from '../../meta/gear';
import { MAX_REFINEMENT, REFINEMENT_PER_RANK } from '../../data/gear/attributes';
import { plate } from '../astraArt';
import {currencyGlyph} from '../glyphs';
import {PRIMARY,SECONDARY,ADVANCED,type AttrKey} from '../../data/gear/attributes';
import {gearGlyph} from '../glyphs';
import { choiceStrip } from '../choiceStrip';
import { iconArt } from '../iconArt';
import { className, classText, itemName } from '../content';
import type { LabelKey } from '../../i18n/types';
import { t as tr } from '../../i18n';
/** Hub "Gear" tab: equipped slots + stat sheet, inventory grid with filter/sort, inspector with compare and actions. */
import type { ClassKey, Item, Grade } from '../../core/types';
import { GEAR_SLOTS } from '../../core/types';
import { specOf } from '../../core/specs';
import { specName } from './skillPicker';
import type { UiCtx } from '../context';
import { classKeyName, classSwitch, itemCell, itemDetail, itemGlyph, roleStyle, type StatDelta } from '../components';
import { append, h } from '../dom';
import { damageSheetRows, rarityLabel, fmtInt, fmtStatValue, RARITY_ORDER, SHEET_STATS, slotLabel, statLabel } from '../format';
import type { GearSort, HubState } from './state';

const SORT_LABEL: Record<GearSort, LabelKey> = { rarity: 'gear.rarity', ilvl: 'gear.itemLevel2', slot: 'gear.slot', new: 'gear.newest' };
const rarityRank = (r: Grade): number => RARITY_ORDER.indexOf(r);

/** sheet deltas if the item were equipped on the class (computed on a scratch copy of the profile) */
function compareDeltas(ctx: UiCtx, role: ClassKey, item: Item): StatDelta[] | null {
  const { meta, profile } = ctx.app;
  const scratch = structuredClone(profile);
  if (!meta.equip(scratch, role, item.uid)) return null;
  const before = meta.computeStats(profile, role);
  const after = meta.computeStats(scratch, role);
  return (['weaponHit','mainAttr','gather',...SHEET_STATS] as const).map((stat) => ({ stat, before: before[stat]??0, after: after[stat]??0 }));
}

function sortItems(items: Item[], sort: GearSort): Item[] {
  const out = items.slice();
  switch (sort) {
    case 'rarity': out.sort((a, b) => rarityRank(b.grade) - rarityRank(a.grade) || b.ilvl - a.ilvl); break;
    case 'ilvl': out.sort((a, b) => b.ilvl - a.ilvl || rarityRank(b.grade) - rarityRank(a.grade)); break;
    case 'slot': out.sort((a, b) => GEAR_SLOTS.indexOf(a.slot) - GEAR_SLOTS.indexOf(b.slot) || rarityRank(b.grade) - rarityRank(a.grade)); break;
    case 'new': out.reverse(); break;
  }
  return out;
}

export function buildGear(ctx: UiCtx, state: HubState, refresh: () => void): HTMLElement {
  const { app } = ctx;
  const { meta } = app;
  const p = app.profile;
  const role = state.classKey; // the selected class's key
  const cls = meta.getClass(role);
  const gear = gearForRole(p,role);
  const spec = specOf({classKey: role, spec: p.roles[role].spec ?? 0});
  const items = backpack(p);
  const sel = state.gearSelected && items.get(state.gearSelected);
  const names = ({wearers}: BackpackEntry) => [...new Set(wearers.map(w => w.cls))].map(k => classKeyName(ctx, k));
  const wornBy = (entry: BackpackEntry) => tr('gear.equippedOn', {name: names(entry).join(' · ')});
  if (!sel) state.gearSelected = null;

  const select = (uid: string | null): void => {
    state.gearSelected = uid;
    refresh();
  };

  // ── equipped + sheet ──
  const slots = h('div', { class: 'dr-eq-slots' }, GEAR_SLOTS.map((slot) => {
    const it = gear[slot];
    const btn = h('button', {
      class: 'dr-eq-slot' + (it ? ' dr-r-' + it.grade : ' is-empty') + (it && it.uid === state.gearSelected ? ' is-selected' : ''),
      type: 'button', 'data-k': 'eq-' + slot,
      onclick: () => {
        ctx.sfx('click');
        if (it) select(it.uid);
        else {
          state.gearFilter = slot;
          refresh();
        }
      },
    },
    h('span', { class: 'dr-item-glyph', 'aria-hidden': 'true' }, it ? itemGlyph(it) : iconArt('slot.' + slot, () => gearGlyph(slot, slotLabel(slot)))),
    h('span', { class: 'dr-eq-text' },
      h('small', null, slotLabel(slot)),
      h('b', null, it ? itemName(it) : tr('gear.empty')),
      it ? h('span', { class: 'dr-eq-ilvl' }, tr('gear.ilvl', { ilvl: it.ilvl, value: (it.upgrade ? ' \u00B7 +' + it.upgrade : '') })) : null,
    ));
    if (it) ctx.tip.bind(btn, () => itemDetail(ctx, it, null, role));
    return btn;
  }));
  const stats = meta.computeStats(p, role);
  const sheet = h('dl', { class: 'dr-sheet' }, damageSheetRows(role,stats).flatMap(([label,value]) => [h('dt',null,label),h('dd',null,value)]),
    SHEET_STATS.filter((s) => s !== 'damageDealtMult' && s !== 'critBonus' && (s !== 'poise' || stats.poise > 0)).flatMap((s) => [
    h('dt', null, s === 'maxResource' || s === 'resourceRegen' ? tr(s === 'maxResource' ? 'fmt.stat.maxNamedResource' : 'fmt.stat.namedRegen', {resource:classText(cls,'resourceName')}) : statLabel(s)),
    h('dd', null, fmtStatValue(s, stats[s]??0)),
  ]));
  for(const [title,attrs] of [['gear.primary',PRIMARY],['gear.secondary',SECONDARY],['gear.advanced',ADVANCED]] as const){
    sheet.append(h('dt',{class:'dr-stat-group'},tr(title)));
    for(const key of Object.keys(attrs) as AttrKey[]){const val=stats[key]??0;if(!val)continue;sheet.append(h('dt',null,statLabel(key)),h('dd',null,fmtStatValue(key,val)));}
  }
  const auto = h('button', {
    class: 'dr-btn dr-btn-primary dr-auto-equip', type: 'button', 'data-k': 'auto-equip',
    onclick: () => {
      const changed = meta.autoEquip(p, role);
      ctx.sfx(changed.length ? 'equip' : 'click');
      if (changed.length) {
        app.commitProfile();
        state.gearSelected = gear[changed[0]]!.uid;
      }
      state.gearChanges = changed.length;
      refresh();
    },
  }, tr('gear.autoEquip'));
  ctx.tip.bind(auto, () => tr('gear.autoHint', {spec: specName(cls, spec)}));
  const result = state.gearChanges;
  state.gearChanges = undefined;
  const left = h('section', { class: 'dr-panel dr-equipped', style: roleStyle(cls), 'aria-label': tr('gear.equipped') },
    h('div', { class: 'dr-gs' },
      h('div', null, h('small', null, tr('gear.gearScore')), ' ', h('b', null, fmtInt(meta.gearScore(p, role)))),
      auto),
    h('div', {class:'dr-gear-spec', role:'status'}, specName(cls, spec),
      result === undefined ? null : h('span', null, result ? tr('gear.autoChanged', {count: result}) : tr('gear.autoBest'))),
    slots,
    h('details', { class: 'dr-field-note dr-equipment-sheet', open: state.sheetOpen,
      ontoggle: (e: Event) => { const d = e.currentTarget as HTMLDetailsElement; if (d.isConnected) state.sheetOpen = d.open; } },
      h('summary', { 'data-k': 'character-sheet' }, tr('gear.characterSheet')), sheet),
  );

  // ── inventory ──
  const filters = h('div', { class: 'dr-seg dr-filter', role: 'radiogroup', 'aria-label': tr('gear.filterBySlot') },
    (['all', ...GEAR_SLOTS] as const).map((f) => {
      const label = f === 'all' ? tr('gear.all') : slotLabel(f);
      const btn = h('button', {
      class: 'dr-seg-btn' + (state.gearFilter === f ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(state.gearFilter === f), 'data-k': 'flt-' + f,
      'aria-label': label, title: label, onclick: () => {
        ctx.sfx('click');
        state.gearFilter = f;
        refresh();
      },
      }, f === 'all' ? label : iconArt('slot.' + f, () => gearGlyph(f, label)));
      ctx.tip.bind(btn, () => label);
      return btn;
    }));
  const sort = choiceStrip(ctx, { kind: 'segments', key: 'sort', label: tr('gear.sort'), value: state.gearSort,
    options: (Object.keys(SORT_LABEL) as GearSort[]).map(value => ({ value, label: tr('gear.sort.by', {value: tr(SORT_LABEL[value])}) })),
    onPick: value => { state.gearSort = value; refresh(); },
  });
  const all = [...items.values()].map(entry => entry.item);
  // On equal rolls show the selected loadout before the other classes' starters.
  if (state.gearSort !== 'new') all.sort((a,b) => Number(gear[b.slot] === b) - Number(gear[a.slot] === a));
  const visible = sortItems(all.filter(i => state.gearFilter === 'all' || i.slot === state.gearFilter), state.gearSort);
  const grid = h('div', { class: 'dr-inv-grid', 'data-scroll':'backpack' }, visible.map(it => {
    const entry = items.get(it.uid)!;
    const cell = itemCell(ctx, it, {
      selected: it.uid === state.gearSelected,
      fresh: state.newItems.has(it.uid) && !entry.wearers.length,
      cap: meta.upgradeCap(it),
      viewer: role,
      wornBy: entry.wearers.length ? wornBy(entry) : undefined,
      onPick: () => select(it.uid),
    });
    if (entry.wearers.length) {
      const classes = names(entry);
      const label = classes[0] + (classes.length > 1 ? ' +' + (classes.length - 1) : '');
      cell.append(h('span', {class:'dr-item-wearer' + (gear[it.slot] === it ? ' is-current' : ''), 'aria-hidden':'true'}, label));
    }
    return cell;
  }));
  if (!visible.length) grid.appendChild(h('p', { class: 'dr-muted dr-empty' }, items.size ? tr('gear.nothingInThisSlotYet') : tr('gear.yourBagIsEmptyLoot')));
  const inv = h('section', { class: 'dr-panel dr-inventory', ...plate('plate.gear'), 'aria-label': tr('gear.inventory') },
    h('div', { class: 'dr-inv-head' }, filters, sort.el),
    h('div', { class: 'dr-inv-count dr-muted' }, tr('gear.ofItems', { visible: visible.length, p: items.size }),
      h('span', null, tr('gear.looseLoot', {count: storedLootCount(p), cap: INVENTORY_CAP}))),
    grid,
  );

  // ── inspector ──
  const insp = h('aside', { class: 'dr-panel dr-inspector', 'aria-live': 'polite' });
  if (sel) {
    const { item, wearers } = sel;
    const onThis = gear[item.slot]?.uid === item.uid;
    const cost = meta.upgradeCost(item);
    const cap = meta.upgradeCap(item);
    const maxed = item.upgrade >= cap;
    const afford = p.shards >= cost;
    const deltas = onThis ? null : compareDeltas(ctx, role, item);
    const actions = h('div', { class: 'dr-insp-actions' });
    if (onThis) {
      actions.appendChild(h('button', {
        class: 'dr-btn', type: 'button', 'data-k': 'unequip',
        onclick: () => {
          if (meta.unequip(app.profile, role, item.slot)) {
            ctx.sfx('equip');
            app.commitProfile();
          } else ctx.sfx('deny');
          refresh();
        },
      }, tr('gear.unequip')));
    } else {
      const wearable = deltas !== null;
      actions.appendChild(h('button', {
        class: 'dr-btn dr-btn-primary', type: 'button', 'data-k': 'equip', disabled: !wearable,
        onclick: () => {
          if (meta.equip(app.profile, role, item.uid)) {
            ctx.sfx('equip');
            app.commitProfile();
          } else ctx.sfx('deny');
          refresh();
        },
      }, wearable ? tr('gear.equipOn', { name: className(cls) }) : tr('gear.notWearableBy', { name: className(cls) })));
    }
    actions.appendChild(h('button', {
      class: 'dr-btn', type: 'button', disabled: maxed || !afford, 'data-k': 'upgrade',
      title: maxed ? tr('gear.atItsUpgradeCap') : afford ? '' : tr('gear.notEnoughShards'),
      onclick: () => {
        if (meta.upgradeItem(app.profile, item.uid)) {
          ctx.sfx('upgrade');
          app.commitProfile();
        } else ctx.sfx('deny');
        refresh();
      },
    }, maxed ? tr('gear.upgradeMaxed') : h('span', null, tr('gear.upgrade'), h('b', { class: 'dr-shard' }, currencyGlyph('shards', tr('gear.shards')), ' ' + fmtInt(cost)))));
    for (const [index,line] of item.lines.entries()) {
      if (!index || line.attr==='kit' || item.legacy) continue;
      const price=refinementCost(item,index), rank=line.rank??0;
      const name=statLabel(line.attr);
      actions.appendChild(h('button', {class:'dr-btn',type:'button','data-k':'refine-'+line.attr,
        disabled:price===null || p.shards<price, title:tr('gear.refineHint',{pct:Math.round(REFINEMENT_PER_RANK*100)}),
        onclick:()=>{ if(refineItem(p,item.uid,index)){ctx.sfx('upgrade');app.commitProfile();} refresh(); },
      },tr('gear.refine',{name,rank,max:MAX_REFINEMENT}),price!==null && h('b',{class:'dr-shard'},currencyGlyph('shards',tr('gear.shards')),' '+fmtInt(price))));
    }
    if (!wearers.length) {
      const value = meta.salvageValue(item);
      actions.appendChild(h('button', {
        class: 'dr-btn dr-btn-danger', type: 'button', 'data-k': 'salvage',
        onclick: async () => {
          if (rarityRank(item.grade) >= rarityRank('purple')) {
            const ok = await ctx.modal.confirm({
              title: tr('gear.salvage', { name: itemName(item) }),
              body: tr('gear.salvage.body', { rarity: rarityLabel(item.grade), shards: fmtInt(value) }),
              confirm: tr('gear.salvage2'), danger: true,
            });
            if (!ok) return;
          }
          const got = meta.salvage(app.profile, item.uid);
          ctx.sfx(got > 0 ? 'confirm' : 'deny');
          if (got > 0) {
            state.gearSelected = null;
            app.commitProfile();
          }
          refresh();
        },
      }, h('span', null, tr('gear.salvage3'), h('b', { class: 'dr-shard' }, '+', currencyGlyph('shards', tr('gear.shards')), ' ' + fmtInt(value)))));
    }
    append(insp, [
      wearers.length ? h('div', { class: 'dr-eq-note' }, wornBy(sel)) : null,
      itemDetail(ctx, item, deltas, role),
      actions,
    ]);
  } else {
    insp.append(h('p', { class: 'dr-muted' }, tr('gear.selectAnItemToInspect')));
  }

  return h('div', { class: 'dr-gear' },
    h('div', { class: 'dr-tab-head' },
      classSwitch(ctx, role, (k) => {
        state.classKey = k;
        refresh();
      }),
      h('div', { class: 'dr-points' }, h('span', null, h('small', null, tr('gear.shards')), h('b', { class: 'dr-shard' }, currencyGlyph('shards', tr('gear.shards')), ' ' + fmtInt(p.shards)))),
    ),
    h('div', { class: 'dr-gear-body' }, left, inv, insp),
  );
}

