import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export function auditCommits(commits, ledger) {
  const entries = new Map()
  for (const entry of ledger.entries) {
    if (entries.has(entry.id)) throw new Error(`duplicate entry: ${entry.id}`)
    if (!['To be ported', 'Ported', 'Excluded'].includes(entry.status)) throw new Error(`invalid status: ${entry.status}`)
    if (entry.status === 'Ported' && (!/^[a-f0-9]{40}$/.test(entry.demoCommit || '') || !entry.authorizedRequest?.trim() || !entry.verification?.trim())) throw new Error(`Missing porting evidence: ${entry.id}`)
    if (entry.status === 'Excluded' && !entry.exclusionDecision?.trim()) throw new Error(`Missing exclusion decision: ${entry.id}`)
    entries.set(entry.id, entry)
  }
  return commits.filter(commit => {
    if (/^Demo-Tracking-Only: true\s*$/m.test(commit.message) && commit.paths.length > 0 && commit.paths.every(path => ['docs/demo/PORTING.md', 'PROJECT_STATUS.md'].includes(path))) return false
    if ([...entries.values()].some(entry => (entry.sourceCommits || []).includes(commit.hash))) return false
    const ids = [...commit.message.matchAll(/^Demo-Change:\s*([\w.-]+)\s*$/gm)].map(match => match[1])
    return !ids.some(id => entries.has(id))
  })
}

function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
  const raw = readFileSync(resolve(root, 'docs/demo/PORTING.md'), 'utf8')
  const block = raw.match(/```json\s*([\s\S]*?)```/)
  if (!block) throw new Error('Missing machine-readable porting ledger')
  const ledger = JSON.parse(block[1])
  git(['merge-base', '--is-ancestor', ledger.baseline, ledger.developmentBranch])
  const range = `${ledger.baseline}..${ledger.developmentBranch}`
  const hashes = git(['rev-list', '--reverse', range]).split('\n').filter(Boolean)
  const commits = hashes.map(hash => ({ hash, message: git(['show', '-s', '--format=%B', hash]), paths: git(['diff-tree', '--root', '--no-commit-id', '--name-only', '-r', hash]).split('\n').filter(Boolean) }))
  const missing = auditCommits(commits, ledger)
  if (missing.length) throw new Error(`Missing To be ported entries:\n${missing.map(commit => `${commit.hash} ${commit.message.split('\n')[0]}`).join('\n')}`)
  console.log(`Demo porting audit passed: ${commits.length} development commits covered. Demo branch unchanged.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main() } catch (error) { console.error(error.message); process.exitCode = 1 }
}
