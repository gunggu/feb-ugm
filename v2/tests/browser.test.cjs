const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const errors=[],failed=[];
const page=await browser.newPage({viewport:{width:1440,height:900}});
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('localhost'))failed.push(r.url())});
await page.goto('http://localhost:8765/v2/',{waitUntil:'domcontentloaded'});await page.waitForSelector('.feb-prog-card');await page.screenshot({path:'audit-output/feb-desktop.png'});console.log('desktop cards',await page.locator('.feb-prog-card').count());
const count=await page.locator('.feb-prog-card').count();assert(count>=8);
await page.locator('#v2-mega-trigger').click();assert(await page.locator('#v2-mega-panel').isVisible());await page.locator('#v2-mega-panel [data-switch-profile="mba"]').click();assert.equal(await page.locator('#feb-root').getAttribute('data-profile'),'mba');assert(!(await page.locator('#v2-mega-panel').isVisible()));
for(const profile of ['feb','s1','ppak','mba','maksi','mep','md']){
 await page.locator('#prodi-switcher').selectOption(profile);assert.equal(await page.locator('#feb-root').getAttribute('data-profile'),profile);assert((await page.locator('.feb-prog-card').count())>0);
}
await page.locator('#prodi-switcher').selectOption('feb');
await page.locator('[data-lang-btn=en]').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('#v2-finder-next').textContent(),'Next →');
await page.locator('[data-lang-btn=id]').click();
await page.locator('#btn-header-theme').click();assert(await page.locator('.feb-header.is-dark').count());await page.locator('#btn-header-theme').click();
await page.locator('#btn-wp-map').click();assert(await page.locator('#feb-root.is-wp-map').count());await page.locator('#btn-wp-map').click();
await page.locator('#v2-finder-next').click();assert((await page.locator('#v2-finder-error').textContent()).length>0);
await page.locator('input[name=level][value=s2]').check();await page.locator('#v2-finder-next').click();await page.locator('input[name=campus][value=all]').check();await page.locator('#v2-finder-next').click();await page.locator('input[name=lang][value=all]').check();await page.locator('#v2-finder-next').click();assert(await page.locator('#v2-finder-result').isVisible());assert((await page.locator('.v2-result-list li').count())>=1);
await page.locator('.v2-result-list button').first().click();assert(await page.locator('[data-modal=curriculum]').isVisible());assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('data-close-modal')),'');await page.keyboard.press('Escape');assert(!(await page.locator('[data-modal=curriculum]').isVisible()));
await page.getByRole('button',{name:'Lihat & bandingkan'}).click();assert(await page.locator('[data-filter-group=level] [data-val=s2].is-active').count());
await page.locator('#prodi-switcher').selectOption('feb');assert.equal(await page.locator('.feb-prog-card').count(),count);
for(let i=0;i<3;i++)await page.locator('[data-toggle-compare]').filter({hasText:'+ Bandingkan'}).first().click();
assert.equal(await page.locator('.feb-dock-chip').count(),3);
await page.locator('#btn-open-compare').click();assert.equal(await page.locator('.feb-compare-table thead th').count(),4);await page.keyboard.press('Escape');await page.locator('#btn-clear-compare').click();assert(!(await page.locator('#compare-dock').isVisible()));
await page.locator('[data-campus-art=jakarta]').click();assert(await page.locator('[data-art-panel=jakarta].is-active').count());
await page.locator('[data-wave="1"]').click();assert(await page.locator('[data-wave="1"].is-active').count());
await page.locator('[data-evt-cat="research"]').click();assert(await page.locator('[data-evt-cat="research"].is-active').count());
await page.locator('[data-open-modal=brochure]').first().click();await page.locator('#form-brochure button[type=submit]').click();assert.match(await page.locator('#brochure-status').textContent(),/Tidak ada email/);await page.keyboard.press('Escape');
await page.locator('[data-open-rsvp]').first().click();await page.locator('#form-rsvp button[type=submit]').click();assert.match(await page.locator('#rsvp-status').textContent(),/Tidak ada reservasi/);await page.keyboard.press('Escape');
await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(500);const video=await page.locator('video').evaluate(v=>({paused:v.paused,readyState:v.readyState,error:v.error?.message}));console.log('video',video);assert(!video.error);
await page.locator('#v2-motion').scrollIntoViewIfNeeded();await page.locator('#v2-motion').click();assert(await page.locator('video').evaluate(v=>v.paused));await page.screenshot({path:'audit-output/feb-desktop2.png'});
for(const width of [320,390,768,1024,1440]){
 await page.setViewportSize({width,height:844});await page.goto('http://localhost:8765/v2/',{waitUntil:'domcontentloaded'});await page.waitForSelector('.feb-prog-card');const metrics=await page.evaluate(()=>({vw:innerWidth,doc:document.documentElement.scrollWidth,body:document.body.scrollWidth,hero:document.querySelector('.v2-hero').getBoundingClientRect().height}));console.log('viewport',width,metrics);if(width===390||width===320)await page.screenshot({path:'audit-output/feb-mobile-'+width+'.png'});if(metrics.doc>width+1)console.log('overflow candidates',await page.evaluate(()=>Array.from(document.querySelectorAll('body *')).filter(el=>el.getClientRects().length&&el.getBoundingClientRect().right>innerWidth+2&&!el.closest('.feb-ribbon-inner')).map(el=>({tag:el.tagName,class:typeof el.className==='string'?el.className:'svg',right:Math.round(el.getBoundingClientRect().right),width:Math.round(el.getBoundingClientRect().width)})).slice(0,30)));assert(metrics.doc<=width+1);if(width===390){await page.locator('#v2-mobile-menu').click();assert(await page.locator('#v2-primary-nav').isVisible());await page.locator('#v2-mega-trigger').click();assert(await page.locator('#v2-mega-panel').isVisible());await page.locator('#v2-mega-panel [data-switch-profile=ppak]').click();assert.equal(await page.locator('#feb-root').getAttribute('data-profile'),'ppak');}}
const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await reduced.goto('http://localhost:8765/v2/');assert(await reduced.locator('video').evaluate(v=>v.paused&&!v.getAttribute('src')));await reduced.close();
console.log('page errors',errors,'failed local responses',failed);assert.equal(errors.length,0);assert.equal(failed.length,0);
await browser.close();console.log('PASS');
})().catch(e=>{console.error(e);process.exit(1)});
