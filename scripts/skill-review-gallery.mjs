import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
export async function reviewGallery(folder, rows) {
  const data = await Promise.all(
    rows.map(async (r) => {
      const a = JSON.parse(await readFile(`src/data/skill-axes/${r.id}.json`, 'utf8'));
      return {
        ...r,
        school: a.defaults.school ?? 'physical',
        legs: (a.defaults.flows ?? []).filter(f=>f.id!=='$repeat').map(f=>f.name),
        clips: [...a.slots.flatMap(s=>s.segments.map(c=>({key:c.key,asset:c.asset,trigger:s.slot,duration:c.duration}))),
          ...a.notifies.filter(n=>n.fx).map(n=>({key:n.key,asset:n.fx.asset,trigger:n.on?.event??'start',duration:n.duration}))],
      };
    }),
  );
  const payload = JSON.stringify(data).replaceAll('<', '\\u003c');
  const total = data.filter((r) => r.ok && r.log.some((e) => e.type === 'abilityRelease')).length;
  await writeFile(
    join(folder, 'index.html'),
    `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DungeonRush · 技能逐招回看</title><style>:root{color-scheme:dark;font:15px system-ui;color:#eae9df;background:#172020}body{margin:auto;max-width:1280px;padding:22px}header{position:sticky;top:0;z-index:1;background:#172020f5;border-bottom:1px solid #537267;padding:12px 0;display:flex;gap:12px;flex-wrap:wrap;align-items:center}h1{font-size:21px;margin:0}input,select,button{font:inherit;background:#243536;color:inherit;border:1px solid #49615b;padding:6px;border-radius:4px}article{margin:20px 0}img{width:100%;height:auto;display:block}h2{font-size:16px;margin-bottom:4px}small,output{color:#b2c8bb}p{font-size:13px}nav{display:flex;align-items:center;gap:12px;margin-top:18px}</style><h1>技能逐招回看</h1><p>固定种子的技能演出台 · ${total}/${data.length} 招触发释放。每行四帧时间从施法开始计算，记录演员、技能轴和原作特效在标准场景中的表现。</p><header><input id=q placeholder="搜索技能、角色、连招" type=search><select id=s><option value="">全部法术系别</option></select><output id=status></output></header><section id=rows></section><nav><button id=prev>上一页</button><span id=num></span><button id=next>下一页</button></nav><script>const all=${payload};let page=0;for(const k of new Set(all.map(r=>r.school)))s.add(new Option(k,k));function node(t,text){const e=document.createElement(t);e.textContent=text;return e}function render(){const set=all.filter(r=>(!s.value||r.school===s.value)&&[r.id,r.name,r.owner,...r.legs].join(' ').toLowerCase().includes(q.value.toLowerCase()));page=Math.max(0,Math.min(page,Math.ceil(set.length/12)-1));document.getElementById('status').textContent=set.length+' 个技能';rows.replaceChildren();for(const r of set.slice(page*12,page*12+12)){const el=node('article','');el.append(node('h2',r.name+' · '+r.id));if(r.ok){const img=node('img','');img.loading='lazy';img.src=encodeURIComponent(r.id)+'.webp';img.alt=r.name+' 四帧演出';el.append(img,node('small',r.frames.map(f=>(f/60).toFixed(2)+' 秒').join('　／　')));const details=node('details','');details.append(node('summary','结算事件与片段'),node('p',r.log.map(e=>e.t.toFixed(2)+'s '+e.type).join('　')),node('p',r.clips.map(c=>c.key+' · '+c.asset+' · '+c.duration+'s').join('　')));el.append(details)}else el.append(node('p',r.error||'施放未成功'));rows.append(el)}num.textContent=(page+1)+' / '+Math.max(1,Math.ceil(set.length/12));prev.disabled=page<=0;next.disabled=(page+1)*12>=set.length;}q.oninput=s.onchange=()=>{page=0;render()};prev.onclick=()=>{page--;render();scrollTo(0,0)};next.onclick=()=>{page++;render();scrollTo(0,0)};render()</script></html>`,
  );
}
