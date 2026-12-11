import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { mkdtemp, mkdir, readdir, copyFile, writeFile, rename } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';

/** Archive the exact renderer, native behavior implementations and static dependencies of this snapshot. */
export async function packRuntime(snapshot, destination) {
  await mkdir('.cache', { recursive: true });
  const work = await mkdtemp(resolve('.cache/gameplay-runtime-')),
    app = join(work, 'app');
  execFileSync(process.execPath, ['scripts/build.mjs', '--portable'], {
    env: { ...process.env, DR_DIST: app },
    stdio: 'inherit',
    windowsHide: true,
  });
  await copyFile(snapshot, join(app, 'project.json'));
  await copyFile('scripts/serve.mjs', join(app, 'serve.mjs'));
  const files = {};
  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const item of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(dir, item.name);
      if (item.isDirectory()) {
        await walk(path);
        continue;
      }
      if (!item.isFile()) throw Error('不支持的资源路径 ' + path);
      const hash = createHash('sha256');
      for await (const bytes of createReadStream(path)) hash.update(bytes);
      files[relative(app, path).replaceAll('\\', '/')] = hash.digest('hex');
    }
  }
  await walk(app);
  await writeFile(
    join(app, 'runtime-files.json'),
    JSON.stringify({ algorithm: 'sha256', files }, null, 2) + '\n',
  );
  const zip = join(work, 'runtime.zip');
  if (process.platform === 'win32')
    execFileSync('tar.exe', ['-a', '-cf', zip, '.'], { cwd: app, windowsHide: true });
  else execFileSync('zip', ['-X', '-q', '-r', zip, '.'], { cwd: app });
  await rename(zip, destination);
  console.log('Runtime bundle', destination, '·', Object.keys(files).length, 'verified source files');
}
