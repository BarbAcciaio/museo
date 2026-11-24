import {test,expect} from '@playwright/test'
test('catalog opens a structural page editor without asking for a slug',async({page})=>{
  await page.route('**/api/v1/admin/**',r=>r.fulfill({json:{data:[],error:null}}))
  await page.route('**/api/v1/auth/session',r=>r.fulfill({json:{data:{authenticated:true,role:'admin',csrfToken:'test-token'},error:null}}))
  await page.route('**/api/v1/admin/page-catalog',r=>r.fulfill({json:{data:[{id:'galleria',slug:'galleria',aliases:[],path:'/galleria',labelKey:'cms.sections.galleria'}],error:null}}))
  let saved
  await page.route('**/api/v1/admin/pages',r=>{if(r.request().method()==='POST'){saved=r.request().postDataJSON();return r.fulfill({json:{data:{id:20,...saved},error:null}})}return r.fulfill({json:{data:[],error:null}})})
  await page.goto('/amministrazione?area=pages')
  await page.getByRole('button',{name:'Galleria fotografica',exact:true}).click()
  await expect(page.getByLabel('Indirizzo breve',{exact:true})).toHaveAttribute('readonly','')
  await page.getByLabel('Titolo IT',{exact:true}).fill('Introduzione aggiornata')
  await page.getByLabel('Testo IT',{exact:true}).fill('Introduzione della galleria')
  await page.getByRole('button',{name:'Salva contenuto'}).click()
  await expect.poll(()=>saved?.slug).toBe('galleria')
})
test('catalog reuses a historical alias and updates it without creating another record',async({page})=>{
 const item={id:7,slug:'museo',status:'published',sortOrder:0,coverMediaId:null,translations:{it:{title:'Titolo esistente',body:'Testo originale'},en:{},de:{}}}
 await page.route('**/api/v1/admin/**',r=>r.fulfill({json:{data:[],error:null}}))
 await page.route('**/api/v1/auth/session',r=>r.fulfill({json:{data:{authenticated:true,role:'admin',csrfToken:'test-token'},error:null}}))
 await page.route('**/api/v1/admin/page-catalog',r=>r.fulfill({json:{data:[{id:'museo-storia',slug:'museo-storia',aliases:['museo'],path:'/museo',labelKey:'cms.sections.museo-storia'}],error:null}}))
 await page.route('**/api/v1/admin/pages',r=>{expect(r.request().method()).toBe('GET');return r.fulfill({json:{data:[item],error:null}})})
 let updated
 await page.route('**/api/v1/admin/pages/7',r=>{expect(r.request().method()).toBe('PATCH');updated=r.request().postDataJSON();return r.fulfill({json:{data:{...item,...updated},error:null}})})
 await page.goto('/amministrazione?area=pages')
 await page.getByRole('button',{name:'Museo — storia',exact:true}).click()
 await expect(page.getByLabel('Indirizzo breve',{exact:true})).toHaveValue('museo')
 await page.getByLabel('Testo IT',{exact:true}).fill('Testo sostitutivo')
 await page.getByRole('button',{name:'Salva contenuto'}).click()
 await expect.poll(()=>updated?.slug).toBe('museo')
})
test('partial German body is saved even when its title is left untranslated',async({page})=>{
 await page.route('**/api/v1/admin/**',r=>r.fulfill({json:{data:[],error:null}}))
 await page.route('**/api/v1/auth/session',r=>r.fulfill({json:{data:{authenticated:true,role:'admin',csrfToken:'test-token'},error:null}}))
 await page.route('**/api/v1/admin/page-catalog',r=>r.fulfill({json:{data:[{id:'museo-storia',slug:'museo-storia',aliases:['museo'],labelKey:'cms.sections.museo-storia'}],error:null}}))
 let saved
 await page.route('**/api/v1/admin/pages',r=>{if(r.request().method()==='POST'){saved=r.request().postDataJSON();return r.fulfill({json:{data:{id:71,...saved},error:null}})}return r.fulfill({json:{data:[],error:null}})})
 await page.goto('/amministrazione?area=pages')
 await page.getByRole('button',{name:'Museo — storia',exact:true}).click()
 await page.getByLabel('Titolo IT',{exact:true}).fill('Titolo italiano')
 await page.getByLabel('Testo DE',{exact:true}).fill('Nur deutscher Text')
 await page.getByRole('button',{name:'Salva contenuto'}).click()
 await expect.poll(()=>saved?.translations.de?.body).toBe('Nur deutscher Text')
 expect(saved.removeTranslations).not.toContain('de')
})
