import { trackKindNames, type AxisTrack, type TrackKind } from './axis';

export const laneColors = { motion: '#539c85', fx: '#9a85c0', battle: '#bf915e', presentation:'#588eae',timing:'#c07766' };

export function trackDialog(initial: AxisTrack, isNew: boolean, commit: (track: AxisTrack) => void) {
  const dialog = document.createElement('dialog');
  dialog.className = 'track-dialog';
  dialog.innerHTML = `<form><h2></h2><label>轨道类型<select></select></label>
    <label>轨道名称<input name="name" required maxlength="64"></label>
    <label>轨道颜色<input type="color"></label><footer><button type="button">取消</button>
    <button class="primary">应用</button></footer></form>`;
  const type = dialog.querySelector('select')!;
  const name = dialog.querySelector<HTMLInputElement>('[name=name]')!;
  const color = dialog.querySelector<HTMLInputElement>('[type=color]')!;
  dialog.querySelector('h2')!.textContent = isNew ? '增加轨道' : '编辑轨道';
  for (const [k, label] of Object.entries(trackKindNames)) type.add(new Option(label, k));
  type.value = initial.kind;
  type.disabled = !isNew;
  name.value = initial.name;
  color.value = initial.color ?? laneColors[initial.kind];
  type.onchange = () => {
    const kind = type.value as TrackKind;
    if (!name.value.trim() || Object.values(trackKindNames).includes(name.value)) name.value = trackKindNames[kind];
    color.value = laneColors[kind];
  };
  dialog.querySelector('[type=button]')!.addEventListener('click', () => dialog.close());
  dialog.querySelector('form')!.onsubmit = (ev) => {
    ev.preventDefault();
    if (!name.value.trim()) { name.focus(); return; }
    commit({ ...initial, kind: type.value as TrackKind, name: name.value.trim(), color: color.value });
    dialog.close();
  };
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
  name.select();
}
