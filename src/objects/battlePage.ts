import {summonInspector} from '../timeline/summonInspector';
import {volumeEditor} from '../timeline/volumeEditor';
import { battles, battleCatalog, storeBattle, type BattleAsset } from './battleAssets';
import {fieldTable} from '../editor/fieldTable';
import { command } from '../timeline/contentBrowser';
import { objectFields } from './workbench';

const history = new Map<string, { undo: BattleAsset[]; redo: BattleAsset[] }>();
export function battlePage(host: HTMLElement, id: string, onChange: () => void, insert: () => void) {
  const state = history.get(id) ?? { undo: [], redo: [] };
  history.set(id, state);
  function render() {
    const asset = battles.get(id)!;
    const draft = structuredClone(asset);
    host.innerHTML =
      '<section class="battle-properties"><h2>战斗事件属性</h2><div class="battle-tools"></div><div data-battle-fields></div></section>';
    const edit = () => {
      state.undo.push(asset);
      if (state.undo.length > 60) state.undo.shift();
      state.redo = [];
      storeBattle(draft);
      onChange();
      render();
    };
    const move = (redo: boolean) => {
      const value = (redo ? state.redo : state.undo).pop();
      if (!value) return;
      (redo ? state.undo : state.redo).push(asset);
      storeBattle(value);
      onChange();
      render();
    };
    const tools = host.querySelector('.battle-tools')!,
      name = document.createElement('input');
    name.ariaLabel = '战斗事件名称';
    name.value = draft.name;
    name.onchange = () => {
      if (name.value.trim()) {
        draft.name = name.value.trim();
        edit();
      }
    };
    const undo = command('撤销', () => move(false)),
      redo = command('重做', () => move(true));
    undo.id = 'battleUndo';
    redo.id = 'battleRedo';
    undo.disabled = !state.undo.length;
    redo.disabled = !state.redo.length;
    tools.append(name, undo, redo, command('插入当前技能', insert));
    tools.after(fieldTable('effect','战斗效果',draft.effect,battleCatalog({items:[],removed:[]}).get(id)?.effect,v=>{draft.effect=v;edit();}));
    if(draft.effect.type==='summon'){summonInspector(host.querySelector('[data-battle-fields]')!,draft.effect,v=>{draft.effect=v;edit();});return;}
    if(draft.effect.type==='hitVolume'){volumeEditor(host.querySelector('[data-battle-fields]')!,draft.effect,v=>{draft.effect=v;edit();});return;}
    objectFields(host.querySelector('[data-battle-fields]')!, draft.effect, edit, {
      skip: ['type'],
      choices: (k) =>
        k === 'affects'
          ? ['enemies', 'allies', 'self', 'all']
          : k === 'school'
            ? ['physical', 'fire', 'frost', 'storm', 'shadow', 'holy', 'nature', 'arcane']
            : undefined,
    });
  }
  render();
}
