/** Art is decorative; labels, focus rings, timers, role marks and item counts stay live. */
export const ASTRA_CSS = `
.dr-illustration{display:block;max-width:100%;pointer-events:none;user-select:none}
.dr-illustration[hidden]{display:none}
.dr [data-astra-plate]{background-color:#141b23;background-image:linear-gradient(#11172255,#11172255),var(--astra-plate);background-position:center;background-size:100% 100%;background-repeat:no-repeat}
.dr .dr-hub-bg[data-astra-plate]{background-image:linear-gradient(#080a0fba,#080a0fd4),var(--astra-plate)}
.dr .dr-hub-top[data-astra-plate]{background-image:linear-gradient(#090d13b8,#090d13ab),var(--astra-plate);background-size:100% 100%}
.dr .dr-roles[data-astra-plate]{padding:.72em;border:1px solid var(--line);border-radius:var(--rad)}
.dr .dr-role-card{background-color:#141a23}.dr .dr-role-card.is-on{background-color:#232c37}
.dr-role-card .dr-role-badge{overflow:hidden;border-radius:.25em}.dr-role-badge>.dr-illustration{width:100%;height:100%;object-fit:cover}
.dr-sortie{grid-template-areas:"roles hero setup" "roles preset setup";grid-template-rows:auto minmax(0,1fr)}
.dr-sortie>.dr-roles{grid-area:roles}.dr-sortie>.dr-hero-card{grid-area:hero}.dr-sortie>.dr-preset{grid-area:preset}.dr-sortie>.dr-setup{grid-area:setup}
.dr-hero-card,.dr-signature-card{margin:0;border:1px solid var(--line2);border-radius:.4em;overflow:hidden}
.dr-hero-card{display:grid;grid-template-columns:min(30%,9em) minmax(0,1fr) min(26%,8em);align-items:center;min-height:7em;flex:none}
.dr-hero-model{display:block;width:100%;height:clamp(7em,18vh,11em);object-fit:contain}
.dr-hero-portrait{width:100%;height:clamp(7em,19vh,12em);object-fit:cover;object-position:50% 26%;border-inline-end:1px solid var(--line2)}
.dr-hero-card figcaption{padding:.7em;display:grid;gap:.2em;overflow-wrap:anywhere;color:#f7f1e5;background:#141b23eb}
.dr-hero-card b{font:700 1.35em/1.1 var(--font-display)}
.dr-hero-card small,.dr-signature-card small{color:var(--gold2);font-weight:700;font-size:.75em;letter-spacing:.06em}
.dr-class-portrait{width:3.8em;height:4.75em;object-fit:cover;border:1px solid var(--line2);border-radius:.25em;flex:none}
.dr-signature-card{display:flex;align-items:center;gap:.75em;flex:none;background:#101620}
.dr-signature-card img{width:44%;max-height:9em;object-fit:contain;background:#11141a}.dr-signature-card figcaption{display:grid;padding:.5em;gap:.15em}
.dr-route-matte{width:100%;height:clamp(3.5em,8.5vh,6.5em);object-fit:cover;border-radius:.15em;margin-bottom:.2em}
.dr .dr-companions[data-astra-plate]{padding:.7em;border:1px solid var(--line);border-radius:var(--rad)}
.dr-loading-vignette{width:100%;height:clamp(5em,24vh,15em);object-fit:cover;object-position:center 49%;border-radius:.3em;border:1px solid var(--line)}
.dr-folio-leaf{background:#151b24;border:1px solid var(--line2);border-radius:.35em;padding:1em;margin-block:.8em;max-width:68em}
.dr-folio-leaf.has-art{display:grid;grid-template-columns:clamp(10em,22vw,20em) minmax(0,1fr);align-items:center;gap:1.3em;padding:.55em 1em .55em .55em}
.dr-leaf-picture{margin:0;background:#0e121a;border:1px solid var(--line);border-radius:.2em;overflow:hidden}
.dr-folio-portrait{width:100%;height:clamp(12em,28vh,20em);object-fit:contain}
.dr-leaf-copy{min-width:0}.dr-leaf-copy h3{font:700 1.55em/1.15 var(--font-display);color:#ffe4a7;margin:.25em 0}
.dr-leaf-copy p{margin:.45em 0}.dr-leaf-location{color:#dfc994;font-size:.86em}.dr-leaf-counts{display:flex;gap:.45em;flex-wrap:wrap}
.dr-leaf-counts span{background:#222d39;border:1px solid #495667;border-radius:.2em;padding:.22em .55em;color:#f1ecdf;font-variant-numeric:tabular-nums}
.dr-member-portrait,.dr-foe-medallion img{width:2.3em;height:2.3em;object-fit:cover;object-position:50% 25%;border:1px solid var(--line2);border-radius:.25em;flex:none}
.dr-foe-medallion{flex:none;align-self:center}.dr-boss-names{flex:1}
.dr .dr-grade-surround[data-astra-plate]{border:0;outline:0;clip-path:none;background-image:var(--astra-plate);background-size:100% 100%;border-image:none}
.dr .dr-item-detail-head>.dr-grade-surround{padding:.16em}.dr-grade-surround>.dr-composed,.dr-grade-surround>.dr-art,.dr-grade-surround>.dr-glyph{max-width:74%;max-height:74%}
.dr .dr-res-head[data-astra-plate]{border:1px solid var(--line);padding:.7em 12%;border-radius:.35em}
.dr-intro{display:flex;flex-flow:column;align-items:center;justify-content:flex-start}.dr-intro-card{margin-block:auto;flex:none}
@media(max-width:900px){.dr-sortie{grid-template-areas:"hero" "roles" "preset" "setup";grid-template-rows:auto}}
@media(max-height:650px){.dr-loading-vignette{height:clamp(2.5em,11vh,5em)}.dr-intro-foot{margin-top:.25em}}
@media(max-height:650px) and (max-width:599px){
 .dr-intro-card{display:grid;grid-template-columns:minmax(4em,26%) minmax(0,1fr);column-gap:.7em}
 .dr-intro-card>*{grid-column:1 / -1}.dr-intro-card>.dr-loading-vignette{grid-column:1;grid-row:1 / 3;height:100%;max-height:5em;object-fit:cover}
 .dr-intro-card>.dr-intro-kicker{grid-column:2;grid-row:1;align-self:end}.dr-intro-card>.dr-intro-name{grid-column:2;grid-row:2;font-size:1.6em}
}
@media(max-height:500px) and (min-width:600px){
 .dr-intro-card{display:grid;grid-template-columns:minmax(8em,.8fr) minmax(20em,1.5fr);column-gap:1em;width:min(65em,100%)}
 .dr-intro-card>.dr-loading-vignette{grid-column:1;grid-row:1 / span 7;height:100%;min-height:0;object-fit:contain;background:#141b23}
 .dr-intro-card>:not(.dr-loading-vignette){grid-column:2}.dr-intro-foot{gap:.25em}.dr-intro-facts{margin-top:0}
}
@media(max-width:600px){.dr-class-head{flex-wrap:wrap}.dr-folio-leaf.has-art{grid-template-columns:minmax(5.8em,38%) minmax(0,1fr);gap:.7em}.dr-folio-portrait{height:clamp(10em,24vh,15em)}.dr-hero-portrait{height:7em}}
`;
