import { test, expect } from '@playwright/test'
const pixel='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
const event={id:710,slug:'laboratorio-libero',category:'laboratori',title:'Caffè e tradizioni',excerpt:'Un incontro aperto',body:'Storie del territorio',location:'Montefoscoli',fieldLocales:{title:'it',body:'it',excerpt:'it'},coverUrl:null}
async function setup(page) {
 await page.route('**/api/v1/**',r=>r.fulfill({status:404,json:{data:null,error:{code:'not_found'}}}))
 await page.route('**/api/v1/site-settings?**',r=>r.fulfill({json:{data:null,error:null}}))
 await page.route('**/api/v1/media-collections/**',r=>r.fulfill({json:{data:{mode:'custom',items:[]},error:null}}))
 await page.route('**/api/v1/events?**',r=>r.fulfill({json:{data:[event,{...event,id:711,slug:'concerto',title:'Concerto',category:'musica',body:'Suoni',excerpt:''}],error:null}}))
 await page.route('**/api/v1/events/laboratorio-libero?**',r=>r.fulfill({json:{data:event,error:null}}))
 await page.route('**/api/v1/events/710/gallery?**',r=>r.fulfill({json:{data:{items:[]},error:null}}))
}
test('events search ignores accents, combines categories, and persists in URL and history',async({page})=>{
 await setup(page);await page.goto('/eventi?lang=en&q=CAFFE')
 await expect(page).toHaveURL(/\/eventi\?/)
 await expect(page.locator('.event-card')).toHaveCount(1)
 await expect(page.getByRole('searchbox')).toHaveValue('CAFFE')
 await page.getByRole('searchbox').fill('')
 await expect(page.locator('.event-card')).toHaveCount(2)
 await page.getByRole('button',{name:'musica',exact:true}).click()
 await expect(page.locator('.event-card')).toHaveCount(1)
 await page.getByRole('searchbox').fill('caffe')
 await expect(page.locator('.event-card')).toHaveCount(0)
 await expect(page).toHaveURL(/q=caffe/)
})
test('new event outside historical catalog has a detail and a return link',async({page})=>{
 await setup(page);await page.goto('/eventi/laboratorio-libero?lang=de')
 await expect(page.getByRole('heading',{level:1,name:event.title})).toBeVisible()
 await expect(page.getByText(event.body,{exact:true})).toHaveAttribute('lang','it')
 await expect(page.getByRole('link',{name:/Veranstaltungen/}).last()).toHaveAttribute('href','/eventi?lang=de')
 await expect(page.locator('.customer-story__photo')).toHaveCount(0)
})
test('event API failure is displayed as unavailable, not nonexistent',async({page})=>{
 await setup(page);await page.route('**/api/v1/events/laboratorio-libero?**',r=>r.fulfill({status:503,json:{data:null,error:{code:'unavailable'}}}))
 await page.goto('/eventi/laboratorio-libero')
 await expect(page.getByRole('alert')).toBeVisible()
 await expect(page.getByRole('heading',{name:'Pagina non trovata'})).toHaveCount(0)
})
for(const path of ['/contatti','/galleria'])test(`text-only CMS failure is reported on ${path}`,async({page})=>{
 await setup(page);await page.route('**/api/v1/page-sections/**',r=>r.fulfill({status:503,json:{data:null,error:{code:'unavailable'}}}))
 await page.goto(path);await expect(page.getByText('Alcuni contenuti non sono disponibili. Riprova più tardi.',{exact:true})).toHaveCount(1)
})
test('lightbox propagates the fallback alternative text language',async({page})=>{
 await setup(page);await page.route('**/api/v1/media-collections/public-gallery?**',r=>r.fulfill({json:{data:{mode:'custom',items:[{id:1,url:pixel,category:'museum',alt:'Interno italiano',altLocale:'it'}]},error:null}}))
 await page.goto('/galleria?lang=de');await page.locator('.gallery-item').click()
 await expect(page.locator('.yarl__slide_current img')).toHaveAttribute('lang','it')
})
for(const path of ['/','/museo','/galleria'])test(`API failure never restores unmanaged remote photos on ${path}`,async({page})=>{
 await setup(page)
 await page.route('**/api/v1/media-collections/**',r=>r.fulfill({status:503,json:{data:null,error:{code:'unavailable'}}}))
 await page.route('**/api/v1/page-sections/**',async r=>{await new Promise(resolve=>setTimeout(resolve,300));return r.fulfill({status:503,json:{data:null,error:{code:'unavailable'}}})})
 const remote=[];page.on('request',r=>{if(r.url().includes('/wp-content/'))remote.push(r.url())})
 await page.goto(path);await page.getByRole('heading',{level:1}).waitFor();await page.waitForTimeout(500)
 expect(remote).toEqual([])
 await expect(page.locator('main img[src*="wp-content"]')).toHaveCount(0)
})
test('event details show both dates and an end-only date',async({page})=>{
 await setup(page)
 let start='2030-01-01 10:30:00'
 await page.route('**/api/v1/events/laboratorio-libero?**',r=>r.fulfill({json:{data:{...event,eventStartAt:start,eventEndAt:'2030-01-03 12:00:00'},error:null}}))
 await page.goto('/eventi/laboratorio-libero')
 await expect(page.locator('main time')).toHaveCount(2)
 await expect(page.locator('main time').last()).toHaveAttribute('datetime','2030-01-03T12:00:00')
 start=null;await page.reload();await expect(page.locator('main time')).toHaveCount(1)
})
