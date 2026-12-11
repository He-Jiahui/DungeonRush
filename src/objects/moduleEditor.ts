import { command, dialogPage } from '../timeline/contentBrowser';
import { curveEditor } from '../timeline/curveEditor';
import { compileModule, type ParticleNode, type ParticleModule } from './particleGraph';
import type { FxObject, Emitter } from './catalog';
const labels = {
  age: '归一化年龄',
  number: '常量',
  parameter: '暴露参数',
  add: '加法',
  multiply: '乘法',
  sample: '曲线采样',
};
export function moduleEditor(
  fx: FxObject,
  em: Emitter,
  field: 'size' | 'speed' | 'alpha',
  commit: () => void,
) {
  const d = dialogPage('粒子模块图'),
    old = fx.modules?.find((m) => m.id === em.modules?.[field]);
  const module: ParticleModule = structuredClone(
    old ?? {
      id: 'module-' + Date.now().toString(36),
      name: '生命周期模块',
      output: 'age',
      nodes: [{ id: 'age', op: 'age', value: 0 }],
    },
  );
  const name = document.createElement('input'),
    op = document.createElement('select'),
    surface = document.createElement('div'),
    output = document.createElement('output');
  d.classList.add('module-workspace');
  name.value = module.name;
  name.ariaLabel = '模块名称';
  for (const [k, v] of Object.entries(labels)) op.add(new Option(v, k));
  let source = '';
  d.append(
    name,
    op,
    command('添加节点', () => {
      module.nodes.push({
        id: 'n' + Date.now().toString(36),
        op: op.value as ParticleNode['op'],
        value: 1,
        curve: [
          { x: 0, y: 0 },
          { x: 1, y: 1 },
        ],
      });
      draw();
    }),
    surface,
    output,
  );
  function draw() {
    surface.replaceChildren();
    surface.className = 'module-nodes';
    for (const n of module.nodes) {
      const card = document.createElement('article'),
        title = document.createElement('h4');
      title.textContent = labels[n.op];
      card.append(title);
      surface.append(card);
      if (n.op === 'number') {
        const v = document.createElement('input');
        v.type = 'number';
        v.step = 'any';
        v.value = String(n.value);
        v.onchange = () => (n.value = v.valueAsNumber);
        card.append(v);
      }
      if (n.op === 'parameter') {
        const s = document.createElement('select');
        for (const p of fx.parameters ?? []) s.add(new Option(p.name, p.id));
        s.value = n.parameter ?? s.options[0]?.value ?? '';
        n.parameter = s.value;
        s.onchange = () => (n.parameter = s.value);
        card.append(s);
      }
      for (const key of (n.op === 'sample'
        ? ['a']
        : ['add', 'multiply'].includes(n.op)
          ? ['a', 'b']
          : []) as ('a' | 'b')[]) {
        const btn = command(
          `输入 ${key.toUpperCase()} ← ${module.nodes.find((x) => x.id === n[key])?.id ?? '0'}`,
          () => {
            if (source && source !== n.id) {
              n[key] = source;
              source = '';
              draw();
            }
          },
        );
        btn.ondragover = (e) => e.preventDefault();
        btn.ondrop = (e) => {
          e.preventDefault();
          const v = e.dataTransfer?.getData('application/x-dungeonrush-node');
          if (v !== n.id && module.nodes.some((x) => x.id === v)) {
            n[key] = v;
            draw();
          }
        };
        card.append(btn);
      }
      if (n.op === 'sample') curveEditor(card, n.curve!, '采样曲线', { x: [0, 1], y: [0, 2] }, () => {});
      const port = command('输出 ● ' + n.id, () => {
        source = n.id;
        draw();
      });
      port.draggable = true;
      port.ondragstart = (e) => e.dataTransfer?.setData('application/x-dungeonrush-node', n.id);
      port.ariaPressed = String(n.id === source);
      card.append(
        port,
        command(module.output === n.id ? '✓ 模块输出' : '设为模块输出', () => {
          module.output = n.id;
          draw();
        }),
        command('移除', () => {
          module.nodes = module.nodes.filter((x) => x !== n);
          draw();
        }),
      );
    }
  }
  d.append(
    command('应用模块', () => {
      try {
        if (!module.nodes.some((n) => n.id === module.output)) throw Error('选择一个输出节点');
        compileModule(module, Object.fromEntries((fx.parameters ?? []).map((p) => [p.id, p.value])));
        module.name = name.value.trim() || '生命周期模块';
        fx.modules = [...(fx.modules ?? []).filter((m) => m.id !== module.id), module];
        (em.modules ??= {})[field] = module.id;
        commit();
        d.close();
      } catch (e) {
        output.textContent = String(e);
      }
    }),
  );
  draw();
}
