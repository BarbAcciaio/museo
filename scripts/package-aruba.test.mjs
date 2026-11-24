import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, rmdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { renameWithRetry } from './rename-retry.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const script = join(root, 'scripts', 'package-aruba.mjs')
const scratch = join(root, 'release', `.package-test-${randomUUID()}`)
const output = join(scratch, 'ftp')

test('retries transient Windows rename errors without retrying other failures', () => {
  let attempts = 0
  renameWithRetry('source', 'target', () => { if (++attempts < 3) throw Object.assign(new Error('locked'), { code: 'EPERM' }) }, () => {}, () => false)
  assert.equal(attempts, 3)
  attempts = 0
  assert.throws(() => renameWithRetry('source', 'target', () => { attempts++; throw Object.assign(new Error('no space'), { code: 'ENOSPC' }) }, () => {}, () => false))
  assert.equal(attempts, 1)
  attempts = 0
  assert.throws(() => renameWithRetry('source', 'target', () => { attempts++; throw Object.assign(new Error('occupied'), { code: 'EPERM' }) }, () => {}, () => true))
  assert.equal(attempts, 1)
})

test('assembles a protected FTP tree from the built frontend and PHP runtime', (context) => {
  const storageDirectory = join(root, 'backend', 'storage')
  const storageDirectoryExisted = existsSync(storageDirectory)
  const mediaDirectory = join(storageDirectory, 'media')
  const mediaDirectoryExisted = existsSync(mediaDirectory)
  const uploadSentinel = join(mediaDirectory, `.package-test-${randomUUID()}.txt`)
  rmSync(output, { recursive: true, force: true })
  mkdirSync(scratch, { recursive: true })
  mkdirSync(mediaDirectory, { recursive: true })
  writeFileSync(uploadSentinel, 'must stay local')
  const result = spawnSync(process.execPath, [script, '--out', output], { cwd: root, encoding: 'utf8' })
  context.after(() => {
    rmSync(scratch, { recursive: true, force: true })
    rmSync(uploadSentinel, { force: true })
    if (!mediaDirectoryExisted) rmdirSync(mediaDirectory)
    if (!storageDirectoryExisted) rmdirSync(storageDirectory)
  })

  assert.equal(result.status, 0, result.stderr || result.stdout)
  assert.ok(existsSync(join(output, '_private', 'backend', 'data', 'customer-manifest.json')))
  assert.ok(existsSync(join(output, 'index.html')))
  assert.ok(existsSync(join(output, 'assets')))
  assert.ok(existsSync(join(output, '.htaccess')))
  assert.ok(existsSync(join(output, 'api.php')))
  assert.match(readFileSync(join(output, '.user.ini'), 'utf8'), /upload_max_filesize\s*=\s*8M/)
  assert.match(readFileSync(join(output, '.user.ini'), 'utf8'), /post_max_size\s*=\s*9M/)
  assert.ok(existsSync(join(output, '_private', '.htaccess')))
  assert.ok(existsSync(join(output, '_private', 'backend', 'public', 'api.php')))
  assert.ok(existsSync(join(output, '_private', 'backend', 'autoload.php')))
  assert.ok(existsSync(join(output, '_private', 'backend', 'bin', 'create-admin.php')))
  assert.ok(existsSync(join(output, '_private', 'backend', 'bin', 'migrate.php')))
  assert.ok(existsSync(join(output, '_private', 'backend', 'src', 'Http', 'Request.php')))
  assert.ok(existsSync(join(output, '_private', 'backend', 'database', 'migrations', '001_initial_schema.sql')))
  assert.equal(existsSync(join(output, '_private', 'backend', 'config', 'local.php')), false)

  const publicRules = readFileSync(join(output, '.htaccess'), 'utf8')
  const privateRules = readFileSync(join(output, '_private', '.htaccess'), 'utf8')
  assert.match(publicRules, /api\/v1/)
  assert.match(privateRules, /Require all denied/)
  const shippedPaths = []
  const collect = (directory, prefix = '') => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name
      shippedPaths.push(path)
      if (entry.isDirectory()) collect(join(directory, entry.name), path)
    }
  }
  collect(output)
  for (const forbidden of [
    'node_modules', '/tests/', '/vendor/', 'composer.lock', 'package-lock.json',
    'local.php', '/.env', '/devops/', 'Dockerfile', 'compose.yaml', 'media/', 'storage/', 'uploads/',
    uploadSentinel.split(/[\\/]/).at(-1),
  ]) {
    assert.equal(shippedPaths.some((path) => `/${path}`.includes(forbidden)), false, `${forbidden} must not be shipped`)
  }
})

test('refuses to overwrite a non-empty output directory', (context) => {
  const occupied = join(scratch, 'occupied')
  rmSync(occupied, { recursive: true, force: true })
  mkdirSync(occupied, { recursive: true })
  writeFileSync(join(occupied, 'keep.txt'), 'user data')
  context.after(() => rmSync(scratch, { recursive: true, force: true }))

  const result = spawnSync(process.execPath, [script, '--out', occupied], { cwd: root, encoding: 'utf8' })
  assert.notEqual(result.status, 0)
  assert.equal(readFileSync(join(occupied, 'keep.txt'), 'utf8'), 'user data')
})

test('refuses output paths that overlap source modules', () => {
  const result = spawnSync(process.execPath, [script, '--out', 'frontend'], { cwd: root, encoding: 'utf8' })
  assert.notEqual(result.status, 0)
  assert.ok(existsSync(join(root, 'frontend', 'package.json')))
})
