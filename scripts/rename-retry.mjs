import { existsSync, renameSync } from 'node:fs'

export function renameWithRetry(source, target, rename = renameSync, wait = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms), exists = existsSync) {
  for (let attempt = 0; ; attempt += 1) {
    try { rename(source, target); return }
    catch (error) {
      if (attempt >= 4 || !['EPERM', 'EBUSY'].includes(error.code) || exists(target)) throw error
      wait(100 * (attempt + 1))
    }
  }
}
