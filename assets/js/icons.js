/* Anthropic 2051 · jeu d'icônes au trait (Mobility + Space).
   Grille 48 × 48, trait 1,5, angles vifs ; un seul détail orange par icône (classe .a, plein : .af).
   AIC.svg(nom) renvoie le SVG ; AIC.draw(el) rejoue le tracé ; tout [data-ic] est rempli et tracé à l'apparition. */
(function(){
const I={
 /* ---- Mobility : compagnies ---- */
 air:'<path d="M6 27.5H35.5C40 27.5 44 26.2 45 24.25 44 22.3 40 21 35.5 21H13.5L8.5 13.5H5.5L7.6 21.2 4.5 27.5Z"/><path d="M19 27.5 14.5 35.5H19.5L28.5 27.5"/><path d="M17 21 13 15.5H17.5L23 21"/><path class="a" d="M36.5 23.6H41"/>',
 tube:'<path d="M3 14.5H45M3 33.5H45"/><path d="M10 19.5H33C38 19.5 42 21.5 42 24 42 26.5 38 28.5 33 28.5H10Z"/><path d="M15 24H31"/><path class="a" d="M2 21.5H6.5M2 26.5H6.5"/>',
 train:'<path d="M4 32.5V18.5H27C35.5 18.5 41.5 24 43.5 32.5Z"/><path d="M8 23H24M31 19.5 37 26H8"/><path d="M12 32.5V35.5M35 32.5V35.5"/><path class="a" d="M3 38.5H45"/>',
 bus:'<path d="M5 11.5H37.5C40.5 11.5 43 14 43 17V33H5Z"/><path d="M5 22H43M15 11.5V22M25 11.5V22M33 11.5V33"/><circle cx="13" cy="34" r="3.5"/><circle cx="36" cy="34" r="3.5"/><path class="a" d="M39.5 27.5H43"/>',
 taxi:'<path d="M4 33V26.5L10.5 25 16 17.5H32L38.5 25 44 26.5V33Z"/><path d="M17.5 25H36M24 17.5V25"/><circle cx="13" cy="33.5" r="3.5"/><circle cx="35" cy="33.5" r="3.5"/><path class="a" d="M20.5 12.5H27.5V17.5H20.5Z"/>',
 aero:'<path d="M17.5 23.5H30.5C32.5 23.5 34 25 34 27L32 33.5H16L14 27C14 25 15.5 23.5 17.5 23.5Z"/><path d="M8 20.5H40M8 20.5V15.5M40 20.5V15.5M24 20.5V23.5"/><path d="M17 38.5H31M20 33.5V38.5M28 33.5V38.5"/><path class="a" d="M2 15.5H14M34 15.5H46"/>',
 metro:'<path d="M12.5 6H35.5C38.5 6 41 8.5 41 11.5V35H7V11.5C7 8.5 9.5 6 12.5 6Z"/><path d="M7 19.5H41M24 6V19.5M14 35 9.5 42M34 35 38.5 42"/><path class="a" d="M12.5 27.5H16.5M31.5 27.5H35.5"/>',
 velo:'<circle cx="11.5" cy="31" r="8"/><circle cx="36.5" cy="31" r="8"/><path d="M11.5 31 18.5 19.5H32.5L36.5 31M18.5 19.5 25 31H11.5M25 31 32.5 19.5M16 15.5H22M31 13.5 32.5 19.5"/><circle class="af" cx="25" cy="31" r="1.8"/>',
 ferry:'<path d="M4 29H44L38.5 37H9.5Z"/><path d="M12.5 29V22H34.5V29M18 22V15.5H29V22"/><path d="M22 18.5H25"/><path class="a" d="M3 42.5C6.5 40.5 10 40.5 13.5 42.5S20.5 44.5 24 42.5 31 40.5 34.5 42.5 41.5 44.5 45 42.5"/>',
 /* ---- Mobility : accès ---- */
 route:'<path d="M9 39C9 25 39 23 39 9"/><path d="M5.5 35.5H12.5V42.5H5.5Z"/><path class="a" d="M35.5 5.5H42.5V12.5H35.5Z"/>',
 city:'<path d="M5 5H43V43H5Z"/><path d="M5 18H43M5 31H43M18 5V43M31 5V43"/><path class="a" d="M11.5 37V24.5H37.5V11.5"/>',
 ticket:'<path d="M5 13H43V20C40.5 20 38.5 22 38.5 24S40.5 28 43 28V35H5V28C7.5 28 9.5 26 9.5 24S7.5 20 5 20Z"/><path d="M15 13V35" stroke-dasharray="2 3"/><path class="a" d="M21 21H35M21 27H30"/>',
 cargo:'<path d="M8 15.5 24 7.5 40 15.5V33.5L24 41.5 8 33.5Z"/><path d="M8 15.5 24 23.5 40 15.5M24 23.5V41.5"/><path class="a" d="M16 11.5 32 19.5V25"/>',
 /* ---- Space ---- */
 rocket:'<path d="M24 4C29 9 31 15 31 22V35H17V22C17 15 19 9 24 4Z"/><path d="M17 26.5 11.5 33V38H17M31 26.5 36.5 33V38H31"/><circle cx="24" cy="18" r="2.75"/><path class="a" d="M20.5 39.5 24 45.5 27.5 39.5"/>',
 orbit:'<circle cx="24" cy="24" r="10"/><path d="M14 24H34M24 14C20 17.5 20 30.5 24 34"/><ellipse cx="24" cy="24" rx="21" ry="7.5" transform="rotate(-24 24 24)"/><path class="af" d="M41.2 13.6H45.2V17.6H41.2Z"/><path class="af" d="M2.8 30.4H6.8V34.4H2.8Z"/>',
 plane:'<path d="M4 27.5H31.5L45 24 31.5 20.5H15.5L9.5 12.5H6.5L8 20.5 4 27.5Z"/><path d="M15 27.5 11.5 35H20L31 27.5"/><path d="M29.5 22.5H33"/><path class="a" d="M3 42C13 38.5 27 37.5 45 34"/>',
 moon:'<circle cx="30" cy="30" r="13"/><circle cx="25" cy="27" r="2.5"/><circle cx="34" cy="35" r="1.8"/><circle cx="35.5" cy="24" r="1.2"/><path class="a" d="M8.5 8H15.5V14H8.5ZM3 11H8.5M15.5 11H21"/>',
 leo:'<circle cx="24" cy="24" r="9"/><path d="M15 24H33"/><circle cx="24" cy="24" r="15.5"/><path class="af" d="M22 6.5H26V10.5H22Z"/>',
 geo:'<circle cx="24" cy="24" r="5"/><circle cx="24" cy="24" r="19" stroke-dasharray="2 3.2"/><path class="af" d="M41 22H45V26H41Z"/>',
 lune:'<circle cx="12.5" cy="33" r="7.5"/><circle cx="37" cy="13" r="5.5"/><path class="a" d="M17 27C21.5 20 26 16.5 31 14.5"/>',
 mars:'<circle cx="25" cy="26" r="13"/><path d="M13.5 20.5C18 22.5 25 23 34 20M12.5 29C19 31.5 28 31.5 37.5 28M18 36.5C22 37.5 28 37.5 32 36"/><circle class="af" cx="8" cy="9" r="2"/>',
 sat:'<path d="M19 19H29V29H19Z"/><path d="M4.5 20H15V28H4.5ZM33 20H43.5V28H33Z"/><path d="M15 24H19M29 24H33M9.75 20V28M38.25 20V28"/><path class="a" d="M24 19V14.5M20.5 12C22.5 10 25.5 10 27.5 12"/>',
 crew:'<circle cx="24" cy="22" r="13"/><path d="M14.5 23C14.5 18.5 18.5 16 24 16S33.5 18.5 33.5 23V26H14.5Z"/><path class="a" d="M16 38.5C19 41.5 29 41.5 32 38.5"/>',
 eye:'<path d="M3 24C9 15 17 11 24 11S39 15 45 24C39 33 31 37 24 37S9 33 3 24Z"/><circle cx="24" cy="24" r="7"/><circle class="af" cx="24" cy="24" r="2.5"/>',
 nav:'<circle cx="24" cy="24" r="13"/><path d="M24 4V14M24 34V44M4 24H14M34 24H44"/><circle class="af" cx="24" cy="24" r="2.5"/>',
 station:'<path d="M18 19H30V29H18Z"/><path d="M4 16H13V32H4ZM35 16H44V32H35Z"/><path d="M13 24H18M30 24H35M24 19V12M24 29V36"/><path class="a" d="M20 9H28V12H20Z"/>',
 /* ---- Health ---- */
 hosp:'<path d="M14 42V12H34V42M4 42H44M6 42V22H14M34 22H42V42"/><path d="M20 42V34H28V42M9 27H11M9 33H11M37 27H39M37 33H39M19 24H22M26 24H29M19 29H22M26 29H29"/><path class="a" d="M24 3.5V11M20.25 7.25H27.75"/>',
 pill:'<path d="M17 14 24 10 31 14V22L24 26 17 22Z"/><circle cx="24" cy="18" r="3.5"/><path d="M31 14 37 10.5M17 14 11 10.5M24 26V33M24 33 18.5 36.5M24 33 29.5 36.5"/><circle cx="9" cy="9.5" r="2.5"/><circle cx="39" cy="9.5" r="2.5"/><circle cx="16.5" cy="38" r="2.5"/><circle class="af" cx="31.5" cy="38" r="3"/>',
 home:'<path d="M5 21 24 6 43 21"/><path d="M10 17V42H38V17"/><path d="M33 11V7H37V14"/><path d="M4 42H44"/><path class="a" d="M24 36C19 32 16.5 29.5 16.5 26.7 16.5 24.6 18.1 23 20.1 23 21.8 23 23.2 24 24 25.4 24.8 24 26.2 23 27.9 23 29.9 23 31.5 24.6 31.5 26.7 31.5 29.5 29 32 24 36Z"/>',
 dna:'<path d="M15 4C15 15 33 15 33 24S15 33 15 44"/><path d="M33 4C33 15 15 15 15 24S33 33 33 44"/><path d="M17.5 8.5H30.5M20.5 14H27.5M20.5 34H27.5M17.5 39.5H30.5"/><path class="a" d="M18.5 19.5H29.5M18.5 28.5H29.5"/>',
 pulse:'<path d="M4 34V14H28V34M28 20H36L43 27V34"/><path d="M31 22.5H35.5L39 26.5H31Z"/><circle cx="12" cy="35" r="3.5"/><circle cx="35" cy="35" r="3.5"/><path d="M4 34H8.5M15.5 34H31.5M38.5 34H43"/><path d="M28 10V14M24 12H32" /><path class="a" d="M16 18V30M10 24H22"/>',
 mind:'<path d="M30 43V36H35C36.7 36 38 34.7 38 33V28L41 26.5 38 21C38 12.5 31.5 6 23 6 14 6 8 12.8 8 21 8 27 10.8 31.6 15 34.4V43"/><path class="a" d="M14 21C16 17.5 19 17.5 21 21S26 24.5 28 21 32.5 17.5 33 19.5"/>',
 heart:'<path d="M24 41 8.5 25.5C4 21 4.5 13.5 10 10.5 14.5 8 19.5 9.5 22.5 13L24 15 25.5 13C28.5 9.5 33.5 8 38 10.5 43.5 13.5 44 21 39.5 25.5Z"/><path class="a" d="M9 24H17L20 18.5 24 29.5 27 22H39"/>',
 cal:'<path d="M6 10H42V42H6Z"/><path d="M6 18H42M15 5V14M33 5V14"/><path d="M12 25H16M20 25H24M28 25H32M36 25H37.5M12 31.5H16M20 31.5H24M12 37.5H16M20 37.5H24"/><path class="a" d="M28.5 34 31.5 37 37.5 30.5"/>',
 shield:'<path d="M24 4 40 10V23C40 32.5 33.5 39.8 24 44 14.5 39.8 8 32.5 8 23V10Z"/><path d="M13 13.5 24 9.4 35 13.5V23C35 30 30.5 35.5 24 38.6"/><path class="a" d="M17.5 24 22 28.5 31 19"/>',
 /* ---- Bank ---- */
 card:'<path d="M4 11H44V37H4Z"/><path d="M4 17H44"/><path d="M9 23H17V30H9ZM13 23V30M9 26.5H17"/><path d="M9 33H21M25 33H31"/><path class="a" d="M33.5 22.5C35.5 24.5 35.5 27.5 33.5 29.5M37.5 20C41 23.5 41 28.5 37.5 32"/>',
 coin:'<ellipse cx="17" cy="34" rx="13" ry="4.5"/><path d="M4 34V39C4 41.5 9.8 43.5 17 43.5S30 41.5 30 39V34M4 28V34M30 28V34"/><ellipse cx="17" cy="28" rx="13" ry="4.5"/><circle cx="33" cy="15" r="11"/><path class="a" d="M37 10.6C35.8 9.6 34.4 9 32.8 9 29.6 9 27.3 11.7 27.3 15S29.6 21 32.8 21C34.4 21 35.8 20.4 37 19.4M25.5 13.5H32.5M25.5 16.5H32.5"/>',
 vault:'<path d="M5 7H43V39H5Z"/><path d="M9 39V43M39 39V43"/><path d="M10 12H38V34H10Z"/><circle cx="23" cy="23" r="6.5"/><path d="M23 16.5V19M23 27V29.5M16.5 23H19M27 23H29.5"/><path class="a" d="M34 18V28"/>',
 chart:'<path d="M5 5V43H43"/><path d="M11 37V32M18 37V27M25 37V30M32 37V23M39 37V17"/><path class="a" d="M11 25 18 18 25 21 39 8M33 8H39V14"/>',
 swap:'<path d="M6 15H38M31 8 38 15 31 22"/><path d="M42 33H10M17 26 10 33 17 40"/><path class="a" d="M21 24H27"/>',
 tower:'<path d="M4 43H44"/><path d="M8 43V18H20V43M20 43V7H33V43M33 43V24H41V43"/><path d="M12 23H16M12 29H16M12 35H16M24 12H29M24 18H29M24 24H29M24 30H29M36 29H38M36 35H38"/><path class="a" d="M26.5 7V2.5"/>',
 /* ---- Energy ---- */
 sun:'<circle class="a" cx="15" cy="14" r="6"/><path d="M15 3V5M15 23V25M4 14H6M24 14H26M7.2 6.2 8.6 7.6M21.4 20.4 22.8 21.8M7.2 21.8 8.6 20.4M21.4 7.6 22.8 6.2"/><path d="M17 44 22 28H44L41 44ZM19.2 37H42.6M30 28 27.5 44M37.5 28 35 44"/>',
 wind:'<path d="M23 44 24 21 25 44"/><path d="M17 44H31"/><path d="M24 18.5 24.8 4C26.5 9 26.5 14 24.8 18M25.8 20.4 38.6 27.5C33.6 27.8 29 25.8 26 22.6M22.2 20.4 9.4 27.5C14.4 27.8 19 25.8 22 22.6"/><circle class="af" cx="24" cy="19.8" r="2"/><path class="a" d="M33 8H41M36 13H44"/>',
 drop:'<path d="M24 4C31.5 14.5 37 21.5 37 29A13 13 0 0 1 11 29C11 21.5 16.5 14.5 24 4Z"/><path d="M17.5 24.5C18.5 21 20.5 18.5 22.5 16"/><path class="a" d="M15.5 32C18.5 30 21 30 24 32S29.5 34 32.5 32"/>',
 atom:'<ellipse cx="24" cy="26" rx="20" ry="10"/><ellipse cx="24" cy="25" rx="8" ry="3.2"/><path d="M4 26V31C4 36.5 13 41 24 41S44 36.5 44 31V26"/><path d="M24 8V16M20 12H28"/><path class="a" d="M10 25.5C10 21 16.3 17.6 24 17.6S38 21 38 25.5C38 30 31.7 33.4 24 33.4S10 30 10 25.5Z"/>',
 heat:'<path d="M4 18H44M4 27H44"/><path d="M4 36H44" stroke-dasharray="2 3"/><path d="M13 18V8H23V18M18 8V4"/><path d="M30 15 33 11 36 15"/><path class="a" d="M33 44C30 40 36 37 33 33S30 26 33 22 33 15 33 12"/>',
 grid:'<path d="M24 4 14 44M24 4 34 44"/><path d="M11 12H37M13 21H35M18.3 26H29.7M16.8 32 31.2 38M31.2 32 16.8 38"/><path class="a" d="M11 12V15.5M37 12V15.5M13 21V24.5M35 21V24.5"/>',
 batt:'<path d="M5 14H39V36H5Z"/><path d="M39 20H43V30H39"/><path d="M9.5 18.5V31.5M14 18.5V31.5"/><path class="a" d="M26 17 20 25.5H26.5L22.5 33"/>',
 bolt:'<path d="M27 3 10 27H23L21 45 38 21H25Z"/><path class="a" d="M37.5 6.5 42 2M40 12.5H46"/>',
 /* ---- Engineering ---- */
 chip:'<path d="M12 12H36V36H12Z"/><path d="M17 4V12M24 4V12M31 4V12M17 36V44M24 36V44M31 36V44M4 17H12M4 24H12M4 31H12M36 17H44M36 24H44M36 31H44"/><path d="M16 16H32V32H16Z" stroke-dasharray="1.5 2.5"/><path class="a" d="M20 20H28V28H20Z"/>',
 dc:'<path d="M6 5H42V43H6Z"/><path d="M6 14.5H42M6 24H42M6 33.5H42"/><path d="M24 9.75H37M24 19.25H37M24 28.75H37M24 38.25H37"/><path class="a" d="M11 9.75H14M11 19.25H14M11 28.75H14M11 38.25H14"/>',
 lens:'<circle cx="20" cy="20" r="14"/><path d="M30 30 43 43M27.5 33.5 33.5 27.5"/><circle cx="12" cy="24" r="1.6"/><circle cx="17" cy="16" r="1.6"/><circle cx="22" cy="22" r="1.6"/><path class="a" d="M12 24 17 16 22 22 28 14"/>',
 arm:'<path d="M6 43H30"/><path d="M11 43V37H25V43"/><path d="M18 37V31.5L28.5 19"/><circle cx="18" cy="29" r="3"/><circle cx="30.5" cy="16.5" r="3"/><path d="M32.8 14.2 35.5 11.5M33 9 38 14"/><path class="a" d="M35.5 6.5 40 2M40 11 44.5 6.5"/>',
 net:'<path d="M5 11H10V16H5ZM5 32H10V37H5Z"/><path d="M21.5 5H26.5V10H21.5ZM21.5 21.5H26.5V26.5H21.5ZM21.5 38H26.5V43H21.5Z"/><path d="M10 13.5 21.5 7.5M10 13.5 21.5 24M10 13.5 21.5 40.5M10 34.5 21.5 7.5M10 34.5 21.5 24M10 34.5 21.5 40.5M26.5 7.5 38 24M26.5 24H38M26.5 40.5 38 24"/><path class="a" d="M38 21.5H43V26.5H38Z"/>',
 lagos:'<path d="M15 4H33V44H15Z"/><path d="M15 9H33M15 38H33M22 41H26"/><path class="a" d="M20 18H28V26H20ZM22 15V18M26 15V18M22 26V29M26 26V29"/>',
 oracle:'<circle cx="24" cy="25" r="18"/><ellipse cx="24" cy="25" rx="7.5" ry="18"/><path d="M6 25H42M8.4 16H39.6M8.4 34H39.6"/><path class="a" d="M40 2 41.6 6.4 46 8 41.6 9.6 40 14 38.4 9.6 34 8 38.4 6.4Z"/>',
 flask:'<path d="M18 4H30M20 4V18L8.3 39.5C7.3 41.6 8.5 44 11 44H37C39.5 44 40.7 41.6 39.7 39.5L28 18V4"/><circle cx="20" cy="37" r="1.6"/><circle cx="27.5" cy="35" r="1.1"/><path d="M24 26V28"/><path class="a" d="M12.6 31.5H35.4"/>',
 doc:'<path d="M10 4H31L39 12V44H10Z"/><path d="M31 4V12H39"/><path d="M16 19H33M16 25H33M16 31H27"/><path class="a" d="M16 38.5C18 35.5 19.5 35.5 20 37.5S22.5 40 24.5 37 27 36.5 28 38.5"/>',
 user:'<circle cx="22" cy="15" r="9"/><path d="M5 44C5 33 12.6 27 22 27 25.8 27 29.2 28 32 29.8"/><path class="a" d="M29 37.5 33.5 42 43 32.5"/>'
};
const esc=s=>s.replace(/"/g,'&quot;');
function svg(n,label){const b=I[n];if(!b)return'';return `<svg class="ic ic-${n}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter"${label?` role="img" aria-label="${esc(label)}"`:' aria-hidden="true"'}>${b}</svg>`}
const RED=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* rejoue le tracé : chaque forme se dessine, l'une après l'autre ; le détail orange arrive en dernier */
function prep(s){if(s.__p)return;s.__p=1;let i=0;s.querySelectorAll('path,circle,ellipse,rect,line').forEach(e=>{if(e.getAttribute('stroke-dasharray'))e.classList.add('dsh');else if(!e.classList.contains('af'))e.setAttribute('pathLength','1');e.style.setProperty('--i',e.classList.contains('a')||e.classList.contains('af')?i+2:i++)})}
function draw(el){if(!el)return;const s=el.tagName==='svg'?el:el.querySelector('svg.ic');if(!s)return;prep(s);s.classList.remove('pre');if(RED)return;
  (s.__an||[]).forEach(a=>a.cancel());s.__an=[];
  s.querySelectorAll('path,circle,ellipse,rect,line').forEach(e=>{const i=+e.style.getPropertyValue('--i')||0;
    if(e.hasAttribute('pathLength'))s.__an.push(e.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1000,delay:i*70,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'}));
    else{e.style.transformBox='fill-box';e.style.transformOrigin='center';s.__an.push(e.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'none'}],{duration:550,delay:i*70+260,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}})}
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);draw(e.target)}}),{rootMargin:'0px 0px -8% 0px'}):null;
function mount(root){(root||document).querySelectorAll('[data-ic]:not([data-ic-done])').forEach(h=>{h.setAttribute('data-ic-done','');h.innerHTML=svg(h.dataset.ic);const s=h.firstChild;if(!s)return;prep(s);
  if(io&&!RED){s.classList.add('pre');io.observe(s)}
  const host=h.closest('[data-ic-host]');if(host&&!host.__ic){host.__ic=1;host.addEventListener('mouseenter',()=>host.querySelectorAll('svg.ic').forEach(draw))}})}
window.AIC={svg,draw,mount,has:n=>!!I[n]};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>mount());else mount();
})();
