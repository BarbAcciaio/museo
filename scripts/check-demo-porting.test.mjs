import test from 'node:test'
import assert from 'node:assert/strict'
import { auditCommits } from './check-demo-porting.mjs'

const hash = 'a'.repeat(40)
const entry = { id: 'DEV-001', status: 'To be ported', sourceCommits: [] }
test('every uncovered advancement including documentation fails', () => {
  assert.equal(auditCommits([{hash, message:'docs: change guide', paths:['README.md']}], {entries:[]}).length, 1)
})
test('change trailer or exact source hash covers an advancement', () => {
  assert.deepEqual(auditCommits([{hash, message:'fix: behavior\n\nDemo-Change: DEV-001', paths:['backend/src/Config.php']}], {entries:[entry]}), [])
  assert.deepEqual(auditCommits([{hash, message:'fix: behavior', paths:['backend/src/Config.php']}], {entries:[{...entry, sourceCommits:[hash]}]}), [])
})
test('tracking-only trailer cannot hide application or ordinary documentation changes', () => {
  const commit={hash, message:'docs: update porting evidence\n\nDemo-Tracking-Only: true', paths:['docs/demo/PORTING.md','PROJECT_STATUS.md']}
  assert.deepEqual(auditCommits([commit], {entries:[]}), [])
  assert.equal(auditCommits([{...commit,paths:['README.md']}], {entries:[]}).length, 1)
  assert.equal(auditCommits([{...commit,paths:['backend/src/Config.php']}], {entries:[]}).length, 1)
})
test('unknown status or duplicate identifiers fails explicitly', () => {
  assert.throws(()=>auditCommits([], {entries:[{...entry,status:'done'}]}), /status/)
  assert.throws(()=>auditCommits([], {entries:[entry,entry]}), /duplicate/)
})
test('ported and excluded states require recorded evidence and authorization', () => {
  assert.throws(()=>auditCommits([], {entries:[{...entry,status:'Ported'}]}), /evidence/)
  assert.throws(()=>auditCommits([], {entries:[{...entry,status:'Excluded'}]}), /decision/)
  assert.deepEqual(auditCommits([], {entries:[{...entry,status:'Ported',authorizedRequest:'User request',demoCommit:hash,verification:'Native reset checks passed'}]}), [])
})
