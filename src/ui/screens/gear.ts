/** Hub "Gear" tab: equipped slots + stat sheet, inventory grid with filter/sort, inspector with compare and actions. */
import type { ClassKey, Item, Profile, Rarity } from '../../core/types';
import { CLASS_KEYS, GEAR_SLOTS } from '../../core/types';
import type { UiCtx } from '../context';
import { classSwitch, className, itemCell, itemDetail, itemGlyph, roleStyle, type StatDelta } from '../components';
import { append, h } from '../dom';
import { fmtInt, fmtStatValue, RARITY_ORDER, SHEET_STATS, SLOT_GLYPH, SLOT_LABEL, STAT_LABEL } from '../format';
import type { GearSort, HubState } from './state';

const SORT_LABEL: Record<GearSort, string> = { rarity: 'Rarity', ilvl: 'Item level', slot: 'Slot', new: 'Newest' };
const rarityRank = (r: Rarity): number => RARITY_ORDER.indexOf(r);

interface Located { item: Item; equippedBy: ClassKey | null }

/** find an item by uid in the inventory or on any class's gear */
function locate(p: Profile, uid: string | null): Located | null {
  if (!uid) return null;
  for (const cls of CLASS_KEYS) {
    for (const slot of GEAR_SLOTS) {
      const it = p.roles[cls]?.gear[slot];
      if (it && it.uid === uid) return { item: it, equippedBy: cls };
    }
  }
  const inv = p.inventory.find((i) => i.uid === uid);
  return inv ? { item: inv, equippedBy: null } : null;
}

/** sheet deltas if the item were equipped on the class (computed on a scratch copy of the profile) */
function compareDeltas(ctx: UiCtx, role: ClassKey, item: Item): StatDelta[] | null {
  const { meta, profile } = ctx.app;
  const scratch = structuredClone(profile);
  if (!meta.equip(scratch, role, item.uid)) return null;
  const before = meta.computeStats(profile, role);
  const after = meta.computeStats(scratch, role);
  return SHEET_STATS.map((stat) => ({ stat, before: before[stat], after: after[stat] }));
}

function sortItems(items: Item[], sort: GearSort): Item[] {
  const out = items.slice();
  switch (sort) {
    case 'rarity': out.sort((a, b) => rarityRank(b.rarity) - rarityRank(a.rarity) || b.ilvl - a.ilvl); break;
    case 'ilvl': out.sort((a, b) => b.ilvl + b.upgrade - (a.ilvl + a.upgrade) || rarityRank(b.rarity) - rarityRank(a.rarity)); break;
    case 'slot': out.sort((a, b) => GEAR_SLOTS.indexOf(a.slot) - GEAR_SLOTS.indexOf(b.slot) || rarityRank(b.rarity) - rarityRank(a.rarity)); break;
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
  const gear = p.roles[role].gear;
  const sel = locate(p, state.gearSelected);
  if (!sel) state.gearSelected = null;

  const select = (uid: string | null): void => {
    state.gearSelected = uid;
    refresh();
  };

  // ── equipped + sheet ──
  const slots = h('div', { class: 'dr-eq-slots' }, GEAR_SLOTS.map((slot) => {
    const it = gear[slot];
    const btn = h('button', {
      class: 'dr-eq-slot' + (it ? ' dr-r-' + it.rarity : ' is-empty') + (it && it.uid === state.gearSelected ? ' is-selected' : ''),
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
    h('span', { class: 'dr-item-glyph', 'aria-hidden': 'true' }, it ? itemGlyph(it) : SLOT_GLYPH[slot]),
    h('span', { class: 'dr-eq-text' },
      h('small', null, SLOT_LABEL[slot]),
      h('b', null, it ? it.name : 'Empty'),
      it ? h('span', { class: 'dr-eq-ilvl' }, 'ilvl ' + it.ilvl + (it.upgrade ? ' \u00B7 +' + it.upgrade : '')) : null,
    ));
    if (it) ctx.tip.bind(btn, () => itemDetail(ctx, it, null, role));
    return btn;
  }));
  const stats = meta.computeStats(p, role);
  const sheet = h('dl', { class: 'dr-sheet' }, SHEET_STATS.filter((s) => s !== 'poise' || stats.poise > 0).flatMap((s) => [
    h('dt', null, s === 'maxResource' || s === 'resourceRegen' ? STAT_LABEL[s].replace(/resource/i, cls.resourceName) : STAT_LABEL[s]),
    h('dd', null, fmtStatValue(s, stats[s])),
  ]));
  const left = h('section', { class: 'dr-panel dr-equipped', style: roleStyle(cls), 'aria-label': 'Equipped' },
    h('div', { class: 'dr-gs' }, h('small', null, 'Gear score'), h('b', null, fmtInt(meta.gearScore(p, role)))),
    slots,
    h('h3', { class: 'dr-h3' }, 'Character sheet'),
    sheet,
  );

  // ── inventory ──
  const filters = h('div', { class: 'dr-seg dr-filter', role: 'radiogroup', 'aria-label': 'Filter by slot' },
    (['all', ...GEAR_SLOTS] as const).map((f) => h('button', {
      class: 'dr-seg-btn' + (state.gearFilter === f ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(state.gearFilter === f), 'data-k': 'flt-' + f,
      onclick: () => {
        ctx.sfx('click');
        state.gearFilter = f;
        refresh();
      },
    }, f === 'all' ? 'All' : SLOT_LABEL[f])));
  const sortSel = h('select', {
    class: 'dr-select', 'aria-label': 'Sort', 'data-k': 'sort',
    onchange: (e: Event) => {
      state.gearSort = (e.target as HTMLSelectElement).value as GearSort;
      ctx.sfx('click');
      refresh();
    },
  }, (Object.keys(SORT_LABEL) as GearSort[]).map((k) => h('option', { value: k, selected: k === state.gearSort }, 'Sort: ' + SORT_LABEL[k])));
  const visible = sortItems(p.inventory.filter((i) => state.gearFilter === 'all' || i.slot === state.gearFilter), state.gearSort);
  const grid = h('div', { class: 'dr-inv-grid' }, visible.map((it) => itemCell(ctx, it, {
    selected: it.uid === state.gearSelected,
    fresh: state.newItems.has(it.uid),
    cap: meta.upgradeCap(it),
    viewer: role,
    onPick: () => select(it.uid),
  })));
  if (!visible.length) grid.appendChild(h('p', { class: 'dr-muted dr-empty' }, p.inventory.length ? 'Nothing in this slot yet.' : 'Your bag is empty. Loot drops at the end of every run.'));
  const inv = h('section', { class: 'dr-panel dr-inventory', 'aria-label': 'Inventory' },
    h('div', { class: 'dr-inv-head' }, filters, sortSel),
    h('div', { class: 'dr-inv-count dr-muted' }, visible.length + ' of ' + p.inventory.length + ' items'),
    grid,
  );

  // ── inspector ──
  const insp = h('aside', { class: 'dr-panel dr-inspector', 'aria-live': 'polite' });
  if (sel) {
    const { item, equippedBy } = sel;
    const onThis = equippedBy === role;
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
      }, 'Unequip'));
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
      }, wearable ? 'Equip on ' + cls.name : 'Not wearable by ' + cls.name));
    }
    actions.appendChild(h('button', {
      class: 'dr-btn', type: 'button', disabled: maxed || !afford, 'data-k': 'upgrade',
      title: maxed ? 'At its upgrade cap' : afford ? '' : 'Not enough shards',
      onclick: () => {
        if (meta.upgradeItem(app.profile, item.uid)) {
          ctx.sfx('upgrade');
          app.commitProfile();
        } else ctx.sfx('deny');
        refresh();
      },
    }, maxed ? 'Upgrade maxed' : h('span', null, 'Upgrade ', h('b', { class: 'dr-shard' }, '\u25C6 ' + fmtInt(cost)))));
    if (!equippedBy) {
      const value = meta.salvageValue(item);
      actions.appendChild(h('button', {
        class: 'dr-btn dr-btn-danger', type: 'button', 'data-k': 'salvage',
        onclick: async () => {
          if (rarityRank(item.rarity) >= rarityRank('epic')) {
            const ok = await ctx.modal.confirm({
              title: 'Salvage ' + item.name + '?',
              body: 'This ' + item.rarity + ' item will be destroyed for ' + fmtInt(value) + ' shards. This cannot be undone.',
              confirm: 'Salvage', danger: true,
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
      }, h('span', null, 'Salvage ', h('b', { class: 'dr-shard' }, '+\u25C6 ' + fmtInt(value)))));
    }
    append(insp, [
      itemDetail(ctx, item, deltas, role),
      equippedBy ? h('div', { class: 'dr-muted dr-eq-note' }, 'Equipped on ' + className(ctx, equippedBy)) : null,
      actions,
    ]);
  } else {
    insp.append(h('p', { class: 'dr-muted' }, 'Select an item to inspect, compare, upgrade or salvage it.'));
  }

  return h('div', { class: 'dr-gear' },
    h('div', { class: 'dr-tab-head' },
      classSwitch(ctx, role, (k) => {
        state.classKey = k;
        refresh();
      }),
      h('div', { class: 'dr-points' }, h('span', null, h('small', null, 'Shards'), h('b', { class: 'dr-shard' }, '\u25C6 ' + fmtInt(p.shards)))),
    ),
    h('div', { class: 'dr-gear-body' }, left, inv, insp),
  );
}

