import { readFile } from 'node:fs/promises';

/** PolyhedronGeometry and its subclasses already emit separate vertices per triangle. */
export const flatGeometryPlugin = {
  name: 'source-flat-geometry',
  setup(build) {
    build.onLoad({filter: /[/\\](?:ProceduralGeometry|HorizonGeometry|CathedralGeometry|ChronoAbility|OrbitalAbility)\.js$/}, async ({path}) => {
      const source = await readFile(path, 'utf8');
      return {loader:'js', contents:source
        .replace('new IcosahedronGeometry(1, clamp(Math.round(detail), 0, 3)).toNonIndexed()',
          'new IcosahedronGeometry(1, clamp(Math.round(detail), 0, 3))')
        .replace(/const (\w+) = (\w+)\.toNonIndexed\(\);(\s*)\2\.dispose\(\);/g,
          'const $1 = $2.index ? $2.toNonIndexed() : $2;$3if ($1 !== $2) $2.dispose();')};
    });
  },
};
