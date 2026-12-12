import { command, dialogPage, type AssetRef } from './contentBrowser';

export function jsonSheet(ref: AssetRef, value: unknown, apply: (v: unknown) => void,
  download: (file: string, v: unknown) => void) {
  const d = dialogPage('资产 JSON · ' + ref.kind + ' / ' + ref.id);
  d.classList.add('json-sheet');
  const area = document.createElement('textarea'), error = document.createElement('output');
  const input = document.createElement('input'), footer = document.createElement('footer');
  area.ariaLabel = '资产 JSON';
  area.spellcheck = false;
  const original = JSON.stringify(value, null, 2);
  area.value = original;
  input.type = 'file';
  input.accept = '.json';
  input.hidden = true;
  input.onchange = async () => {
    if (input.files?.[0]) area.value = (await input.files[0].text()).replace(/^\uFEFF/, '');
    input.value = '';
  };
  const read = (fn: (v: unknown) => void) => () => {
    try {
      error.textContent = '';
      const data = JSON.parse(area.value, (k,v) => {
        if (['__proto__','constructor','prototype'].includes(k)) throw Error('不支持该字段 ' + k);
        return v;
      });
      if (!data || data.id !== ref.id) throw Error('保留当前资产 ID，创建新资产请使用克隆');
      fn(data);
    } catch (e) { error.textContent = String(e); }
  };
  footer.append(command('加载文件', () => input.click()), command('恢复原文', () => {area.value = original;}),
    command('格式化', read(v => {area.value = JSON.stringify(v,null,2);})),
    command('导出 JSON', read(v => download(ref.id.replaceAll('/','_') + '.json', v))),
    command('校验并应用', read(v => {apply(v); d.close();})));
  error.setAttribute('role','alert');
  d.append(input,area,error,footer);
  area.focus();
}
