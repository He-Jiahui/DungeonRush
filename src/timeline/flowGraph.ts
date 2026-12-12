import { command, chooseAsset, dropRef, type AssetEntry } from './contentBrowser';
import { linearEdges, type SkillFlow, type FlowEdge } from './flows';
import {conditions} from '../editor/triggerEditor';
import type {SkillMontage} from '../montage/model';
export function flowGraph(host: HTMLElement, flow: SkillFlow, assets: AssetEntry[], changed: () => void,doc:(id:string)=>SkillMontage|undefined) {
  const names = new Map(assets.map((a) => [a.id, a.name]));
  let selected = flow.steps[0],
    linking = false,
    edgeIndex = -1;
  function edges() {
    return flow.edges ?? linearEdges(flow);
  }
  function mutable() {
    return (flow.edges ??= linearEdges(flow));
  }
  function add(id: string) {
    if (!flow.steps.includes(id)) {
      mutable();
      flow.steps.push(id);
      changed();
    }
    selected = id;
    draw();
  }
  function draw() {
    host.replaceChildren();
    const bar = document.createElement('div'),
      canvas = document.createElement('div'),
      detail = document.createElement('div');
    bar.className = 'buttons';
    canvas.className = 'flow-graph';
    detail.className = 'edge-properties';
    host.append(bar, canvas, detail);
    bar.append(
      command('＋ 状态', () => chooseAsset('选择状态的技能', assets, (r) => add(r.id))),
      command(linking ? '点击目标状态…' : '从选中状态连线', () => {
        linking = !linking;
        draw();
      }),
      command('打开技能帧轴', () =>
        document.dispatchEvent(new CustomEvent('dr-open-asset', { detail: { kind: 'skill', id: selected } })),
      ),
    );
    canvas.ondragover = (e) => e.preventDefault();
    canvas.ondrop = (e) => {
      e.preventDefault();
      const r = dropRef(e);
      if (r?.kind === 'skill') add(r.id);
    };
    const states = [...new Set(flow.steps)],
      positions = new Map(
        states.map((id, i) => [id, { x: 24 + (i % 4) * 155, y: 24 + Math.floor(i / 4) * 96 }]),
      );
    const width = Math.max(160, Math.min(4, states.length) * 155 + 32),
      height = Math.max(112, Math.ceil(states.length / 4) * 96 + 20);
    const surface = document.createElement('div');
    surface.style.cssText = `position:relative;width:${width}px;height:${height}px`;
    canvas.append(surface);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    surface.append(svg);
    edges().forEach((edge, i) => {
      const a = positions.get(edge.from),
        b = positions.get(edge.to);
      if (!b) return;
      const line = document.createElementNS(svg.namespaceURI, 'path');
      const startX = a ? a.x + 60 : 4,
        startY = a ? a.y + 36 : 4;
      line.setAttribute(
        'd',
        `M${startX} ${startY} Q${(startX + b.x + 65) / 2} ${Math.max(startY, b.y) + 50 + (i % 3) * 6} ${b.x + 65} ${b.y + 32}`,
      );
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', edgeIndex === i ? '#f5b348' : '#a0a7af');
      line.setAttribute('stroke-width', '5');
      line.setAttribute('data-edge',String(i));
      line.append(document.createElementNS(svg.namespaceURI,'title'));
      line.addEventListener('click', () => {
        edgeIndex = i;
        draw();
      });
      svg.append(line);
    });
    for (const id of states) {
      const p = positions.get(id)!;
      const btn = command(names.get(id) ?? id, () => {
        if (linking) {
          mutable().push({
            from: selected,
            to: id,
            minResource: 0,
            start: 0,
            end: flow.window,
            priority: 1,
            input: 'skill',
          });
          edgeIndex = edges().length - 1;
          linking = false;
          changed();
        } else edgeIndex = -1;
        selected = id;
        draw();
      });
      btn.style.cssText = `position:absolute;left:${p.x}px;top:${p.y}px;width:128px;min-height:36px`;
      btn.ariaPressed = String(id === selected);
      btn.dataset.state = id;
      btn.title = id;
      btn.ondblclick = () =>
        document.dispatchEvent(new CustomEvent('dr-open-asset', { detail: { kind: 'skill', id } }));
      surface.append(btn);
    }
    const list = document.createElement('select');
    list.ariaLabel = '选择转移';
    list.add(new Option('选择一条转移', '-1'));
    edges().forEach((e, i) =>
      list.add(new Option(`${names.get(e.from) ?? e.from} → ${names.get(e.to) ?? e.to}`, String(i))),
    );
    list.value = String(edgeIndex);
    list.onchange = () => {
      edgeIndex = Number(list.value);
      draw();
    };
    detail.append(list);
    if (edgeIndex < 0) {
      if (selected !== flow.steps[0])
        detail.append(
          command('删除选中状态', () => {
            flow.edges = edges().filter((e) => e.from !== selected && e.to !== selected);
            flow.steps = flow.steps.filter((s) => s !== selected);
            selected = flow.steps[0];
            changed();
            draw();
          }),
        );
      return;
    }
    const edge = edges()[edgeIndex];
    if (!edge) return;
    function field(key: keyof FlowEdge, label: string, options?: [string, string][]) {
      const l = document.createElement('label'),
        input = options ? document.createElement('select') : document.createElement('input');
      if (input instanceof HTMLSelectElement) for (const [k, v] of options!) input.add(new Option(v, k));
      else {
        input.type = 'number';
        input.step = '.01';
      }
      input.value = String(edge[key]??(options?'':0));
      l.append(label, input);
      detail.append(l);
      input.onchange = () => {
        Object.assign(mutable()[edgeIndex], { [key]: options ? input.value||undefined : Number(input.value) });
        changed();
      };
    }
    field('from', '来源', [
      ['*', '任意状态'],
      ...states.map((id) => [id, names.get(id) ?? id] as [string, string]),
    ]);
    detail.append(command('条件 · '+(edge.when?.length??0),()=>conditions(doc(edge.from),edge.when??[],value=>{
      mutable()[edgeIndex].when=value;changed();draw();
    })));
    field('section','目标片段',[['','默认入口'],...(doc(edge.to)?.sections??[]).map(s=>[s.id,s.name] as [string,string])]);
    field('input', '触发方式', [
      ['skill', '目标技能输入'],
      ['repeat', '再次输入起手技能'],
    ]);
    field('start', '开放秒');
    field('end', '截止秒');
    field('priority', '优先级');
    field('blend','动作过渡 / 秒');
    const interrupt=document.createElement('label'),override=document.createElement('input');
    override.type='checkbox';override.checked=!!edge.interrupt;override.onchange=()=>{mutable()[edgeIndex].interrupt=override.checked;changed();};
    interrupt.append(override,'窗口内抢占当前动作');detail.append(interrupt);
    field('minResource', '所需资源');
    detail.append(
      command('删除转移', () => {
        mutable().splice(edgeIndex, 1);
        edgeIndex = -1;
        changed();
        draw();
      }),
    );
  }
  draw();
}
