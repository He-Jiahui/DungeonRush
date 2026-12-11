import type { DataValue } from './gameplayData';
import { nativeChoices } from './gameplayData';
import { dataDefault, dataFields, dataMatches, dataRoots, objectValue, scalarChoices } from './dataSchema';
import examples from './effect-examples.json';
import { command, dialogPage } from '../timeline/contentBrowser';
import { allAbilities, allStatuses, allEnemies } from '../core/registry';
import { assetReference } from '../timeline/assetReference';

interface InspectOptions {
  title: string;
  key: string;
  schema?: number;
  value: DataValue;
  commit: (value: DataValue) => void | Promise<void>;
}
const examplesByType = examples as unknown as Record<string, DataValue>;
const names: Record<string, string> = {
  id: '资产 ID',
  name: '名称',
  description: '说明',
  duration: '持续时间',
  effects: '释放效果',
  channelEffects: '引导效果',
  events: '战斗事件',
  clips: '演出片段',
  rules: '技能规则',
  phases: '阶段',
  deck: '出牌列表',
  onHit: '命中后',
  onExpire: '结束时',
  onStruck: '受击时',
  onHolderDeath: '持有者死亡时',
  brain: 'AI 类型',
  implementation: '实现引用',
  mode: '执行方式',
  weight: '权重',
  first: '首次触发',
  every: '触发间隔',
  kind: '类型',
  at: '起点',
  stat: '属性',
  pattern: '机制',
  tags: '标签',
  healthScale: '生命倍率',
};
export function inspectData(options: InspectOptions) {
  const d = dialogPage(options.title);
  d.classList.add('data-inspector');
  let draft = structuredClone(options.value);
  const tree = document.createElement('div'),
    tools = document.createElement('footer'),
    output = document.createElement('output');
  output.setAttribute('role', 'status');
  const text = document.createElement('textarea');
  text.ariaLabel = '资产 JSON';
  text.spellcheck = false;
  text.hidden = true;
  const opened = new Set<string>(['']);
  function draw() {
    tree.replaceChildren();
    render(tree, '', draft, options.schema, (next) => {
      draft = next;
      draw();
    });
  }
  function changeType(
    parent: HTMLElement,
    id: number | undefined,
    value: DataValue,
    set: (v: DataValue) => void,
  ) {
    if (id === undefined || !objectValue(value) || typeof value.type !== 'string') return;
    const fits = Object.entries(examplesByType).filter(([, v]) => dataMatches(id, v));
    if (fits.length < 2) return;
    const select = document.createElement('select');
    select.ariaLabel = '效果类型';
    for (const [k] of fits) select.add(new Option(k, k));
    select.value = value.type;
    select.onchange = () => {
      set(structuredClone(examplesByType[select.value]));
      draw();
    };
    parent.append(select);
  }
  function render(
    host: HTMLElement,
    path: string,
    value: DataValue,
    id: number | undefined,
    set: (v: DataValue) => void,
  ) {
    const key = path.split('/').at(-1) ?? '',
      title = names[key] ?? key;
    const schema = dataFields(id, value);
    if (objectValue(value) && typeof value.$native === 'string') {
      const pick = document.createElement('select');
      pick.ariaLabel = title;
      for (const ref of nativeChoices(options.key, path)) pick.add(new Option(ref, ref));
      pick.value = value.$native;
      pick.onchange = () => set({ $native: pick.value });
      host.append(pick);
      return;
    }
    if (value === null || typeof value !== 'object' || (objectValue(value) && '$number' in value)) {
      const choices = scalarChoices(id);
      if (choices.length > 1) {
        const pick = document.createElement('select');
        pick.ariaLabel = title;
        for (const v of choices) pick.add(new Option(String(v), JSON.stringify(v)));
        pick.value = JSON.stringify(value);
        pick.onchange = () => set(JSON.parse(pick.value));
        host.append(pick);
        return;
      }
      if (typeof value === 'string' && ['status', 'enemyId', 'ability', 'skill', 'comboNext'].includes(key)) {
        const kind = key === 'status' ? 'status' : key === 'enemyId' ? 'unit' : 'skill';
        const choices = kind === 'status' ? allStatuses() : kind === 'unit' ? allEnemies() : allAbilities();
        assetReference(host, {
          kind,
          id: value,
          choices: choices.map((a) => [a.id, a.name]),
          label: title,
          compact: true,
          replace: (v) => {
            set(v);
            draw();
          },
        });
        return;
      }
      const control = document.createElement('input');
      control.ariaLabel = title || '值';
      control.type = typeof value === 'boolean' ? 'checkbox' : typeof value === 'number' ? 'number' : 'text';
      control.step = 'any';
      control.checked = value === true;
      control.value = objectValue(value) ? String(value.$number) : value === null ? 'null' : String(value);
      if (path === '/id' || path === '/key' || path === '/dungeonId') control.readOnly = true;
      control.onchange = () => {
        if (control.type === 'checkbox') set(control.checked);
        else if (control.type === 'number') {
          if (Number.isFinite(control.valueAsNumber)) set(control.valueAsNumber);
        } else if (value === null || objectValue(value)) {
          if (control.value === 'Infinity' || control.value === '-Infinity') set({ $number: control.value });
          else if (Number.isFinite(Number(control.value))) set(Number(control.value));
        } else set(control.value);
      };
      host.append(control);
      return;
    }
    const group = document.createElement('details'),
      heading = document.createElement('summary'),
      body = document.createElement('div');
    group.open = opened.has(path);
    heading.textContent = (title || '字段') + ` · ${Object.keys(value).length}`;
    body.className = 'data-children';
    group.append(heading, body);
    host.append(group);
    const fill = () => {
      body.replaceChildren();
      changeType(body, id, value, set);
      const pairs = Object.entries(value);
      let page = Number(body.dataset.page ?? 0);
      page = Math.min(page, Math.max(0, Math.ceil(pairs.length / 50) - 1));
      if (pairs.length > 50) {
        const back = command('上一页', () => {
            body.dataset.page = String(page - 1);
            fill();
          }),
          forward = command('下一页', () => {
            body.dataset.page = String(page + 1);
            fill();
          });
        back.disabled = !page;
        forward.disabled = (page + 1) * 50 >= pairs.length;
        body.append(back, ` ${page + 1} / ${Math.ceil(pairs.length / 50)} `, forward);
      }
      for (const [field, child] of pairs.slice(page * 50, (page + 1) * 50)) {
        const row = document.createElement('div');
        row.className = 'data-field';
        const name = document.createElement('span');
        name.textContent = names[field] ?? field;
        name.title = field;
        row.append(name);
        body.append(row);
        const i = Number(field),
          arr = Array.isArray(value),
          schemaId = arr ? (schema.tuple?.[i] ?? schema.array) : (schema.props?.[field] ?? schema.index);
        render(row, path + '/' + field, child, schemaId, (next) => {
          if (arr) value[i] = next;
          else value[field] = next;
        });
        if (arr && !schema.tuple) {
          const left = command('↑', () => {
            [value[i - 1], value[i]] = [value[i], value[i - 1]];
            draw();
          });
          left.disabled = !i;
          row.append(
            left,
            command('－', () => {
              value.splice(i, 1);
              draw();
            }),
          );
        } else if (!arr && schema.props && !(schema.require ?? []).includes(field))
          row.append(
            command('－', () => {
              delete value[field];
              draw();
            }),
          );
      }
      if (Array.isArray(value) && !schema.tuple) {
        body.append(
          command('＋ 列表项', () => {
            const item =
              schema.array === dataRoots.effect
                ? structuredClone(examplesByType.damage)
                : value.length
                  ? structuredClone(value.at(-1)!)
                  : schema.array !== undefined
                    ? dataDefault(schema.array)
                    : '';
            value.push(item);
            opened.add(path + '/' + (value.length - 1));
            draw();
          }),
        );
      }
      if (objectValue(value) && schema.props) {
        const missing = Object.keys(schema.props).filter((k) => !(k in value));
        if (missing.length) {
          const pick = document.createElement('select');
          pick.ariaLabel = '可添加字段';
          for (const k of missing) pick.add(new Option(names[k] ?? k, k));
          body.append(
            pick,
            command('＋ 字段', () => {
              value[pick.value] = dataDefault(schema.props![pick.value]);
              draw();
            }),
          );
        }
      }
    };
    group.ontoggle = () => {
      if (group.open) {
        opened.add(path);
        if (!body.childNodes.length) fill();
      } else opened.delete(path);
    };
    if (group.open) fill();
  }
  const mode = command('编辑 JSON', () => {
    try {
      if (text.hidden) {
        text.value = JSON.stringify(draft, null, 2);
        text.hidden = false;
        tree.hidden = true;
        mode.textContent = '返回字段';
      } else {
        draft = JSON.parse(text.value);
        text.hidden = true;
        tree.hidden = false;
        mode.textContent = '编辑 JSON';
        draw();
      }
      output.textContent = '';
    } catch (e) {
      output.textContent = String(e);
    }
  });
  const apply = command('应用到项目草稿', () => {
    void (async () => {
      try {
        apply.disabled = true;
        const next = text.hidden ? draft : JSON.parse(text.value);
        if (options.schema !== undefined && !dataMatches(options.schema, next))
          throw Error('字段类型或必填项不符合资产定义');
        await options.commit(next);
        d.close();
      } catch (e) {
        output.textContent = String(e);
      } finally {
        apply.disabled = false;
      }
    })();
  });
  tools.append(mode, apply);
  d.append(tools, tree, text, output);
  draw();
  return d;
}
