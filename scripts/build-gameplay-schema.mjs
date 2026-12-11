import ts from 'typescript';
import { writeFileSync } from 'node:fs';
const path = 'src/objects/gameplayTypes.ts';
const program = ts.createProgram([path], {
  strict: true,
  resolveJsonModule: true,
  allowJs: true,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ES2022,
});
const check = program.getTypeChecker(),
  file = program.getSourceFile(path);
const root = check.getExportsOfModule(check.getSymbolAtLocation(file)).find((s) => s.name === 'GameplayTypes');
const seen = new Map(),
  nodes = [];
function visit(t) {
  if (seen.has(t)) return seen.get(t);
  const id = nodes.length;
  seen.set(t, id);
  nodes.push(null);
  const F = ts.TypeFlags;
  let n;
  if (check.getSignaturesOfType(t, ts.SignatureKind.Call).length) n = { type: 'native' };
  else if (t.isUnion()) n = { one: t.types.filter((x) => !(x.flags & F.Undefined)).map(visit) };
  else if (t.isIntersection()) n = { all: t.types.map(visit) };
  else if (t.isLiteral()) n = { literal: t.value };
  else if (t.flags & F.BooleanLiteral) n = { literal: t.intrinsicName === 'true' };
  else if (t.flags & F.Null) n = { literal: null };
  else if (t.flags & F.BooleanLike) n = { type: 'boolean' };
  else if (t.flags & F.NumberLike) n = { type: 'number' };
  else if (t.flags & (F.StringLike | F.TemplateLiteral)) n = { type: 'string' };
  else if (check.isTupleType(t)) n = { tuple: check.getTypeArguments(t).map(visit), min: t.target.minLength };
  else if (check.isArrayType(t)) n = { array: visit(t.getNumberIndexType()) };
  else if (t.flags & F.Object) {
    const props = {},
      require = [];
    for (const p of t.getProperties()) {
      props[p.name] = visit(check.getTypeOfSymbolAtLocation(p, file));
      if (!(p.flags & ts.SymbolFlags.Optional)) require.push(p.name);
    }
    n = { props, require };
    const v = t.getStringIndexType();
    if (v) n.index = visit(v);
  } else if (t.flags & (F.Unknown | F.Any)) n = { type: 'any' };
  else throw Error('Unknown schema type ' + check.typeToString(t));
  nodes[id] = n;
  return id;
}
const roots = Object.fromEntries(
  check
    .getDeclaredTypeOfSymbol(root)
    .getProperties()
    .map((p) => [p.name, visit(check.getTypeOfSymbolAtLocation(p, file))]),
);
writeFileSync('src/objects/gameplay-schema.json', JSON.stringify({ roots, nodes }) + '\n');
