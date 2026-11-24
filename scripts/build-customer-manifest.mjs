import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { customerContent } from '../frontend/src/data/customerContent.js'
import { customerContentEn } from '../frontend/src/data/customerContent.en.js'
import { customerContentDe } from '../frontend/src/data/customerContent.de.js'
import { customerPhotos } from '../frontend/src/data/customerPhotos.js'
const locales=['it','en','de']
const content={it:customerContent,en:customerContentEn,de:customerContentDe}
const labels=Object.fromEntries(await Promise.all(locales.map(async l=>[l,JSON.parse(await readFile(new URL(`../frontend/src/i18n/locales/${l}.json`,import.meta.url),'utf8'))])))
const specs=[['concorso-letterario','concorso'],['montefoscolibri','montefoscolibri'],['e-poesia','poesia'],['un-museo-da-paura','paura'],['museo-sotto-un-altra-luce',null],['un-giorno-da-presepe','presepe']]
const translations=(key,title)=>Object.fromEntries(locales.map(l=>[l,{title:title(l),body:key?content[l][key].join('\n\n'):'',excerpt:''}]))
const photos=customerPhotos.map(p=>({...p,alt_it:p.alt,alt_en:p.category==='casa'?'Vaccà Berlinghieri House Museum':'Museum of Rural Life in Montefoscoli',alt_de:p.category==='casa'?'Hausmuseum Vaccà Berlinghieri':'Museum der bäuerlichen Kultur in Montefoscoli'}))
const base='https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2018/05/'
const backgrounds=[{url:base+'museo3.jpg',slots:['museum-background','house-background']},{url:base+'museo4.jpg',slots:['gallery-background']},{url:base+'montefoscoli.jpg',slots:['contact-background']}]
const manifest={version:1,photos,backgrounds,events:specs.map(([slug,key])=>({slug,category:'cultura',status:'published',translations:translations(key,l=>labels[l].initiatives[slug])})),pages:[
 {slug:'museo-storia',status:'published',translations:translations('museumStory',l=>labels[l].nav.museum),photoUrl:photos.find(p=>p.category==='museum').url},
 {slug:'casa-museo',status:'published',translations:translations('casaMuseo',l=>labels[l].nav.house),photoUrl:photos.find(p=>p.category==='casa').url},
],collections:{'home-carousel':photos.filter(p=>p.category==='museum' && p.id<=29).map(p=>p.url),'public-gallery':photos.map(p=>p.url)}}
const target=new URL('../backend/data/customer-manifest.json',import.meta.url)
await mkdir(new URL('../backend/data/',import.meta.url),{recursive:true})
await writeFile(target,JSON.stringify(manifest,null,2)+'\n')
process.stdout.write(`Manifest: ${photos.length} photos, ${manifest.events.length} events, ${backgrounds.length} historical backgrounds\n`)
