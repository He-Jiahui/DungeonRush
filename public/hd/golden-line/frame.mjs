import {mountGoldenLine} from './player.mjs';
const controller=new AbortController();
addEventListener('pagehide',()=>controller.abort(),{once:true});
window.goldenReady=mountGoldenLine(document.body,controller.signal);
window.goldenReady.catch(()=>{});
