/** The live action belt and the draft share one picker. Only expanded notes scroll at typical HUD sizes. */
export const SKILL_CSS = String.raw`
.dr-hub>.dr-hub-body[data-tab=skills]{padding:max(6px,1vmin) max(var(--pad),env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(var(--pad),env(safe-area-inset-left))}
.dr-spellbook{height:100%;max-width:104em;display:grid;gap:.7em;grid-template-columns:minmax(14em,.81fr) minmax(0,1.85fr) minmax(21em,1.22fr)}
.dr-spellbook>[data-k=skills-pane]{display:none}
.dr-spellbook>section{min-width:0;min-height:0;overflow:auto;scroll-padding:.55em;scrollbar-width:thin;scrollbar-color:#96784c transparent;padding:.75em}
.dr-spellbook>section>*{flex:none;min-width:0}
.dr-spellbook :is(.dr-h2,.dr-seat-head,.dr-btn,button,.dr-kbd,small,.dr-res-chip){letter-spacing:0}
.dr-spellbook .dr-h2{font:700 1.1em/1.15 var(--font-display);text-transform:none;color:var(--parchment);margin-bottom:.5em}
.dr-spellbook .dr-roles[data-astra-plate]{background-image:linear-gradient(#131b22cc,#101419e8),var(--astra-plate);border-color:var(--rim)}
.dr-spellbook .dr-role-cards{gap:.4em}
.dr-spellbook .dr-seat{gap:.12em}
.dr-spellbook .dr-seat-head{font-size:max(.77em,11px);color:#d5c8aa;text-transform:none}
.dr-spellbook .dr-seat-head:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#92754b,transparent)}
.dr-spellbook .dr-role-card{min-height:2.38em;padding:.08em .4em .08em .22em;border-radius:2px;gap:.42em}
.dr-spellbook .dr-role-name{color:color-mix(in srgb,var(--role) 50%,#fff8de);overflow-wrap:anywhere}
.dr-spellbook .dr-role-card.is-on{border-color:#e1be7d;box-shadow:inset 3px 0 var(--role);background:linear-gradient(95deg,rgba(var(--role-rgb),.34),#1c2022)}
.dr-spellbook .dr-role-card .dr-role-lvl{display:grid;grid-template-columns:auto auto;align-items:center;min-width:3.25em}
.dr-spellbook .dr-role-card .dr-mini-bar{grid-area:2/1/3/-1}
.dr-spellbook .dr-pts-chip{white-space:nowrap}
.dr-spellbook .dr-nudges{gap:.3em;margin-top:.5em}.dr-spellbook .dr-nudge{padding:.25em;font-size:.86em}

.dr-spellbook .dr-class-panel{display:flex;gap:.65em;padding:.6em}
.dr-spellbook .dr-class-head{position:relative;isolation:isolate;gap:.75em;min-height:clamp(6em,15vh,10em);padding:.65em;border:1px solid #927b51;background:#11191e;text-shadow:0 1px 3px black}
.dr-spellbook .dr-class-head>div{max-width:45%;overflow-wrap:anywhere}
.dr-spellbook .dr-class-portrait{width:4.8em;height:4.8em;border:2px solid #cdb47b;border-radius:50%;object-position:center 24%;box-shadow:0 0 0 2px #161819,0 0 0 3px #9b8155}
.dr-spellbook .dr-class-name{color:#ffe7af}
.dr-spellbook :is(.dr-class-tagline,.dr-res-chip){display:flex;align-items:center;gap:.38em;font-size:.88em;color:#eee6d2;font-style:normal;margin-top:.25em}
.dr-spellbook .dr-res-chip{border:0;padding:0;white-space:normal;overflow:visible;color:#b6e0e7}
.dr-spellbook .dr-signature-card{position:absolute;inset:0;z-index:-1;border:0;border-radius:0;justify-content:end}
.dr-spellbook .dr-signature-card img{width:72%;height:100%;max-height:none;object-fit:cover;mask-image:linear-gradient(90deg,transparent,#000 62%)}
.dr-spellbook .dr-signature-card figcaption{position:absolute;right:0;bottom:0;width:41%;text-align:end;background:linear-gradient(100deg,transparent,#070c12df);color:#fff3d5;line-height:1.12;overflow-wrap:anywhere}
.dr-spellbook .dr-set-group{padding:0;background:none;border:0}
.dr-spellbook .dr-set-group legend{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
.dr-spellbook .dr-spec-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4em;margin:0 0 .7em}
.dr-spellbook .dr-spec-strip button{height:100%;text-align:center;padding:.32em .15em;border:1px solid #756347;background:#10171d;border-radius:2px}
.dr-spellbook .dr-spec-strip .is-on{border-color:#efce8b;background:linear-gradient(#4b4130,#25221e);box-shadow:inset 0 -2px #ddbb73}
.dr-spellbook .dr-spec-face{flex-direction:row;justify-content:center;text-align:start;max-width:100%;line-height:1.12;font-size:.93em;color:#f5e5c3}
.dr-spellbook .dr-spec-face>.dr-spec-art{width:2.35em;height:2.35em}

.dr-skill-belt{container-type:inline-size}
.dr-skill-belt .dr-kit{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));align-items:center;padding:.42em;gap:.28em;border:1px solid var(--brass);border-radius:3px;background:linear-gradient(#363a3d,#11171d 65%);box-shadow:inset 0 0 0 2px #11161a}
.dr-preset .dr-kit{grid-template-columns:repeat(4,minmax(0,1fr))}
.dr-kit .dr-kit-row{appearance:none;position:relative;display:grid;place-items:center;grid-template-columns:minmax(0,1fr);padding:2px 1px 5px;border-radius:2px;border:1px solid #645942;cursor:help;min-width:0}
.dr-kit .dr-kit-icon{width:min(100%,3.15em);height:auto;aspect-ratio:1;border:0;border-radius:3px;background:#22272a;overflow:visible}
.dr-kit .dr-kit-icon .dr-kbd{position:absolute;right:0;bottom:-4px;z-index:3;max-width:100%;min-width:0;overflow:hidden;text-overflow:ellipsis;background:#0c1016eb;padding:0 .22em;font-size:max(.66em,10px);color:#fff1ce;line-height:1.14}
.dr-kit .dr-kit-row[aria-pressed]{cursor:pointer;border-color:#b1996b;background:#151b20}
.dr-kit .dr-kit-row[aria-pressed=true]{border-color:#ffe297;box-shadow:inset 0 0 0 1px #d7b06a,0 0 6px #efb45d55;background:#69492d}
.dr-kit-row[aria-pressed=true]:after{content:'';position:absolute;top:100%;border:.36em solid transparent;border-bottom:0;border-top-color:#ffe297}
.dr-kit .dr-kit-row:hover,.dr-spellbook .dr-spec-strip button:hover{border-color:#fff1bc;background-color:#45413b}
.dr-kit-inspect,.dr-spellbook .dr-pool>.dr-tip-body{padding:.65em;border-bottom:1px solid var(--line2);background:#0d141bdd}
.dr-spellbook .dr-choice-name{font-size:.92em;color:#c6bda7;align-items:baseline;margin:.25em 0;overflow-wrap:anywhere}
.dr-spellbook .dr-choice-name b{color:#ffe3a2;font-size:1.1em}
.dr-spellbook .dr-skill-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:.3em;border-radius:2px;padding:.38em}
.dr-spellbook .dr-choice-group{display:grid;grid-template-columns:minmax(0,2.65fr) repeat(8,minmax(0,1fr));gap:.2em}
.dr-spellbook .dr-choice-group>small{max-width:100%;width:auto;overflow-wrap:anywhere;font-size:.86em;color:#e0d4bc;line-height:1.12}
.dr-spellbook .dr-skill-grid button{width:100%;padding:2px 2px 4px;border-radius:2px}
.dr-spellbook .dr-skill-grid button>.dr-skill-art{width:min(100%,3em);height:auto;aspect-ratio:1}
.dr-spellbook .dr-skill-grid button:hover{border-color:#ffdd8a}
.dr-spellbook .dr-skill-grid button.is-on{box-shadow:inset 0 0 0 1px #ddbb73}
.dr-kit-rule{display:flex;justify-content:space-between;align-items:center;gap:.5em;padding:.2em 0 .52em;color:#e5cf99}
.dr-kit-rule .dr-btn{padding:.35em .62em}
.dr-spellbook .dr-pool{border-top:1px solid #806b495e}
.dr-spellbook .dr-pool summary{cursor:pointer;padding:.4em .2em;color:#dbcaab;font-weight:600;font-size:.92em}
.dr-spellbook .dr-pool summary:hover{color:#ffe59f}
@container (max-width:29em){
 .dr-spellbook .dr-choice-group{grid-template-columns:repeat(8,minmax(0,1fr));gap:2px}
 .dr-spellbook .dr-choice-group>small{grid-column:1/-1;font-size:max(.82em,11px)}
 .dr-spellbook .dr-skill-grid button{padding:1px 0 3px}
 .dr-skill-belt .dr-kit{gap:2px;padding:.3em}
}

.dr-spellbook .dr-preset{gap:.5em}
.dr-preset-head{display:flex;align-items:center;gap:.5em}
.dr-spellbook .dr-preset .dr-frame-title{margin:0;flex:1;color:#ffe3a2;overflow-wrap:anywhere}
.dr-spellbook .dr-preset .dr-preset-head button{width:2.45em;min-height:2.45em;color:#e6cc99;padding:.2em}
.dr-spellbook .dr-preset .dr-spec-art{width:2.15em;height:2.15em}
.dr-spellbook .dr-preset .dr-h2{font-size:.94em;color:#d2c2a4}
.dr-spellbook [data-k=preset-select]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;gap:.26em;max-height:9em;overflow:auto;scrollbar-width:thin;padding:3px}
.dr-spellbook [data-k=preset-select] button{padding:.25em;text-align:center;border:1px solid var(--line2);border-radius:2px}
.dr-spellbook [data-k=preset-select] .is-on{border-color:#deb765;background:#3c3326}
.dr-spellbook .dr-preset-face{max-width:100%;line-height:1.12}
.dr-spellbook .dr-skill-previews{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.28em}
.dr-spellbook .dr-skill-preview{padding:.4em .1em;min-width:0;border-radius:3px}
.dr-spellbook .dr-skill-preview figcaption{flex-wrap:wrap;justify-content:center}
.dr-spellbook .dr-preset label{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.6em;align-items:center;color:#d8c9ab;font-size:.9em}
.dr-spellbook .dr-preset input{background:#0b1116;border:1px solid #9e8457;color:#fff0c8;padding:.42em .55em;min-width:0}
.dr-spellbook .dr-preset-actions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.35em}
.dr-spellbook .dr-preset .dr-btn{border-radius:2px;font-size:.88em;line-height:1.15;padding:.35em .5em;overflow-wrap:anywhere}
.dr-spellbook .dr-preset-actions button:first-child:nth-last-child(2){grid-column:1/-1}
.dr-spellbook .dr-preset-actions button[aria-label]{font-size:1.28em;min-height:2em;color:#e6cc99;padding:.16em}
.dr-spellbook .dr-preset-actions button:nth-child(4){color:#ffaf93}
.dr-spellbook .dr-preset-actions .dr-btn:last-child{grid-column:1/-1;color:#ffedbf;border:1px solid #d6b679;background:linear-gradient(#725230,#49321d);font-size:1em}
.dr-spellbook .dr-preset-actions .dr-btn:last-child:hover{background:linear-gradient(#92673b,#604426)}
.dr-spellbook .dr-preset>p:empty{display:none}.dr-spellbook .dr-preset>p{color:#ffbd99}
.dr-spellbook .dr-preset>.dr-preset-model{flex:1 1 0;position:relative;min-height:0;margin:0;overflow:hidden}
.dr-preset-model img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .4em .45em #0009)}
.dr-active-preset{display:flex;gap:.4em;align-items:center;justify-content:center;color:#a2dfbb}
@media(min-width:901px) and (max-width:1120px){
 .dr-spellbook .dr-role-card .dr-role-lvl{min-width:0;display:block}
 .dr-spellbook .dr-role-lvl :is(b,.dr-mini-bar){display:none}
 .dr-spellbook .dr-pts-chip{display:block;max-width:3.2em;padding:.15em .25em;white-space:normal;overflow-wrap:anywhere;text-align:center}
 .dr-spellbook .dr-nudge{padding:.16em;font-size:.83em}
}
@media(max-width:900px){
 .dr-hub-body>.dr-spellbook{max-width:42em;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:.5em}
 .dr-spellbook>[data-k=skills-pane]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-radius:3px}
 .dr-spellbook>[data-k=skills-pane] button{justify-content:center;min-height:2.6em;padding:.22em;line-height:1.08}
 .dr-spellbook:not([data-pane=class])>.dr-roles,.dr-spellbook:not([data-pane=book])>.dr-class-panel,.dr-spellbook:not([data-pane=preset])>.dr-preset{display:none}
 .dr-spellbook .dr-role-card{min-height:3em}
 .dr-spellbook .dr-class-head{min-height:clamp(5em,12vh,8em)}
}
@media(max-width:500px){
 .dr-spellbook .dr-class-head{gap:.5em;padding:.4em}
 .dr-spellbook .dr-class-portrait{width:3.3em;height:3.3em}
 .dr-spellbook .dr-class-name{font-size:1.25em}
 .dr-spellbook .dr-class-head>div{max-width:40%}
 .dr-spellbook .dr-spec-face{flex-direction:column;text-align:center}
 .dr-spellbook .dr-signature-card figcaption{font-size:.9em}
 .dr-spellbook .dr-skill-grid{padding:.24em}
}
@media(max-height:660px){
 .dr-spellbook .dr-class-head{min-height:4.8em;padding:.4em}
 .dr-spellbook .dr-class-portrait{width:3.5em;height:3.5em}
 .dr-spellbook .dr-preset{gap:.32em}
 .dr-spellbook .dr-skill-grid button>.dr-skill-art{width:min(100%,2.32em)}
 .dr-kit .dr-kit-icon{width:min(100%,2.55em)}
 .dr-spellbook .dr-role-card{min-height:2.3em}
 .dr-spellbook .dr-role-card .dr-role-badge{width:1.82em;height:1.82em}
 .dr-spellbook .dr-pool summary{padding-block:.26em}
}
@media(max-width:500px) and (max-height:720px){
 .dr-spellbook>.dr-roles{padding:.4em}
 .dr-spellbook .dr-seat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.2em}
 .dr-spellbook .dr-seat-head{grid-column:1/-1}
 .dr-spellbook .dr-role-card{grid-template-columns:auto minmax(0,1fr);min-height:38px;gap:0 .35em}
 .dr-spellbook .dr-role-card .dr-role-badge{grid-row:span 2}
 .dr-spellbook .dr-role-card .dr-role-lvl{display:flex;flex-direction:row;align-items:center;gap:.45em;min-width:0}
 .dr-spellbook .dr-role-card .dr-mini-bar{flex:1;min-width:0}
}
@media(max-width:500px) and (max-height:620px){
 .dr-spellbook>.dr-class-panel{gap:.32em;padding:.35em}
 .dr-spellbook .dr-class-head{padding:.22em;min-height:0}
 .dr-spellbook .dr-class-name{font-size:1.12em}
 .dr-spellbook .dr-spec-strip{margin-bottom:.28em}
 .dr-spellbook .dr-spec-face{flex-direction:row;font-size:.85em}
 .dr-spellbook .dr-spec-face>.dr-spec-art{width:1.85em;height:1.85em}
 .dr-spellbook .dr-set-group:not(:has(details[open])) .dr-pool{display:inline-block;width:33.33%;vertical-align:top;overflow-wrap:anywhere}
 .dr-spellbook .dr-kit-rule{padding:0 0 .3em}
 .dr-spellbook .dr-kit-rule small{max-width:56%}
 .dr-spellbook .dr-kit-rule .dr-btn{padding:.24em .3em}
 .dr-spellbook .dr-preset{padding:.5em;gap:.22em}
 .dr-spellbook .dr-preset .dr-frame-title{font-size:1em}
 .dr-spellbook .dr-preset:has(.dr-skill-belt) .dr-h2{display:none}
 .dr-spellbook .dr-preset:has(.dr-skill-belt) .dr-preset-face>span{display:none}
 .dr-spellbook .dr-preset:has(.dr-skill-belt) .dr-preset-actions{grid-template-columns:repeat(4,2.6em) minmax(0,1fr)}
 .dr-spellbook .dr-preset:has(.dr-skill-belt) .dr-preset-actions button:last-child{grid-column:auto;min-height:2.3em;padding:.18em .3em}
}
@media(min-width:690px) and (max-width:900px) and (max-height:510px){
 .dr-hub-body>.dr-spellbook{max-width:none}
 .dr-spellbook>.dr-class-panel,.dr-spellbook>.dr-preset{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.85fr);gap:.38em .85em;align-content:start;align-items:start}
 .dr-spellbook .dr-set-group{display:contents}
 .dr-spellbook .dr-class-head{grid-area:1/1/3/2;align-self:stretch;align-content:start}
 .dr-spellbook .dr-class-head>div{max-width:none}
 .dr-spellbook .dr-signature-card img{width:100%;mask-image:linear-gradient(0deg,black,transparent 82%)}
 .dr-spellbook .dr-signature-card figcaption{width:100%;font-size:.9em}
 .dr-spellbook .dr-spec-strip{grid-area:1/2;margin:0}
 .dr-spellbook .dr-class-panel .dr-skill-belt{grid-area:2/2/8/3}
 .dr-spellbook .dr-preset>.dr-skill-belt{grid-area:1/2/9/3}
 .dr-spellbook .dr-preset>:not(.dr-skill-belt),.dr-spellbook .dr-pool,.dr-spellbook .dr-kit-rule{grid-column:1}
 .dr-spellbook .dr-role-cards{display:grid;grid-template-columns:1fr 2fr 1fr;align-items:start}
 .dr-spellbook .dr-seat:has(:nth-child(6)){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 .dr-spellbook .dr-seat-head{grid-column:1/-1}
}
`;
