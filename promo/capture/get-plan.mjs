// Asks the live AI coach for a real plan ("legs, sore knee, 30 minutes") and saves the answer for the coach scene,
// so the video shows the coach's genuine output through the app's own UI.
import {writeFileSync} from 'node:fs';
import {extract} from '../../seo/extract.mjs';

const {exercises, groups} = extract(new URL('../../site/src', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const body = {
  text: 'legs, sore knee, 30 minutes', memory: '',
  groups: groups.map(g => ({k: g.key, name: g.name, parts: g.parts})),
  exercises: exercises.map(e => ({k: e.key, name: e.name, group: e.group, part: e.part, eq: e.eq})),
};
const r = await fetch('https://trainyourmuscles.site/api/plan', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)});
const j = await r.json();
if (!r.ok) throw new Error(`plan failed: ${r.status} ${JSON.stringify(j)}`);
delete j.t; // timings: not shown in the app
writeFileSync(new URL('./plan.json', import.meta.url), JSON.stringify(j, null, 2));
console.log(JSON.stringify(j, null, 2));
