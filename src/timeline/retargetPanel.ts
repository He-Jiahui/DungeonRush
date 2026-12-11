import { command, dialogPage, chooseAsset, type AssetEntry } from './contentBrowser';
import { bakeRetarget, motionRig, sourceDuration } from '../objects/retargetMotion';
import { bakedMotions, type BakedMotion } from '../objects/motionData';
import { importedModels } from '../objects/importedModel';
import { units } from '../objects/install';
import type { UnitObject } from '../objects/catalog';
import { compatibleMotion, motionAssets } from './assets';
import { enemyLooks } from '../art/actorModels';
const normal = (name: string) =>
  name
    .toLowerCase()
    .replace(/^mixamorig[:_]?/, '')
    .replace(/[^a-z0-9\u3400-\u9fff]/g, '');
export function retargetPanel(target: UnitObject, created: (m: BakedMotion) => void) {
  const d = dialogPage('骨骼重定向'),
    body = document.createElement('div'),
    status = document.createElement('output');
  const native = [...units().values()].filter((u) => u.id === u.model);
  const models = [
    ...native,
    ...[...importedModels.values()].map((m) => ({ ...target, id: m.id, model: m.id, name: m.name })),
  ];
  let source: UnitObject | undefined,
    clip: string | undefined,
    revision = 0,
    release: () => void = () => {};
  d.addEventListener('close', () => {
    revision++;
    release();
  });
  const choose = command('选择源模型', () =>
    chooseAsset(
      '源模型',
      models.map((m) => ({ kind: 'model', id: m.id, name: m.name })),
      (r) => {
        release();
        source = models.find((m) => m.id === r.id);
        clip = undefined;
        revision++;
        body.replaceChildren();
        choose.textContent = r.name;
        pick.disabled = false;
        pick.textContent = '选择源动作';
      },
    ),
  );
  const pick = command('选择源动作', () => {
    if (!source) return;
    const imported = importedModels.get(source.model);
    const list: AssetEntry[] = imported
      ? imported.motions.map((m) => ({ kind: 'motion', id: m.id, name: m.name }))
      : Object.keys(motionAssets)
          .filter((id) => compatibleMotion(id, source!.visual.archetype, enemyLooks.get(source!.model)))
          .map((id) => ({ kind: 'motion', id, name: id }));
    for (const m of bakedMotions.values())
      if (m.target === source.model) list.push({ kind: 'motion', id: m.id, name: m.name });
    chooseAsset('源动作', list, (r) => {
      clip = r.id;
      pick.textContent = r.name;
      void prepare(r.name).catch((e) => (status.textContent = String(e)));
    });
  });
  pick.disabled = true;
  d.append(choose, pick, body, status);
  async function prepare(name: string) {
    const rev = ++revision;
    release();
    body.replaceChildren();
    status.textContent = '正在读取绑定姿势…';
    const dst = await motionRig(target);
    try {
      const src = await motionRig(source!);
      if (rev !== revision || !d.isConnected) {
        src.dispose();
        dst.dispose();
        return;
      }
      release = () => {
        src.dispose();
        dst.dispose();
        release = () => {};
      };
      const mapping = new Map<string, string>();
      const grid = document.createElement('div');
      grid.className = 'bone-map';
      const sourceNames = src.bones.map((b) => b.name);
      for (const b of dst.bones) {
        const label = document.createElement('label'),
          select = document.createElement('select');
        label.append(b.name, select);
        select.ariaLabel = '映射 ' + b.name;
        select.add(new Option('不映射', ''));
        for (const name of sourceNames) select.add(new Option(name, name));
        select.value = sourceNames.find((s) => normal(s) === normal(b.name)) ?? '';
        if (select.value) mapping.set(b.name, select.value);
        select.onchange = () => {
          if (select.value) mapping.set(b.name, select.value);
          else mapping.delete(b.name);
          update();
        };
        grid.append(label);
      }
      const generate = command('生成并预览目标动作', () => {
        try {
          const m = bakeRetarget(
            src,
            dst,
            clip!,
            target.model,
            `${name} · ${target.name}`,
            mapping,
            sourceDuration(clip!)!,
          );
          bakedMotions.set(m.id, m);
          d.close();
          created(m);
        } catch (e) {
          status.textContent = String(e);
        }
      });
      const update = () => {
        status.textContent = `已匹配 ${mapping.size} / ${dst.bones.length} 根目标骨骼`;
        generate.disabled = !mapping.size;
      };
      body.append(grid, generate);
      update();
    } catch (e) {
      dst.dispose();
      throw e;
    }
  }
}
