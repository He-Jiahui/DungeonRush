import { EQUIPPED_SLOTS, type Binding, type ReplicatedEntity, type Zone, type ISessionView } from '../../core/types';
import { t } from '../../i18n';
import { fiendIcon } from './fiendIcons';
import { entityName } from '../content';
import { h } from '../dom';
import type { Tooltip } from '../tooltip';

type Kind = Binding['fiend'];
const summons: Record<string,Kind> = {'ash.gnawling':'gnawling','ash.ult':'ruinmaw','ash.fl.hound':'coalhound','ash.fl.swarm':'swarm','ash.fl.warden':'warden'};
/** The hub has a loadout but no live bindings. Use the same icons and order as the run. */
export function leashPreview(classKey:string, abilities:readonly (string|null)[], tip:Tooltip) {
  const row=h('div',{class:'dr-leash'});
  const kinds=classKey==='hawkreeve'?['hawk' as const]:abilities.flatMap(id=>id?summons[id]??[]:[]);
  for(const kind of kinds){
    const label=t(`fiend.${kind}.name`)+', '+t('hud.leash.unbound');
    const tile=h('span',{class:'dr-fiend',tabindex:'0','aria-label':label});
    tile.append(fiendIcon(kind));tip.bind(tile,()=>label);row.append(tile);
  }
  row.hidden=!kinds.length;return row;
}
export function leashTiles(p: ReplicatedEntity, zones: readonly Zone[]) {
  const own = zones.filter(z=>z.ownerId===p.id && z.def.bound);
  const kinds = p.classKey==='hawkreeve' ? ['hawk' as const] : EQUIPPED_SLOTS.flatMap(slot=>summons[p.loadout[slot]??''] ?? []);
  if (own.some(z=>z.def.bound!.fiend==='emberling')) kinds.push('emberling');
  return kinds.map(kind=>{
    const group=own.filter(z=>z.def.bound!.fiend===kind), z=group[0], hold=z?.def.bound?.hold;
    const state=!z?'unbound':hold==='post'?'posted':hold==='guard'?'guarding':z.followId!=null && z.followId!==p.id?'hunting':'heel';
    const left=kind==='hawk'?undefined:z?.timeLeft;
    return {kind,state,zone:z,left,ending:left!==undefined && left<3, fed:!!z && p.statuses.some(s=>s.id==='st.ash.fed'),
      count:kind==='hawk' && p.statuses.some(s=>s.id==='st.hawk.mews')?3:group.length} as const;
  });
}
const marks={heel:'○',hunting:'●',posted:'■',guarding:'⛨',unbound:''};
export class LeashStrip {
  readonly el=h('div',{class:'dr-leash'});
  constructor(private readonly tip?: Tooltip) {}
  private readonly tiles=new Map<Kind,HTMLElement>();
  update(session: ISessionView, paused: boolean) {
    const p=session.player;
    const states=leashTiles(p,session.world.zones);
    for(const [kind,tile] of this.tiles) if(!states.some(s=>s.kind===kind)){tile.remove();this.tiles.delete(kind);}
    for(const [i,s] of states.entries()) {
      let tile=this.tiles.get(s.kind);
      if(!tile){tile=h('div',{},h('b'),h('sup'),h('small'),h('i'));tile.prepend(fiendIcon(s.kind));this.tiles.set(s.kind,tile);if(this.tip){const item=tile;item.tabIndex=0;this.tip.bind(item,()=>item.getAttribute('aria-label'));}}
      if(this.el.children[i]!==tile)this.el.insertBefore(tile,this.el.children[i]??null);
      const prey=s.state==='hunting' && s.zone?.followId!=null?session.world.getEntity(s.zone.followId):undefined;
      const state=s.state==='hunting'?t('hud.leash.hunting',{name:prey?entityName(prey):''}):t(`hud.leash.${s.state}`);
      const label=[t(`fiend.${s.kind}.name`),state,...s.fed?[t('hud.leash.fed')]:[],...s.left===undefined?[]:[Math.ceil(s.left)+' s']].join(', ');
      tile.className='dr-fiend '+(s.zone?'is-lit ':'')+(s.fed?'is-fed ':'')+(s.ending?'is-ending':'');
      tile.setAttribute('aria-label',label);tile.title=paused?label:'';
      const values=[marks[s.state],s.count>1?String(s.count):'',s.left!==undefined && s.left<10?String(Math.ceil(s.left)):''];
      for(let j=0;j<values.length;j++)if(tile.children[j+1].textContent!==values[j])tile.children[j+1].textContent=values[j];
      (tile.lastElementChild as HTMLElement).style.width=(s.zone && s.left!==undefined?100*Math.min(1,s.left/s.zone.duration):0)+'%';
    }
    this.el.hidden=!states.length;
  }
}
