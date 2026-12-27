import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const read = (name, encoding) => readFile(new URL(name, import.meta.url), encoding);
const html = await read('index.html', 'utf8');
const js = await read('print.js', 'utf8');
const elements = new Map();
const button = dataset => ({dataset,setAttribute(){},addEventListener(name, action){this[name]=action;}});
function get(id) {
  if (!elements.has(id)) {
    assert.ok(html.includes('id="'+id+'"'), id);
    const buttons = Array.from(html.matchAll(/data-(look|pick|pass|src)="(.*?)"/g), m=>button({[m[1]]:m[2]}));
    elements.set(id, {...button({}), style:{}, clientHeight:0, querySelectorAll:()=>buttons,
      querySelector:()=>({getAttribute:()=>null}), toggleAttribute(){}, firstElementChild:{}, lastElementChild:{}});
  }
  return elements.get(id);
}
Object.assign(get('rate'), {valueAsNumber:.035,validity:{valid:true}});
vm.runInNewContext(js, {
  window:{},document:{getElementById:get,querySelector:()=>({})},Image:class {async decode(){}},
  ResizeObserver:class {observe(){}},setTimeout(){},clearTimeout(){}
});
const choose = (id, key, value) => get(id).querySelectorAll().find(b=>b.dataset[key]===value).click();
const text = id=>get(id).textContent;
for (const [pick,total] of Object.entries({white:171.401354,rim:171.276602,duo:319.065372,full:1533.281218})) {
  choose('schemes','pick',pick);
  assert.equal(text('costOut'), '¥'+(total*.035).toFixed(2));
  const mass = ['used','purged','primed'].map(id=>parseFloat(text(id).replaceAll(',','')));
  assert.ok(Math.abs(mass.reduce((a,b)=>a+b)-total)<.02);
  if (pick==='full') assert.equal(((mass[1]+mass[2])*100/total).toFixed(2),'88.57');
}
get('rate').validity.valid=false;
get('rate').oninput();
assert.equal(text('costOut'),'—');
get('prev').onclick();
assert.equal(text('degrees'),'345°');
get('next').onclick();
assert.equal(text('degrees'),'0°');
for (const pass of ['0','1']) {
  choose('versions','pass',pass);
  assert.ok(text('hairStat').includes(pass==='0'?'5.24':'0.93'));
}
let count=0;
for (const light of ['ice','mint','day']) {
  for (let n=-1;n<24;n++) {
    const bytes = await read('frames/'+light+(n===-1?'':'-'+n)+'.webp');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.equal(bytes.readUInt32LE(4)+8, bytes.length);
    count++;
  }
}
console.log('4 schemes, bounds, supports and',count,'WebP files OK');
