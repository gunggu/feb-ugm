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
  // A timed, four-chapter original montage; no third-party animation or media dependency.
  const hero=$('.v2-hero'), motion=$('#v2-motion'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=$$('.v2-scene'), picks=$$('[data-scene-pick]'), caption=$('#v2-scene-headline'), chapters=$('.v2-film-chapters');
  const captions=[
    ['Ruang untuk bertumbuh.','A place to grow.'],
    ['Ilmu yang mengubah cara berpikir.','Knowledge that changes how we think.'],
    ['Memimpin dengan integritas.','Lead with integrity.'],
    ['Berkarya untuk masa depan.','Shape a better future.']
  ];
  const interval=5200;
  let current=0, wantsMotion=!reduce.matches, inView=true, timer=null, frame=0;
  function isPlaying(){return wantsMotion&&inView&&!document.hidden&&!reduce.matches;}
  function motionLabel(){
    motion.textContent=wantsMotion&&!reduce.matches?t('Jeda gerak','Pause motion'):t('Putar gerak','Play motion');
    motion.setAttribute('aria-pressed',String(!wantsMotion||reduce.matches));
    hero.classList.toggle('v2-playing',isPlaying());
  }
  function paintCaption(animate=false){
    const portal=root.dataset.profile==='feb';
    caption.hidden=!portal;
    hero.classList.toggle('v2-has-caption',portal);
    if(portal){
      caption.textContent=captions[current][language()==='en'?1:0];
      if(animate&&!reduce.matches){caption.classList.remove('v2-caption-enter');void caption.offsetWidth;caption.classList.add('v2-caption-enter');}
    }
  }
  function showScene(index, animate=true){
    current=index;hero.dataset.scene=String(index);
    scenes.forEach((el,i)=>el.classList.toggle('is-current',i===index));
    picks.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    paintCaption(animate);
    clearTimeout(timer);
    if(isPlaying())timer=setTimeout(()=>showScene((current+1)%scenes.length),interval);
  }
  function applyMotion(){
    motionLabel();clearTimeout(timer);
    if(isPlaying())timer=setTimeout(()=>showScene((current+1)%scenes.length),interval);
  }
  motion.hidden=false;chapters.hidden=false;
  motion.addEventListener('click',()=>{
    if(reduce.matches){showScene((current+1)%scenes.length,false);return;}
    wantsMotion=!wantsMotion;applyMotion();
  });
  picks.forEach((el,i)=>el.addEventListener('click',()=>{wantsMotion=false;showScene(i,!reduce.matches);applyMotion();}));
  function syncPreferences(){wantsMotion=!reduce.matches;motion.hidden=reduce.matches;applyMotion();}
  reduce.addEventListener('change',syncPreferences);
  document.addEventListener('visibilitychange',applyMotion);
  // Pause timed montage when it leaves the viewport; never intercept scrolling.
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;applyMotion();},{threshold:.12}).observe(hero);
    const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){if(!reduce.matches)entry.target.classList.add('v2-revealed');reveal.unobserve(entry.target);}
    }),{threshold:.12});
    function observeReveals(){
      $$('.v2-editorial-image,.v2-editorial-copy,.v2-finder-card,.feb-section-head,.feb-accred-strip,.v2-campus-grid,.feb-stat-card,.feb-prog-card,.feb-dept-card,.feb-event-card,.feb-metric-item').forEach(el=>{
        if(el.dataset.v2Observed)return;el.dataset.v2Observed='1';
        const i=el.parentElement?Array.from(el.parentElement.children).indexOf(el):0;
        el.style.setProperty('--stagger',Math.min(i,5)*95+'ms');
        reveal.observe(el);
      });
    }
    observeReveals();
    new MutationObserver(observeReveals).observe(root,{childList:true,subtree:true});
  }
  const editorial=$('.v2-editorial-image');
  function scrollAnimation(){
    frame=0;if(reduce.matches){hero.style.setProperty('--scroll-shift','0px');editorial.style.setProperty('--story-shift','0px');return;}
    const r=hero.getBoundingClientRect(), er=editorial.getBoundingClientRect();
    hero.style.setProperty('--scroll-shift',Math.min(110,Math.max(0,-r.top*.24))+'px');
    editorial.style.setProperty('--story-shift',Math.max(-30,Math.min(30,(innerHeight/2-er.top-er.height/2)*.10))+'px');
  }
  window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(scrollAnimation);},{passive:true});
  reduce.addEventListener('change',scrollAnimation);
  new MutationObserver(()=>paintCaption(false)).observe(root,{attributes:true,attributeFilter:['data-profile']});
  showScene(0,false);syncPreferences();scrollAnimation();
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
  function translate(){document.documentElement.lang=language();$$('[data-v2-id]').forEach(el=>{el.textContent=language()==='en'?el.dataset.v2En:el.dataset.v2Id;});motionLabel();paintCaption(false);if(answers)renderResult();else showStep();$('.v2-editorial-image img').alt=t('Ilustrasi suasana pembelajaran di kampus Indonesia','Illustration of academic life on an Indonesian campus');}
  new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['data-lang']});
  translate();applyMotion();
})();
