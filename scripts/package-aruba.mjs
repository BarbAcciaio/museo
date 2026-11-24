import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, rmdirSync, writeFileSync } from 'node:fs'
import { renameWithRetry } from './rename-retry.mjs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const releaseRoot = join(repositoryRoot, 'release')
const defaultOutput = join(releaseRoot, 'aruba', 'ftp')

function parseOutput(args) {
  let output = defaultOutput
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === '--out' && args[index + 1]) {
      const value = args[index + 1]
      output = isAbsolute(value) ? resolve(value) : resolve(repositoryRoot, value)
      index += 1
    } else {
      throw new Error(`Argomento non riconosciuto: ${args[index]}`)
    }
  }
  return output
}

function assertSafeOutput(output) {
  const relativeOutput = relative(releaseRoot, output)
  if (!relativeOutput || relativeOutput === '..' || relativeOutput.startsWith(`..${sep}`) || isAbsolute(relativeOutput)) {
    throw new Error('La cartella di output deve trovarsi dentro release/.')
  }
  if (existsSync(output)) {
    const entries = readdirSync(output)
    if (entries.length > 0) {
      throw new Error('La cartella di output esiste e contiene già file; scegli una nuova cartella per non sovrascriverli.')
    }
    rmdirSync(output)
  }
}

function copyRequired(source, destination) {
  if (!existsSync(source)) {
    throw new Error(`File richiesto non trovato: ${relative(repositoryRoot, source)}`)
  }
  cpSync(source, destination, { recursive: true, errorOnExist: true, force: false })
}

function main() {
  const output = parseOutput(process.argv.slice(2))
  const frontendBuild = join(repositoryRoot, 'frontend', 'dist')
  const backendRoot = join(repositoryRoot, 'backend')
  const stage = `${output}.tmp-${process.pid}`
  const privateBackend = join(stage, '_private', 'backend')

  assertSafeOutput(output)
  if (existsSync(stage)) {
    throw new Error('Esiste già una cartella temporanea di assemblaggio; rimuovila dopo averne verificato il contenuto.')
  }

  try {
    if (!existsSync(join(frontendBuild, 'index.html'))) {
      throw new Error('Build frontend non trovata o priva di index.html; esegui prima la build Vite.')
    }
    mkdirSync(stage, { recursive: true })
    cpSync(frontendBuild, stage, { recursive: true, errorOnExist: true, force: false })
    mkdirSync(privateBackend, { recursive: true })
    copyRequired(join(backendRoot, 'src'), join(privateBackend, 'src'))
    copyRequired(join(backendRoot, 'autoload.php'), join(privateBackend, 'autoload.php'))
    mkdirSync(join(privateBackend, 'public'), { recursive: true })
    copyRequired(join(backendRoot, 'public', 'api.php'), join(privateBackend, 'public', 'api.php'))
    copyRequired(join(backendRoot, 'public', 'site.php'), join(privateBackend, 'public', 'site.php'))
    copyRequired(join(backendRoot, 'database', 'migrations'), join(privateBackend, 'database', 'migrations'))
    copyRequired(join(backendRoot, 'bin'), join(privateBackend, 'bin'))
    copyRequired(join(backendRoot, 'data'), join(privateBackend, 'data'))
    mkdirSync(join(privateBackend, 'config'), { recursive: true })
    copyRequired(join(backendRoot, 'config', 'config.example.php'), join(privateBackend, 'config', 'config.example.php'))

    mkdirSync(join(stage, '_private'), { recursive: true })
    writeFileSync(join(stage, '_private', '.htaccess'), "Require all denied\nOptions -Indexes\n", { flag: 'wx' })
    writeFileSync(join(stage, 'api.php'), "<?php\n\nrequire __DIR__ . '/_private/backend/public/api.php';\n", { flag: 'wx' })
    writeFileSync(join(stage, 'site.php'), "<?php\n\ndefine('MUSEO_PUBLIC_ROOT', __DIR__);\nrequire __DIR__ . '/_private/backend/public/site.php';\n", { flag: 'wx' })
    writeFileSync(join(stage, 'robots.txt'), "User-agent: *\nDisallow: /amministrazione\nDisallow: /api/\n", { flag: 'wx' })
    writeFileSync(join(stage, '.user.ini'), "upload_max_filesize = 8M\npost_max_size = 9M\n", { flag: 'wx' })
    writeFileSync(join(stage, '.htaccess'), [
      'Options -Indexes',
      'RewriteEngine On',
      'RewriteRule ^_private(?:/|$) - [F,L]',
      'RewriteRule ^api/v1(?:/.*)?$ api.php [QSA,L]',
      'RewriteRule ^$ site.php [QSA,L]',
      'RewriteCond %{REQUEST_FILENAME} -f [OR]',
      'RewriteCond %{REQUEST_FILENAME} -d',
      'RewriteRule ^ - [L]',
      'RewriteRule ^ site.php [QSA,L]',
      '',
    ].join('\n'), { flag: 'wx' })

    mkdirSync(dirname(output), { recursive: true })
    renameWithRetry(stage, output)
    process.stdout.write(`Pacchetto FTP creato: ${relative(repositoryRoot, output)}\n`)
  } catch (error) {
    if (existsSync(stage)) rmSync(stage, { recursive: true, force: true })
    throw error
  }
}

try {
  main()
} catch (error) {
  process.stderr.write(`${error.message}\n`)
  process.exitCode = 1
}
