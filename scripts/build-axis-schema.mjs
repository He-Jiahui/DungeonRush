import ts from 'typescript';
import { writeFileSync } from 'node:fs';
// Build a compact recursive schema from the game's discriminated effect union.
const montage = process.argv.includes('--montage');
const source = montage ? 'src/montage/model.ts' : 'src/timeline/axis.ts';
const fields = 'src/editor/fieldSchema.ts';
const program = ts.createProgram(montage ? [source,fields] : [source], {
  target: ts.ScriptTarget.ES2022,
  resolveJsonModule: true,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  skipLibCheck: true,
});
const checker = program.getTypeChecker(),
  file = program.getSourceFile(source);
const symbol = checker
  .getExportsOfModule(checker.getSymbolAtLocation(file))
  .find((s) => s.name === (montage ? 'SkillMontage' : 'SkillAxis'));
const ids = new Map(),
  nodes = [];
function visit(t) {
  if (ids.has(t)) return ids.get(t);
  const i = nodes.length;
  nodes.push(null);
  ids.set(t, i);
  const f = t.flags,
    F = ts.TypeFlags;
  let node;
  if (t.isUnion()) node = { union: t.types.filter((x) => !(x.flags & F.Undefined)).map(visit) };
  else if (t.isIntersection()) node = { all: t.types.map(visit) };
  else if (t.isLiteral()) node = { value: t.value };
  else if (f & F.BooleanLiteral) node = { value: t.intrinsicName === 'true' };
  else if (f & F.Null) node = { value: null };
  else if (f & F.NumberLike) node = 'number';
  else if (f & F.StringLike) node = 'string';
  else if (f & F.BooleanLike) node = 'boolean';
  else if (checker.isTupleType(t)) node = { tuple: checker.getTypeArguments(t).map(visit) };
  else if (checker.isArrayType(t)) node = { items: visit(checker.getIndexTypeOfType(t, ts.IndexKind.Number)) };
  else if (f & F.Object) {
    const props = {},
      required = [];
    for (const p of t.getProperties()) {
      props[p.name] = visit(checker.getTypeOfSymbolAtLocation(p, file));
      if (!(p.flags & ts.SymbolFlags.Optional)) required.push(p.name);
    }
    const index = montage && checker.getIndexTypeOfType(t, ts.IndexKind.String);
    node = { props, required, ...(index ? {values:visit(index)} : {}) };
  } else throw Error(checker.typeToString(t));
  nodes[i] = node;
  return i;
}
visit(checker.getDeclaredTypeOfSymbol(symbol));
if (montage) {
  const roots = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(fields)))
    .find(s => s.name === 'FieldSchema');
  const ids = Object.fromEntries(checker.getDeclaredTypeOfSymbol(roots).getProperties().map(p =>
    [p.name,visit(checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(p, file)))]));
  writeFileSync('src/editor/fieldIds.json', JSON.stringify(ids,null,2) + '\n');
}
writeFileSync(montage ? 'src/montage/schema.json' : 'src/timeline/axis-schema.json', JSON.stringify(nodes) + '\n');
