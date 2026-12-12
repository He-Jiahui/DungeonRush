import {command} from '../timeline/authorControls';
import {saveWorldAsset,worldContent,type SceneAsset,type DungeonAsset} from './worldContent';
type Asset=SceneAsset|DungeonAsset;
type Entry={undo:Asset[];redo:Asset[];current:Asset};
const stacks=new WeakMap<object,Map<string,Entry>>();
export function worldHistory(header:HTMLElement,draft:Asset,dirty:(name:string)=>void,render:()=>void){
  const world=worldContent();
  let entries=stacks.get(world);
  if(!entries)stacks.set(world,entries=new Map());
  const key=('stages'in draft?'dungeon/':'scene/')+draft.id;
  let entry=entries.get(key);
  if(!entry||JSON.stringify(draft)!==JSON.stringify(entry.current)){
    entry={current:structuredClone(draft),undo:[],redo:[]};entries.set(key,entry);
  }
  const commit=(asset:Asset)=>{
    entry.current=structuredClone(asset);saveWorldAsset(asset);dirty(asset.name);render();
  };
  for(const redo of [false,true]){
    const [from,to]=redo?[entry.redo,entry.undo]:[entry.undo,entry.redo];
    const b=command(redo?'重做':'撤销',()=>{
      const value=from.pop();if(!value)return;
      to.push(entry.current);commit(value);
    });
    b.id=redo?'worldRedo':'worldUndo';b.disabled=!from.length;header.append(b);
  }
  return ()=>{entry.undo.push(entry.current);if(entry.undo.length>60)entry.undo.shift();entry.redo.length=0;commit(draft);};
}
