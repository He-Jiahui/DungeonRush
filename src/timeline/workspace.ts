export type Workspace = 'skill' | 'unit' | 'fx' | 'flow';
export function showWorkspace(page: Workspace) {
  document.body.dataset.page = page;
  for (const id of ['skill', 'unit', 'fx', 'flow']) {
    const tab = document.getElementById(id + 'Home')!;
    tab.classList.toggle('current', page === id);
    if (page === id) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
  document.getElementById('objectMenu')?.remove();
}
