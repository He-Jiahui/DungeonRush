import type { AbilityDef } from '../core/types';
import { abilityName, abilityDesc } from '../ui/content';
import { iconArt, skillIconIds } from '../ui/iconArt';
import type { SkillAxis } from './axis';
import { command, dialogPage } from './contentBrowser';
import { curveEditor } from './curveEditor';

export function skillProperties(
  host: HTMLElement,
  axis: SkillAxis,
  def: AbilityDef,
  edit: (f: (a: SkillAxis) => void) => void,
) {
  const base = { ...def, display: undefined };
  const title = axis.display?.name ?? abilityName(base),
    desc = axis.display?.description ?? abilityDesc(base);
  const div = document.createElement('section');
  div.className = 'skill-properties';
  const art = command('', () => {
    const dialog = dialogPage('选择技能图标'),
      search = document.createElement('input'),
      grid = document.createElement('div');
    search.type = 'search';
    search.placeholder = '搜索图标';
    grid.className = 'icon-choices';
    dialog.append(search, grid);
    function draw() {
      grid.replaceChildren(
        ...skillIconIds
          .filter((id) => id.toLowerCase().includes(search.value.toLowerCase()))
          .map((id) => {
            const b = command('', () => {
              dialog.close();
              edit((a) => {
                (a.display ??= {}).iconAsset = id;
              });
            });
            b.title = id;
            b.ariaLabel = id;
            b.append(iconArt(id, '◇'));
            return b;
          }),
      );
    }
    search.oninput = draw;
    draw();
    search.focus();
  });
  art.title = '更换技能图标';
  art.ariaLabel = art.title;
  art.append(iconArt(axis.display?.iconAsset ?? 'skill.' + axis.id, def.icon ?? '◇'));
  const copy = document.createElement('div'),
    name = document.createElement('input'),
    description = document.createElement('textarea');
  name.value = title;
  name.ariaLabel = '技能名称';
  description.value = desc;
  description.ariaLabel = '技能描述';
  description.rows = 2;
  name.onchange = () => {
    const value = name.value.trim();
    if (value && value !== title)
      edit((a) => {
        (a.display ??= {}).name = value;
      });
    else name.value = title;
  };
  description.onchange = () => {
    if (description.value !== desc)
      edit((a) => {
        (a.display ??= {}).description = description.value;
      });
  };
  copy.append(name, description);
  div.append(art, copy);
  host.append(div);
  const details = document.createElement('details'),
    summary = document.createElement('summary');
  summary.textContent = '技能参数包络';
  details.append(summary);
  host.append(details);
  const end = Math.max(0.1, axis.windup + axis.recovery + (axis.channel?.duration ?? 0));
  const keys = structuredClone(
    axis.powerEnvelope ?? [
      { x: 0, y: 1 },
      { x: end, y: 1 },
    ],
  );
  curveEditor(
    details,
    keys,
    '效果强度 × 时间（秒）',
    { x: [0, Math.max(end, ...keys.map((k) => k.x))], y: [0, Math.max(3, ...keys.map((k) => k.y))] },
    () =>
      edit((a) => {
        a.powerEnvelope = keys;
      }),
  );
  if (axis.powerEnvelope)
    details.append(
      command('重置包络', () =>
        edit((a) => {
          delete a.powerEnvelope;
        }),
      ),
    );
}
