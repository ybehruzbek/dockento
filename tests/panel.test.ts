import assert from 'node:assert/strict'
import { test } from 'node:test'
import { kontrast, manzilRangi, mavzuManifesti, ortacha, qoplama, tusla, versiyaOl, yorugmi } from '../panel-hisob.js'

const kul = (...x: number[]) => x.flatMap((g) => [g, g, g, 255])

test('fon davomi: rasm CSS cover va 50% 60% dagidek tushadi', () => {
  assert.deepEqual(qoplama({ w: 100, h: 100 }, { x: 0, y: 0, w: 200, h: 100 }), { x: 0, y: -60, w: 200, h: 200 })
  assert.deepEqual(qoplama({ w: 400, h: 100 }, { x: -10, y: -10, w: 200, h: 100 }), { x: -110, y: -10, w: 400, h: 100 })
})

test('fon davomi: yozuv rangi rasmni kam o‘zgartiradiganidan', () => {
  for (const [d, ha] of [[kul(255, 250, 245), true], [kul(10, 20, 30), false], [kul(75, 240), true], [kul(40, 90, 120), false]] as [number[], boolean][]) assert.equal(yorugmi(d), ha, String(d))
})

test('fon davomi: har nuqtada yozuv o‘qiladi, osmon rangi saqlanadi, bulut o‘zgarmaydi', () => {
  const ranglar = [[0, 0, 0], [255, 255, 255], [0, 0, 255], [255, 0, 0], [0, 60, 90], [10, 90, 110], [128, 128, 128], [240, 246, 246], [120, 200, 60]]
  for (const yorug of [true, false]) for (const r of ranglar) {
    const c = tusla([...r, 255], yorug).slice(0, 3)
    assert.ok(kontrast(c, yorug ? [22, 22, 26] : [255, 255, 255]) >= 4.4, `${r} → ${c}`)
  }
  const [r, g, b] = tusla([0, 60, 90, 255], true)
  assert.ok(b - r > 40 && b > g, `moviy qolishi kerak: ${[r, g, b]}`)
  const bulut = tusla([240, 246, 246, 255], true)
  assert.ok(Math.abs(bulut[0] - 240) < 8, String(bulut))
  assert.deepEqual(ortacha(kul(0, 100)), [50, 50, 50])
})

test('fon davomi: manifest Chrome talabiga mos', () => {
  const m = mavzuManifesti({ yorug: true, rang: [1, 2, 3], versiya: versiyaOl(Date.UTC(2026, 11, 27, 23, 59, 59)) })
  assert.match(m.version, /^\d+\.\d+\.\d+$/)
  assert.ok(m.version.split('.').every((x: string) => +x <= 65535))
  for (const c of Object.values(m.theme.colors)) assert.ok(c.length >= 3 && c.slice(0, 3).every((x: number) => Number.isInteger(x) && x >= 0 && x <= 255))
  assert.ok(!('permissions' in m))
})

test('fon davomi: manzil qatori paneldan yetarlicha ajraladi, aks holda Chrome rangni o‘zi almashtiradi', () => {
  for (const [rang, yorug] of [[[250, 250, 250], true], [[196, 233, 254], true], [[120, 140, 150], true], [[0, 0, 0], false], [[31, 11, 47], false], [[110, 90, 80], false]] as [number[], boolean][]) {
    const { maydon, tekis } = manzilRangi(rang, yorug)
    assert.ok(kontrast(maydon, tekis) >= 1.36, String(rang))
    assert.ok(kontrast(maydon, yorug ? [22, 22, 26] : [255, 255, 255]) >= 4.5, `${rang}: yozuv`)
  }
})
