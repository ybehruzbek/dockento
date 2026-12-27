import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ikonkaTahlili } from '../sayt-belgisi.js'

/** O‘rtasida `rang` doirasi, atrofi `fon`; `b` — blok o‘lchami (Chrome cho‘zgan kichik ikonka). */
const rasm = (rang: number[], fon = [0, 0, 0, 0], b = 1) => {
  const d = new Uint8ClampedArray(64 * 64 * 4)
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) d.set(Math.hypot(x - (x % b) - 31, y - (y % b) - 31) < 23 ? rang : fon, (y * 64 + x) * 4)
  return d
}

test('ikonka: oq plitkada ko‘rinmaydigani topiladi', () => {
  const och = (...x: Parameters<typeof rasm>) => ikonkaTahlili(rasm(...x)).och
  assert.equal(och([255, 255, 255, 255]), 'kulrang')
  assert.equal(och([236, 236, 240, 255]), 'kulrang')
  assert.equal(och([255, 244, 150, 255]), 'rangli')
  for (const r of [[20, 20, 24, 255], [30, 100, 240, 255], [255, 140, 0, 255], [0, 200, 90, 255]]) assert.equal(och(r), null, String(r))
  assert.equal(och([255, 255, 255, 255], [250, 250, 250, 255]), null, 'o‘z foni bor')
  assert.equal(och([20, 20, 24, 255], [255, 255, 255, 255]), null)
  assert.equal(och([0, 0, 0, 0]), null, 'bo‘sh rasm')
})

test('ikonka: cho‘zilgan kichik rasmning asl o‘lchami', () => {
  assert.deepEqual([1, 2, 4].map((b) => ikonkaTahlili(rasm([200, 0, 0, 255], undefined, b)).asl), [64, 32, 16])
})
