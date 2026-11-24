#!/usr/bin/env python3
"""Verify corrected source data without overwriting the historical audit."""
import importlib.util
import json
import subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('audit',root/'scripts/audit-customer-content.py')
audit=importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)
script="import {customerContent} from './frontend/src/data/customerContent.js';import {customerPhotos} from './frontend/src/data/customerPhotos.js';console.log(JSON.stringify({customerContent,customerPhotos}));"
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=root,text=True))
checks=[('DESCRIZIONI per SITO.docx',2,'museumStory',0),('DESCRIZIONI per SITO.docx',4,'poesia',0),('DESCRIZIONI per SITO.docx',6,'presepe',0),('Casa Museo e Museo da paura.docx',2,'casaMuseo',0),('Casa Museo e Museo da paura.docx',4,'paura',0)]
checks += [('Montefoscolibrì.docx',n,'montefoscolibri',n-2) for n in range(2,16)]
for name,number,key,index in checks:
    assert audit.normalized(audit.doc_paragraphs(name)[number-1])==audit.normalized(data['customerContent'][key][index]),(name,number,key)
for key in ['museumStory','casaMuseo','poesia','presepe','paura']:
    assert len(data['customerContent'][key])==1,key
assert data['customerContent']['concorso']==[]
source={p['url']:p['normalizedCategory'] for p in audit.source_photos()}
actual={p['url']:p['category'] for p in data['customerPhotos']}
assert len(source)==len(data['customerPhotos'])==34
assert source==actual
print('PASS: 19 descriptive paragraphs in the proper sections; no mixed blocks; 34/34 source URLs and categories exact.')
