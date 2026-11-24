#!/usr/bin/env python3
"""Read-only content provenance audit; writes CSV/JSON evidence, never application data."""
from pathlib import Path
from zipfile import ZipFile
import collections
import csv
import hashlib
import json
import re
import subprocess
import unicodedata
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / '.tmp/customer-audit-2026-11-24'
DOC = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
ODS = {'table': 'urn:oasis:names:tc:opendocument:xmlns:table:1.0', 'text': 'urn:oasis:names:tc:opendocument:xmlns:text:1.0', 'xlink': 'http://www.w3.org/1999/xlink'}

def normalized(value):
    return ' '.join(unicodedata.normalize('NFKC', value).split()).casefold()

def doc_paragraphs(name):
    with ZipFile(ROOT / 'customer-analysis' / name) as archive:
        root = ET.fromstring(archive.read('word/document.xml'))
        return [text for paragraph in root.findall('.//w:body/w:p', DOC)
                if (text := ''.join(t.text or '' for t in paragraph.findall('.//w:t', DOC)).strip())]

def source_photos():
    photos = []
    with ZipFile(ROOT / 'customer-analysis/nuovo sito (1).ods') as archive:
        root = ET.fromstring(archive.read('content.xml'))
        for table in root.findall('.//table:table', ODS):
            for row_no, row in enumerate(table.findall('table:table-row', ODS), 1):
                texts, links = [], []
                for cell in row:
                    texts += [''.join(p.itertext()) for p in cell.findall('.//text:p', ODS)]
                    links += [a.get('{'+ODS['xlink']+'}href', '') for a in cell.findall('.//text:a', ODS)]
                urls = list(dict.fromkeys(re.findall(r'https?://[^\s<>]+\.(?:jpg|jpeg|png)', ' '.join(texts+links))))
                for url in urls:
                    category = next(text.strip() for text in reversed(texts) if text.strip() in ['casa', 'museo', 'mueo'])
                    photos.append({'row': row_no, 'url': url, 'category': category, 'normalizedCategory': 'casa' if category == 'casa' else 'museum'})
    return photos

def main():
    script = "import {customerContent} from './frontend/src/data/customerContent.js';import {customerPhotos} from './frontend/src/data/customerPhotos.js';console.log(JSON.stringify({customerContent,customerPhotos}));"
    current = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', script], cwd=ROOT, text=True))
    rendered_file = EVIDENCE / 'rendered-it.json'
    rendered = json.loads(rendered_file.read_text())['pages'] if rendered_file.exists() else []
    published = {entry['id']: entry for entry in json.loads((EVIDENCE/'public-api.json').read_text())} if (EVIDENCE/'public-api.json').exists() else {}
    rows, text_checks = [], []
    def add(kind, source, reference, label, expected, actual, status, note):
        rows.append({'tipo': kind, 'fonte': source, 'riferimento': reference, 'contenuto': label, 'area_attesa': expected, 'uso_attuale': actual, 'esito': status, 'nota': note})
    # Paragraph numbers refer to nonempty body paragraphs; headings do not belong to adjacent descriptions.
    specs = [
        ('DESCRIZIONI per SITO.docx', 2, 'museumStory', 0, ['/', '/museo'], 'Nascita del Museo / associazione e missione'),
        ('DESCRIZIONI per SITO.docx', 4, 'poesia', 0, ['/eventi/e-poesia'], '…e Poesia'),
        ('DESCRIZIONI per SITO.docx', 6, 'presepe', 0, ['/eventi/un-giorno-da-presepe'], 'Un giorno da presepe'),
        ('Casa Museo e Museo da paura.docx', 2, 'casaMuseo', 0, ['/casa-museo'], 'Storia della Casa Museo'),
        ('Casa Museo e Museo da paura.docx', 4, 'paura', 0, ['/eventi/un-museo-da-paura'], 'Un museo da paura'),
    ]
    specs += [('Montefoscolibrì.docx', n, 'montefoscolibri', n-2, ['/eventi/montefoscolibri'], f'Montefoscolibrì, paragrafo {n}') for n in range(2,16)]
    paths_by_key = {'museumStory':['/','/museo'], 'casaMuseo':['/casa-museo'], 'poesia':['/eventi/e-poesia'], 'presepe':['/eventi/un-giorno-da-presepe'], 'paura':['/eventi/un-museo-da-paura'], 'montefoscolibri':['/eventi/montefoscolibri'], 'concorso':['/eventi/concorso-letterario']}
    docs = {name: doc_paragraphs(name) for name in {spec[0] for spec in specs}}
    for name, number, key, index, expected, label in specs:
        text = docs[name][number-1]
        matching = [(k,i) for k, values in current['customerContent'].items() for i,value in enumerate(values) if normalized(value)==normalized(text)]
        actual = sorted({path for k,i in matching for path in paths_by_key[k] if path!='/' or i==0})
        wrong = [path for path in actual if path not in expected]
        verified_rendered = [page['path'] for page in rendered if len(text)>80 and normalized(text) in normalized(page['text'])]
        status = 'DUPLICATO_FUORI_AREA' if wrong else 'CORRETTO' if all(path in actual for path in expected) else 'MANCANTE_O_DIVERSO'
        note = 'Confronto esatto, normalizzati solo Unicode e spazi. '
        if wrong: note += 'Presente anche fuori area: '+', '.join(wrong)+'. '
        if len(text)>80 and rendered: note += 'Presenza nel browser: '+', '.join(verified_rendered)+'.'
        elif len(text)<=80: note += 'Paragrafo breve: provenienza valutata sulla chiave dati, non sulla sola occorrenza lessicale.'
        add('testo', name, f'P{number}', label, '; '.join(expected), '; '.join(actual), status, note)
        text_checks.append({'source':name,'paragraph':number,'key':key,'index':index,'status':status,'wrongAreas':wrong,'renderedAreas':verified_rendered})
    for name, numbers in [('DESCRIZIONI per SITO.docx',[1,3,5]),('Casa Museo e Museo da paura.docx',[1,3]),('Montefoscolibrì.docx',[1])]:
        for number in numbers:
            add('titolo_documento', name, f'P{number}', docs[name][number-1], 'Titolo della propria sezione', 'Titoli UI equivalenti/abbreviati; alcuni titoli sono stati inglobati anche in blocchi sbagliati', 'RIFERIMENTO_DI_SEZIONE', 'Il titolo delimita i paragrafi seguenti; non autorizza a copiare il resto del documento in un’altra area.')
    photos = source_photos()
    current_by_url = {photo['url']: photo for photo in current['customerPhotos']}
    gallery = next((page for page in rendered if page['path']=='/galleria'), None)
    missing = []
    for photo in photos:
        current_photo = current_by_url.get(photo['url'])
        actual = [page['path'] for page in rendered if any(image['src']==photo['url'] for image in page['images'])]
        if current_photo and current_photo['category']=='museum': actual.append('carousel Home (selezione configurata di fallback)')
        notes = ['Categoria esplicita nel foglio: '+photo['category']+'.']
        if photo['category']=='mueo': notes.append('Refuso normalizzato a museum nel codice.')
        if not current_photo:
            status='OMESSA';missing.append(photo);notes.append('URL presente in collegamento ipertestuale: non estratto nel repertorio attuale.')
        elif current_photo['category'] != photo['normalizedCategory']: status='CATEGORIA_ERRATA'
        elif any(path.startswith('/eventi/') for path in actual): status='ASSOCIAZIONE_EVENTO_NON_DOCUMENTATA';notes.append('Foto generale attribuita a un evento dall’indice, non da un’indicazione del cliente.')
        else: status='CATEGORIA_COERENTE'
        if current_photo and gallery and '/galleria' not in actual: notes.append('Non rilevata nella galleria renderizzata.')
        expected='Casa Museo / galleria generale' if photo['normalizedCategory']=='casa' else 'Museo / galleria generale; nessuna associazione a uno specifico evento'
        add('foto', 'nuovo sito (1).ods', f'Foglio1!R{photo["row"]}:A/N', photo['url'], expected, '; '.join(dict.fromkeys(actual)) or 'Non presente', status, ' '.join(notes))
    for page in rendered:
        if page['path'].startswith('/eventi/'):
            add('assegnazione_immagine_evento','frontend/src/pages/EventDetail.jsx','archive[index % archive.length]',page['path'],'Solo foto attribuita al relativo evento da fonti o amministratore','; '.join(image['src'] for image in page['images']) or 'Nessuna','NON_DOCUMENTATA','L’ordine delle foto Museo determina la copertina: nel foglio non esiste una corrispondenza evento/foto.')
        for background in page['backgrounds']:
            add('sfondo', 'CSS del frontend', page['path'], background['url'], 'Asset verificabile per la sezione e gestibile dalla libreria', background['className'], 'FUORI_REPERTORIO', 'URL storico non presente nei 34 riferimenti fotografici; gli screenshot non forniscono questa associazione URL/area.')
    descriptions=['Home precedente','Pagina Museo precedente','Museo e dintorni precedente, da sostituire con Casa Museo','Galleria precedente','Elenco Eventi precedente, con esempi datati','Contatti precedenti, orari e recapiti']
    for i,label in enumerate(descriptions,1):
        add('screenshot','nuovo sito (1).ods',f'media/image{i}.png',label,'Riferimento visivo/editoriale delle modifiche, non foto da esporre','Esaminato visivamente','CLASSIFICATO','Stesse sei immagini presenti nelle tre copie ODS e nel file XLSX (confronto SHA-256). Non importare le schermate come fotografie.')
    add('immagine_header_documento','Montefoscolibrì.docx','word/media/image2.png','Gruppo Banco BPM - Uso Interno','Nessuna area del sito: elemento dell’intestazione del documento','Non pubblicata','ESCLUSIONE_CORRETTA','Esaminata visivamente e localizzata nelle tre intestazioni Word. Non è una foto del festival.')
    add('titolo_home','nuovo sito (1).ods / nuovo sito.xlsx','ODS Foglio1!R4 / XLSX D6','Casa Museo di Andrea Vaccà Berlinghieri vs Casa Museo Vaccà Berlinghieri','Denominazione da riconciliare fra versioni','Il titolo attuale usa la versione XLSX','DISCREPANZA_TRA_FONTI','I fogli concordano sulle aree, non sulla presenza di “di Andrea” nel titolo. Non correggere arbitrariamente la denominazione.')
    add('contenuto_mancante','DOCX e fogli','Concorso letterario','Descrizione autonoma Concorso letterario','Testo specifico del Concorso','Frase sull’origine di Montefoscolibrì','ATTRIBUZIONE_ERRATA','Il riferimento al Concorso in Montefoscolibrì non equivale alla sua descrizione. Lo screenshot riporta esempi storici ma non un testo completo generale.')
    add('contenuto_mancante','DOCX e fogli',"Un museo sotto un’altra luce",'Descrizione evento','Testo specifico del relativo evento','Nessuna descrizione','NON_FORNITO','Mantenere la lacuna esplicita; non riutilizzare testi di altri eventi.')
    add('orari_contatti','nuovo sito (1).ods','media/image6.png','Orari, email, telefono e indirizzo','Contatti','Contatti e informazioni condivise','COERENTE_CON_SCREENSHOT','Confrontati visivamente: estivo10:30–12:30/15:30–19:30; invernale10–12/15–18; ultimo ingresso30min; feriali su prenotazione; museoccm@gmail.com;3200291217;Via Andrea Vaccà49. Conferma attualità non eseguita.')
    add('social','nuovo sito (1).ods','Foglio1!R53','Collegamenti Facebook e Instagram','Contatti','Link presenti','REQUISITO_PRESENTE_PROFILI_NON_DOCUMENTATI','Il foglio chiede i link, senza specificare gli URL ufficiali; identità dei profili non certificata da questo audit.')
    for name, note in [('/prenotazioni','Richiesta prenotazione e blocchi Home rimossi'),('/museo-e-dintorni','Pagina non pubblica; sostituita dalla Casa Museo'),('/contatti','Sezione scuole e proposte didattiche rimossa')]:
        add('rimozione_richiesta','nuovo sito (1).ods','Istruzioni pagina',note,name,'Codice attuale coerente','COERENTE','Confronto rotte e markup; i vecchi file sorgente non equivalgono a pagine pubblicate.')
    add('modello_eventi','Utente,24 novembre2026','Istruzione successiva ai fogli','Elenco Eventi ricercabile e amministrabile','/eventi','Dropdown fisso e redirect Galleria','REQUISITO_SUPERATO_DALL_UTENTE','L’istruzione più recente dell’utente prevale sul vecchio dropdown del foglio; adeguamento ancora aperto.')
    add('riuso_testo','DESCRIZIONI per SITO.docx','P2, Nascita','Stesso testo in Home e Museo','Storia/associazione/missione in Home e storia Museo','Paragrafo presente in entrambe le aree','COERENTE_MA_DA_DISTINGUERE_EDITORIALMENTE','La fonte fornisce un unico blocco: il riuso fra queste due aree ha una base documentale, diversamente dai testi di eventi inseriti nelle pagine Museo/Casa Museo.')
    add('logo','Screenshot del foglio','Logo presente nei sei screenshot','Marchio originale del museo','Identità del museo','Emblema SVG generico nel nuovo header','NON_DERIVATO_DAL_MARCHIO_FORNITO','Il logo negli screenshot è diverso dall’emblema del frontend. Serve il file originale o una decisione di identità visiva; non estrarre o ridisegnare arbitrariamente il marchio.')
    add('footer','Materiali cliente / codice precedente','Reti e partner','Rete Museale Valdera, Famiglie al Museo, Piccoli Musei, Terre di Pisa','Affiliazioni confermate','Link ereditati nel footer','DA_CONFERMARE','Rete Museale Valdera è menzionata nello screenshot Museo storico, il cui testo era da sostituire; gli altri legami non sono attestati dai nuovi DOCX/fogli. Non si deduce una conferma attuale.')
    add('anteprima_documento','nuovo sito.ods','Thumbnails/thumbnail.png','Miniatura del documento ODS','Nessuna area pubblica','Non pubblicata','ESCLUSIONE_CORRETTA','Anteprima del file, non asset fotografico fornito per una pagina.')
    summary={'date':'2026-11-24','scope':'Fonti locali e sito compilato locale, lingua italiana; nessuna modifica applicativa o ai dati CMS','documents':3,'docBodyParagraphs':25,'descriptiveParagraphsChecked':len(specs),'textIssues':[check for check in text_checks if check['status']!='CORRETTO'],'sourcePhotoCount':len(photos),'sourcePhotoCategories':dict(collections.Counter(photo['category'] for photo in photos)),'frontendPhotoCount':len(current_by_url),'omittedPhotos':missing,'embeddedScreenshots':6,'documentHeaderImageExcluded':1,'runtimePages':len(rendered),'browserErrors':json.loads(rendered_file.read_text()).get('errors',[]) if rendered_file.exists() else None,'cmsOverrideSnapshot':published,'limitations':['Nessuna approvazione editoriale o verifica diritti','Nessuna associazione evento/foto fornita nei materiali','Disponibilità HTTP dei34URL non verificata','Nessun audit completo delle traduzioni EN/DE: struttura condivisa contiene gli stessi errori di collocazione','Nessuna correzione applicativa eseguita in questa attività di verifica']}
    summary['descriptiveParagraphsAvailableInCorrectArea']=sum(1 for name,n,key,i,expected,label in specs if i<len(current['customerContent'][key]) and normalized(docs[name][n-1])==normalized(current['customerContent'][key][i]))
    target=ROOT/'docs/audit-contenuti-cliente-2026-11-24'
    with target.with_suffix('.csv').open('w',encoding='utf-8-sig',newline='') as stream:
        writer=csv.DictWriter(stream,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
    target.with_suffix('.json').write_text(json.dumps({'summary':summary,'entries':rows},ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:v for k,v in summary.items() if k in ['descriptiveParagraphsChecked','descriptiveParagraphsAvailableInCorrectArea','sourcePhotoCount','frontendPhotoCount','runtimePages','browserErrors']},ensure_ascii=False))
    print('Righe inventario:',len(rows),'errori attribuzione testo:',sum(len(check['wrongAreas']) for check in text_checks),'foto omesse:',len(missing))
    print('CSV/JSON:',target)

if __name__=='__main__':
    main()
