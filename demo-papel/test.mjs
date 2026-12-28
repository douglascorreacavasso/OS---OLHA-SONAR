import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';
import {generate,paper,feedback} from './paper.mjs';
const base=fs.mkdtempSync(path.join(os.tmpdir(),'paper-cain-'));const a=path.join(base,'a'),b=path.join(base,'b');
try{
 assert.equal(generate(a,1).length,1);assert.equal(fs.existsSync(a),false);
 const rows=generate(a,3);assert.equal(rows.length,3);assert.equal(new Set(rows.map(x=>JSON.stringify(x.angles))).size,3);
 for(const r of rows){assert.equal(r.folds.length,3);assert.equal(r.vertices.length,10);assert.equal(r.faces.length,8);assert.equal(r.surface,4800);assert.equal(r.simulation,true);}
 assert.throws(()=>paper([0,0,0,0]));
 assert.equal(feedback(a,rows[1].id,true),true);assert.throws(()=>feedback(a,rows[1].id,false));assert.throws(()=>feedback(b,rows[1].id,true));
 assert.equal(generate(a,3)[1].graphEvents,4);assert.equal(generate(b,3)[1].graphEvents,0);
 console.log('PASS baseline, unique, 3 folds, 4 rigid panels, surface, simulation, negative flat, feedback, repeat, isolated memory');
}finally{fs.rmSync(base,{recursive:true,force:true});}
