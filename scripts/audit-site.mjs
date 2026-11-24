import { createRequire } from 'node:module'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const require=createRequire(new URL('../frontend/package.json',import.meta.url))
const { chromium }=require('playwright')
const { default:AxeBuilder }=require('@axe-core/playwright')
const base=process.env.MUSEO_URL||'http://127.0.0.1:8081'
const events=await (await fetch(base+'/api/v1/events?locale=it')).json()
assert.ok(Array.isArray(events.data))
const paths=['/','/museo','/casa-museo','/galleria','/contatti','/eventi',...events.data.map(e=>'/eventi/'+e.slug)]
const browser=await chromium.launch({headless:true,args:['--no-sandbox']})
const report={base,date:new Date().toISOString(),checks:[],errors:[],limitations:['Automated axe scan plus targeted keyboard/DOM checks; not a full WCAG conformity assessment.','Editorial approval, image rights and Aruba hosting are not certified by this audit.']}
await mkdir('.tmp/completamento-feature',{recursive:true})
try{
 for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
  const context=await browser.newContext({viewport});const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message))
  await page.addInitScript(()=>localStorage.setItem('museo-cookie-consent','essential'))
  for(const path of paths){
   const response=await page.goto(base+path);await page.locator('h1').waitFor();await page.waitForTimeout(250)
   const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
   const dom=await page.evaluate(()=>({title:document.title,h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,overflow:document.documentElement.scrollWidth>innerWidth,canonical:document.querySelector('link[rel=canonical]')?.href,alternates:[...document.querySelectorAll('link[hreflang]')].map(e=>({lang:e.hreflang,url:e.href})),brokenImages:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)}))
   report.checks.push({path,viewport:viewport.width,status:response.status(),...dom,violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))})
   if(['/','/eventi','/galleria'].includes(path))await page.screenshot({path:`.tmp/completamento-feature/${path==='/'?'home':path.slice(1)}-${viewport.width}.png`,fullPage:true})
   process.stdout.write(`${viewport.width} ${path}: ${result.violations.length} axe violations\n`)
  }
  await page.goto(base+'/eventi');await page.locator('h1').waitFor();await page.keyboard.press('Tab');
  report.checks.push({keyboard:'skip link',viewport:viewport.width,focused:await page.evaluate(()=>document.activeElement.className)})
  await page.keyboard.press('Enter');report.checks.push({keyboard:'skip target',viewport:viewport.width,focused:await page.evaluate(()=>document.activeElement.id)})
  await page.close()
 }
 for(const lang of ['en','de']){
  const context=await browser.newContext();const page=await context.newPage();await page.goto(`${base}/eventi?lang=${lang}`);await page.getByRole('searchbox').waitFor()
  report.checks.push({language:lang,htmlLang:await page.locator('html').getAttribute('lang'),eventsLink:await page.locator('footer a[href*="/eventi"]').getAttribute('href')});await page.close()
 }
 const xml=await(await fetch(base+'/sitemap.xml')).text();report.sitemap={hasIndex:xml.includes('/eventi</loc>'),events:events.data.every(e=>xml.includes('/eventi/'+e.slug)),languages:['?lang=en','?lang=de'].every(l=>xml.includes(l))}
}finally{await browser.close();await writeFile('docs/audit-tecnico-2026-11-24.json',JSON.stringify(report,null,2)+'\n')}
assert.deepEqual(report.errors,[])

for(const c of report.checks.filter(c=>'path' in c)){assert.equal(c.status,200,c.path);assert.equal(c.h1,1,c.path);assert.equal(c.main,1,c.path);assert.equal(c.overflow,false,c.path);assert.deepEqual(c.brokenImages,[],c.path);assert.deepEqual(c.violations,[],`${c.viewport} ${c.path}`);assert.equal(c.alternates.length,3,c.path)}
