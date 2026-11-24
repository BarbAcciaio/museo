import { createRequire } from 'node:module'
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const require=createRequire(new URL('../frontend/package.json',import.meta.url))
const {chromium}=require('playwright')
const base=process.env.MUSEO_URL||'http://127.0.0.1:8081'
const browser=await chromium.launch({headless:true,args:['--no-sandbox']})
const context=await browser.newContext({baseURL:base,viewport:{width:1440,height:1000}})
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
const report={base,checks:[],event:null}
let token
try{
 await page.goto('/amministrazione')
 await page.getByLabel('Email',{exact:true}).fill(process.env.MUSEO_ADMIN_EMAIL||'admin@museo.local')
 await page.getByLabel('Password',{exact:true}).fill(process.env.MUSEO_ADMIN_PASSWORD||'Montefoscoli-Locale-2026!')
 await page.getByRole('button',{name:'Accedi',exact:true}).click();await page.getByRole('heading',{name:'Gestione eventi',exact:true}).waitFor()
 await page.reload();await page.getByRole('heading',{name:'Gestione eventi',exact:true}).waitFor();report.checks.push('real browser login and session reload')
 const call=async(path,method='GET',data)=>{const response=await context.request.fetch('/api/v1'+path,{method,data,headers:token?{'X-CSRF-Token':token}:{}});const json=await response.json();assert.ok(response.ok(),`${method} ${path}: ${response.status()} ${JSON.stringify(json.error)}`);return json.data}
 token=(await call('/auth/session')).csrfToken
 const media=await call('/admin/media');assert.equal(media.filter(m=>m.sourceUrl?.includes('/2017/02/')).length,34)
 for(const item of media.filter(m=>m.sourceUrl)){const response=await context.request.get('/api/v1/media/'+item.id);assert.equal(response.status(),200);assert.ok((await response.body()).length>0)}report.checks.push('34 imported files available from local media API')
 const photos=media.filter(m=>m.approved)
 const slug='verification-'+Date.now()
 const payload={slug,category:'categoria-libera',status:'published',publishAt:'2099-01-01T12:00',coverMediaId:photos[0].id,eventStartAt:'2030-01-01T10:30',eventEndAt:'2030-01-03T12:00',translations:{it:{title:'Caffè & tradizioni <verifica>',body:'Contenuto di prova temporaneo',excerpt:'Incontro di verifica'},de:{body:'Deutscher Prüftext'}}}
 const event=await call('/admin/events','POST',payload);report.event={id:event.id,slug};await writeFile('backend/storage/verification-proof.json',JSON.stringify(report.event))
 assert.equal((await context.request.get('/api/v1/events/'+slug)).status(),404);report.checks.push('scheduled publication excluded')
 await call('/admin/events/'+event.id,'PATCH',{publishAt:null})
 await call(`/admin/events/${event.id}/gallery`,'PUT',{mediaIds:[photos[1].id]})
 const response=await page.goto(`/eventi/${slug}?lang=de`);assert.equal(response.status(),200)
 await page.getByRole('heading',{level:1,name:payload.translations.it.title,exact:true}).waitFor()
 await page.getByText('Deutscher Prüftext',{exact:true}).waitFor();assert.equal(await page.locator('main time').count(),2)
 assert.equal(await page.locator('.gallery-item').count(),1);report.checks.push('arbitrary new slug, multilingual fallback, cover, gallery, start/end dates')
 const html=await(await context.request.get(`/eventi/${slug}?lang=de`)).text();assert.match(html,/<title>Caffè &amp; tradizioni &lt;verifica&gt;/);assert.match(html,/hreflang="en"/)
 const sitemap=await(await context.request.get('/sitemap.xml')).text();assert.ok(sitemap.includes('/eventi/'+slug));report.checks.push('server metadata escaping, canonical/hreflang and dynamic sitemap')
 await page.goto('/eventi?q=CAFFE');await page.getByRole('link',{name:payload.translations.it.title,exact:true}).waitFor();report.checks.push('live accent-insensitive search')
 await page.screenshot({path:'.tmp/completamento-feature/events-live.png',fullPage:true})
 await call('/admin/events/'+event.id,'DELETE')
 assert.equal((await context.request.get('/api/v1/events/'+slug)).status(),404)
 assert.equal((await context.request.get('/eventi/'+slug)).status(),404)
 assert.ok(!(await(await context.request.get('/sitemap.xml')).text()).includes('/eventi/'+slug));report.checks.push('archive removes API, server detail and sitemap')
 for(const [path,status] of [['/eventi',200],['/eventi/not-a-real-event',404],['/_private/backend/data/customer-manifest.json',403],['/prenotazioni',404],['/pianifica-visita',404]])assert.equal((await context.request.get(path)).status(),status,path)
 report.checks.push('public routes and private manifest protection')
 await call('/auth/logout','POST',{});assert.equal((await call('/auth/session')).authenticated,false);report.checks.push('logout')
 assert.deepEqual(errors,[])
}finally{
 if(report.event&&token){await context.request.delete('/api/v1/admin/events/'+report.event.id,{headers:{'X-CSRF-Token':token}}).catch(()=>{})}
 report.errors=errors;await mkdir('.tmp/completamento-feature',{recursive:true});await writeFile('.tmp/completamento-feature/release-proof.json',JSON.stringify(report,null,2)+'\n');await browser.close()
}
console.log(JSON.stringify(report,null,2))
