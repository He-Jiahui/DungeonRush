import { checkCurve, sampleCurve, type CurveKey } from './curve';
export interface ParticleNode {
  id: string;
  op: 'age' | 'number' | 'parameter' | 'add' | 'multiply' | 'sample';
  value: number;
  a?: string;
  b?: string;
  parameter?: string;
  curve?: CurveKey[];
}
export interface ParticleModule {
  id: string;
  name: string;
  nodes: ParticleNode[];
  output: string;
}
export function compileModule(
  module: ParticleModule,
  params: Readonly<Record<string, number>>,
): (age: number) => number {
  const compiled = new Map<string, (age: number) => number>(),
    pending = new Set<string>();
  const nodes = new Map(module.nodes.map((n) => [n.id, n]));
  if (nodes.size !== module.nodes.length || nodes.size > 128) throw Error('节点重复或超过 128 个');
  function visit(id: string | undefined): (age: number) => number {
    if (!id) return () => 0;
    const existing = compiled.get(id);
    if (existing) return existing;
    const n = nodes.get(id);
    if (!n || pending.has(id)) throw Error('模块连线存在循环或引用了缺失节点');
    pending.add(id);
    let fn: (x: number) => number;
    switch (n.op) {
      case 'age':
        fn = (x) => x;
        break;
      case 'number':
        if (!Number.isFinite(n.value)) throw Error('常量无效');
        fn = () => n.value;
        break;
      case 'parameter':
        if (!n.parameter || !Object.hasOwn(params, n.parameter)) throw Error('节点参数未注册');
        fn = () => params[n.parameter!];
        break;
      case 'sample': {
        const a = visit(n.a);
        checkCurve(n.curve ?? []);
        fn = (x) => sampleCurve(n.curve!, a(x));
        break;
      }
      case 'add':
      case 'multiply': {
        const a = visit(n.a),
          b = visit(n.b);
        fn = n.op === 'add' ? (x) => a(x) + b(x) : (x) => a(x) * b(x);
        break;
      }
      default:
        throw Error('未知粒子模块节点');
    }
    pending.delete(id);
    compiled.set(id, fn);
    return fn;
  }
  for (const n of module.nodes) visit(n.id);
  return visit(module.output);
}
