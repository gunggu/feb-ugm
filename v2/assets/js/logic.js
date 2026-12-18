/* Pure program matching functions; shared by preview and future WP blocks. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.FEB_UGM_LOGIC=api;
})(typeof window!=='undefined'?window:globalThis,function(){
  function filterPrograms(programs,{profile='feb',level='all',campus='all',lang='all'}={}){
    return programs.filter(p=>(profile==='feb'||p.profile.includes(profile))&&(level==='all'||p.level===level)&&(campus==='all'||p.campus.includes(campus))&&(lang==='all'||p.lang.includes(lang)));
  }
  function toggleCompare(ids,id,limit=3){
    if(ids.includes(id))return ids.filter(x=>x!==id);
    return [...ids,id].slice(-limit);
  }
  return {filterPrograms,toggleCompare};
});
