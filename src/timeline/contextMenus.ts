import { menu } from '../objects/workbench';
import type { AssetRef } from './contentBrowser';
export function installContextMenus(locate: (r: AssetRef) => void, open: (r: AssetRef) => void) {
  document.addEventListener('contextmenu', (ev) => {
    if (ev.defaultPrevented) return;
    const target = ev.target;
    if (!(target instanceof Element)) return;
    const actions: [string, () => void][] = [];
    const ref = target.closest<HTMLElement>('.asset-reference'),
      asset = ref?.querySelector('code')?.textContent;
    if (ref) {
      actions.push(['更换引用…', () => ref.querySelector<HTMLButtonElement>('[data-pick]')?.click()]);
      if (asset) {
        const r = { kind: ref.dataset.dropKind as AssetRef['kind'], id: asset };
        actions.push(['打开引用资产', () => open(r)], ['在内容抽屉中定位', () => locate(r)]);
      }
    } else if (
      (target instanceof HTMLInputElement && ['text', 'search', 'url', 'password'].includes(target.type)) ||
      target instanceof HTMLTextAreaElement
    ) {
      const input = target as HTMLInputElement | HTMLTextAreaElement;
      actions.push([
        '全选',
        () => {
          input.focus();
          input.select();
        },
      ]);
      if (input.type !== 'password')
        actions.push([
          '复制选区',
          () => {
            input.focus();
            document.execCommand('copy');
          },
        ]);
    } else if (
      target.closest('.formation-map button,.bone-tree button,.motion-list button,.flow-graph button')
    ) {
      const button = target.closest<HTMLButtonElement>('button')!;
      actions.push(['选择', () => button.click()]);
      if (button.dataset.state)
        actions.push(['打开技能时间轴', () => open({ kind: 'skill', id: button.dataset.state! })]);
    } else if (target.closest('.stage,.model-view')) {
      if (['skill', 'flow'].includes(document.body.dataset.page!))
        actions.push(
          ['编辑预览站位…', () => document.getElementById('formation')!.click()],
          ['播放 / 暂停', () => document.getElementById('play')!.click()],
        );
      else {
        const btn = document.querySelector<HTMLButtonElement>(
          '#objControls button,.model-view footer button',
        );
        if (btn) actions.push([btn.textContent ?? '预览', () => btn.click()]);
      }
    } else if (target.closest('#contentDrawer')) {
      actions.push([
        '添加资产…',
        () => document.querySelector<HTMLButtonElement>('.drawer-commands button:last-of-type')?.click(),
      ]);
    }
    if (!target.closest('dialog'))
      actions.push(
        ['内容抽屉', () => document.getElementById('drawerToggle')!.click()],
        ['保存到项目', () => document.getElementById('save')!.click()],
      );
    else if (!actions.length) actions.push(['关闭窗口', () => target.closest('dialog')?.close()]);
    menu(ev, actions);
  });
}
