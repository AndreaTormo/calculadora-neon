import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { useMemoria } from '../src/composables/useMemoria.js'
import { useHistorial } from '../src/composables/useHistorial.js'

beforeEach(() => {
  useMemoria().borrarMemoria()
  useHistorial().borrarHistorial()
})

test('memoria: el estado se comparte entre componentes y aplica MC, MS, M+, M− y MR', () => {
  const primera = useMemoria()
  const segunda = useMemoria()

  assert.equal(segunda.hayMemoria.value, false)

  primera.guardarMemoria(5)
  assert.equal(segunda.memoria.value, 5)
  assert.equal(segunda.hayMemoria.value, true)

  segunda.sumarMemoria(3)
  assert.equal(primera.memoria.value, 8)

  segunda.restarMemoria(8)
  assert.equal(primera.hayMemoria.value, false)

  primera.guardarMemoria(2)
  assert.equal(segunda.recuperarMemoria(), 2)

  segunda.borrarMemoria()
  assert.equal(primera.memoria.value, 0)
})

test('memoria: rechaza valores no finitos sin alterar el valor guardado', () => {
  const { guardarMemoria, memoria } = useMemoria()

  guardarMemoria(7)
  assert.throws(() => guardarMemoria(Number.NaN), /número finito/)
  assert.equal(memoria.value, 7)
})

test('historial: se comparte, va de lo más reciente a lo más antiguo y se limita a 50', () => {
  const primera = useHistorial()
  const segunda = useHistorial()

  assert.equal(segunda.hayHistorial.value, false)

  primera.registrar({ expresion: '2 + 3', resultado: 5, modo: 'basico' })
  segunda.registrar({ expresion: '2 × 3', resultado: 6, modo: 'basico' })

  assert.equal(segunda.historial.value.length, 2)
  assert.equal(segunda.historial.value[0].expresion, '2 × 3')
  assert.equal(segunda.historial.value[1].expresion, '2 + 3')

  for (let indice = 0; indice < 60; indice += 1) {
    primera.registrar({
      expresion: `operación ${indice}`,
      resultado: indice,
      modo: 'programador',
    })
  }

  assert.equal(segunda.historial.value.length, 50)
  assert.equal(segunda.historial.value[0].expresion, 'operación 59')
  assert.equal(segunda.historial.value.at(-1).expresion, 'operación 10')

  segunda.borrarHistorial()
  assert.equal(primera.hayHistorial.value, false)
})

test('historial: valida expresión, resultado y modo', () => {
  const { registrar, historial } = useHistorial()

  assert.throws(
    () => registrar({ expresion: '', resultado: 1, modo: 'basico' }),
    /expresión/,
  )
  assert.throws(
    () => registrar({ expresion: '1 + 1', resultado: Number.NaN, modo: 'basico' }),
    /resultado/,
  )
  assert.throws(
    () => registrar({ expresion: '1 + 1', resultado: 2, modo: 'otro' }),
    /Modo/,
  )
  assert.equal(historial.value.length, 0)
})
