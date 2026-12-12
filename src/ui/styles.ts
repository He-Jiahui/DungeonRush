import { SORTIE_CSS } from './sortieStyles';
import { SKILL_CSS } from './skillStyles';
import { ASTRA_CSS } from './astraStyles';
/** The whole UI stylesheet, injected once as a single <style> element (locally packaged art). */
export const CSS_TEXT = String.raw`.dr{--font-ui:system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Hiragino Sans GB","Microsoft YaHei UI","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","Source Han Sans SC",sans-serif;
--font-display:Georgia,"Palatino Linotype","Book Antiqua",serif;--bg:#07080c;--glass:rgba(15,17,25,.80);--glass2:rgba(22,25,36,.90);--glass3:rgba(30,34,48,.92);--line:rgba(255,226,170,.13);--line2:rgba(255,226,170,.30);
--text:#ece7dc;--muted:#a7a194;--dim:#6f6b63;--gold:#e6b45a;--gold2:#ffd98f;--danger:#ff5a36;--warn:#ffb340;--good:#5fd6b4;--kick:#4fe0ff;
--tank:#6fa0e6;--dps:#c95be0;--healer:#f4e3a8;--role:var(--gold);--role-rgb:230,180,90;--res:#5aa8ff;
--r-common:#c9c5bb;--r-rare:#5aa8ff;--r-epic:#b46cff;--r-mythic:#ff9a3c;--rad:.55em;--pad:clamp(8px,1.6vmin,22px);
position:absolute;inset:0;pointer-events:none;color:var(--text);font:400 clamp(12.5px,calc(.95vmin + 7px),21px)/1.35 var(--font-ui);
-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;user-select:none}
.dr *,.dr *::before,.dr *::after{box-sizing:border-box}
.dr-folio-glyphs [data-frame=bare]{opacity:.8}.dr-folio-glyphs [data-frame=open]{outline:2px solid currentColor;clip-path:polygon(0 0,35% 0,35% 9%,65% 9%,65% 0,100% 0,100% 100%,0 100%)}.dr-folio-glyphs [data-frame=locked]{border:2px solid currentColor;background:linear-gradient(135deg,transparent 74%,currentColor 75%,currentColor 86%,transparent 87%)}.dr-folio-glyphs [data-frame=cracked]{outline:2px dashed currentColor}.dr-folio-columns{display:grid;grid-template-columns:repeat(auto-fit,minmax(10em,1fr));gap:.7em}.dr-folio .dr-choice{max-width:100%;overflow-x:auto}.dr-folio-columns .dr-seg{display:flex;flex-wrap:wrap}.dr-folio article{padding:.65em;border-bottom:1px solid var(--line)}.dr-folio-glyphs{display:inline-flex;align-items:center;gap:.2em;color:var(--gold)}
.dr [hidden]{display:none!important}
:where(.dr) :where(h1,h2,h3,p){margin:0}
:where(.dr) :where(button,input){font:inherit;color:inherit}
:where(.dr) kbd{font-family:inherit}
:where(.dr) :focus{outline:none}
.dr :focus-visible{outline:2px solid var(--gold2);outline-offset:2px;box-shadow:0 0 0 5px rgba(230,180,90,.22)}
.dr-muted{color:var(--muted)}
.dr-h2{font:700 .78em/1.2 var(--font-ui);letter-spacing:.18em;text-transform:uppercase;color:var(--gold);margin-bottom:.6em}
.dr-h3{font:700 .72em/1.2 var(--font-ui);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin:1em 0 .5em}
.dr-panel{background:linear-gradient(180deg,rgba(255,240,210,.035),transparent 40%),var(--glass);border:1px solid var(--line);border-radius:var(--rad);
box-shadow:0 .6em 2em rgba(0,0,0,.45),inset 0 1px 0 rgba(255,240,210,.06);padding:var(--pad)}
.dr-screen{position:absolute;inset:0;pointer-events:auto;overflow:auto}
.dr-kbd{display:inline-block;min-width:1.6em;padding:.05em .4em;border-radius:.3em;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.18);
border-bottom-width:2px;font-size:.72em;font-weight:700;letter-spacing:.04em;text-align:center;color:var(--text);white-space:nowrap}

/* buttons */
.dr-btn{appearance:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.5em;padding:.6em 1.1em;border-radius:.5em;
background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.015)),var(--glass2);border:1px solid var(--line2);font-weight:600;letter-spacing:.02em;
transition:border-color .12s,background-color .12s,transform .08s;min-height:2.6em}
.dr-btn:hover:not(:disabled){border-color:rgba(255,217,143,.6);background-color:var(--glass3)}
.dr-btn:active:not(:disabled){transform:translateY(1px)}
.dr-btn:disabled{cursor:not-allowed;opacity:.45}
.dr-btn-primary{background:linear-gradient(180deg,#ffd98f,#d79a3a);color:#1d1408;border-color:#ffe3a6;box-shadow:0 .3em 1.2em rgba(230,160,60,.28)}
.dr-btn-primary:hover:not(:disabled){background:linear-gradient(180deg,#ffe4aa,#e3a646);border-color:#fff0c8}
.dr-btn-danger{border-color:rgba(255,90,54,.55);color:#ffb4a2}
.dr-btn-danger:hover:not(:disabled){border-color:var(--danger);background-color:rgba(90,18,8,.6)}
.dr-btn-small{min-height:2em;padding:.3em .8em;font-size:.86em}
.dr-btn small{display:block;font-weight:500;font-size:.72em;opacity:.8;letter-spacing:.04em}
.dr-seg{display:inline-flex;flex-wrap:wrap;gap:.25em;padding:.25em;border-radius:.6em;background:rgba(0,0,0,.35);border:1px solid var(--line)}
.dr-seg-btn{appearance:none;cursor:pointer;border:1px solid transparent;background:transparent;border-radius:.45em;padding:.45em .9em;font-weight:600;color:var(--muted);
display:inline-flex;align-items:center;gap:.45em;min-height:2.3em}
.dr-seg-btn:hover{color:var(--text);background:rgba(255,255,255,.05)}
.dr-seg-btn.is-on{color:#1d1408;background:linear-gradient(180deg,#ffd98f,#d79a3a);border-color:#ffe3a6}
.dr-seg-btn small{font-weight:500;font-size:.74em;opacity:.75}
.dr-role-switch .dr-seg-btn.is-on{background:linear-gradient(180deg,rgba(var(--role-rgb),.95),rgba(var(--role-rgb),.6));border-color:rgba(255,255,255,.4);color:#0d0f16}
.dr-seg-glyph{font-size:1.05em}
.dr-chips{display:flex;flex-wrap:wrap;gap:.3em}
.dr-chip{font-size:.66em;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:.15em .55em;border-radius:1em;border:1px solid var(--line2);color:var(--muted)}
.dr-chip-interrupt{border-color:rgba(79,224,255,.55);color:var(--kick)}
.dr-chip-primer{border-color:rgba(255,179,64,.55);color:var(--warn)}
.dr-chip-detonator{border-color:rgba(255,90,54,.6);color:#ff9b80}
.dr-chip-heal,.dr-chip-defensive{border-color:rgba(95,214,180,.5);color:var(--good)}
.dr-chip-ultimate{border-color:rgba(255,217,143,.7);color:var(--gold2)}
.dr-pips{display:inline-flex;gap:.22em}
.dr-pips i{width:.48em;height:.48em;border-radius:50%;background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 1px rgba(0,0,0,.4)}
.dr-pips i.on{background:var(--gold2);box-shadow:0 0 .4em rgba(255,217,143,.7)}
.dr-mini-bar{display:block;height:.32em;width:100%;border-radius:1em;background:rgba(255,255,255,.1);overflow:hidden}
.dr-mini-bar i{display:block;height:100%;background:linear-gradient(90deg,rgba(var(--role-rgb),.6),var(--role));transform-origin:left}
.dr-mini-bar.wide{height:.45em;margin:.35em 0}
.dr-shard{color:#9fd8ff;font-weight:700}
.dr-r-common{--rar:var(--r-common)}.dr-r-rare{--rar:var(--r-rare)}.dr-r-epic{--rar:var(--r-epic)}.dr-r-mythic{--rar:var(--r-mythic)}

/* tooltip + modal */
.dr-tip{position:fixed;left:0;top:0;z-index:50;max-width:min(24em,90vw);pointer-events:none;background:rgba(12,13,19,.96);border:1px solid var(--line2);
border-radius:.5em;padding:.7em .85em;box-shadow:0 .8em 2.4em rgba(0,0,0,.6);font-size:.92em}
.dr-tip-body{display:flex;flex-direction:column;gap:.4em}
.dr-tip-head{display:flex;align-items:center;gap:.5em}
.dr-tip-icon{font-size:1.3em}
.dr-tip-title{font-weight:700;color:var(--gold2);flex:1}
.dr-tip-rank{color:var(--muted);font-weight:700}
.dr-tip-facts{font-size:.82em;color:var(--muted)}
.dr-tip-text{color:var(--text)}
.dr-tip-warn{font-size:.85em;color:#ffb4a2}
.dr-statlines{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.15em}
.dr-statlines li{color:#cfe6d2}
.dr-modal-layer{position:absolute;inset:0;z-index:40;pointer-events:auto;display:grid;place-items:center;background:rgba(4,5,8,.62);padding:1em}
.dr-modal{max-width:min(30em,94vw);display:flex;flex-direction:column;gap:.8em;background:var(--glass3)}
.dr-modal-title{font:700 1.2em/1.2 var(--font-display);color:var(--gold2)}
.dr-modal-actions{display:flex;justify-content:flex-end;gap:.6em;flex-wrap:wrap}

/* hub */
.dr-hub{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);background:#08090e;overflow:hidden}
.dr-hub-bg{position:absolute;inset:0;pointer-events:none;background:
radial-gradient(60% 50% at 18% 108%,rgba(255,140,50,.20),transparent 70%),radial-gradient(50% 45% at 92% -8%,rgba(110,120,255,.14),transparent 70%),
radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(0,0,0,.65) 100%),
repeating-linear-gradient(115deg,rgba(255,226,170,.018) 0 2px,transparent 2px 46px),linear-gradient(180deg,#0b0c13,#07080c)}
.dr-hub-bg::after{content:"";position:absolute;inset:0;background:radial-gradient(30% 30% at 20% 100%,rgba(255,170,80,.12),transparent 70%);animation:dr-breathe 7s ease-in-out infinite alternate}
.dr-hub-top{position:relative;display:flex;align-items:center;gap:1.2em;padding:.7em var(--pad);border-bottom:1px solid var(--line);
background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.15))}
.dr-title{font:700 1.6em/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;
background:linear-gradient(180deg,#fff3d2,#e6b45a 60%,#a8701f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 6px rgba(230,150,40,.25))}
.dr-title span+span{margin-left:.12em;font-style:italic}
.dr-tabs{display:flex;gap:.2em;flex:1;justify-content:center;overflow-x:auto;scrollbar-width:none}
.dr-tab{appearance:none;cursor:pointer;background:none;border:0;border-bottom:2px solid transparent;padding:.55em .9em;font-weight:600;letter-spacing:.04em;color:var(--muted);
white-space:nowrap;position:relative;min-height:2.4em}
.dr-tab:hover{color:var(--text)}
.dr-tab.is-on{color:var(--gold2);border-bottom-color:var(--gold)}
.dr-free-badge{display:inline-grid;place-items:center;min-width:1.4em;height:1.4em;margin-left:.4em;border-radius:1em;background:var(--gold);color:#1d1408;font-size:.72em;font-weight:800}
.dr-wallet{display:flex;flex-direction:column;align-items:flex-end;line-height:1.1}
.dr-wallet small{font-size:.66em;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.dr-hub-body{position:relative;overflow:auto;padding:var(--pad);min-height:0}
.dr-hub-body>*{max-width:118em;margin:0 auto}

/* In-panel choices use the same tabs and segments as the hub. */
.dr-choice{min-width:0;max-width:100%;flex-wrap:wrap;align-items:center}
.dr-tabs.dr-choice{justify-content:flex-start;overflow:visible;order:0;flex:none}
.dr-choice button{max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:start}
.dr-choice button:disabled{opacity:.55;cursor:default}
.dr-choice-group{display:flex;flex-wrap:wrap;gap:.2em;width:100%}
.dr-choice-group>small{width:100%;color:var(--muted)}
.dr-choice-field{display:grid;justify-items:start;gap:.3em;min-width:0;padding-block:.35em}
.dr-set-group{min-inline-size:0}

/* play tab */
.dr-play{display:grid;grid-template-columns:minmax(14em,1fr) minmax(21em,1.7fr) minmax(19em,1.3fr);gap:var(--pad);height:100%;min-height:0}
.dr-sortie{grid-template-columns:minmax(13em,1fr) minmax(13em,1fr) minmax(22em,2fr)}
.dr-preset{display:flex;flex-direction:column;gap:.75em;align-items:stretch}
.dr-preset label{display:flex;flex-direction:column;gap:.25em}
.dr-preset-actions{display:flex;flex-wrap:wrap;gap:.4em}
.dr-spec-strip{gap:.45em;margin-block:.25em .6em}
.dr-spec-strip .dr-tab{padding:.2em .35em .35em}
.dr-spec-face,.dr-preset-face{display:inline-flex;flex-direction:column;align-items:center;gap:.25em;font-size:.84em}
.dr-spec-face>.dr-spec-art{width:2.75em;height:2.75em}
.dr-preset-current{color:var(--gold2)}
.dr-preset-face>span{display:flex;flex-wrap:wrap;justify-content:center;gap:2px}
.dr-skill-previews{display:flex;flex-wrap:wrap;gap:.55em}
.dr-skill-preview{margin:0;display:grid;justify-items:center;gap:.45em;padding:.55em;border:1px solid var(--line);border-radius:.45em;background:var(--glass);cursor:help}
.dr-skill-preview>.dr-skill-art{width:2.8em;height:2.8em}
.dr-skill-preview figcaption{display:flex;align-items:center;gap:.3em;color:var(--muted);font-size:.78em}
.dr-skill-grid{display:flex;gap:.25em;padding:.4em;border:1px solid var(--line);border-radius:.5em;background:rgba(0,0,0,.25)}
.dr-skill-grid .dr-choice-group{align-items:center;gap:.25em}
.dr-skill-grid .dr-choice-group>small{font-size:.76em}
.dr-loadout-choice{container-type:inline-size}
.dr-loadout-choice>.dr-skill-grid{width:100%}
@container (min-width:32em){.dr-skill-grid .dr-choice-group>small{width:6.5em;overflow-wrap:anywhere}}
.dr-skill-grid button{display:grid;place-items:center;position:relative;padding:3px 3px 5px;min-width:0;min-height:0;border:1px solid transparent;border-radius:.32em;background:transparent;cursor:pointer}
.dr-skill-grid button>.dr-skill-art{width:clamp(28px,2.1em,42px);height:clamp(28px,2.1em,42px)}
.dr-skill-grid button:hover,.dr-skill-preview:hover{border-color:var(--line2);background:var(--glass3)}
.dr-skill-grid button.is-on{border-color:var(--gold2);background:#483820}
.dr-skill-grid button.is-on::after{content:'';position:absolute;bottom:1px;width:45%;height:3px;background:var(--gold2);border-radius:2px}
.dr-choice button[aria-disabled=true]{border-style:dashed;border-color:var(--line2);cursor:not-allowed}
.dr-choice button[aria-disabled=true] .dr-composed{filter:grayscale(.85);opacity:.58}
.dr-records{overflow:auto}.dr-records table{border-collapse:collapse;width:100%}.dr-records td,.dr-records th{text-align:start;padding:.55em;border-bottom:1px solid var(--line)}
.dr-play>*{min-height:0;overflow:auto}
.dr-roles{display:flex;flex-direction:column}
.dr-role-cards{display:flex;flex-direction:column;gap:.6em}
.dr-role-card{appearance:none;cursor:pointer;text-align:left;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;gap:.35em .8em;align-items:center;
padding:.8em;border-radius:var(--rad);background:linear-gradient(90deg,rgba(var(--role-rgb),.10),transparent 60%),var(--glass);border:1px solid var(--line);transition:border-color .12s,background-color .12s}
.dr-role-card:hover{border-color:rgba(var(--role-rgb),.6)}
.dr-role-card.is-on{border-color:var(--role);background:linear-gradient(90deg,rgba(var(--role-rgb),.24),rgba(var(--role-rgb),.04) 70%),var(--glass2);box-shadow:0 0 0 1px rgba(var(--role-rgb),.35),0 .5em 1.6em rgba(var(--role-rgb),.18)}
.dr-role-badge{grid-row:span 2;display:grid;place-items:center;width:2.6em;height:2.6em;border-radius:.6em;font-size:1.15em;background:radial-gradient(circle at 35% 30%,rgba(var(--role-rgb),.55),rgba(var(--role-rgb),.12));border:1px solid rgba(var(--role-rgb),.7)}
.dr-role-badge.big{width:3em;height:3em;font-size:1.35em;grid-row:auto}
.dr-role-text{display:flex;flex-direction:column;min-width:0}
.dr-role-name{font:700 1.08em/1.15 var(--font-display);color:var(--role)}
.dr-role-kind{font-size:.68em;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.dr-role-tag{font-size:.84em;color:var(--text);opacity:.85;margin-top:.15em}
.dr-role-lvl{grid-column:2;display:flex;align-items:center;gap:.6em;font-size:.82em}
.dr-role-lvl b{white-space:nowrap;color:var(--role)}
/* class picker: compact one-row cards grouped by seat, with a scrollable list for larger rosters */
.dr-role-cards{gap:.55em}
.dr-seat{display:flex;flex-direction:column;gap:.3em}
.dr-seat-head{display:flex;align-items:center;gap:.45em;font:700 .66em/1.2 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.dr-role-card{grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:auto;gap:.2em .65em;padding:.45em .6em}
.dr-role-card .dr-role-badge{grid-row:auto;width:2em;height:2em;font:700 1em/1 var(--font-display);color:var(--role)}
.dr-role-card .dr-role-name{font-size:1em}
.dr-role-card .dr-role-tag{font-size:.74em;margin-top:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-role-card .dr-role-lvl{grid-column:auto;flex-direction:column;align-items:flex-end;gap:.2em;font-size:.76em;min-width:4.2em}
.dr-role-card .dr-pts-chip{margin-left:0}
/* companion picks (party mode) */
.dr-companions{display:flex;flex-direction:column;gap:.45em}
.dr-comp-row{display:flex;flex-wrap:wrap;align-items:center;gap:.35em .8em}
.dr-comp-seat{min-width:6em;font-size:.82em;font-weight:700;color:var(--muted)}
.dr-comp-one{font-size:.9em}
.dr-comp-one b{color:var(--role)}
.dr-comp-seg .dr-seg-btn{padding:.3em .7em;display:inline-flex;flex-direction:column;align-items:center;line-height:1.15}
.dr-class-panel{display:flex;flex-direction:column;gap:.7em;border-color:rgba(var(--role-rgb),.35)}
.dr-class-head{display:flex;align-items:center;gap:.8em}
.dr-class-head>div{flex:1;min-width:0}
.dr-class-name{font:700 1.5em/1.1 var(--font-display);color:var(--role)}
.dr-class-tagline{color:var(--muted);font-style:italic}
.dr-res-chip{display:inline-flex;align-items:center;gap:.4em;font-size:.78em;font-weight:700;letter-spacing:.06em;padding:.25em .65em;border-radius:1em;border:1px solid var(--line2);white-space:nowrap}
.dr-res-chip i{width:.65em;height:.65em;border-radius:50%;background:var(--res);box-shadow:0 0 .5em var(--res)}
.dr-class-desc{color:#d7d1c4}
.dr-kit{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.45em}
.dr-kit-row{display:grid;grid-template-columns:3em 1fr;gap:.75em;padding:.55em;border-radius:.5em;background:rgba(0,0,0,.22);border:1px solid transparent}
.dr-kit-row:hover{border-color:var(--line2)}
.dr-kit-icon{position:relative;display:grid;place-items:center;width:3em;height:3em;border-radius:.5em;font-size:1.15em;background:radial-gradient(circle at 40% 30%,rgba(var(--role-rgb),.35),rgba(0,0,0,.5));border:1px solid rgba(var(--role-rgb),.45)}
.dr-kit-icon .dr-kbd{position:absolute;bottom:-.45em;right:-.45em;font-size:.56em}
.dr-kit-text{display:flex;flex-direction:column;gap:.15em;min-width:0}
.dr-kit-name{font-weight:700;display:flex;align-items:baseline;gap:.5em;flex-wrap:wrap}
.dr-kit-name small{font-size:.72em;font-weight:600;color:var(--muted);letter-spacing:.06em;text-transform:uppercase}
.dr-kit-facts{font-size:.76em;color:var(--gold)}
.dr-kit-desc{font-size:.86em;color:#cfc9bc}
.dr-setup{display:flex;flex-direction:column;scroll-padding-block:.5em 7em}
.dr-dungeons{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16em),1fr));gap:.55em}
.dr-dungeon{appearance:none;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:.25em;padding:.7em .8em .7em 1em;border-radius:var(--rad);position:relative;overflow:hidden;
background:linear-gradient(100deg,rgba(var(--accent-rgb),.16),transparent 65%),rgba(0,0,0,.25);border:1px solid var(--line)}
.dr-dungeon::before{content:"";position:absolute;left:0;top:0;bottom:0;width:.28em;background:var(--accent);box-shadow:0 0 1em var(--accent)}
.dr-dungeon:hover{border-color:rgba(var(--accent-rgb),.6)}
.dr-dungeon.is-on{border-color:var(--accent);box-shadow:0 0 0 1px rgba(var(--accent-rgb),.4),inset 0 0 2em rgba(var(--accent-rgb),.12)}
.dr-dungeon-name{font:700 1.08em/1.15 var(--font-display);color:#fff3dc}
.dr-dungeon-blurb{font-size:.84em;color:#cfc9bc}
.dr-dungeon-meta{display:flex;flex-wrap:wrap;gap:.3em 1em;font-size:.76em;color:var(--muted)}
.dr-setup-row{display:flex;flex-wrap:wrap;gap:.8em 1.2em;align-items:flex-end}
.dr-setup-depth .dr-h3{margin-top:1em}
.dr-stepper{display:inline-flex;align-items:center;gap:.4em}
.dr-step{width:2.6em;padding:0;font-size:1.2em;min-height:2.2em}
.dr-depth{display:flex;flex-direction:column;align-items:center;min-width:3.2em;line-height:1}
.dr-depth b{font:700 1.9em/1 var(--font-display);color:var(--gold2)}
.dr-depth small{font-size:.68em;color:var(--muted)}
.dr-facts{display:flex;flex-wrap:wrap;gap:.6em}
.dr-facts>div{display:flex;flex-direction:column;padding:.4em .7em;border-radius:.45em;background:rgba(0,0,0,.28);border:1px solid var(--line);min-width:6.5em}
.dr-facts small{font-size:.66em;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.dr-facts b{font-size:1.05em}
.dr-affixes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.35em}
.dr-affix{display:flex;gap:.6em;align-items:flex-start;padding:.4em .55em;border-radius:.45em;background:rgba(255,90,54,.07);border:1px solid rgba(255,90,54,.25)}
.dr-affix-icon{font-size:1.1em;line-height:1.2}
.dr-affix b{display:block;color:#ffcfb8}
.dr-affix small{display:block;color:var(--muted);font-size:.8em}
.dr-affixes.compact .dr-affix small{font-size:.78em}
.dr-mode-line{font-size:.84em;margin:.4em 0 0}
.dr-start{margin-top:auto;position:sticky;bottom:0;z-index:1;width:100%;flex-direction:column;gap:.1em;padding:.8em 1em;font-size:1.12em;letter-spacing:.06em;text-transform:uppercase;min-height:3.6em}
.dr-setup>.dr-start{margin-top:1em}

/* talents */
.dr-tab-head{display:flex;flex-wrap:wrap;align-items:center;gap:.8em 1.4em;margin-bottom:var(--pad)}
.dr-points{display:flex;gap:1em}
.dr-points span{display:flex;flex-direction:column;line-height:1.1}
.dr-points small{font-size:.66em;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.dr-points b{font-size:1.25em}
.dr-points .is-free b{color:var(--gold2)}
.dr-tab-head>.dr-btn{margin-left:auto}
.dr-talents-body,.dr-gear-body{display:grid;gap:var(--pad);align-items:start}
.dr-talents-body{grid-template-columns:minmax(0,1fr) minmax(15em,20em)}
.dr-tgrid{display:grid;grid-template-columns:3.6em repeat(3,minmax(0,1fr));gap:.55em}
.dr-branch-head{display:flex;justify-content:space-between;align-items:baseline;gap:.4em;padding:.3em .5em;border-bottom:2px solid rgba(var(--role-rgb),.6)}
.dr-branch-head b{font:700 1em/1.2 var(--font-display);color:var(--role)}
.dr-branch-head small{color:var(--muted);font-size:.78em}
.dr-tier-label{display:flex;flex-direction:column;align-items:center;justify-content:center;border-right:1px solid var(--line);line-height:1.1}
.dr-tier-label b{font:700 1.1em/1 var(--font-display);color:var(--gold)}
.dr-tier-label small{font-size:.66em;color:var(--muted)}
.dr-tcell{display:flex;flex-direction:column;gap:.4em}
.dr-talent{appearance:none;cursor:pointer;display:grid;grid-template-columns:2.4em 1fr;grid-template-rows:auto auto;column-gap:.6em;align-items:center;text-align:left;
padding:.5em .6em;border-radius:.5em;background:rgba(0,0,0,.3);border:1px solid var(--line);min-height:3.4em;transition:border-color .12s,background-color .12s}
.dr-talent-icon{grid-row:span 2;display:grid;place-items:center;width:2.4em;height:2.4em;border-radius:50%;font-size:1.05em;background:rgba(255,255,255,.05);border:1px solid var(--line2)}
.dr-talent-name{font-weight:600;font-size:.9em;line-height:1.15}
.dr-talent.is-available,.dr-talent.is-partial{border-color:rgba(var(--role-rgb),.55);background:linear-gradient(90deg,rgba(var(--role-rgb),.14),rgba(0,0,0,.25))}
.dr-talent.is-available .dr-talent-icon,.dr-talent.is-partial .dr-talent-icon{border-color:var(--role);box-shadow:0 0 .7em rgba(var(--role-rgb),.45)}
.dr-talent.is-available:hover,.dr-talent.is-partial:hover{border-color:var(--role);background-color:rgba(var(--role-rgb),.12)}
.dr-talent.is-maxed{border-color:rgba(255,217,143,.6);background:linear-gradient(90deg,rgba(255,217,143,.14),rgba(0,0,0,.25))}
.dr-talent.is-maxed .dr-talent-icon{border-color:var(--gold2);background:radial-gradient(circle,rgba(255,217,143,.35),rgba(0,0,0,.3))}
.dr-talent.is-locked{opacity:.5;filter:grayscale(.7)}
.dr-talent.is-nopoints{opacity:.82}
.dr-talent.is-focus{box-shadow:0 0 0 1px var(--line2)}
.dr-inspector{display:flex;flex-direction:column;gap:.8em;position:sticky;top:0}
.dr-insp-kicker{font-size:.7em;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.dr-foot{margin-top:.8em;font-size:.84em}

/* gear */
.dr-gear-body{grid-template-columns:minmax(15em,18em) minmax(0,1fr) minmax(16em,21em)}
.dr-equipped{display:flex;flex-direction:column;gap:.5em;border-color:rgba(var(--role-rgb),.3)}
.dr-gs,.dr-gear-spec{display:flex;align-items:center;justify-content:space-between;gap:.35em;flex-wrap:wrap}
.dr-gs .dr-auto-equip{font-size:.84em;padding:.55em .85em}
.dr-gear-spec{font-size:.82em;color:var(--role)}
.dr-gear-spec span{color:var(--good)}
.dr-gs small{font-size:.7em;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.dr-gs b{font:700 1.6em/1 var(--font-display);color:var(--gold2)}
.dr-eq-slots{display:flex;flex-direction:column;gap:.4em}
.dr-eq-slot{appearance:none;cursor:pointer;display:flex;gap:.6em;align-items:center;text-align:left;padding:.45em .55em;border-radius:.5em;background:rgba(0,0,0,.3);border:1px solid var(--rar,var(--line));min-height:3.2em}
.dr-eq-slot.is-empty{border-style:dashed;border-color:var(--line2);opacity:.75}
.dr-eq-slot.is-selected,.dr-item.is-selected{box-shadow:0 0 0 2px var(--gold2)}
.dr-eq-text{display:flex;flex-direction:column;min-width:0;line-height:1.2}
.dr-eq-text small{font-size:.66em;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.dr-eq-text b{color:var(--rar,var(--text));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-eq-ilvl{font-size:.76em;color:var(--muted)}
.dr-item-glyph{display:grid;place-items:center;width:2.2em;height:2.2em;border-radius:.4em;font-size:1.1em;background:radial-gradient(circle at 40% 30%,color-mix(in srgb,var(--rar,#888) 35%,transparent),rgba(0,0,0,.4));flex:none}
.dr-item-glyph.big{width:2.8em;height:2.8em;font-size:1.4em}
.dr-item-art{position:relative;display:grid;place-items:center;width:100%;height:100%}
.dr-item-art>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.dr-sheet{display:grid;grid-template-columns:1fr auto;gap:.2em .8em;margin:0;font-size:.88em}
.dr-sheet dt{color:var(--muted)}
.dr-sheet dd{margin:0;text-align:right;font-weight:600}
.dr-inventory{min-width:0}
.dr-inv-head{display:flex;flex-wrap:wrap;gap:.5em;justify-content:space-between;align-items:center}
.dr-inv-count{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.4em;font-size:.8em;margin:.65em 0}
.dr-inv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(4.4em,1fr));gap:.45em}
.dr-inventory .dr-inv-grid{max-height:34em;overflow:auto;align-content:start;padding:.2em;grid-template-columns:repeat(auto-fill,minmax(5em,1fr))}
.dr-item-wearer{position:absolute;bottom:1em;max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.72em;line-height:1.25;color:var(--text);background:#11161eee;padding:0 .2em;border-radius:.2em}
.dr-item-wearer.is-current{color:var(--gold2)}
.dr-item{appearance:none;cursor:pointer;position:relative;aspect-ratio:1;border-radius:.5em;display:grid;place-items:center;padding:0;
background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--rar) 26%,transparent),rgba(0,0,0,.45) 75%);border:1px solid color-mix(in srgb,var(--rar) 70%,transparent);
box-shadow:inset 0 0 .9em color-mix(in srgb,var(--rar) 22%,transparent)}
.dr-item:hover{border-color:var(--rar);filter:brightness(1.15)}
.dr-item .dr-item-glyph{background:none;font-size:1.3em}
.dr-item-ilvl{position:absolute;top:.2em;left:.35em;font-size:.68em;font-weight:700;color:var(--rar)}
.dr-item .dr-pips{position:absolute;bottom:.3em;left:50%;transform:translateX(-50%)}
.dr-item .dr-pips i{width:.32em;height:.32em}
.dr-empty{grid-column:1/-1;padding:1em 0}
.dr-item-detail{display:flex;flex-direction:column;gap:.6em}
.dr-item-detail-head{display:flex;gap:.7em;align-items:center}
.dr-item-name{font:700 1.05em/1.2 var(--font-display);color:var(--rar)}
.dr-item-sub{font-size:.76em;color:var(--muted)}
.dr-perk{padding:.5em .6em;border-radius:.45em;background:rgba(255,217,143,.07);border:1px solid rgba(255,217,143,.25)}
.dr-perk b{color:var(--gold2)}
.dr-perk p{font-size:.88em;color:#d7d1c4}
.dr-perk-cls{display:inline-block;margin-left:.5em;padding:.02em .45em;border-radius:1em;font-size:.72em;font-weight:700;letter-spacing:.04em;background:rgba(255,255,255,.08);color:var(--muted)}
.dr-perk.is-inert{opacity:.75;border-style:dashed}
.dr-perk .dr-perk-inert{color:var(--warn);font-size:.82em}
.dr-meter-cls{color:var(--muted);font-weight:500}
.dr-compare{border-top:1px solid var(--line);padding-top:.5em}
.dr-compare-head{font-size:.68em;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:.3em}
.dr-compare li{display:flex;justify-content:space-between;gap:1em}
.dr-compare li.is-up b{color:#7fe3a3}
.dr-compare li.is-down b{color:#ff8f78}
.dr-compare li span{color:var(--muted)}
.dr-insp-actions{display:flex;flex-direction:column;gap:.45em}
.dr-eq-note{font-size:.84em;color:var(--gold2);line-height:1.5}

/* settings + how to */
.dr-settings{display:flex;flex-direction:column;gap:var(--pad);max-width:50em;margin:0 auto}
.dr-set-group{margin:0;border:1px solid var(--line);border-radius:var(--rad);background:var(--glass);padding:.4em var(--pad) var(--pad)}
.dr-set-group legend{padding:0 .5em;font-size:.72em;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--gold)}
.dr-set-row{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(8em,1.4fr) 4.2em;gap:.8em;align-items:center;padding:.45em 0;border-bottom:1px solid rgba(255,255,255,.04)}
.dr-set-row:last-child{border-bottom:0}
.dr-set-row>[data-k="cameraMode"]{grid-column:2/-1}
.dr-set-row>[data-k="cameraMode"] .dr-seg-btn{flex:1 0 auto;justify-content:center;padding-inline:.55em}
.dr-set-label{display:flex;flex-direction:column;font-weight:600}
.dr-set-label small{font-weight:400;font-size:.78em;color:var(--muted)}
.dr-set-val{text-align:right;color:var(--gold2);font-weight:700}
.dr-range{appearance:none;width:100%;height:1.6em;background:transparent;cursor:pointer}
.dr-range::-webkit-slider-runnable-track{height:.35em;border-radius:1em;background:linear-gradient(90deg,rgba(230,180,90,.6),rgba(255,255,255,.12))}
.dr-range::-webkit-slider-thumb{appearance:none;width:1.15em;height:1.15em;margin-top:-.4em;border-radius:50%;background:var(--gold2);border:2px solid #3a2a10;box-shadow:0 0 .5em rgba(255,217,143,.5)}
.dr-range::-moz-range-track{height:.35em;border-radius:1em;background:rgba(255,255,255,.15)}
.dr-range::-moz-range-thumb{width:1.1em;height:1.1em;border-radius:50%;background:var(--gold2);border:2px solid #3a2a10}
.dr-switch{appearance:none;cursor:pointer;justify-self:start;width:2.8em;height:1.5em;border-radius:1em;background:rgba(255,255,255,.14);border:1px solid var(--line2);position:relative;transition:background-color .15s}
.dr-switch::after{content:"";position:absolute;top:.15em;left:.15em;width:1.05em;height:1.05em;border-radius:50%;background:#d8d2c5;transition:transform .15s}
.dr-switch:checked{background:linear-gradient(90deg,#d79a3a,#ffd98f)}
.dr-switch:checked::after{transform:translateX(1.3em);background:#1d1408}
.dr-danger-zone{border-color:rgba(255,90,54,.3)}
.dr-howto{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(24em,100%),1fr));gap:var(--pad);align-items:start}
.dr-howto p{margin-top:.6em;font-size:.92em}
.dr-keys{border-collapse:collapse;width:100%}
.dr-keys th{text-align:left;padding:.25em .8em .25em 0;width:1%;white-space:nowrap}
.dr-keys td{padding:.25em 0;color:#d7d1c4}
.dr-howto-list,.dr-howto-roles,.dr-howto-combos{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.5em;font-size:.92em}
.dr-howto-list b{color:var(--gold2)}
.dr-howto-roles li{display:flex;flex-direction:column}
.dr-howto-roles b{color:var(--gold2)}
.dr-howto-combos{flex-direction:row;flex-wrap:wrap;gap:.4em}
.dr-howto-combos li{padding:.25em .6em;border-radius:1em;background:rgba(255,179,64,.08);border:1px solid rgba(255,179,64,.3)}
.dr-howto-combos b{color:var(--warn)}

/* intro / pause / results */
.dr-intro,.dr-pause,.dr-results-screen{display:grid;place-items:center;padding:var(--pad)}
.dr-intro{background:radial-gradient(70% 70% at 50% 50%,rgba(5,6,10,.55),rgba(5,6,10,.85))}
.dr-loading{margin:auto;width:min(34em,calc(100% - 2rem));padding:clamp(1em,4vw,2em);text-align:center;color:var(--text);background-color:#15151b;border-color:var(--line2)}
.dr dialog.dr-loading:focus{outline:none;box-shadow:0 .6em 2em rgba(0,0,0,.45)}
.dr-loading::backdrop{background:radial-gradient(ellipse at center,#1c2533,#07090e 75%)}
.dr-loading .dr-loading-art{display:block;width:100%;height:clamp(6em,22vh,13em);object-fit:cover;border-radius:.3em;margin-bottom:1.4em}
.dr-loading h2{font:700 1.65em/1.25 var(--font-display);color:var(--gold2)}
.dr-loading p{margin-top:.55em;color:var(--muted)}
.dr-loading-meta{display:flex;justify-content:space-between;align-items:baseline;gap:.8em;text-align:left;margin:1.6em 0 .55em;font-variant-numeric:tabular-nums}
.dr-loading-percent{font-size:1.25em;color:var(--gold2)}
.dr-loading-track{height:.72em;overflow:hidden;border-radius:.15em;background:#03070c;box-shadow:0 0 0 1px #ad94695c}
.dr-loading-fill{height:100%;background:linear-gradient(90deg,#ba8542,#f6cb78 85%,#fff0c5)}
@media(max-height:460px){.dr-loading .dr-loading-art{display:none}.dr-loading-meta{margin-top:.8em}}
.dr-intro-card{width:min(42em,100%);display:flex;flex-direction:column;gap:.5em;border-color:rgba(var(--accent-rgb),.45);
background:linear-gradient(180deg,rgba(var(--accent-rgb),.10),transparent 35%),var(--glass2);box-shadow:0 0 4em rgba(var(--accent-rgb),.15),0 1em 3em rgba(0,0,0,.6)}
.dr-intro-kicker{font-size:.74em;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--gold)}
.dr-intro-name{font:700 2.1em/1.05 var(--font-display);color:#fff3dc;text-shadow:0 0 1em rgba(var(--accent-rgb),.5)}
.dr-intro-blurb{color:#cfc9bc}
.dr-intro-facts{margin-top:.5em}
.dr-role-ink{color:var(--role)}
.dr-intro-foot{display:flex;flex-direction:column;align-items:center;gap:.6em;margin-top:.8em;text-align:center}
.dr-enter{font-size:1.15em;padding:.8em 2.4em;letter-spacing:.08em;text-transform:uppercase;animation:dr-glow 2.4s ease-in-out infinite}
.dr-pause{background:rgba(4,5,9,.62);backdrop-filter:blur(3px) saturate(.7)}
.dr-lan{z-index:2} /* Above the hub's sticky Start button. */
.dr-rooms-head,.dr-rooms-pager,.dr-rooms-code,.dr-rooms-actions label{display:flex;align-items:center;gap:.6em;justify-content:space-between}
.dr-rooms-head{color:var(--gold2);flex-wrap:wrap}.dr-rooms-head h2{font:700 1.45em var(--font-display)}
.dr-rooms-head .dr-btn{color:var(--text)}.dr-rooms .dr-btn{border-radius:3px}
.dr-rooms-body{display:grid;grid-template-columns:minmax(15em,2fr) minmax(0,3fr);gap:1.25em;min-width:0;border:0;margin:.9em 0 0;padding:1em 0 0;border-top:1px solid var(--line2)}
.dr-rooms-actions,.dr-rooms-list{display:grid;align-content:start;gap:.55em;min-width:0}
.dr-rooms-actions input{min-width:0;flex:1;width:6em;padding:.5em .65em;border:1px solid var(--line2);border-radius:3px;user-select:text}
.dr-rooms-code input,.dr-room-tag b{font:700 1.1em monospace;letter-spacing:.12em;text-transform:uppercase;user-select:all}
.dr-rooms-code input::placeholder{font:400 .92em var(--font-ui);letter-spacing:0;text-transform:none}
.dr-room-tag{font:500 .82em var(--font-ui);color:var(--gold2)}
.dr-rooms-list{margin-top:.6em}.dr-rooms-empty{padding:2em .5em;text-align:center;color:var(--muted);border-block:1px solid var(--line)}
.dr-room-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;text-align:left;padding:.6em;gap:.8em;font-weight:400}
.dr-room-row span,.dr-room-row small{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dr-room-row small{display:block;letter-spacing:0;color:var(--muted);margin-top:.2em}.dr-room-row b{color:var(--gold2)}
.dr-rooms-pager{justify-content:center;margin-top:.4em}.dr-rooms [aria-live]{color:var(--warn);margin-top:.45em}
@media(max-width:610px){.dr-rooms-body{grid-template-columns:1fr;gap:1em}.dr-rooms-empty{padding:1em}}
@media(max-height:450px){.dr-rooms-body{margin-top:.35em;padding-top:.45em}.dr-rooms-actions,.dr-rooms-list{gap:.3em}.dr-rooms .dr-btn{min-height:2.2em;padding:.3em .5em}}
.dr-pause-card{width:min(24em,100%);display:flex;flex-direction:column;gap:.8em;text-align:center;background:var(--glass2)}
.dr-pause-title{font:700 1.8em/1 var(--font-display);letter-spacing:.08em;text-transform:uppercase;color:var(--gold2)}
.dr-pause-run{display:flex;flex-direction:column;font-size:.86em;color:var(--muted)}
.dr-pause-run b{color:var(--text)}
.dr-menu-col{display:flex;flex-direction:column;gap:.5em}
.dr-pause-sub{width:min(52em,100%);max-height:100%;display:flex;flex-direction:column;gap:.8em;min-height:0;background:var(--glass2)}
.dr-pause-sub.is-howto{width:min(76em,100%)}
.dr-pause-sub .dr-settings{max-width:none}
.dr-pause-sub .dr-howto .dr-panel{background:rgba(0,0,0,.25);box-shadow:none}
.dr-sub-head{display:flex;align-items:center;gap:1em}
.dr-sub-head .dr-h2{margin:0}
.dr-sub-body{overflow:auto;min-height:0}
.dr-results-screen{background:radial-gradient(80% 80% at 50% 40%,rgba(8,9,14,.72),rgba(4,5,8,.94))}
.dr-results{width:min(76em,100%);display:flex;flex-direction:column;gap:.9em;background:var(--glass2);--verdict:var(--gold2)}
.dr-results.is-over{--verdict:#f0c27a}
.dr-results.is-failed{--verdict:#ff7a5c}
.dr-res-head{text-align:center;display:flex;flex-direction:column;gap:.25em}
.dr-res-kicker{font-size:.74em;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.dr-res-title{font:700 2.2em/1.05 var(--font-display);color:var(--verdict);text-shadow:0 0 1.2em color-mix(in srgb,var(--verdict) 40%,transparent);display:flex;justify-content:center;align-items:center;gap:.4em}
.dr-upgrade-chip{font:800 .5em/1 var(--font-ui);padding:.35em .6em;border-radius:.4em;background:var(--gold2);color:#1d1408}
.dr-res-line{color:#d7d1c4}
.dr-res-facts{justify-content:center}
.dr-res-facts .is-good{color:#7fe3a3}
.dr-res-facts .is-bad{color:#ff8f78}
.dr-seal-up{color:var(--gold2)}
.dr-seal-down{color:#ff8f78}
.dr-best{color:var(--gold2)!important;font-weight:700}
.dr-res-body{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(16em,1fr);gap:var(--pad)}
/* Give all seven Party meter columns their intrinsic width before distributing space to rewards. */
@media (min-width:901px){.dr-results[data-mode="party"] .dr-res-body{grid-template-columns:minmax(min-content,1.6fr) minmax(16em,1fr)}}
.dr-meters{width:100%;border-collapse:separate;border-spacing:0 .25em;font-size:.88em}
.dr-meters th,.dr-meters td{padding:.3em .5em;text-align:right;white-space:nowrap}
.dr-meters thead th{font-size:.74em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);font-weight:700}
.dr-meters tbody th{text-align:left;font-weight:600;border-left:3px solid var(--role)}
.dr-meters tbody tr{background:rgba(0,0,0,.25)}
.dr-meters tbody tr.is-player{background:rgba(255,217,143,.07)}
.dr-meters td.has-bar{position:relative;min-width:5em}
.dr-meter-bar{position:absolute;left:.3em;right:.3em;top:20%;bottom:20%;border-radius:.2em;background:rgba(var(--role-rgb),.32);transform-origin:left}
.dr-meter-val{position:relative}
.dr-meter-role{margin-right:.4em}
.dr-adaptive{margin-top:.6em;font-size:.86em}
.dr-res-rewards{display:flex;flex-direction:column;gap:.5em}
.dr-reward-line{display:flex;justify-content:space-between;gap:1em;align-items:baseline}
.dr-reward-xp b{color:var(--role)}
.dr-levelup{color:var(--gold2);font-weight:700}
.dr-loot{display:flex;flex-direction:column;gap:.4em}
.dr-loot-card{display:flex;align-items:center;gap:.6em;padding:.45em .55em;border-radius:.5em;background:linear-gradient(90deg,color-mix(in srgb,var(--rar) 16%,transparent),rgba(0,0,0,.25));border:1px solid color-mix(in srgb,var(--rar) 60%,transparent)}
.dr-loot-text{display:flex;flex-direction:column;flex:1;min-width:0}
.dr-loot-text small{color:var(--muted);font-size:.76em}
.dr-loot-text .dr-item-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-res-actions{display:flex;justify-content:center;gap:.8em;flex-wrap:wrap}
.dr-res-actions .dr-btn{min-width:12em}

/* ───────── HUD ───────── */
.dr-hud{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.dr-pressure-warnings{display:grid;gap:.18em;max-width:100%;font-size:.92em;font-weight:700;color:#fff7c9;text-shadow:0 1px 2px #101017}
.dr-pressure-warning{display:flex;align-items:center;justify-content:space-between;gap:.7em;padding:.25em .65em;border:1px solid #c6ab80;border-left:4px double #fff7c9;background:#22202bf2;border-radius:.2em;line-height:1.25}
.dr-pressure-info{min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;column-gap:.65em;overflow-wrap:anywhere}
.dr-pressure-info span{color:#f4f2ed;font-weight:550}.dr-pf-mark{flex:none;color:#fff1be;background:#493724;border:1px solid #d1b889;padding:0 .24em;border-radius:.18em}
.dr-cast-answer:not(:empty){display:block;width:fit-content;margin:.12em 0 0 auto;background:#18202bf5;color:#fff1c9;border-inline-start:3px solid currentColor;padding:.08em .46em;font-weight:700;font-size:.86em;line-height:1.25}
.dr-pressure-warning time{white-space:nowrap;font-variant-numeric:tabular-nums}.dr-pressure-warning[hidden],.dr-pressure-warnings[hidden]{display:none}
.dr-hud-top{position:absolute;top:calc(var(--pad) * .9);left:50%;transform:translateX(-50%);width:min(44em,54vw);display:flex;flex-direction:column;align-items:center;gap:.5em}
.dr-hud-left{position:absolute;top:calc(var(--pad) * .9);left:var(--pad);width:min(14.5em,30vw)}
.dr-hud-right{position:absolute;top:calc(var(--pad) * .9);right:var(--pad);width:min(16em,34vw);display:flex;flex-direction:column;gap:.5em;align-items:stretch}
.dr-hud-bottom{position:absolute;bottom:calc(var(--pad) * .9);left:50%;transform:translateX(-50%);width:min(34em,96vw)}
.dr-bar{position:relative;overflow:hidden;background:rgba(0,0,0,.5);border-radius:.25em}
.dr-bar>*:first-child{position:absolute;inset:0;transform-origin:left;transform:scaleX(0)}
.dr-hp{position:relative;overflow:hidden;height:1.25em;border-radius:.3em;background:rgba(14,10,10,.82);border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 3px rgba(0,0,0,.6)}
.dr-hp>.dr-hp-main{position:absolute;inset:0;background:none;border-radius:0}
.dr-hp-fill{background:linear-gradient(180deg,#6fe08f,#2f9d55 55%,#257a43)}
.dr-hp-trail{position:absolute;inset:0;transform-origin:left;background:linear-gradient(180deg,rgba(255,226,170,.62),rgba(214,150,70,.55))}
.dr-hp-shield{position:absolute;inset:0;transform-origin:left;transform:scaleX(0);background:repeating-linear-gradient(135deg,rgba(220,240,255,.85) 0 .35em,rgba(160,200,255,.7) .35em .7em);mix-blend-mode:screen}
.dr-hp-text{position:absolute;inset:0;display:grid;place-items:center;font-size:.74em;font-weight:700;text-shadow:0 1px 2px #000,0 0 3px #000;letter-spacing:.02em}

/* player */
.dr-player{display:flex;flex-direction:column;align-items:center;gap:.35em}
.dr-interact-prompt:not(:empty){padding:.15em .65em;border-radius:.3em;background:rgba(12,14,12,.9);color:#d8f27a;font-weight:700;text-align:center}
.dr-player-bars{width:min(26em,92vw);display:flex;flex-direction:column;gap:.2em;padding:.3em;border-radius:.5em;background:rgba(8,9,14,.55);border:1px solid var(--line)}
.dr-player-hp{height:1.4em}
.dr-player-bars.is-low .dr-hp-fill{background:linear-gradient(180deg,#ffb06a,#e0582a 55%,#a8361a)}
.dr-res{height:max(16px,1.15em);width:min(36em,92vw);border:1px solid #949caa}
.dr-res.is-full{outline:1px solid var(--res)}
.dr-res.is-poor .dr-res-fill{background:repeating-linear-gradient(45deg,var(--res) 0 3px,#34383f 3px 6px)}
.dr-res.is-tally:after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 calc(20% - 1px),#fff9 calc(20% - 1px) 20%)}
.dr-spender-ticks i{position:absolute;top:0;bottom:0;border-left:2px solid #fff9}
 .dr-leash{display:flex;gap:4px;justify-content:center}.dr-leash[hidden]{display:none}
.dr-fiend{position:relative;width:28px;height:28px;box-sizing:border-box;border:1px solid #687476;border-radius:6px;color:#bec9bf;background:#20272b;opacity:.45;display:grid;place-items:center;font-size:15px;line-height:1;overflow:hidden}
.dr-fiend.is-lit{opacity:1;border-color:#b8d2c8}.dr-fiend.is-fed{box-shadow:inset 0 0 0 2px #efba70}.dr-fiend b,.dr-fiend sup,.dr-fiend small{position:absolute;font-size:10px;color:white;text-shadow:0 1px 2px black}.dr-fiend b{top:1px;left:1px}.dr-fiend sup{top:1px;right:1px}.dr-fiend small{bottom:3px;right:2px}.dr-fiend i{position:absolute;height:2px;bottom:0;left:0;background:#e0cc9b}.dr-fiend.is-ending{animation:dr-leash-end 1s ease-in-out infinite alternate}@keyframes dr-leash-end{to{opacity:.55}}@media(prefers-reduced-motion:reduce){.dr-fiend.is-ending{animation:none;border-style:dashed}}
.dr-gauge{display:flex;gap:.25em;align-items:center}.dr-gauge[hidden]{display:none}.dr-gauge i{width:.9em;height:.9em;box-sizing:border-box;border:1px solid var(--res);border-radius:50%;background:#17191c}.dr-gauge i.on{background:var(--res)}
.dr-res-fill{background:linear-gradient(180deg,color-mix(in srgb,var(--res) 70%,#fff),var(--res))}
.dr-res-name,.dr-res .dr-res-text{position:absolute;top:50%;transform:translateY(-50%);font-size:max(14px,.9em);font-weight:700;text-shadow:0 0 2px #000,0 0 4px #000,0 1px 2px #000}

.dr-res-name{left:.5em;text-transform:uppercase}
.dr-res-text{right:.5em}
.dr-statuses{display:flex;flex-wrap:wrap;gap:.25em;justify-content:center;min-height:0}
.dr-st{position:relative;display:grid;place-items:center;width:1.9em;height:1.9em;border-radius:.35em;background:rgba(8,9,14,.75);border:1px solid rgba(95,214,180,.6);font-size:.92em}
.dr-st.is-debuff{border-color:rgba(255,90,54,.75)}
.dr-st.is-primer{border-color:var(--warn);box-shadow:0 0 .5em rgba(255,179,64,.5)}
.dr-st.is-ending{opacity:.65}
.dr-st-icon{font-size:.95em;line-height:1}
.dr-st-stacks{position:absolute;top:-.25em;right:-.25em;font-size:.6em;font-weight:800;background:#000;border-radius:.3em;padding:0 .25em;color:var(--gold2)}
.dr-st-stacks:empty,.dr-st-time:empty{display:none}
.dr-st-time{position:absolute;bottom:-.55em;left:50%;transform:translateX(-50%);font-size:.56em;font-weight:700;text-shadow:0 1px 2px #000,0 0 2px #000}
.dr-fail{min-height:1.2em;font-size:.82em;font-weight:700;color:#ff9b80;text-shadow:0 1px 3px #000}
.dr-actionbar{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));width:min(36em,96vw);gap:.25em}
.dr-skill-tags .dr-skill-chip:nth-child(n+4),.dr-more-small{display:none}
@media(max-width:560px){.dr-skill-tags .dr-skill-chip:nth-child(n+3),.dr-more-wide{display:none}.dr-more-small{display:inline}.dr-res .dr-res-name{font-size:0}.dr-res .dr-res-name .dr-art{font-size:14px}.dr-res .dr-res-text{font-size:12px}}
.dr-skill{min-width:0;display:flex;flex-direction:column;align-items:center}
.dr-skill-captions{position:relative;display:grid;grid-template-columns:minmax(0,1fr);align-items:start;width:100%;margin-top:calc(.5em + 5px)}
@media(max-height:520px){.dr-actionbar .dr-skill-tags .dr-skill-chip:not(:first-child),.dr-actionbar .dr-more-wide,.dr-actionbar .dr-more-small{display:none}.dr-actionbar .dr-skill-chip{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
.dr-skill-tags{grid-area:1/1;justify-self:center;max-width:100%;display:flex;flex-wrap:wrap;justify-content:center;gap:1px .4em;
background:var(--glass);border-radius:.3em;padding:1px 2px;color:var(--text);font-size:max(.82em,12px);line-height:1.2;text-align:center}
.dr-skill-tags[aria-hidden="true"]{visibility:hidden}
.dr-skill-chip{max-width:100%;overflow:hidden;text-overflow:ellipsis}
@media(max-width:560px){.dr-actionbar{width:min(36em,98vw);column-gap:1px}.dr:lang(en) .dr-skill-tags{font-size:max(.8em,11px);padding-inline:0}}
.dr-slot{--s:min(3.5em,10.2vw);position:relative;width:var(--s);height:var(--s);border-radius:.5em;display:grid;place-items:center;
background:radial-gradient(circle at 50% 35%,rgba(var(--role-rgb),.28),rgba(6,7,11,.88) 72%);border:1px solid rgba(var(--role-rgb),.55);box-shadow:0 .2em .6em rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.08);overflow:visible}
.dr-slot-icon{font-size:1.35em;line-height:1;transition:filter .1s,opacity .1s}
.dr-actionbar .h-tile{position:relative;width:100%;height:100%;display:grid;place-items:center}
.dr-slot-sweep{position:absolute;inset:0;border-radius:inherit;background:conic-gradient(transparent var(--sweep,100%),rgba(4,5,8,.78) 0)}
.dr-slot-cdtext{position:absolute;inset:0;display:grid;place-items:center;font-size:1em;font-weight:800;text-shadow:0 1px 3px #000,0 0 4px #000}
.dr-slot-key{position:absolute;top:-.55em;left:50%;transform:translateX(-50%);font-size:.58em;font-weight:800;padding:.05em .35em;border-radius:.3em;background:#0b0c12;border:1px solid var(--line2);white-space:nowrap}
.dr-slot-charges{position:absolute;bottom:.08em;right:.25em;font-size:.68em;font-weight:800;color:var(--gold2);text-shadow:0 1px 2px #000}
.dr-slot-pips{position:absolute;bottom:-.5em;left:50%;transform:translateX(-50%);display:flex;gap:.2em}
.dr-slot-pips i{width:.42em;height:.42em;border-radius:50%;background:rgba(255,255,255,.22);border:1px solid rgba(0,0,0,.6)}
.dr-slot-pips i.on{background:var(--role)}
.dr-slot-pips i.next{background:var(--gold2);box-shadow:0 0 .5em var(--gold2)}
.dr-slot-ult{border-color:rgba(255,217,143,.85);box-shadow:0 0 .8em rgba(255,217,143,.25),0 .2em .6em rgba(0,0,0,.5)}
.dr-slot-dodge{--s:min(3em,10vw);margin-top:calc(min(3.5em,10.2vw) - var(--s))}
.dr-slot.is-cooling .dr-slot-icon{filter:grayscale(.85) brightness(.7)}
.dr-slot.is-poor{border-color:rgba(90,168,255,.6)}
.dr-slot.is-poor .dr-slot-icon{filter:grayscale(.6) brightness(.6) sepia(.2) hue-rotate(180deg)}
.dr-slot.is-locked{border-color:var(--danger)}
.dr-slot.is-locked .dr-slot-cdtext{color:#ff9b80}
.dr-slot.is-cc .dr-slot-icon{opacity:.35}
.dr-slot.is-pressed .dr-slot-key{box-shadow:0 0 0 2px #96d6cb;background:#183334}
.dr:not(.is-calm) .dr-slot.is-pressed .dr-slot-icon{transform:translateY(1px) scale(.88)}
.dr-slot.is-active{border-color:var(--gold2);box-shadow:0 0 0 1px var(--gold2),0 0 1em rgba(255,217,143,.45)}
.dr-slot.is-flow-next{box-shadow:inset 0 -3px #96d6cb}.dr-slot.is-ready-cue{outline:2px solid #fff7c9}.dr-slot-ult.is-ready-cue{outline:4px double #ffe7a0}.dr-slot.is-opportunity{border:2px dashed #ffe7a0}.dr-slot.is-empty{opacity:.35}
.dr-cast{width:min(18em,70vw)}
.dr-cast-bar{height:1.15em;border:1px solid rgba(255,255,255,.2);background:rgba(8,9,14,.8)}
.dr-cast-fill{background:linear-gradient(180deg,#ffcf7a,#e0892b)}
.dr-cast-name,.dr-cast-time{position:absolute;top:50%;transform:translateY(-50%);font-size:.7em;font-weight:700;text-shadow:0 1px 2px #000}
.dr-cast-name{left:.6em;right:5.5em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-cast-time{right:.6em}
.dr-cast-verb{width:1em;height:1em;position:absolute;left:.2em;top:0;color:#fff7c9;filter:drop-shadow(0 1px 1px #16161a)}.dr-boss-cast .dr-cast-name,.dr-target-cast .dr-cast-name{padding-left:1.5em}.dr-cast-tag{display:none}
.dr-player-cast .dr-cast-fill{background:linear-gradient(180deg,color-mix(in srgb,var(--role) 70%,#fff),var(--role))}
.dr-cast.is-channel .dr-cast-fill{filter:hue-rotate(-12deg) saturate(1.2)}
.dr-cast.is-kick .dr-cast-bar{border-color:var(--kick);box-shadow:0 0 0 1px rgba(79,224,255,.5),0 0 1em rgba(79,224,255,.35)}
.dr-cast.is-kick .dr-cast-fill{background:linear-gradient(180deg,#a6f2ff,#1fb6d8)}
.dr-cast.is-kick .dr-cast-tag{display:block;position:absolute;right:3.4em;top:50%;transform:translateY(-50%);font-size:.58em;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#001a22;background:var(--kick);padding:.05em .4em;border-radius:.2em;animation:none}
.dr-cast.is-broken .dr-cast-fill{background:linear-gradient(180deg,#8a8a8a,#555)}
.dr-cast.is-broken .dr-cast-name{color:#ffb4a2}

/* party */
.dr-party{display:flex;flex-direction:column;gap:.35em}
.dr-pf{display:flex;gap:.45em;align-items:center;padding:.3em .4em;border-radius:.45em;background:rgba(8,9,14,.62);border:1px solid var(--line);border-left:3px solid var(--role)}
.dr-pf.is-you{border-color:rgba(255,217,143,.35);border-left-color:var(--role)}
.dr-pf-role{display:grid;place-items:center;width:1.7em;height:1.7em;border-radius:.35em;background:rgba(var(--role-rgb),.25);font-size:.9em;flex:none}
.dr-pf-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:.15em}
.dr-pf-top{display:flex;justify-content:space-between;gap:.4em;font-size:.74em;font-weight:700}
.dr-pf-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--role)}
.dr-pf-state{color:var(--muted)}
.dr-pf-hp{height:.62em}
.dr-pf .dr-statuses{justify-content:flex-start;font-size:.7em}
.dr-pf .dr-st{width:1.6em;height:1.6em}
.dr-pf.is-low .dr-hp-fill{background:linear-gradient(180deg,#ffb06a,#d2582a)}
.dr-pf.is-down{opacity:.75;filter:grayscale(.8)}
.dr-pf.is-down .dr-pf-state{color:#ff8f78}

/* boss + target */
.dr-boss{width:100%;padding:.4em .6em .5em;border-radius:.55em;background:linear-gradient(180deg,rgba(40,8,8,.72),rgba(8,9,14,.7));border:1px solid rgba(255,90,54,.35);box-shadow:0 .4em 1.6em rgba(0,0,0,.5);display:flex;flex-direction:column;gap:.3em}
.dr-boss-head{display:flex;justify-content:space-between;align-items:flex-end;gap:.6em}
.dr-boss-names{display:flex;flex-direction:column;min-width:0;line-height:1.1}
.dr-boss-title{font-size:.62em;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#ff9b80}
.dr-boss-title:empty{display:none}
.dr-boss-name{font:700 1.15em/1.1 var(--font-display);color:#fff0dc;text-shadow:0 0 .8em rgba(255,90,54,.4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-boss-right{display:flex;align-items:center;gap:.5em;flex:none}
.dr-boss-phase{font-size:.72em;font-weight:700;color:var(--muted);letter-spacing:.04em}
.dr-boss-pips{display:flex;gap:.25em}
.dr-boss-pips i{width:.6em;height:.6em;transform:rotate(45deg);background:rgba(255,255,255,.15);border:1px solid rgba(255,155,128,.6)}
.dr-boss-pips i.on{background:#ff7a5c;box-shadow:0 0 .4em rgba(255,90,54,.7)}
.dr-boss-hp{height:1.35em}
.dr-boss-hp .dr-hp-fill{background:linear-gradient(180deg,#ff7a4f,#c4301e 55%,#8e1d12)}
.dr-boss-sub{display:flex;align-items:center;gap:.6em;min-height:1em}
.dr-stagger-wrap{display:none;align-items:center;gap:.4em;flex:1;font-size:.7em;color:var(--muted);font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.dr-boss.has-poise .dr-stagger-wrap{display:flex}
.dr-stagger{flex:1;height:.42em}
.dr-stagger-fill{background:linear-gradient(90deg,#c9a24a,#ffe08a)}
.dr-boss-chip{font-size:.62em;font-weight:900;letter-spacing:.14em;text-transform:uppercase;padding:.15em .5em;border-radius:.25em;white-space:nowrap}
.dr-boss-chip.is-enrage{background:var(--danger);color:#1b0500;animation:dr-blink 1s steps(2,jump-none) infinite}
.dr-boss-chip.is-broken{background:var(--gold2);color:#1d1408}
.dr-boss.is-broken{border-color:var(--gold2);box-shadow:0 0 1.4em rgba(255,217,143,.35)}
.dr-boss .dr-cast{width:100%}
.dr-boss-cast .dr-cast-bar{height:1.3em}
.dr-boss-cast .dr-cast-name{font-size:.8em}
.dr-target{width:min(22em,100%);padding:.35em .5em;border-radius:.5em;background:rgba(8,9,14,.68);border:1px solid var(--line);display:flex;flex-direction:column;gap:.25em}
.dr-target[data-tier="elite"],.dr-target[data-tier="miniboss"]{border-color:rgba(255,179,64,.55)}
.dr-target-head{display:flex;justify-content:space-between;gap:.5em;font-size:.82em;font-weight:700}
.dr-target-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ffd7c8}
.dr-target-tier{font-size:.78em;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.dr-target[data-tier="elite"] .dr-target-tier{color:var(--warn)}
.dr-target-hp{height:1em}
.dr-hp.is-bared .dr-hp-main .dr-hp-fill{background:linear-gradient(180deg,#ffd880,#b06829)}
.dr-target-hp .dr-hp-fill{background:linear-gradient(180deg,#ff8a64,#c2412a)}
.dr-target .dr-statuses{justify-content:flex-start;font-size:.78em}
.dr-target .dr-cast{width:100%}

/* run panel */
.dr-run{padding:.55em .7em;border-radius:.55em;background:rgba(8,9,14,.66);border:1px solid var(--line);display:flex;flex-direction:column;gap:.35em;pointer-events:none}
.dr-clock-wrap{position:relative;display:flex;align-items:baseline;gap:.5em}
.dr-clock{font:700 2.1em/1 var(--font-display);letter-spacing:.02em;color:var(--text);text-shadow:0 0 .6em rgba(0,0,0,.8)}
.dr-run[data-tier="3"] .dr-clock{color:var(--gold2)}
.dr-run[data-tier="2"] .dr-clock{color:#f3e2b4}
.dr-run[data-tier="0"] .dr-clock{color:#ff7a5c}
.dr-run.is-urgent .dr-clock{animation:dr-throb 1s ease-in-out infinite}
.dr-penalty{position:absolute;right:0;top:0;font-weight:900;color:var(--danger);text-shadow:0 0 .6em rgba(255,90,54,.7),0 1px 2px #000;opacity:0}
.dr-tier-row{display:flex;align-items:center;gap:.5em;font-size:.76em}
.dr-tier{font-weight:900;padding:.05em .45em;border-radius:.25em;background:rgba(255,255,255,.12)}
.dr-run[data-tier="3"] .dr-tier{background:var(--gold2);color:#1d1408}
.dr-run[data-tier="2"] .dr-tier{background:#e9d6a6;color:#1d1408}
.dr-run[data-tier="1"] .dr-tier{background:#d8d2c5;color:#15161c}
.dr-run[data-tier="0"] .dr-tier{background:var(--danger);color:#1b0500}
.dr-tier-note{color:var(--muted)}
.dr-timebar{height:.36em;overflow:visible}
.dr-timebar-fill{background:linear-gradient(90deg,#d8d2c5,var(--gold2))}
.dr-mark{position:absolute;top:-.15em;bottom:-.15em;width:2px;background:rgba(0,0,0,.8);box-shadow:0 0 0 1px rgba(255,217,143,.5)}
.dr-mark.m40{left:40%}.dr-mark.m20{left:20%}
.dr-run-row{display:flex;align-items:center;gap:.5em;font-size:.76em}
.dr-run-row small{width:4.4em;color:var(--muted);font-size:.9em;letter-spacing:.06em;text-transform:uppercase}
.dr-run[data-mode="party"] .dr-run-row small{min-width:max-content}
.dr-deaths{display:flex;gap:.22em;flex:1;flex-wrap:wrap}
.dr-deaths i{width:.62em;height:.62em;transform:rotate(45deg);border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06)}
.dr-deaths i.on{background:var(--danger);border-color:#ffb4a2}
.dr-run.is-deathwarn .dr-death-text{color:var(--danger);font-weight:800}
.dr-forces{flex:1;height:.55em}
.dr-forces-fill{background:linear-gradient(90deg,#8d6cff,#c79bff)}
.dr-forces-row.is-done .dr-forces-fill{background:linear-gradient(90deg,#e6b45a,#ffd98f)}
.dr-forces-text{min-width:3.2em;text-align:right;font-weight:700}
.dr-run-affixes{display:flex;gap:.3em;flex-wrap:wrap}
.dr-run-affix{pointer-events:auto;display:grid;place-items:center;width:1.7em;height:1.7em;border-radius:.35em;background:rgba(255,90,54,.12);border:1px solid rgba(255,90,54,.45);font-size:.9em}
.dr-run-room{display:flex;justify-content:space-between;gap:.5em;font-size:.76em;font-weight:700;color:var(--gold)}
.dr-zone{font-size:.62em;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:-.15em}
.dr-wave{color:#ff9b80}
.dr-task{display:grid;gap:.24em;padding:.38em .5em;border-inline-start:3px solid #d8f27a;background:rgba(6,12,10,.78);line-height:1.25}
.dr-task-title{font-size:max(13px,.9em);color:#e3f5a5}.dr-task-title::before{content:"◇ ";color:#d8f27a}
.dr-objective{font-size:max(12px,.86em);color:#fff8e9}
.dr-task-meter{height:.38em}.dr-task-fill{height:100%;transform-origin:left;background:#d8f27a}
.dr-task-read{color:#e3f5a5;font-weight:600;font-size:max(11px,.78em);font-variant-numeric:tabular-nums}
.dr-interact-prompt:not(:empty){font-size:max(14px,1em);max-width:100%;padding:.24em .76em;border:1px solid #d8f27a;border-radius:.35em;background:rgba(10,18,12,.94);color:#ecffae;font-weight:750;text-align:center;line-height:1.25}
.dr-interact-prompt:empty{display:none}
.dr-toasts{display:flex;flex-direction:column;align-items:flex-end;gap:.3em}
.dr-toast{padding:.3em .7em;border-radius:.4em;background:rgba(8,9,14,.78);border:1px solid var(--line);font-size:.8em;font-weight:600}
.dr-toast.is-good{border-color:rgba(95,214,180,.55);color:#bff3e3}
.dr-toast.is-bad{border-color:rgba(255,90,54,.55);color:#ffcbbd}

/* banners & callouts */
.dr-banner-layer{position:absolute;top:max(21%,calc(var(--top-stack,0px) + 1em));left:50%;transform:translateX(-50%);width:min(46em,92vw);display:flex;flex-direction:column;align-items:center;gap:.4em;text-align:center}
.dr-banner{padding:.45em 1.6em;background:linear-gradient(90deg,transparent,rgba(8,9,14,.82) 18%,rgba(8,9,14,.82) 82%,transparent);border-top:1px solid var(--line2);border-bottom:1px solid var(--line2)}
.dr-banner-text{font:700 1.35em/1.2 var(--font-display);letter-spacing:.03em;text-shadow:0 2px 6px #000}
.dr-banner-sub{font-size:.8em;color:var(--muted)}
.dr-banner[data-style="warning"] .dr-banner-text{color:var(--warn)}
.dr-banner[data-style="danger"]{border-color:rgba(255,90,54,.6)}
.dr-banner[data-style="danger"] .dr-banner-text{color:#ff7a5c}
.dr-banner[data-style="success"] .dr-banner-text{color:#9ff0d8}
.dr-banner[data-style="boss"] .dr-banner-text{color:var(--gold2)}
.dr-bosscard{display:flex;flex-direction:column;align-items:center;gap:.1em;padding:.5em 2.4em;background:radial-gradient(60% 100% at 50% 50%,rgba(8,9,14,.85),transparent)}
.dr-card-kicker{display:flex;align-items:center;gap:.8em;font-size:.78em;font-weight:900;letter-spacing:.4em;text-transform:uppercase;color:#ff7a5c}
.dr-card-kicker::before,.dr-card-kicker::after{content:"";width:3.5em;height:1px;background:linear-gradient(90deg,transparent,#ff7a5c)}
.dr-card-kicker::after{transform:scaleX(-1)}
.dr-card-name{font:700 2.5em/1.05 var(--font-display);color:#fff0dc;text-shadow:0 0 .6em rgba(255,90,54,.55),0 3px 8px #000}
.dr-card-sub{font-style:italic;color:#ffcbbd}
.dr-bosscard[data-style="phase"] .dr-card-kicker{color:var(--gold2)}
.dr-bosscard[data-style="phase"] .dr-card-kicker::before,.dr-bosscard[data-style="phase"] .dr-card-kicker::after{background:linear-gradient(90deg,transparent,var(--gold2))}
.dr-bosscard[data-style="phase"] .dr-card-name{font-size:1.8em}
.dr-callouts{position:absolute;top:max(36%,calc(var(--top-stack,0px) + 9em));left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:.2em}
.dr-callout{font:900 1.35em/1 var(--font-ui);font-style:italic;letter-spacing:.08em;text-transform:uppercase;text-shadow:0 2px 6px #000,0 0 1em currentColor;display:flex;flex-direction:column;align-items:center}
.dr-callout small{font-size:.5em;letter-spacing:.2em;opacity:.85}
.dr-callout.is-combo{color:#ffb84d}
.dr-callout.is-dodge{color:#8ff5dc}
.dr-callout.is-kick{color:var(--kick)}
.dr-callout.is-bad{color:#ff7a5c}

/* overlays */
.dr-vignette{position:absolute;inset:0;opacity:0;background:linear-gradient(90deg,#780000bf,transparent 12%,transparent 88%,#780000bf),linear-gradient(0deg,#780000bf,transparent 12%,transparent 88%,#780000bf)}
.dr-vignette::after{content:"";position:absolute;inset:0;opacity:0;background:inherit}
.dr-vignette.is-low::after{animation:dr-lowhp 1.1s ease-in-out infinite}
.dr-reticle{position:absolute;left:50%;top:50%;width:1.6em;height:1.6em;transform:translate(-50%,-50%);transition:transform .12s,width .12s,height .12s}
.dr-reticle i{position:absolute;background:rgba(255,255,255,.85);box-shadow:0 0 2px #000}
.dr-reticle i:nth-child(1){left:50%;top:0;width:2px;height:28%;transform:translateX(-50%)}
.dr-reticle i:nth-child(2){left:50%;bottom:0;width:2px;height:28%;transform:translateX(-50%)}
.dr-reticle i:nth-child(3){top:50%;left:0;height:2px;width:28%;transform:translateY(-50%)}
.dr-reticle i:nth-child(4){top:50%;right:0;height:2px;width:28%;transform:translateY(-50%)}
.dr-reticle b{position:absolute;left:50%;top:50%;width:3px;height:3px;border-radius:50%;background:#fff;transform:translate(-50%,-50%)}
.dr-reticle.is-locked{width:1.15em;height:1.15em}
.dr-reticle.is-locked i,.dr-reticle.is-locked b{background:var(--gold2);box-shadow:0 0 4px rgba(255,217,143,.9)}
.dr-reticle.is-far i{background:rgba(255,179,64,.7)}
.dr-reticle.is-ally i,.dr-reticle.is-ally b{background:var(--good)}
.dr-obj{position:absolute;left:0;top:0;width:0;height:0}
.dr-obj-icon{position:absolute;left:-.36em;top:-.36em;width:.72em;height:.72em;transform:rotate(45deg);background:#d8f27a;border:1.5px solid #26351e;box-shadow:0 1px 3px #0009}
.dr-obj.is-edge .dr-obj-icon{transform:rotate(var(--rot,0rad));background:none;border:0;box-shadow:none;width:0;height:0;left:-.55em;top:-.72em;border-left:.55em solid transparent;border-right:.55em solid transparent;border-bottom:1em solid #d8f27a;filter:drop-shadow(0 1px 2px #162012);transform-origin:50% 70%}
.dr-obj-dist{position:absolute;top:.8em;left:0;transform:translateX(-50%);width:max-content;max-width:min(180px,43vw);padding:.15em .45em;border-radius:.28em;background:rgba(10,18,12,.9);color:#edffb3;font-size:max(.78em,12px);font-weight:700;line-height:1.15;text-align:center;overflow-wrap:anywhere}
.dr-obj.is-task .dr-obj-dist{border:1px solid #bfda77;background:#142218;color:#f3ffce;font-size:max(.85em,13px);padding:.25em .55em}
.dr-obj.is-task:not(.is-edge) .dr-obj-icon{outline:1px solid #f4ffc9;outline-offset:2px}
.dr-downed{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em;background:radial-gradient(ellipse at center,rgba(10,10,14,.15),rgba(10,10,14,.7));backdrop-filter:grayscale(.85) brightness(.85)}
.dr-down-title{font:700 2.2em/1 var(--font-display);color:#ffcbbd;text-shadow:0 2px 8px #000;letter-spacing:.04em}
.dr-down-sub{font-weight:600;color:var(--text);text-shadow:0 1px 4px #000}
.dr-wipe{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em;background:radial-gradient(ellipse at center,rgba(60,0,0,.45),rgba(10,0,0,.85))}
.dr-wipe-title{font:700 2.6em/1 var(--font-display);letter-spacing:.08em;text-transform:uppercase;color:#ff7a5c;text-shadow:0 0 1em rgba(255,60,30,.6)}
.dr-wipe-sub{color:#ffcbbd;font-weight:600}
.dr.is-menu .dr-reticle,.dr.is-menu .dr-callouts{display:none}

@keyframes dr-breathe{from{opacity:.55}to{opacity:1}}
@keyframes dr-glow{0%,100%{box-shadow:0 .3em 1.2em rgba(230,160,60,.28)}50%{box-shadow:0 .3em 2.2em rgba(255,200,110,.6)}}
@keyframes dr-blink{50%{opacity:.35}}
@keyframes dr-throb{50%{transform:scale(1.06);color:#ff9b80}}
@keyframes dr-lowhp{0%,100%{opacity:0}50%{opacity:1}}

/* responsive */
/* progression nudges (hub Play tab, results) */
.dr-nudges,.dr-next-steps{display:flex;flex-wrap:wrap;gap:.5em;margin-top:.8em}
.dr-next-steps[hidden]{display:none}
.dr-nudge{appearance:none;cursor:pointer;display:flex;align-items:center;gap:.6em;padding:.55em .9em;border-radius:.55em;text-align:left;
background:linear-gradient(90deg,rgba(var(--role-rgb,230,180,90),.22),rgba(0,0,0,.25));border:1px solid rgba(var(--role-rgb,230,180,90),.65);font-size:.9em}
.dr-nudge b{color:var(--role,var(--gold2))}
.dr-nudge:hover,.dr-nudge:focus-visible{border-color:var(--gold2);background:linear-gradient(90deg,rgba(var(--role-rgb,230,180,90),.34),rgba(0,0,0,.25))}
.dr-nudge.is-loot{--role:var(--gold2);--role-rgb:230,180,90}
.dr-nudge-icon{display:inline-grid;place-items:center;width:1.7em;height:1.7em;border-radius:50%;background:rgba(0,0,0,.35);color:var(--role,var(--gold2));font-weight:800;flex:none}
.dr:not(.is-calm) .dr-nudge-icon{animation:dr-nudge-glow 2.4s ease-in-out infinite}
@keyframes dr-nudge-glow{0%,100%{box-shadow:0 0 0 0 rgba(255,217,143,0)}50%{box-shadow:0 0 0 .3em rgba(255,217,143,.18)}}
.dr-pts-chip{margin-left:auto;padding:.05em .5em;border-radius:1em;background:var(--gold);color:#1d1408;font-size:.85em;font-weight:800;white-space:nowrap}
.dr-free-badge.is-new{background:var(--good)}
.dr-item.is-new{box-shadow:inset 0 0 .9em color-mix(in srgb,var(--rar) 22%,transparent),0 0 0 2px rgba(95,214,180,.55)}
.dr-item-new{position:absolute;top:.2em;right:.3em;font-size:.58em;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:var(--good)}
/* solo oath */
.dr-oath{margin-top:.6em;padding:.6em .8em;border-radius:.55em;border:1px solid rgba(var(--role-rgb),.55);background:linear-gradient(180deg,rgba(var(--role-rgb),.14),rgba(0,0,0,.25))}
.dr-oath b{color:var(--role);font-size:.92em}
.dr-oath p{margin:.3em 0 0;font-size:.84em;line-height:1.4;color:var(--text)}
/* autoplay tag (automated runs) */
.dr-autoplay{align-self:flex-end;padding:.25em .7em;border-radius:.35em;border:1px solid rgba(95,214,180,.6);background:rgba(8,9,14,.7);
color:var(--good);font-size:.72em;font-weight:900;letter-spacing:.25em;text-transform:uppercase}
@media (max-width:1100px){
.dr-gear-body{grid-template-columns:minmax(14em,17em) minmax(0,1fr)}
.dr-gear-body>.dr-inspector{grid-column:1/-1;position:static}
}
@media (max-width:900px){
.dr-hub{overflow:auto;display:block}
/* The hub now scrolls the Sortie; keep keyboard targets above its sticky Start button. */
.dr-hub:has(>.dr-hub-body>.dr-sortie){scroll-padding-block:.5em 7em}
.dr-hub-top{flex-wrap:wrap;gap:.4em .8em}
.dr-tabs{order:3;flex-basis:100%;justify-content:flex-start}
.dr-hub-body{overflow:visible}
.dr-play,.dr-talents-body,.dr-gear-body,.dr-res-body{grid-template-columns:minmax(0,1fr);height:auto}
.dr-play>*{overflow:visible}
.dr-inspector{position:static}
.dr-set-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"l v" "c c"}
.dr-set-row>.dr-set-label{grid-area:l}.dr-set-row>.dr-set-val{grid-area:v}.dr-set-row>input,.dr-set-row>.dr-seg,.dr-set-row>.dr-btn{grid-area:c;justify-self:stretch}
.dr-set-row>.dr-switch{justify-self:start}
.dr-tgrid{grid-template-columns:2.4em repeat(3,minmax(0,1fr));gap:.35em}
.dr-talent{grid-template-columns:1fr;justify-items:center;text-align:center;padding:.45em .3em}
.dr-talent-icon{grid-row:auto}
.dr-talent-name{font-size:.78em}
.dr-meters{font-size:.78em}
.dr-hud-top{width:min(44em,94vw);top:4.5em}
}
@media (min-width:561px) and (max-width:1100px){
.dr-hud{--combat-rail:min(12em,22vw)}
.dr-hud-left,.dr-hud-right{width:var(--combat-rail)}
.dr-hud-top{top:calc(var(--pad) * .9);left:calc(var(--pad) + var(--combat-rail) + .55em);right:calc(var(--pad) + var(--combat-rail) + .55em);width:auto;transform:none}
}
@media (max-width:560px){
.dr-title{font-size:1.3em}
.dr-tab{padding:.5em .6em}
.dr-meters th:nth-child(n+5),.dr-meters td:nth-child(n+5){display:none}
.dr-hud-left{display:none}
.dr-hud-top{top:var(--pad);bottom:auto}
.dr-hud:has(.dr-boss:not([hidden]),.dr-target:not([hidden])){display:grid;grid-template-rows:auto 1fr;padding-top:var(--pad);row-gap:.5em}
.dr-hud:has(.dr-boss:not([hidden]),.dr-target:not([hidden])) .dr-hud-top{position:static;grid-area:1/1;justify-self:center;transform:none}
.dr-hud:has(.dr-boss:not([hidden]),.dr-target:not([hidden])) .dr-hud-right{position:static;grid-area:2/1;align-self:start;justify-self:end;margin-right:var(--pad)}
.dr-banner-layer{top:28%}
.dr-callouts{top:47%}
.dr-toast:nth-child(n+3){display:none}
.dr-nudges{flex-direction:column}
.dr-hud-right{width:min(15em,48vw);font-size:.85em}
}
/* Layout for expanded labels and script-appropriate system typography. */
/* English uses the original glyph fallback (including the wallet diamond) and chip painting.
   Apply clipping to expanded/localized labels; the English source already fits these chips. */
.dr[lang="en"]{--font-ui:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.dr-tabs{min-width:0;justify-content:safe center}
.dr:not([lang="en"]) .dr-tab{flex:none}
.dr-pf-top{flex-wrap:wrap}
.dr:not([lang="en"]) .dr-pf-name{white-space:normal;overflow-wrap:anywhere}
.dr-pf-state{margin-inline-start:auto}
.dr:not([lang="en"]) :is(.dr-chip,.dr-res-chip),.dr-boss-phase,.dr-target-name{max-width:100%;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-objective,.dr-task-title,.dr-task-read{max-width:100%;overflow-wrap:anywhere}
.dr-banner,.dr-toast,.dr-bosscard,.dr-callout{max-width:min(80vw,40em);white-space:normal;overflow-wrap:anywhere}
.dr-start,.dr-start small,.dr-results button small{white-space:normal}
.dr:lang(zh){--font-display:var(--font-ui);line-break:strict;word-break:normal}
.dr:lang(zh) :is(.dr-class-tagline,.dr-title span+span,.dr-intro p,.dr-dungeon-blurb,.dr-card-sub,.dr-callout){font-style:normal}
.dr:lang(zh) :is(.dr-h2,.dr-h3,.dr-chip,.dr-start,[class*="kicker"]){letter-spacing:.04em}
.dr:lang(zh) :is(small,.dr-chip,.dr-role-kind,.dr-item-ilvl,.dr-compare-head,.dr-res-name,.dr-res-text,.dr-st-stacks,.dr-st-time,.dr-slot-key,.dr-slot-charges,.dr-cast-tag,.dr-boss-title,.dr-boss-chip,.dr-item-new){font-size:max(.66em,11px)}
.dr:lang(zh) :is(p,.dr-tip-text,.dr-kit-desc,.dr-howto li){overflow-wrap:anywhere}
@media (prefers-reduced-motion:reduce){.dr *,.dr *::before,.dr *::after{animation:none!important;transition:none!important}}
.dr.is-calm *,.dr.is-calm *::before,.dr.is-calm *::after{animation:none!important;transition:none!important}
.dr.is-calm .dr-vignette.is-low::after{opacity:.6}
.dr-hud-tally{position:absolute;left:var(--pad);bottom:var(--pad);width:min(18em,calc((100% - 34em)/2 - 2 * var(--pad)));pointer-events:none;background:var(--glass2);border-left:2px solid var(--gold);padding:.45em .6em;display:grid;gap:.16em;font-variant-numeric:tabular-nums;min-width:0}
.dr-hud-tally[hidden],.dr-tally-row[hidden],.dr-tally-recap[hidden]{display:none}
.dr-hud-tally.is-quiet{opacity:.7}.dr-hud-tally>strong{font-size:.74em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-tally-row{position:relative;display:flex;align-items:center;justify-content:space-between;gap:.45em;min-width:0;padding:.13em .22em;font-size:.72em;isolation:isolate}
.dr-tally-meter{position:absolute!important;inset:0;height:100%!important;opacity:.28;z-index:-1}.dr-tally-meter .dr-bar-fill{background:var(--role,currentColor)}
.dr-tally-name{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.dr-tally-row>b{white-space:nowrap}.dr-tally-row.is-self{box-shadow:inset 2px 0 var(--role,currentColor)}
.dr-tally-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.dr-tally-recap{position:absolute;top:55%;left:50%;transform:translateX(-50%);width:min(36em,92%);max-height:39%;overflow:auto;background:var(--glass2);padding:.55em .8em;pointer-events:none;font-size:.85em}
.dr-tally-controls{display:flex;flex-wrap:wrap;align-items:end;gap:.6em}.dr-tally-controls>.dr-choice-field{max-width:100%}.dr-tally-table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.dr-tally-table :is(th,td){padding:.35em .5em;text-align:start;border-bottom:1px solid #8885}.dr-tally-scroll{overflow-x:auto}.dr-tally-details{display:grid;gap:.65em}
@media(max-width:1050px){.dr-hud-tally{width:min(13em,38vw);bottom:calc(var(--pad) + 9em)}}
@media(max-width:560px){.dr-hud-tally,.dr-tally-recap{display:none}}
.dr-tally-member{font:inherit;color:inherit;background:transparent;border:0;text-align:start;padding:0;cursor:pointer}.dr-tally-rate{display:block;position:relative;font-size:.74em}.dr-result-tally,.dr-result-tally>*,.dr-tally-scroll{min-width:0;max-width:100%}.dr-tally-details[hidden],.dr-tally-slip[hidden]{display:none}
/* Sprites do not participate in hit testing. Cooldown, stack and binding overlays stay above the painting. */
.dr-art{display:inline-grid;place-items:center;vertical-align:middle;flex:none;width:1.4em;height:1.4em;background-repeat:no-repeat;pointer-events:none}
.dr-slot-icon,.dr-st-icon{display:grid;place-items:center;width:100%;height:100%}
.dr-slot-icon>.dr-art,.dr-kit-icon>.dr-art,.dr-item-glyph>.dr-art,.dr-role-badge>.dr-art,.dr-talent-icon>.dr-art,.dr-st-icon>.dr-art{width:100%;height:100%}
.dr-tip-icon>.dr-art,.dr-seg-btn>.dr-art{width:24px;height:24px}
.dr-kit-icon,.dr-slot,.dr-role-badge,.dr-role-card .dr-role-badge,.dr-talent-icon,.dr-talent.is-maxed .dr-talent-icon{background:#465262}
.dr-art[data-icon^="skill."]{background-color:var(--school-tile,#515965);border-radius:14%}
.dr-item-glyph,.dr-item .dr-item-glyph{position:relative;box-sizing:border-box;border:var(--grade-width,1px) var(--grade-line,solid) var(--rar,#87939b);border-radius:var(--grade-radius,18%);background:color-mix(in srgb,var(--rar,#718092) 20%,#30383f)}
.dr-r-common{--grade-radius:18%}.dr-r-rare{--grade-radius:4%;--grade-width:2px}.dr-r-epic{--grade-radius:18% 4%;--grade-width:3px;--grade-line:double}.dr-r-mythic{--grade-radius:4% 24%;--grade-width:3px;--grade-line:double}
.is-inspecting .dr-st,.is-menu .dr-st{pointer-events:auto}
.dr-res-name .dr-art,.dr-cast-name .dr-art,.dr-tally-name .dr-art{width:1.15em;height:1.15em;margin-right:.2em}
.dr-affix-icon .dr-art,.dr-run-affix .dr-art,.dr-tip-icon .dr-art,.dr-seg-glyph .dr-art{background-color:#505864;border-radius:15%}
.dr-choice-name{display:inline-flex;align-items:center;gap:.45em}.dr-choice-name .dr-art{width:24px;height:24px}
.dr-set-row.dr-loadout-choice{grid-template-columns:max-content minmax(0,1fr);grid-template-areas:none}.dr-loadout-choice>select{min-width:0;width:100%}

/* The sprite is the action; the small marks describe its school, timing and owner. */
.dr-composed{display:inline-grid;position:relative;isolation:isolate;vertical-align:middle;width:1.5em;height:1.5em;flex:none;place-items:center}
.dr-slot-icon>.dr-composed,.dr-kit-icon>.dr-composed,.dr-role-badge>.dr-composed,.dr-talent-icon>.dr-composed{width:100%;height:100%}
.dr-tip-icon>.dr-composed,.dr-seg-btn>.dr-composed,.dr-choice-name>.dr-composed{width:24px;height:24px}
.dr-composed>.dr-art{position:absolute;inset:0;width:100%;height:100%;z-index:1;background-color:transparent}
.dr-skill-art{border-radius:13%;background:color-mix(in srgb,var(--school) 26%,#252d38)}
.dr-skill-art>.dr-art[data-icon]{inset:10% 3% 3% 10%;width:87%;height:87%;background-color:transparent;clip-path:polygon(0 25%,25% 0,100% 0,100% 100%,0 100%)}
.dr-skill-art>.dr-art:not([data-loaded]){clip-path:none}
.dr-skill-art:after,.dr-talent-art:after{content:'';position:absolute;inset:0;z-index:2;border-radius:inherit;pointer-events:none;border:1px solid var(--icon-rim);border-width:max(1px,.055em)}
.dr-skill-art[data-ultimate=true]:after,.dr-talent-art[data-capstone=true]:after{border:3px double var(--icon-rim)}
.dr-icon-mark{display:block;pointer-events:none;position:absolute}
.dr-icon-mark-school{width:32%;height:32%;left:4%;top:4%;z-index:0;color:color-mix(in srgb,var(--school) 75%,white);opacity:.83}
.dr-mods{position:absolute;right:5%;top:6%;width:21%;height:49%;display:flex;flex-direction:column;align-items:center;z-index:3;gap:1px}
.dr-icon-mark-modifier,.dr-icon-mark-role,.dr-icon-mark-pin{color:#fff4d9;background:#18202c;border-radius:25%}
.dr-icon-mark-modifier{position:static;width:100%;height:auto;aspect-ratio:1;max-height:50%;flex:none}
.dr-icon-mark-role,.dr-icon-mark-pin{right:0;bottom:0;width:38%;height:38%;z-index:3}
.dr-talent-art{--icon-rim:var(--role,#e2c992);background:#34404b}
.dr-talent-art[data-branch="0"]{border-radius:50%}.dr-talent-art[data-branch="1"]{border-radius:6%}.dr-talent-art[data-branch="2"]{border-radius:36% 6%}
.dr-talent .dr-talent-icon:has(.dr-talent-art){border:0;background:none;box-shadow:none}
.dr-talent-art:has(.dr-icon-mark-pin)>.dr-art{opacity:.58}
.dr-composed:not(:has(>.dr-art[data-loaded])) :is(.dr-icon-mark,.dr-mods){visibility:hidden}

.dr-glyph{display:inline-block;vertical-align:middle;width:1.25em;height:1.25em;min-width:14px;min-height:14px;object-fit:contain}
.dr-slot-icon{display:grid;place-items:center;width:100%;height:100%}.dr-slot-icon .dr-glyph{width:100%;height:100%}
.dr-skill-tags[data-timing]:before{position:absolute;content:'';left:10%;width:80%;height:3px;bottom:100%;background:#ffda92}.dr-skill-tags[data-timing=charge]:before{clip-path:polygon(0 100%,100% 0,100% 100%)}.dr-skill-tags[data-timing=channel]:before{background:repeating-linear-gradient(90deg,#ffda92 0 25%,transparent 25% 33%)}
.dr-player-bars.is-low .dr-player-hp{clip-path:polygon(4% 0,96% 0,100% 40%,100% 70%,96% 100%,4% 100%,0 65%,0 35%)}
.dr-res>.dr-glyph{position:absolute;z-index:2;left:.2em;top:50%;transform:translateY(-50%);width:1em;height:1em}.dr-res .dr-res-name{padding-left:1.6em}.dr-res .dr-res-name:before{content:none}.dr-res[data-direction=build]{border-left:4px solid var(--res)}.dr-res[data-direction=pool]{border-right:4px solid var(--res)}
.dr-pf-role{display:grid;position:relative;place-items:center}.dr-pf.is-down .dr-pf-role{filter:grayscale(1);transform:rotate(15deg)}.dr-seat-pips,.dr-st-stacks{display:flex;align-items:center;gap:2px;position:absolute;bottom:0;left:50%;top:auto;right:auto;transform:translateX(-50%);background:none}.dr-seat-pips i,.dr-st-stacks i{width:3px;height:3px;background:#fff2ce;border-radius:50%}
.dr-cast .dr-cast-bar{border:2px solid #748096}.dr-cast.is-kick .dr-cast-bar{border-right:0}.dr-cast:not(.is-kick) .dr-cast-fill{background:#6c7182}.dr-cast .dr-cast-cue{position:absolute;left:2px;top:50%;transform:translateY(-50%)}.dr-cast .dr-cast-name{padding-left:1.8em}.dr-cast .dr-cast-tag,.dr-cast.is-kick .dr-cast-tag{display:block;position:absolute;top:50%;right:.3em;transform:translateY(-50%);background:none;animation:none;font-size:1em;padding:0}.dr-cast-time{right:2em}.dr-cast.is-broken .dr-cast-fill{background:repeating-linear-gradient(65deg,#606774 0 28%,transparent 28% 34%)}
.dr-st{border-radius:30%;border-color:#5fd6b4}.dr-st.is-debuff{border-radius:0;clip-path:polygon(22% 0,78% 0,100% 22%,100% 78%,78% 100%,22% 100%,0 78%,0 22%);background:#542a2a;border-color:#ff8068}.dr-st.is-primer{background:linear-gradient(45deg,#542a2a 0 72%,#ffb340 72%)}.dr-st.has-ring:before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(#c8d4d7 var(--remaining),transparent 0);mask:radial-gradient(circle,transparent 52%,black 55% 71%,transparent 73%);pointer-events:none}.dr-st.is-ending:before{background:conic-gradient(white var(--remaining),transparent 0)}.dr-st .dr-glyph{width:72%;height:72%}.dr-st-icon{display:grid;place-items:center;width:100%;height:100%}.dr-st.is-dispellable:after{content:'';position:absolute;bottom:4px;inset-inline:20%;border-bottom:2px dotted white}
.dr-boss-phase{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}.dr-boss.is-broken .dr-boss-hp:after{content:'';position:absolute;inset:0;background:linear-gradient(112deg,transparent 32%,#ffe7a0 32% 33%,transparent 33% 57%,#ffe7a0 57% 58%,transparent 58%)}.dr-stagger:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 9.5%,#302d33 9.5% 10%)}
.dr-r-white{--rar:#d9d6cc}.dr-r-green{--rar:#4cc46b}.dr-r-blue{--rar:#4f9dff}.dr-r-purple{--rar:#b35cff}.dr-r-yellow{--rar:#eee35a}.dr-r-orange{--rar:#ff8a2f}.dr-r-gold{--rar:#ffe9a8}.dr-item-glyph{position:relative;border:1px solid var(--rar);border-radius:0}.dr-item-glyph .dr-glyph{width:100%;height:100%}.dr-r-blue .dr-item-glyph,.dr-r-purple .dr-item-glyph{border:3px double var(--rar)}.dr-r-purple .dr-item-glyph{clip-path:polygon(12% 0,100% 0,100% 88%,88% 100%,0 100%,0 12%)}.dr-r-yellow .dr-item-glyph{border:4px double var(--rar);outline:1px solid var(--rar);outline-offset:1px;background:radial-gradient(circle at 4px 4px,var(--rar) 2px,transparent 3px) 0 0/86% 86%}.dr-r-orange .dr-item-glyph{clip-path:polygon(0 0,36% 0,42% 10%,58% 10%,64% 0,100% 0,100% 100%,0 100%)}.dr-r-gold .dr-item-glyph{border:4px solid;border-image:linear-gradient(115deg,#c98a1c,#ffe9a8,#c98a1c) 1}
.dr-phase-ticks{position:absolute;inset:0;pointer-events:none}.dr-phase-ticks i{position:absolute;inset-block:0;width:3px;background:#2d2027;box-shadow:1px 0 #ffe7a091}.dr-eq-slots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.dr-item-glyph{flex-shrink:0}.dr-eq-text{min-width:0}.dr-eq-text b{overflow-wrap:anywhere}
.dr-property{display:flex;gap:.4em;align-items:center;border-left:3px solid transparent;padding-left:.4em}.dr-property.secondary{border-left-color:#92c6c6}.dr-property.advanced{border-left:4px double #d3ad72}.dr-property.at-cap{opacity:.65}.dr-stat-group{grid-column:1/-1;font-weight:700;border-top:1px solid var(--line);padding-top:.45em}.dr-heritage{margin-left:.5em;color:var(--muted)}.dr-loot-text .dr-item-name{visibility:hidden}.dr-loot-card:is(:hover,:focus-within) .dr-item-name{visibility:visible}
.dr-player-bars{position:relative}.dr-loose{position:absolute;bottom:100%;right:0;color:#ff9a76;background:#201922}.dr-threat i{display:inline-block;width:.45em;height:.65em;border:1px solid #c08273;transform:skew(-15deg)}.dr-threat i.on{background:#ff7954}.dr-boss.is-immune{outline:3px double #858798}
.dr-edge-threats{position:absolute;inset:0;pointer-events:none;overflow:hidden}.dr-edge-threats i{position:absolute;inset:0 auto auto 0;width:18px;height:14px;background:#ff7654;clip-path:polygon(50% 0,100% 65%,100% 100%,50% 50%,0 100%,0 65%)}.dr-edge-threats i[data-tier=boss],.dr-edge-threats i[data-tier=elite]{background:#ffc565}
.dr-cast .dr-cast-name{font-weight:400}.dr-cast.is-kick.can-reach .dr-cast-name{font-weight:750}.dr:not(.is-calm) .dr-cast.is-kick .dr-cast-cue{animation:dr-cast-start .4s ease-out 1}@keyframes dr-cast-start{from{filter:brightness(1.5)}to{filter:none}}
.dr-set-detail,.dr-special-detail{display:grid;gap:.35em;padding:.6em;border-left:3px solid var(--rar)}.dr-set-detail .is-inert{opacity:.55}.dr-set-detail .active{color:#9ff4a6}.dr-special-detail article>small{display:inline-flex;align-items:center;gap:.25em;margin-right:.6em}.dr-set-pips{display:flex;gap:3px}.dr-set-pips i{height:6px;width:14px;border:1px solid #4cc46b;border-radius:4px}.dr-set-pips .on{background:#4cc46b}
` + ASTRA_CSS + String.raw`
.dr{--rad:.24em;--font-display:"Palatino Linotype","Songti SC","STSong","FangSong",Georgia,serif;--realm:#d7ad65}
.dr[data-realm="dg.emberfall"]{--realm:#edaa73}.dr[data-realm="dg.reliquary"]{--realm:#83c7c3}
.dr[data-realm="dg.moonwake"]{--realm:#b5c9e3}.dr[data-realm="dg.steppe"]{--realm:#d9bd76}
.dr[data-realm="dg.tallowgate"]{--realm:#efa56a}.dr[data-realm="dg.crags"]{--realm:#b3c7a6}
.dr .dr-hub-top{border-bottom:1px solid #b49b6c65}
.dr .dr-panel{border-color:#b5a68738;background-color:#10151c}
.dr .dr-route-matte{border-radius:0;mask-image:linear-gradient(black 76%,transparent)}
.dr .dr-dungeon-meta{font-variant-numeric:tabular-nums}
.dr[data-realm] .dr-h2,.dr[data-realm] .dr-h3{color:var(--realm)}
.dr .dr-kbd{border-radius:2px;color:#eee6d4;box-shadow:0 1px 0 #000}
` + SORTIE_CSS + SKILL_CSS;
