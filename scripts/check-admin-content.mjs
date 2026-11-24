import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// Local-only integrated check. Restores configurations and deletes only its own records.
const root = fileURLToPath(new URL('../', import.meta.url))
const base = process.env.MUSEO_URL || 'http://127.0.0.1:8080'
assert(['127.0.0.1', 'localhost'].includes(new URL(base).hostname), 'This check is local-only')
let cookie = '', token = '', media
const prefix = `check-admin-${Date.now()}`
const created = []
async function request(path, method = 'GET', body, expected = 200, csrf = true) {
  const headers = { Cookie: cookie }
  if (token && csrf) headers['X-CSRF-Token'] = token
  if (body !== undefined && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body) }
  const response = await fetch(`${base}/api/v1${path}`, { method, headers, body })
  for (const value of response.headers.getSetCookie()) cookie = value.split(';')[0]
  const raw = await response.text()
  assert.equal(response.status, expected, `${method} ${path}: unexpected status ${response.status}`)
  return raw.startsWith('{') ? JSON.parse(raw).data : raw
}
const bootstrap = 'require "autoload.php"; $db=\\Museo\\Database\\Connection::fromConfig(\\Museo\\Config::fromEnvironment()->database()); $in=json_decode(stream_get_contents(STDIN),true); '
function database(code, input = {}) {
  const run = spawnSync('docker', ['compose', '-f', 'devops/compose.yaml', 'exec', '-T', 'php', 'php', '-r', bootstrap + code], { cwd: root, input: JSON.stringify(input), encoding: 'utf8', timeout: 30000 })
  assert.equal(run.status, 0, 'Database fixture operation failed; inspect local Docker logs')
  return run.stdout ? JSON.parse(run.stdout) : null
}
const digestCode = '$out=[]; foreach(["content_items","content_translations","content_media","media","site_settings"] as $table){$rows=$db->query("SELECT * FROM ".$table)->fetchAll(PDO::FETCH_ASSOC);usort($rows,fn($a,$b)=>strcmp(json_encode($a),json_encode($b)));$out[$table]=hash("sha256",json_encode($rows));} echo json_encode($out);'
const initialDigest = database(digestCode)
const snapshot = database('$out=["settings"=>[],"owners"=>[]];foreach(["media.home-carousel","media.public-gallery","site.contact.draft","site.contact.published"] as $key){$q=$db->prepare("SELECT * FROM site_settings WHERE setting_key=?");$q->execute([$key]);$out["settings"][$key]=$q->fetch(PDO::FETCH_ASSOC);}foreach(["home-carousel","public-gallery"] as $slot){$q=$db->prepare("SELECT * FROM content_items WHERE type=\'media_collection\' AND slug=?");$q->execute([$slot]);$row=$q->fetch(PDO::FETCH_ASSOC);$links=[];if($row){$q=$db->prepare("SELECT * FROM content_media WHERE content_id=?");$q->execute([$row["id"]]);$links=$q->fetchAll(PDO::FETCH_ASSOC);}$out["owners"][$slot]=["row"=>$row,"links"=>$links];}echo json_encode($out);')
let failure
try {
  for (const path of ['/admin/media-collections/home-carousel', '/admin/site-settings', '/admin/page-catalog']) await request(path, 'GET', undefined, 401)
  await request('/auth/login', 'POST', { email: process.env.MUSEO_ADMIN_EMAIL || 'admin@museo.local', password: process.env.MUSEO_ADMIN_PASSWORD || 'Montefoscoli-Locale-2026!' })
  token = (await request('/auth/session')).csrfToken
  for (const path of ['/admin/media-collections/home-carousel', '/admin/site-settings', '/admin/events/1/gallery']) await request(path, 'PUT', {}, 403, false)
  console.log('PASS authentication and CSRF on new routes')
  const form = new FormData()
  form.set('file', new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC', 'base64')], { type: 'image/png' }), 'check.png')
  form.set('alt_it', 'Immagine di prova'); form.set('alt_en', 'Test photograph'); form.set('title', prefix)
  media = await request('/admin/media', 'POST', form, 201)
  await request(`/admin/media/${media.id}`, 'PATCH', { approved: true })
  for (const slot of ['home-carousel', 'public-gallery']) await request(`/admin/media-collections/${slot}`, 'PUT', { mode: 'custom', mediaIds: [media.id] })
  for (const mediaIds of [{}, {0:media.id}, [String(media.id)]]) {
    await request('/admin/media-collections/home-carousel','PUT',{mode:'custom',mediaIds},422)
    assert.equal((await request('/media-collections/home-carousel')).items[0].id,media.id)
  }
  const event = await request('/admin/events', 'POST', { slug: prefix, category: 'concorso-letterario', status: 'draft', coverMediaId: media.id, translations: { it: { title: 'Collaudo', body: 'Testo italiano' }, en: { title: 'Test event' } } }, 201)
  created.push(event.id)
  await request(`/admin/events/${event.id}/gallery`, 'PUT', { mediaIds: [media.id] })
  await request(`/events/${event.id}/gallery`, 'GET', undefined, 404)
  await request(`/admin/events/${event.id}`, 'PATCH', { status: 'published' })
  assert.equal((await request(`/events/${event.id}/gallery?locale=de`)).items[0].altLocale, 'it')
  const translated = (await request('/events?category=concorso-letterario&locale=en')).find(item => item.id === event.id)
  assert.equal(translated.title, 'Test event'); assert.equal(translated.body, 'Testo italiano'); assert.equal(translated.fieldLocales.body, 'it')
  await request('/admin/media-collections/home-carousel', 'PUT', { mode: 'custom', mediaIds: [] })
  assert.deepEqual((await request('/media-collections/home-carousel')).items, [])
  assert.equal((await request('/media-collections/public-gallery')).items[0].id, media.id)
  assert.equal((await request('/admin/media')).find(item => item.id === media.id).usages.length, 3)
  await request(`/admin/media/${media.id}`, 'DELETE', undefined, 409)
  await request(`/admin/media/${media.id}`, 'PATCH', { approved: false })
  assert.deepEqual((await request('/media-collections/public-gallery')).items, [])
  assert.equal((await request('/media-collections/public-gallery')).mode, 'custom')
  assert.deepEqual((await request(`/events/${event.id}/gallery`)).items, [])
  await request(`/media/${media.id}`, 'GET', undefined, 404)
  console.log('PASS image reuse, independent removal, intentional empty, draft isolation, withdrawal and deletion protection')
  const catalog = await request('/admin/page-catalog')
  const pages = await request('/admin/pages')
  const section = catalog.find(entry => entry.id.startsWith('iniziativa-') && !pages.some(page => [entry.slug, ...entry.aliases].includes(page.slug)))
  assert(section, 'No unused initiative section available for safe fixture')
  const page = await request('/admin/pages', 'POST', { slug: section.slug, status: 'published', translations: { it: { title: prefix, body: 'Introduzione di collaudo' }, de: { title: 'Einleitung' } } }, 201)
  created.push(page.id)
  const publicSection = await request(`/page-sections/${section.id}?locale=de`)
  assert.equal(publicSection.title, 'Einleitung'); assert.equal(publicSection.body, 'Introduzione di collaudo'); assert.equal(publicSection.fieldLocales.body, 'it')
  await request(`/admin/pages/${page.id}`,'PATCH',{translations:{de:{title:'',body:'Deutscher Text'}}})
  const partial=await request(`/page-sections/${section.id}?locale=de`)
  assert.equal(partial.title,prefix);assert.equal(partial.body,'Deutscher Text');assert.equal(partial.fieldLocales.title,'it')
  const contacts = { status: 'published', phone: '+39 333 1234567', email: 'test@example.com', facebook: 'https://www.facebook.com/test', instagram: '', translations: { it: { address: 'Via Test', city: 'Montefoscoli', summerHours: '10–12', winterHours: '11–13', openingNote: 'Domenica', lastEntryNote: '30 minuti', weekdayNote: 'Su prenotazione' }, en: { openingNote: 'Sunday' } } }
  await request('/admin/site-settings', 'PUT', contacts)
  await request('/admin/site-settings', 'PUT', { ...contacts, status: 'draft', email: 'draft@example.com' })
  const contact = await request('/site-settings?locale=en'); assert.equal(contact.email, 'test@example.com'); assert.equal(contact.openingNote, 'Sunday'); assert.equal(contact.fieldLocales.weekdayNote, 'it')
  await request('/admin/site-settings', 'PUT', { ...contacts, facebook: 'javascript:alert(1)' }, 422)
  console.log('PASS initiative editing, field-language fallback, shared settings draft/publication and validation')
} catch (error) { failure = error } finally {
  try {
    database('$db->beginTransaction();try{foreach($in["owners"] as $slot=>$original){$q=$db->prepare("SELECT id FROM content_items WHERE type=\'media_collection\' AND slug=?");$q->execute([$slot]);$id=$q->fetchColumn();if($id)$db->prepare("DELETE FROM content_media WHERE content_id=?")->execute([$id]);if(!$original["row"]&&$id)$db->prepare("DELETE FROM content_items WHERE id=?")->execute([$id]);foreach($original["links"] as $row)$db->prepare("INSERT INTO content_media (content_id,media_id,usage_type,sort_order) VALUES (?,?,?,?)")->execute(array_values($row));}foreach($in["settings"] as $key=>$row){$db->prepare("DELETE FROM site_settings WHERE setting_key=?")->execute([$key]);if($row)$db->prepare("INSERT INTO site_settings (setting_key,setting_value,updated_at) VALUES (?,?,?)")->execute(array_values($row));}$db->commit();}catch(Throwable $e){$db->rollBack();throw $e;}', snapshot)
    database('foreach($in["ids"] as $id){$q=$db->prepare("SELECT slug FROM content_items WHERE id=?");$q->execute([$id]);$slug=$q->fetchColumn();if($slug!==false&&!str_starts_with($slug,$in["prefix"])&&!str_starts_with($slug,"iniziativa-"))throw new RuntimeException("Unexpected fixture owner");$db->prepare("DELETE FROM content_items WHERE id=?")->execute([$id]);}', { ids: created, prefix })
    if (media) await request(`/admin/media/${media.id}`, 'DELETE')
    if (token) await request('/auth/logout', 'POST')
    assert.deepEqual(database(digestCode), initialDigest, 'Persistent application data changed after fixture cleanup')
    console.log('PASS exact configuration restoration, fixture cleanup, unchanged persistent application data and logout')
  } catch (error) { failure = failure ? new AggregateError([failure, error], 'Check and cleanup failed') : error }
}
if (failure) throw failure
