// Validate the fourteen portable scenes and both internal animation libraries.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateBytes} from 'gltf-validator';
const root=new URL('../',import.meta.url);
const assets=['lantern-post','lantern-post-bugs','lantern-post-kraken','lantern-post-cve',
  'compose-kraken','paper-mite','github-ollama','github-ollama-loop','php-balloons','duolingo','composer-frankenphp','signal-watch','digital-haven','unsloth','studies/theatre/actor','studies/theatre/sheets'];
for(const name of assets){
  const bytes=fs.readFileSync(new URL(name+'.glb',root));
  const {issues}=await validateBytes(new Uint8Array(bytes),{maxIssues:2000});
  assert.equal(issues.numErrors+issues.numWarnings,0,name+' '+JSON.stringify(issues.messages.filter(m=>m.severity<2).slice(0,4)));
  const json=JSON.parse(bytes.toString('utf8',20,20+bytes.readUint32LE(12)));
  assert(json.animations?.length>0,name+' has no animation');
  assert(json.buffers.every(b=>!b.uri));
  assert((json.images??[]).every(image=>!image.uri));
  if(['lantern-post-kraken','lantern-post-cve'].includes(name)){
    assert.equal(json.scenes.length,2);
    assert.equal(json.animations.length,2);
  }
  if(['compose-kraken','studies/theatre/actor'].includes(name))assert(json.skins.some(s=>s.joints.length>=400));
  console.log(name,json.nodes.length,'nodes',json.animations.length,'takes',issues.numWarnings,'warnings',issues.numErrors,'errors');
}
