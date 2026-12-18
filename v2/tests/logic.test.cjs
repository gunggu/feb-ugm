const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {filterPrograms,toggleCompare}=require('../assets/js/logic.js');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/js/data.js'),'utf8'),context);
const {programs,profiles}=context.window.FEB_UGM_DATA;
assert.equal(Object.keys(profiles).length,7);
assert.equal(new Set(programs.map(p=>p.id)).size,programs.length);
let combinations=0;
for(const profile of Object.keys(profiles)){
 assert(filterPrograms(programs,{profile}).length>0);
 for(const level of ['all','s1','profesi','s2','s3'])for(const campus of ['all','yogyakarta','jakarta'])for(const lang of ['all','id','en']){
  const results=filterPrograms(programs,{profile,level,campus,lang});
  const reference=programs.filter(p=>(profile==='feb'||p.profile.includes(profile))&&(level==='all'||p.level===level)&&(campus==='all'||p.campus.includes(campus))&&(lang==='all'||p.lang.includes(lang)));
  assert.deepEqual(Array.from(results,p=>p.id),Array.from(reference,p=>p.id));combinations++;
 }
}
assert.equal(filterPrograms(programs,{level:'s3',campus:'jakarta'}).length,0);
assert.equal(filterPrograms(programs,{level:'s1',lang:'en'}).length,1);
let ids=[];for(const id of ['one','two','three','four'])ids=toggleCompare(ids,id);
assert.deepEqual(ids,['two','three','four']);assert.deepEqual(toggleCompare(ids,'three'),['two','four']);assert.deepEqual(ids,['two','three','four']);
console.log('PASS:',combinations,'program-filter combinations; 7 profiles; matching & no-match cases; comparator cap and removal.');
