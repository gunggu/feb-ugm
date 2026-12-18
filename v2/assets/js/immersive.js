/* Standalone enhancement layer. Content remains visible when JS or motion is unavailable. */
(() => {
  'use strict';
  const root=document.querySelector('#feb-root');
  const $=(q)=>root.querySelector(q), $$=(q)=>Array.from(root.querySelectorAll(q));
  const language=()=>root.dataset.lang==='en'?'en':'id';
  const t=(id,en)=>language()==='en'?en:id;
  const nav=$('#v2-primary-nav'), header=$('.feb-header'), mobile=$('#v2-mobile-menu'), mega=$('#v2-mega-trigger'), panel=$('#v2-mega-panel');
  function setMega(open){mega.setAttribute('aria-expanded',String(open));panel.hidden=!open;}
  function setMobile(open){mobile.setAttribute('aria-expanded',String(open));nav.classList.toggle('v2-open',open);header.classList.toggle('v2-menu-active',open);if(!open)setMega(false);}
  mobile.addEventListener('click',()=>setMobile(mobile.getAttribute('aria-expanded')!=='true'));
  mega.addEventListener('click',()=>{if(window.innerWidth<=1100){setMobile(false);setMega(true);panel.querySelector('a').focus();}else setMega(panel.hidden);});
  document.addEventListener('click',e=>{if(e.target.closest('#v2-mega-panel a, #v2-primary-nav a')){setMobile(false);setMega(false);}else if(!header.contains(e.target)){setMobile(false);setMega(false);}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!panel.hidden){setMega(false);if(window.innerWidth<=1100){setMobile(true);mobile.focus();}else mega.focus();}else if(nav.classList.contains('v2-open')){setMobile(false);mobile.focus();}}});
  window.addEventListener('resize',()=>{if(window.innerWidth>1100)setMobile(false);});
  const video=$('#v2-hero-video'), motion=$('#v2-motion'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let wantsMotion=!reduce.matches, inView=true, failed=false, triedFallback=false;
  function motionLabel(){
    motion.textContent=failed?t('Gerak tidak tersedia','Motion unavailable'):wantsMotion?t('Jeda gerak','Pause motion'):t('Putar gerak','Play motion');
    motion.setAttribute('aria-pressed',String(!wantsMotion));motion.disabled=failed;
  }
  function applyMotion(){
    if(!wantsMotion||!inView||document.hidden||failed){video.pause();motionLabel();return;}
    if(!video.getAttribute('src'))video.src=video.canPlayType('video/webm; codecs=vp9')?video.dataset.webm:video.dataset.mp4;
    video.play().catch(()=>{wantsMotion=false;motionLabel();});motionLabel();
  }
  video.addEventListener('error',()=>{if(!triedFallback&&video.getAttribute('src')===video.dataset.webm){triedFallback=true;video.src=video.dataset.mp4;applyMotion();return;}failed=true;video.hidden=true;motionLabel();});
  motion.addEventListener('click',()=>{wantsMotion=!wantsMotion;applyMotion();});
  reduce.addEventListener('change',()=>{wantsMotion=!reduce.matches;applyMotion();});
  document.addEventListener('visibilitychange',applyMotion);
  if('IntersectionObserver' in window){
    new IntersectionObserver((entries)=>{inView=entries[0].isIntersecting;applyMotion();},{threshold:.08}).observe($('.v2-hero'));
    const reveal=new IntersectionObserver((entries)=>entries.forEach(entry=>{if(entry.isIntersecting){if(!reduce.matches)entry.target.classList.add('v2-revealed');reveal.unobserve(entry.target);}}),{threshold:.08});
    $$('.v2-editorial-image,.v2-editorial-copy,.v2-finder-card,.feb-section-head,.feb-accred-strip,.v2-campus-grid').forEach(el=>reveal.observe(el));
  }else applyMotion();
  const form=$('#v2-finder-form'), result=$('#v2-finder-result'), next=$('#v2-finder-next'), back=$('#v2-finder-back'), error=$('#v2-finder-error');
  let step=0, answers=null;
  function showStep(focus=false){
    $$('[data-v2-step]').forEach((f,i)=>{f.hidden=i!==step;});$$('.v2-steps span').forEach((el,i)=>el.classList.toggle('is-complete',i<=step));
    $('#v2-step-count').textContent=(step+1)+' / 3';back.hidden=step===0;
    next.textContent=step===2?t('Lihat rekomendasi →','View recommendations →'):t('Lanjut →','Next →');
    error.textContent='';if(focus)$('[data-v2-step="'+step+'"] input').focus();
  }
  function applyFilters(a){
    $('[data-switch-profile="feb"]').click();
    for(const k of ['level','campus','lang'])$('[data-filter-group="'+k+'"] [data-val="'+a[k]+'"]').click();
    location.hash='programs';$('#comp-heading').setAttribute('tabindex','-1');$('#comp-heading').focus({preventScroll:true});
  }
  function renderResult(focus=false){
    const items=window.FEB_UGM_LOGIC.filterPrograms(window.FEB_UGM_DATA.programs,answers);
    result.replaceChildren();
    const h=document.createElement('h3');h.className='feb-heading';h.style.fontSize='1.7rem';h.textContent=items.length?t(items.length+' jalur sesuai pilihan',items.length+' matching pathways'):t('Belum ada kecocokan','No exact matches');result.append(h);
    const p=document.createElement('p');p.textContent=items.length?t('Lihat informasi program dan konfirmasi persyaratan pada portal resmi.','Explore the pathways and check official requirements.'):t('Coba ubah preferensi kampus atau bahasa.','Try changing campus or language preferences.');result.append(p);
    const list=document.createElement('ul');list.className='v2-result-list';
    items.forEach(item=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.openCurr=item.id;b.textContent=language()==='en'?item.title_en:item.title_id;li.append(b);list.append(li);});result.append(list);
    const actions=document.createElement('div');actions.className='v2-result-actions';
    if(items.length){const b=document.createElement('button');b.className='feb-btn feb-btn-orange';b.textContent=t('Lihat & bandingkan','Explore & compare');b.addEventListener('click',()=>applyFilters(answers));actions.append(b);}
    const restart=document.createElement('button');restart.className='feb-btn feb-btn-outline-ink';restart.textContent=t('Ulangi pencarian','Start again');restart.addEventListener('click',()=>{answers=null;step=0;form.reset();form.hidden=false;result.hidden=true;showStep(true);});actions.append(restart);result.append(actions);
    form.hidden=true;result.hidden=false;if(focus)result.focus();
  }
  next.addEventListener('click',()=>{const v=$('[data-v2-step="'+step+'"] input:checked');if(!v){error.textContent=t('Pilih satu opsi untuk melanjutkan.','Select an option to continue.');return;}if(step<2){step++;showStep(true);}else{answers=Object.fromEntries(new FormData(form));renderResult(true);}});
  back.addEventListener('click',()=>{if(step>0){step--;showStep(true);}});
  form.addEventListener('submit',e=>{e.preventDefault();next.click();});
  function translate(){document.documentElement.lang=language();$$('[data-v2-id]').forEach(el=>{el.textContent=language()==='en'?el.dataset.v2En:el.dataset.v2Id;});motionLabel();if(answers)renderResult();else showStep();$('.v2-editorial-image img').alt=t('Ilustrasi suasana pembelajaran di kampus Indonesia','Illustration of academic life on an Indonesian campus');}
  new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['data-lang']});
  translate();applyMotion();
})();
