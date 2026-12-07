/* Exercise the Production flow specimen in Chrome. Node 22+, no install.
   node tests/interactive-network.mjs [--out DIR] */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const preview = pathToFileURL(path.join(root,'patterns/_preview/diagram-interactive-network.html')).href;
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
if (!chrome) throw new Error('Set CHROME to an installed Chrome executable.');
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--out')) throw new Error('Usage: node tests/interactive-network.mjs [--out DIR]');
const out = args[1];
if (out) await fs.mkdir(out,{recursive:true});

const profile = await fs.mkdtemp(path.join(os.tmpdir(),'interactive-network-'));
const child = spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
  '--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],
  {stdio:['ignore','ignore','ignore','pipe','pipe']});
const pending = new Map();
let serial = 0, buffer = '';
const closed = new Promise(resolve => child.once('exit',() => {
  for (const {reject} of pending.values()) reject(new Error('Chrome closed'));
  resolve();
}));
child.stdio[4].setEncoding('utf8').on('data',chunk => {
  buffer += chunk;
  let end;
  while ((end = buffer.indexOf('\0')) >= 0) {
    const msg = JSON.parse(buffer.slice(0,end));
    buffer = buffer.slice(end+1);
    const waiter = pending.get(msg.id);
    if (waiter) {
      pending.delete(msg.id);
      if (msg.error) waiter.reject(new Error(msg.error.message));
      else waiter.resolve(msg.result);
    }
  }
});
function send(method,params={},sessionId) {
  const id = ++serial;
  return new Promise((resolve,reject) => {
    pending.set(id,{resolve,reject});
    child.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
}
async function evaluate(session,expression) {
  const result = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},session);
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
}
async function waitFor(session,condition) {
  for (let i=0;i<100;i++) {
    if (await evaluate(session,condition)) return;
    await new Promise(r => setTimeout(r,50));
  }
  throw new Error('Timed out waiting for '+condition);
}
const results = [];
async function exercise(width,height) {
  const {targetId} = await send('Target.createTarget',{url:'about:blank'});
  const {sessionId:s} = await send('Target.attachToTarget',{targetId,flatten:true});
  const run = expression => evaluate(s,expression);
  const wait = condition => waitFor(s,condition);
  const click = selector => run('document.querySelector('+JSON.stringify(selector)+').click()');
  const press = async key => {
    await send('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,text:'\r',unmodifiedText:'\r',nativeVirtualKeyCode:13,windowsVirtualKeyCode:13},s);
    await send('Input.dispatchKeyEvent',{type:'keyUp',key,code:key,windowsVirtualKeyCode:13},s);
  };
  async function check(label,expression,expected) {
    assert.deepEqual(await run(expression),expected,label+' at '+width+'px');
    results.push({width,check:label});
  }
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false},s);
  await send('Page.navigate',{url:preview},s);
  await wait("document.querySelectorAll('#graph [data-shape]').length === 8");
  await run('document.fonts.ready.then(() => 1)');
  await check('all eight placed records fit this width',"document.getElementById('graph').getBoundingClientRect().right <= innerWidth && document.documentElement.scrollWidth <= innerWidth",true);
  await check('one unpositioned record is accounted for',"document.getElementById('coverage').textContent",'8 positioned · 1 outside this layout · 9 searchable');
  await check('selection and parallel arrows keep their labels',"[...document.querySelectorAll('#graph path[marker-end] title')].map(e=>e.textContent).filter(x=>['reserves','uses as key light'].includes(x)).sort()",['reserves','uses as key light']);
  await check('separate sound component remains placed',"['unit/sound','audio|room'].every(id => [...document.querySelectorAll('#graph [data-shape]')].some(el=>el.dataset.id===id))",true);
  if (out) {
    const {data} = await send('Page.captureScreenshot',{format:'png'},s);
    await fs.writeFile(path.join(out,'production-'+width+'.png'),Buffer.from(data,'base64'));
  }
  const before = await run("document.querySelector('[data-shape][data-id=\"shot/hero\"]').getAttribute('transform')");
  await click('#bigger');
  const zoom = await run("document.getElementById('graph').dataset.cameraZoom");
  assert(Number(zoom)>1,'Zoom changes the camera');
  await click('[data-basis="cut"]');
  await check('second layout owns its position count',"document.querySelectorAll('#graph [data-shape]').length",7);
  await check('second supplied layout changes the coordinates',"document.querySelector('[data-shape][data-id=\"shot/hero\"]').getAttribute('transform') !== "+JSON.stringify(before),true);
  await click('[data-basis="plan"]');
  await check('camera returns with layout',"document.getElementById('graph').dataset.cameraZoom",zoom);
  await click('#fit');
  await check('Fit restores the whole layout',"Number(document.getElementById('graph').dataset.cameraZoom)",1);
  await click('[data-panel="list"]');
  await check('all original rows shown',"document.querySelectorAll('#plain article').length",9);
  await check('row direction and both endpoints',"[...document.querySelectorAll('#plain [data-row=\"lamp/2\"] button')].map(b=>b.title)",['shot/hero','kit|soft']);
  await click('#plain [data-row="lamp/2"] summary');
  await check('original note is visible on request',"document.querySelector('#plain [data-row=\"lamp/2\"] details').innerText.includes('Lighting diagram, setup A')",true);
  await run("document.querySelector('#plain [data-row=\"lamp/2\"] button:last-of-type').focus()");
  await press('Enter');
  await check('keyboard endpoint enters inspected record',"[document.activeElement.id,document.getElementById('record-heading').textContent]",['record-heading','Softbox']);
  await click('#inspector .actions button');
  await click('[data-panel="map"]');
  await check('shared equipment neighborhood has three placed records',"document.querySelectorAll('#graph [data-shape]').length",3);
  await run("const mark=document.querySelector('#graph [data-shape][data-id=\"shot/hero\"]');mark.focus()");
  await press('Enter');
  await check('inspection retains an independent anchor',"[document.getElementById('viewtitle').textContent,document.getElementById('record-heading').textContent]",['Softbox neighborhood','Hero shot']);
  await click('#back');
  await wait("document.getElementById('record-heading').textContent === 'Softbox'");
  await check('Back restores the previous selection and anchor',"new URLSearchParams(location.hash.slice(1)).get('anchor')",'kit|soft');
  await click('#whole');
  await click('#filter');
  await run("const filter=document.getElementById('filter');filter.value='equipment';filter.dispatchEvent(new Event('change'))");
  await click('[data-panel="list"]');
  await check('filter preserves each eligible original row',"document.querySelectorAll('#plain article').length",3);
  await click('#find');
  await run("const query=document.getElementById('query');query.value='weather';query.dispatchEvent(new Event('input'))");
  await check('unplaced search result is available',"document.querySelectorAll('#results button').length",1);
  await click('#results button');
  await check('unplaced result has its own inspector',"[document.getElementById('record-heading').textContent,document.getElementById('inspector').innerText.includes('no position')]",['Weather hold',true]);
  await click('[data-panel="map"]');
  await check('unplaced record acquires no mark',"document.querySelector('#graph [data-shape][data-id=\"hold?weather\"]') === null",true);
  // Delimiter-only pair keys would collapse these unrelated edges. A reversed row must retain its authored endpoints.
  await check('opaque pair boundaries and reversed row provenance',`(() => {
    const first = {id:'r1',from:'a|b',to:'c'}, other = {id:'r2',from:'a',to:'b|c'}, reversed = {id:'r3',from:'c',to:'a|b'};
    const g = ASKNetwork.buildGraph([first,other,reversed]);
    return [g.pairs.length,g.pairs[0].rows.length,g.pairs[0].rows[1]===reversed,g.pairs[0].rows[1].from];
  })()`,[2,2,true,'c']);
  await send('Target.closeTarget',{targetId});
}
try {
  await exercise(1280,900);
  await exercise(390,844);
  await exercise(320,760);
  const receipt = {passed:results.length,results};
  if (out) await fs.writeFile(path.join(out,'checks.json'),JSON.stringify(receipt,null,2)+'\n');
  console.log(results.length+' production-flow checks passed at 1280, 390 and 320 px.');
} finally {
  child.kill();
  await closed;
  await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:150});
}
