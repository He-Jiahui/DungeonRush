try {
  const { selectProject } = await import('../src/objects/project.ts');
  selectProject({ version: 1, axes: [], objects: [] });
  const { checkProject } = await import('./editor-project-check.ts');
  const chunks = [];
  for await (const b of process.stdin) chunks.push(b);
  checkProject(JSON.parse(Buffer.concat(chunks).toString('utf8')));
} catch (e) {
  process.stderr.write(String(e.message));
  process.exitCode = 1;
}
