// Extracted from Grey Wolf Contract 3cdc62b300d0e6f6571bbb155a6bdbfff4230f8d21798474b111baa16fff1207 by scripts/scene-bake/greywolf-systems.mjs.
function uiEl(tag, cls, parent, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}

function uiCls(n, name, on) {
  on = !!on;
  const c = n.__c || (n.__c = {});
  if (c[name] !== on) {
    c[name] = on;
    if (on) n.classList.add(name); else n.classList.remove(name);
  }
}

function uiText(n, s) {
  if (n.__t !== s) { n.__t = s; n.textContent = s; }
}
const el = uiEl, cls = uiCls, text = uiText;
  function slot(group,kind,key) {
    const node=el('div',kind,group);
    const face=el('div','h-tile',node);
    const art=el('img','h-art',face);art.alt='';
    const sweep=el('i','h-sk-fill',face);
    const bind=el('kbd','h-sk-key',face,key);
    const seconds=el('b','h-seconds',face);
    const badge=el('small','h-badge',face);
    const label=el('span','h-sk-name',node);
    return {node,face,art,sweep,bind,seconds,badge,label};
  }
  function cooldown(chip,ratio,duration,id) {
    const remaining=Math.max(0,Math.min(1,ratio||0));
    const cooling=remaining>0, percent=Math.ceil(remaining*100);
    if (chip.percent!==percent) {
      chip.percent=percent;
      chip.sweep.style.setProperty('--sweep',(100-percent)+'%');
    }
    const seconds=remaining*duration;
    const ticks=seconds>=10 ? Math.ceil(seconds)*10 : Math.ceil(seconds*10-1e-8);
    if (ticks!==chip.ticks || chip.cooling!==cooling) {
      chip.ticks=ticks;
      text(chip.seconds,cooling && ticks>0 ? (seconds>=10 ? String(ticks/10) : (ticks/10).toFixed(1)) : '');
    }
    chip.justReady=chip.id===id && !cooling && !!(chip.cooling || chip.justReady);
    cls(chip.node,'just-ready',chip.justReady);
    chip.cooling=cooling;chip.id=id;
    cls(chip.node,'cool',cooling);
  }
export { slot as createActionSlot, cooldown as updateCooldown };
