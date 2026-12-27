import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

/** Sinov uchun nusxa: ixtiyoriy ruxsatlar oldindan berilgan, chunki headless Chrome’da ruxsat oynasini bosib bo‘lmaydi. */
export function ruxsatliNusxa(manba = resolve(import.meta.dirname, '..')) {
  const papka = mkdtempSync(join(tmpdir(), 'yv-nusxa-'))
  cpSync(manba, papka, { recursive: true, filter: (y) => !/[\\/](node_modules|\.git|sinov|dokon|yordamchi|tests)$/.test(y) })
  const yol = join(papka, 'manifest.json'), m = JSON.parse(readFileSync(yol, 'utf8'))
  m.permissions.push(...m.optional_permissions)
  delete m.optional_permissions
  m.host_permissions = m.optional_host_permissions
  delete m.optional_host_permissions
  writeFileSync(yol, JSON.stringify(m))
  return papka
}
