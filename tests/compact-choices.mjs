/* Rendered compact-control checks, called by instrument.mjs with the same Chrome session and
   HTTP server. A fault is applied to a live page for one assertion and removed before proceeding. */
import assert from 'node:assert/strict';

export async function checkCompactChoices({openPage, check}) {
  const pressed = '#map-basis [data-basis], #representation [data-panel], #reading [data-reading]';
  const native = '#algorithms input, #show-options input, #frame input';
  const faces = '#map-basis [data-basis], #representation [data-panel], #reading [data-reading], #algorithms input + span, #show-options input + span, #frame input + span';
  const query = (P, selector, fn) => P.ev('(' + fn.toString() + ')(document.querySelector(' + JSON.stringify(selector) + '))');
  const queryAll = (P, selector, fn) => P.ev('Array.from(document.querySelectorAll(' + JSON.stringify(selector) + '), ' + fn.toString() + ')');
  const center = (P, selector) => query(P, selector, el => {
    el.scrollIntoView({block:'center'}); const r=el.getBoundingClientRect();
    return {x:r.x+r.width/2, y:r.y+r.height/2};
  });
  async function click(P, selector) { await center(P,selector); await P.click(selector); }
  async function hover(P, selector) {
    const position = selector ? await center(P,selector) : {x:1,y:1};
    await P.call('Input.dispatchMouseEvent',{type:'mouseMoved', ...position}); await P.frames();
  }
  async function focus(P, selector) {
    await hover(P,null);
    await P.key('Tab');
    await query(P,selector,el=>{el.focus(); return true;}); await P.frames();
    assert(await query(P,selector,el=>el===document.activeElement && el.matches(':focus-visible')), 'keyboard focus on '+selector);
  }
  async function fault(P, name, bad, restore, guard) {
    assert(await guard(), 'fault precondition: '+name);
    try { await bad(); await P.frames(); check('CX '+name, !(await guard())); }
    finally { await restore(); await P.frames(); }
    assert(await guard(), 'restored guard: '+name);
  }
  async function cssFault(P, name, rule, guard) {
    await fault(P,name,()=>P.ev('(() => {const el=document.createElement("style"); el.id="choice-test-fault"; el.textContent='+JSON.stringify(rule)+'; document.head.append(el)})()'),
      ()=>P.ev('document.getElementById("choice-test-fault").remove()'),guard);
  }
  function checkMark(el) {
    const s = getComputedStyle(el, '::before');
    const image = decodeURIComponent(s.maskImage);
    return s.content === '""' && s.display !== 'none' && s.visibility === 'visible' &&
      s.opacity === '1' && s.width === '12px' && s.height === '12px' &&
      s.backgroundColor === s.color && s.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
      image.includes('data:image/svg+xml,') && image.includes("stroke-width='1.25'") &&
      image.includes("stroke-linecap='round'") && image.includes("stroke-linejoin='round'") &&
      image.includes('<path');
  }
  function position(el) {
    const r=el.getBoundingClientRect(), range=document.createRange();
    range.selectNodeContents(el);
    const t=range.getBoundingClientRect();
    return [r.x+scrollX,r.y+scrollY,r.width,r.height,t.x+scrollX,t.y+scrollY];
  }
  function glass(el) {
    const s=getComputedStyle(el);
    return [s.backgroundColor,s.borderTopLeftRadius,s.fontFamily,s.fontSize,s.fontWeight,s.borderTopWidth,s.backdropFilter];
  }
  function edge(el) {
    return getComputedStyle(el).borderTopColor;
  }
  function isNativeSelect(el) {
    return el instanceof HTMLSelectElement && !el.multiple && el.size<=1 && getComputedStyle(el).appearance==='auto' &&
      getComputedStyle(el,'::before').content==='none' && !el.hasAttribute('aria-pressed') && el.labels.length>0;
  }
  async function choiceStates(P) {
    const states=await queryAll(P,faces,el => el.tagName==='BUTTON'?el.getAttribute('aria-pressed')==='true':el.previousElementSibling.checked);
    const marks=await queryAll(P,faces,checkMark);
    return states.length>0 && states.every((state,i)=>state===marks[i]);
  }
  async function ownerFaces(P, selector, reference) {
    const expected=await query(P,reference,glass), actual=await queryAll(P,selector,glass);
    return actual.length>0 && expected[0]!=='rgba(0, 0, 0, 0)' && expected[1]==='999px' &&
      actual.every(value=>value.every((property,i)=>property===expected[i]));
  }
  async function managedControls(P) {
    const buttons=await queryAll(P,pressed,el=>el.type==='button' && el.matches('.surface-choice[aria-pressed]'));
    const inputs=await queryAll(P,native,el=>el.matches('label.surface-choice-label > input:is([type=radio],[type=checkbox])') &&
      el.nextElementSibling?.matches('span.surface-choice') && el.labels.length===1);
    return buttons.length===7 && inputs.length>=7 && buttons.every(Boolean) && inputs.every(Boolean) &&
      await query(P,'#show-links',el=>el.matches('select.surface-select'));
  }
  const map='#representation [data-panel="map"]', list='#representation [data-panel="list"]';
  const radio='#algorithms input[value="backtracker"]', prim='#algorithms input[value="prim"]';
  const solution='#show-options input[value="solution"]', wide='#frame input[value="wide"]';
  for (const theme of ['light','dark']) {
    const P=await openPage('/preview/glass-choices.html',{scheme:theme});
    try {
      const test=(name,ok,detail)=>check('C '+theme+' '+name,ok,detail);
      assert(await P.ev('document.documentElement.dataset.ready==="1"'),'specimen ready');
      test('commands, pressed groups, native input faces and the native select use their roles',await managedControls(P));
      const allFaces=faces+',#show-links,#save-png';
      const matched=()=>ownerFaces(P,allFaces,'#find-record');
      test('page and panel controls inherit the compact action glass, radius and typography',await matched());
      test('checking never changes the glass, and the decorative strokes reflect the actual states',await choiceStates(P));
      const basis='#map-basis [data-basis="primary"]';
      const stable=async()=>{
        const selectors=[map,list], a=await Promise.all(selectors.map(s=>query(P,s,position)));
        await click(P,list); const b=await Promise.all(selectors.map(s=>query(P,s,position)));
        await click(P,map);
        return a.every((coords,i)=>coords.every((n,j)=>Math.abs(n-b[i][j])<.2));
      };
      test('switching representation reserves check space and holds both boxes and labels still',await stable());
      await focus(P,map); const attention='rgb(255, 0, 255)';
      const focusedMap=()=>query(P,map,checkMark);
      test('selected button shows its check alongside its focus edge',await focusedMap() && await query(P,map,edge)===attention);
      await focus(P,basis); await hover(P,list);
      test('hover and focus on other controls leave the selected mark in place',await focusedMap() && await query(P,basis,edge)===attention && await query(P,list,edge)===attention);
      await hover(P,null);
      test('moving the pointer away clears only that attention edge',await query(P,list,edge)!==attention && await focusedMap());
      await click(P,'#explore-record');
      const none=async()=> (await queryAll(P,'#reading button',el=>el.getAttribute('aria-pressed'))).every(v=>v==='false') &&
        (await queryAll(P,'#reading button',checkMark)).every(v=>!v);
      test('neighborhood reading leaves every preset off',await none());
      await click(P,'#reading [data-reading="conflict"]');
      test('selecting a preset marks only that reading',await query(P,'#reading [data-reading="conflict"]',checkMark) && await choiceStates(P));
      await focus(P,radio); await P.key('ArrowRight');
      test('radio arrow changes selection and forwards keyboard focus to the visible face',
        await query(P,prim,el=>el.checked && el.matches(':focus-visible')) && !(await query(P,radio,el=>el.checked)) &&
        await query(P,prim+' + span',edge)===attention && await query(P,prim+' + span',checkMark));
      await focus(P,solution); const showStates=()=>queryAll(P,'#show-options input',el=>[el.value,el.checked]);
      const start=await showStates(); await P.key(' ');
      const finish=await showStates();
      test('Space toggles one checkbox while the other checked choices keep their state',
        start.length===3 && start.filter(([,on])=>on).length===2 &&
        finish.every(([value,on],i)=>value==='solution'?on!==start[i][1]:on===start[i][1]) && await choiceStates(P) &&
        await query(P,solution+' + span',edge)===attention);
      test('selected disabled frame stays marked and visibly unavailable',await query(P,wide,el=>el.checked && el.disabled) &&
        await query(P,wide+' + span',checkMark) && await query(P,wide+' + span',el=>Number(getComputedStyle(el).opacity)<1));
      await focus(P,'#show-links');
      const menuFocus=async()=>await query(P,'#show-links',isNativeSelect) && await query(P,'#show-links',edge)===attention;
      test('native select shows keyboard focus on its closed glass face',await menuFocus());
      await P.key('r');
      test('native select typeahead selects the registered filter',await query(P,'#show-links',el=>el.value==='registeredOnly'));
      const opened=await query(P,'#show-links',el=>{el.showPicker();return el.matches(':open');});
      test('the browser opens its own native picker on activation',opened);
      await P.key('Escape');
      for (let i=0; i<30 && await query(P,'#show-links',el=>el.matches(':open')); i++) await P.frames();
      test('Escape leaves the selected value intact',await query(P,'#show-links',el=>el.value==='registeredOnly'));
      test('reduced motion suppresses transitions on the adopted faces',
        (await queryAll(P,allFaces,el=>getComputedStyle(el).transitionDuration)).every(v=>v==='0s'));
      if(theme==='dark') {
        await focus(P,'#show-links');
        await cssFault(P,'the former select ID border defeats the dark keyboard edge',
          '#show-links {border:1px solid var(--fg-3)}',menuFocus);
        await cssFault(P,'restoring the outlined inactive face breaks the glass match',
          '.surface-choice[aria-pressed="false"] {background:transparent;border-radius:8px}',matched);
        await cssFault(P,'the opaque selected rectangle breaks the shared appearance',
          '#representation [aria-pressed=true] {background:var(--fg-1);border-radius:8px}',matched);
        await cssFault(P,'hiding the disabled check fails state fidelity',
          '#frame input:disabled + span::before {opacity:0}',()=>choiceStates(P));
        await cssFault(P,'collapsing the unselected slot shifts the label or button bounds',
          '#representation button[aria-pressed=false]::before {display:none}',stable);
        await focus(P,prim);
        const proxy=async()=> await query(P,prim,el=>el.matches(':focus-visible')) && await query(P,prim+' + span',edge)===attention;
        await cssFault(P,'painting the hidden input alone fails the visible radio focus check',
          '#algorithms input:focus-visible + .surface-choice {border-color:var(--line-2);box-shadow:none}',proxy);
        await cssFault(P,'adding motion with the user preference active fails the animation check',
          '#show-links {transition: all 1s}',async()=>await query(P,'#show-links',el=>getComputedStyle(el).transitionDuration==='0s'));
        const first=()=>query(P,basis,el=>el.classList.toggle('surface-choice'));
        await fault(P,'dropping one required choice role fails the coverage check',first,first,()=>managedControls(P));
      }
      test('specimen interaction produced no JavaScript errors',!P.errors.length,P.errors.join(', '));
    } finally {await P.close();}
  }
  const phone=await openPage('/preview/glass-choices.html',{width:320,height:750,touch:true});
  try {
    const room=()=>phone.ev("document.documentElement.scrollWidth<=321 && Array.from(document.querySelectorAll('#reading button,#algorithms .surface-choice,#show-options .surface-choice,#frame .surface-choice,#show-links')).every(el=>{const b=el.getBoundingClientRect();return b.left>=0 && b.right<=321 && el.scrollWidth<=el.clientWidth+1})");
    check('C phone long labels, select and wrapping groups fit the 320px viewport',await room());
    await cssFault(phone,'an oversized reading choice breaks phone containment',
      '#reading button:last-child {min-width:125vw}',room);
    await phone.call('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'},{name:'prefers-reduced-motion',value:'reduce'}]});
    await focus(phone,radio);
    const accessible=async()=>await query(phone,radio+' + span',el=>parseFloat(getComputedStyle(el).outlineWidth)>0 && getComputedStyle(el).outlineStyle!=='none') &&
      await query(phone,radio+' + span',checkMark) && await query(phone,wide+' + span',checkMark);
    check('C forced colors retain visible native focus and selected and disabled strokes',await accessible());
    await cssFault(phone,'removing forced-color focus defeats the visible system outline','#algorithms input:focus-visible + span {outline:none}',accessible);
  } finally {await phone.close();}
  const I=await openPage('/patterns/_preview/instrument.html',{width:390,height:844,touch:true});
  try {
    const nativeFaces='#frame input + span,#ground input + span';
    const adoption=async()=>{const f=await queryAll(I,nativeFaces,el=>el.matches('label.surface-choice-label > input + .surface-choice'));
      return f.length===6 && f.every(Boolean) && await ownerFaces(I,nativeFaces,'#save');};
    check('C generated Instrument uses the same owner face on all ground and frame controls',await adoption());
    await cssFault(I,'a pattern-local transparent segment fails the real Instrument specimen',
      '#frame input:not(:checked) + span {background:transparent;border-radius:8px}',adoption);
  } finally {await I.close();}
}
