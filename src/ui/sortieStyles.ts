/** Camp frames and combat trim. The combat centre, casts, cooldowns and role colours keep their own layers. */
export const SORTIE_CSS = String.raw`
.dr-frame-icon{width:1.2em;height:1.2em;flex:none;fill:currentColor;vertical-align:middle;pointer-events:none}
.dr-hub{--brass:#9b8155;--parchment:#f1dfb8;--rim:#75634a;--ink:#121921}
.dr .dr-hub-top[data-astra-plate]{gap:clamp(8px,1.3vw,24px);background-image:linear-gradient(90deg,#0c1117dd,#1b2026f0 45%,#11161ce6),var(--astra-plate);padding-block:.45em;box-shadow:0 2px 0 #080c10,0 3px 0 #63553b;z-index:1}
.dr-hub-tabs{align-items:center;gap:.25em;padding:4px;overflow:visible}
.dr-hub-tabs>.dr-tab{display:inline-flex;align-items:center;justify-content:center;gap:.4em;min-height:2.65em;padding:.3em .65em;border:1px solid transparent;border-radius:2px;color:#c0bdaf;line-height:1.1}
.dr-hub-tabs .dr-frame-icon{color:#b8aa8d}.dr-hub-tabs>.dr-tab.is-on{color:#ffebba;border-color:#917747;background:linear-gradient(#393326,#211f1d);box-shadow:inset 0 0 0 2px #191a19}
.dr-hub-tabs>.dr-tab.is-on .dr-frame-icon{color:#ffdc8b}.dr-hub-tabs>.dr-tab:hover{background-color:#34332d}
.dr-hub-tabs .dr-free-badge{position:absolute;right:-.15em;top:-.3em;margin:0;min-width:1.3em;height:1.3em;border:1px solid #19150c}
.dr .dr-hub{display:grid;grid-template:auto minmax(0,1fr) / minmax(0,1fr);overflow:hidden;padding-top:env(safe-area-inset-top)}
.dr-hub>.dr-hub-body:not([data-tab=play]){min-height:0;overflow:auto}
.dr-hub-body[data-tab=play]{min-height:0;overflow:hidden;padding:clamp(6px,1.3vmin,18px) max(var(--pad),env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(var(--pad),env(safe-area-inset-left))}
.dr-hub-body>.dr-sortie{height:100%;max-width:108em;min-width:0;gap:clamp(6px,1vmin,14px);grid-template-columns:minmax(16.5em,.94fr) minmax(22em,1.7fr) minmax(14em,.78fr);grid-template-rows:clamp(6em,14vh,10em) minmax(0,1fr) auto;grid-template-areas:'hero route party' 'class route party' 'launch launch launch'}
.dr-sortie>*{min-width:0;min-height:0;scrollbar-width:thin;scrollbar-color:#716047 transparent;scroll-padding:.5em}
.dr-sortie>[data-k=sortie-pane]{display:none}
.dr .dr-game-frame,.dr .dr-tip{border:1px solid var(--rim,#88734f);border-radius:3px;background:linear-gradient(135deg,#253039 0%,#161e26 32%,#10171e 80%);box-shadow:inset 0 0 0 2px #0e1419,inset 0 0 0 3px #a58a5928,0 2px 6px #0006}
.dr .dr-class-bench{grid-area:class;padding:.7em;overflow:auto}.dr .dr-party-bench{grid-area:party;padding:.8em;overflow:auto}
.dr .dr-sortie .dr-setup{grid-area:route;display:block;overflow:auto;padding:clamp(6px,.7em,14px);scroll-padding:.55em}
.dr .dr-sortie .dr-hero-card{grid-area:hero;background-image:linear-gradient(90deg,#10161e44,#131b23cc),var(--astra-plate);border:1px solid var(--rim);min-height:0;overflow:hidden;grid-template-columns:27% minmax(0,1fr) 24%}
.dr-sortie .dr-hero-card figcaption{background:none;line-height:1.15;padding:.5em}.dr-sortie .dr-hero-card figcaption small{display:flex;align-items:center;gap:.3em}.dr-sortie .dr-hero-card b{color:#fff0c9;font-size:1.55em}
.dr-sortie .dr-hero-portrait,.dr-sortie .dr-hero-model{height:100%;min-height:0}.dr-sortie .dr-hero-portrait{object-position:50% 23%}
.dr .dr-sortie .dr-roles,.dr .dr-sortie .dr-preset{background:none;border:0;box-shadow:none;padding:0}
.dr-sortie .dr-h2,.dr-frame-title,.dr-atlas-head h3{font:700 1.08em/1.15 var(--font-display);letter-spacing:0;text-transform:none;color:var(--parchment)}
.dr-sortie .dr-h2,.dr-frame-title{margin:0 0 .45em}.dr-frame-title,.dr-start-title,.dr-mode-face{display:flex;align-items:center;gap:.45em}
.dr-sortie .dr-role-cards{gap:.25em}.dr-sortie .dr-seat{display:flex;flex-flow:row wrap;align-items:center;gap:4px;padding:.25em 0;border-block-start:1px solid #b3a28130}
.dr-sortie .dr-seat-head{margin:0;width:3.9em;align-self:center;display:grid;gap:1px;justify-items:center;letter-spacing:0;color:#d8c7a4;font-size:max(.67em,10px)}
.dr-sortie .dr-seat-head .dr-art{width:1.65em;height:1.65em}.dr-sortie .dr-role-card{display:block;position:relative;padding:3px;border:1px solid #625c4e;box-shadow:inset 0 0 0 1px #090e13;border-radius:3px}
.dr-sortie .dr-role-card .dr-role-badge{width:clamp(25px,1.9em,38px);height:auto;aspect-ratio:1;border:0}
.dr-sortie .dr-role-card.is-on,.dr-dungeons .dr-dungeon.is-on,.dr-seat-toggle[aria-expanded=true]{outline:1px solid #e7c786;outline-offset:-2px;border-color:#ebcc8c}
.dr-sortie .dr-role-card.is-on:after,.dr-dungeons .dr-dungeon.is-on:after{content:'';position:absolute;bottom:1px;right:1px;border:4px solid transparent;border-bottom-color:#ffe29b;border-right-color:#ffe29b;pointer-events:none}
.dr-sortie .dr-role-card:focus-visible,.dr-dungeons .dr-dungeon:focus-visible,.dr-hub-tabs>.dr-tab:focus-visible,.dr-seat-toggle:focus-visible{outline:2px solid #fff1b4;outline-offset:2px}
.dr-sortie .dr-role-card :is(.dr-role-text,.dr-role-lvl){display:none}
.dr-sortie .dr-nudges{margin:.4em 0 0;gap:.25em}.dr-sortie .dr-nudge{padding:.2em .45em;font-size:.82em;width:100%;min-height:2.2em}
.dr .dr-sortie .dr-preset{border-top:1px solid #8a7650;margin-top:.75em;padding-top:.7em;gap:.5em;border-radius:0}
.dr-sortie .dr-spec-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:0}.dr-sortie .dr-spec-strip button{padding:.2em .1em;text-align:center}.dr-sortie .dr-preset>div:nth-child(2):has(>.dr-preset-current){display:flex;align-items:baseline;justify-content:space-between;gap:.5em}.dr-sortie .dr-preset-current{font-size:.88em}
.dr-sortie .dr-skill-previews{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.dr-sortie .dr-skill-preview{position:relative;min-width:0;padding:.3em .1em .6em;border:1px solid #79684c;background:linear-gradient(#272b2e,#151a1d);border-radius:2px}
.dr-sortie .dr-skill-preview figcaption{position:absolute;right:2px;bottom:1px;font-size:0}.dr-sortie .dr-skill-preview kbd{font-size:11px;color:#ffeabe;line-height:1.1}
.dr-sortie .dr-preset>button{align-self:stretch;padding:.35em .5em;border-radius:2px;font-size:.87em}
.dr-route-banner{position:relative;isolation:isolate;overflow:hidden;margin:0;background:#202c34;min-height:clamp(5.6em,18vh,12em);border:1px solid #937c54;display:grid;align-items:end}
.dr .dr-route-banner .dr-route-matte{position:absolute;inset:0;width:100%;height:100%;margin:0;object-fit:cover;object-position:center 45%;mask:none}
.dr-route-banner:after{content:'';position:absolute;inset:0;z-index:0;background:linear-gradient(0deg,#0b1118 0%,#0b1118ce 14%,transparent 85%),linear-gradient(90deg,#0c121a94,transparent 75%);pointer-events:none}
.dr-route-banner figcaption{position:relative;z-index:1;padding:clamp(7px,1vmin,15px) .9em;color:#fff4d9;text-shadow:0 1px 4px #050606}.dr-route-banner h2{font:700 2em/1.06 var(--font-display);margin:.13em 0}.dr-route-banner small,.dr-route-banner figcaption>span{display:flex;align-items:center;gap:.4em}.dr-route-banner small{text-transform:uppercase;letter-spacing:0;color:#ffda8b;font-weight:750}.dr-route-banner figcaption>span{font-size:.88em}
.dr-route-readout{display:flex;align-items:center;flex-wrap:wrap;gap:.5em 1.3em;padding:.55em .45em;border-bottom:1px solid #80704e}
.dr-route-fact{display:flex;align-items:center;gap:.5em}.dr-route-fact>.dr-frame-icon{font-size:1.3em;color:#d6ba84}.dr-route-fact>span{display:grid;line-height:1.05;gap:.15em}.dr-route-fact small,.dr-seat-identity small{font-size:max(.7em,10px);color:#c6b99e;letter-spacing:0}.dr-route-fact b{color:#f8ecd6;font-size:1.08em}
.dr-route-affix{align-items:center;padding:.18em .34em;font-size:.85em;color:#ffceab}.dr-route-brief{padding:.5em .3em .15em}.dr-first-job{display:flex;align-items:baseline;gap:.5em;color:#ede3ce;font-size:.91em}.dr-first-job .dr-frame-icon{align-self:flex-start;color:#cfaf76}
.dr-field-note{font-size:.86em;color:#dbd4c6}.dr-field-note summary,.dr-seat-gear summary{color:#ddc58f;cursor:pointer;padding:.35em .1em;width:fit-content}.dr-field-note p,.dr-seat-gear p{margin:.3em 0 .5em}.dr-field-note[open]{padding-bottom:.4em}
.dr-atlas-head{display:flex;gap:.6em;align-items:center;margin:.45em 0}.dr-atlas-head:after,.dr-frame-title:after{content:'';height:1px;flex:1;background:linear-gradient(90deg,#a28b5b99,transparent)}.dr-atlas-head h3{margin:0}.dr-atlas-head>span{color:#c2b59c;font-variant-numeric:tabular-nums;font-size:.82em}
.dr-sortie .dr-dungeons{grid-template-columns:repeat(auto-fill,minmax(min(100%,8.4em),1fr));gap:4px}
.dr-dungeons .dr-dungeon{display:flex;flex-direction:row;align-items:center;gap:.4em;border:1px solid #655f50;border-radius:2px;overflow:hidden;min-height:2.75em;padding:.13em .32em .13em .18em;background:linear-gradient(110deg,#29343b,#151e26)}
.dr-dungeons .dr-dungeon:before{width:2px;box-shadow:none}.dr-dungeons .dr-dungeon:hover{background:#37424b;border-color:#c9af7b}.dr-dungeons .dr-dungeon.is-on{background:linear-gradient(115deg,#554534,#292725);box-shadow:none}.dr-route-stamp{flex:none;width:2.15em;height:2.4em;object-fit:cover;border:1px solid #16191b}.dr-dungeons .dr-dungeon-name{font:650 max(.84em,11px)/1.13 var(--font-ui);color:#f2e9da;overflow-wrap:anywhere}
.dr-party-bench>[data-k=party-mode]{display:grid;grid-template-columns:1fr 1fr;border-radius:3px;width:100%}.dr-party-bench .dr-mode-face{justify-content:center}.dr-party-bench [data-k=party-mode] button{justify-content:center;padding:.35em;letter-spacing:0}
.dr-party-bench>.dr-mode-line{color:#c9c3b7;font-size:.83em;margin:.45em .1em .7em}.dr-party-bench>.dr-companions{gap:.5em}.dr-party-bench .dr-comp-row{display:block}
.dr-seat-toggle{display:flex;align-items:center;width:100%;position:relative;text-align:start;gap:.65em;border:1px solid #786b54;border-inline-start:3px solid var(--role);border-radius:2px;padding:.32em .48em;background:linear-gradient(100deg,#292e32,#131b22);cursor:pointer}
.dr-seat-toggle:hover{background:#323c40}.dr-seat-face{position:relative;flex:none}.dr-seat-face>.dr-illustration{width:2.9em;height:3.15em;object-fit:cover;object-position:50% 26%;border:1px solid #c8aa73;border-radius:45% 45% 40% 40%}
.dr-seat-face>.dr-art{position:absolute;bottom:0;right:-3px;background-color:#14191d;border:1px solid #a08c63;border-radius:50%;width:1.1em;height:1.1em}.dr-seat-identity{display:grid;min-width:0;gap:1px;line-height:1.09}.dr-seat-identity b{font:700 1.05em/1.08 var(--font-display);color:#fff1d2}.dr-seat-identity>span{font-size:.82em;color:#d7d1c6}.dr-seat-identity small{min-width:0}
.dr-disclosure-mark{width:.48em;height:.48em;flex:none;border-right:2px solid #cfb784;border-bottom:2px solid #cfb784;transform:rotate(45deg);margin-inline-start:auto}.dr-seat-toggle[aria-expanded=true]>.dr-disclosure-mark{transform:rotate(225deg)}
.dr-seat-options{padding:.4em 0;border-bottom:1px solid #7d6a48}.dr-seat-options .dr-choice{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(6.8em,100%),1fr));padding:.25em;gap:3px;width:100%;border-radius:0}
.dr-seat-options button{border-radius:2px;padding:.22em;line-height:1.1;min-height:2.4em}.dr-bench-option{display:flex;align-items:center;gap:.35em;font-size:.83em}.dr-bench-option>.dr-composed{width:2em;height:2em}.dr-seat-gear{font-size:.85em}
.dr-party-bench>.dr-field-note{margin:.55em 0}.dr-lan-entry{width:100%;border-radius:2px}.dr-party-bench>small{display:block;margin-top:.5em}
.dr-sortie>.dr-launch{grid-area:launch;display:flex;align-items:center;justify-content:flex-end;gap:.85em;padding:.4em .7em;overflow:visible;background:linear-gradient(90deg,#181f25,#302b24 50%,#181c21)}
.dr-webgl-warning{margin-right:auto;color:#ffbe76;font-size:.93em;line-height:1.25}
@media(max-width:900px){
 .dr-sortie>.dr-launch:has(.dr-webgl-warning){flex-wrap:wrap}
 .dr-webgl-warning{flex-basis:100%;text-align:center}
}
.dr-launch-label{display:inline-flex;align-items:center;gap:.45em;color:#f3d9a4;font:700 1.12em var(--font-display)}.dr-launch-label .dr-frame-icon{font-size:1.3em}.dr-launch .dr-step{font-size:1.05em;width:2.4em;min-height:2.4em;border-radius:3px}.dr-launch .dr-depth b{font-size:1.6em}.dr-launch .dr-start{position:static;margin:0 0 0 1.2em;width:min(32em,48%);min-height:2.9em;padding:.36em .65em;line-height:1.2;letter-spacing:.035em;border:1px solid #e6bf77;box-shadow:inset 0 0 0 2px #483921,0 1px 0 #070b0f;border-radius:3px;background:linear-gradient(#715431,#49341e);color:#fff1cf}.dr-launch .dr-start:hover:not(:disabled){background:linear-gradient(#8d683a,#583f24)}.dr-start-title{font:700 1.1em var(--font-display);text-transform:none}.dr-start small{color:#e4cfaa;opacity:1}
.dr .dr-tip{color:#eee6d7;background:linear-gradient(#1b232cf7,#0e141bf7);border-color:#ba9c66}.dr-tip .dr-tip-title{color:#ffdf9c}
/* Portrait and role pip share one socket, leaving the bar and the unit's name the rest of the row. */
.dr-hud .dr-pf{position:relative;gap:.75em;border:1px solid #7c725b;border-inline-start:3px solid var(--role);border-radius:1.9em 3px 3px 1.9em;padding:.22em .47em .22em .2em;background:linear-gradient(105deg,#283238f2,#141a20eb 80%);box-shadow:inset 0 0 0 1px #0c1219}
.dr-hud .dr-pf.is-you{border-color:#c5ab77;border-inline-start-color:var(--role)}.dr-pf .dr-member-portrait,.dr-foe-medallion img{width:2.7em;height:2.7em;border:2px solid #bca77c;outline:1px solid #13181b;border-radius:50%;object-position:50% 22%}.dr-member-portrait:not([hidden])+.dr-pf-role{position:absolute;left:2em;bottom:.13em;font-size:.79em;border-radius:50%;border:1px solid #978566;background:#111820}.dr-pf-name{color:color-mix(in srgb,var(--role) 50%,#fff6d6)}.dr-pf-top{font-size:max(.78em,11px)}.dr-pf .dr-pf-hp{height:.72em;border-radius:2px}.dr-pf-hp .dr-hp-fill{background:linear-gradient(#83d99b,#358957 65%,#205739)}
.dr-hud .dr-actionbar{position:relative;align-items:start;padding:.6em .4em .28em;gap:.23em;border:1px solid #8d7c59;border-radius:4px;background:linear-gradient(180deg,#353c40ee,#161b21e8 55%,#10161be8);box-shadow:inset 0 0 0 2px #11171d,0 2px 4px #0006}
.dr-actionbar :where(.dr-slot){border-color:#9a8b6c}.dr-actionbar .dr-slot-key{left:.12em;top:-.36em;transform:none;min-width:1.2em;padding:.04em .28em;text-align:center;font-size:max(.65em,10px);color:#f9e4b4;z-index:2}.dr-actionbar .dr-skill-tags{background:none}.dr-hud .dr-fail:empty{display:none}
.dr-tab-head .dr-role-switch .dr-seg-btn{min-width:2.45em;min-height:2.45em;justify-content:center;padding:.22em .35em;border-radius:2px}.dr-tab-head .dr-switch-name{display:none}.dr-tab-head .is-on .dr-switch-name{display:inline}.dr-tab-head .dr-seg-glyph .dr-art{width:1.8em;height:1.8em}.dr-gear .dr-filter .dr-seg-btn{min-width:2.45em;min-height:2.45em;padding:.24em .42em;justify-content:center}.dr-equipment-sheet{border-top:1px solid var(--rim);margin-top:.4em}.dr-equipment-sheet summary{font:700 1.14em var(--font-display)}
.dr-intro-details{display:contents}
@media(max-height:500px),(max-height:650px) and (max-width:599px){
 .dr .dr-intro-card{display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;max-height:100%;min-height:0}
 .dr-intro-card>.dr-intro-details{grid-column:1/-1;grid-row:3;display:flex;flex-direction:column;gap:.45em;overflow:auto;min-height:0;padding:.2em;scrollbar-width:thin}
 .dr-intro-card>.dr-intro-foot{grid-row:4;grid-column:1/-1;margin:0;border-top:1px solid #88734f;padding-top:.35em}
}
@media(max-height:500px) and (min-width:600px){
 .dr-intro-card>.dr-loading-vignette{grid-area:1/1/-1/2}.dr-intro-card>.dr-intro-kicker{grid-area:1/2}.dr-intro-card>.dr-intro-name{grid-area:2/2}
 .dr-intro-card>.dr-intro-details,.dr-intro-card>.dr-intro-foot{grid-column:2}
}
@media(max-width:1120px){.dr-hub-tabs>.dr-tab{flex-direction:column;gap:.12em;font-size:.92em}.dr-hub-tabs .dr-frame-icon{width:1.35em;height:1.35em}}
@media(max-width:900px){
 .dr .dr-hub-top[data-astra-plate]{gap:.3em .65em;padding-block:.28em}.dr-hub-top .dr-title{flex:auto;font-size:1.35em}.dr-hub-top .dr-wallet{margin-inline-start:auto}.dr-hub-tabs{order:3;flex:1 0 100%;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));padding:2px;gap:2px}
 .dr-hub-tabs>.dr-tab{font-size:1em;min-width:0;min-height:2.5em;padding:.24em .05em}.dr-hub-tabs .dr-tab-label{font-size:.82em;max-width:100%;overflow:hidden;text-overflow:ellipsis}
 .dr-hub-body>.dr-sortie{grid-template-columns:minmax(0,1fr);grid-template-rows:clamp(4.4em,9vh,7em) auto minmax(0,1fr) auto;grid-template-areas:'hero' 'panes' 'page' 'launch'}
 .dr .dr-sortie .dr-hero-card{grid-template-columns:4.7em minmax(0,1fr) 6em}.dr-sortie .dr-hero-card figcaption{grid-template-columns:auto 1fr;align-items:center;gap:.15em .6em}.dr-sortie .dr-hero-card figcaption small{grid-row:span 2;display:grid;justify-items:center}.dr-sortie .dr-hero-card b{font-size:1.3em}.dr-hero-card .dr-hero-portrait{object-position:center 25%}
 .dr-sortie>[data-k=sortie-pane]{grid-area:panes;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:2px;gap:3px;border-radius:3px}.dr-sortie>[data-k=sortie-pane] button{justify-content:center;min-height:2.35em;padding:.25em;font-size:.92em}
 .dr .dr-sortie :is(.dr-class-bench,.dr-setup,.dr-party-bench){grid-area:page;overflow:auto}.dr .dr-sortie:not([data-pane=route])>.dr-setup,.dr .dr-sortie:not([data-pane=party])>.dr-party-bench,.dr .dr-sortie:not([data-pane=class])>.dr-class-bench{display:none}
 .dr-sortie .dr-role-card .dr-role-badge{width:2.6em}.dr-sortie .dr-seat{gap:6px}.dr-sortie .dr-dungeons{grid-template-columns:repeat(auto-fill,minmax(min(100%,8.3em),1fr))}.dr-sortie>.dr-launch{gap:.45em;padding:.35em .45em}.dr-launch .dr-start{flex:1;width:auto;margin:0;min-width:0}.dr-launch-label span{display:none}
}
@media(max-width:500px){
 .dr-route-banner h2{font-size:1.45em}
 .dr-hub-tabs .dr-tab-label{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}.dr-hub-tabs .dr-frame-icon{width:1.5em;height:1.5em}.dr-hub-tabs>.dr-tab{min-height:2.65em}
 .dr-sortie .dr-dungeons{grid-template-columns:repeat(3,minmax(0,1fr))}.dr-route-stamp{width:1.85em}.dr-dungeons .dr-dungeon-name{font-size:11px}.dr-launch .dr-step{width:2.3em}.dr-launch .dr-depth{min-width:2em}.dr-launch-label{font-size:1em}
 .dr-hud .dr-actionbar{padding-inline:.18em}.dr-hud-bottom{bottom:max(3px,env(safe-area-inset-bottom))}
}
@media(max-height:510px) and (max-width:900px){
 .dr-hub-body>.dr-sortie{grid-template-columns:minmax(11em,31%) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:'hero panes' 'hero page' 'launch launch'}
 .dr .dr-sortie .dr-hero-card{display:flex;flex-direction:column;justify-content:center}.dr-sortie .dr-hero-card figcaption{display:grid}.dr-sortie .dr-hero-portrait{height:clamp(2.75em,22vh,7em);width:auto}.dr-sortie .dr-hero-model{display:none}
 .dr .dr-hub-top[data-astra-plate]{flex-wrap:nowrap}.dr-hub-tabs{flex:1 1 auto;order:0}.dr-hub-tabs .dr-tab-label{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
}
`;
