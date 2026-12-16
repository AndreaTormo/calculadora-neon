import test from 'node:test'
import assert from 'node:assert/strict'
import { useCalculadora } from '../src/composables/useCalculadora.js'

test('calcular devuelve la expresión y el resultado para el historial', () => {
  const calculadora = useCalculadora()

  for (const tecla of ['(', '2', '+', '3', ')', '*', '4']) {
    calculadora.pulsar(tecla)
  }

  assert.deepEqual(calculadora.calcular(), {
    expresion: '(2+3)*4',
    resultado: 20,
  })
})

test('calcular cierra los paréntesis pendientes', () => {
  const calculadora = useCalculadora()

  for (const tecla of ['(', '2', '+', '3']) {
    calculadora.pulsar(tecla)
  }

  assert.deepEqual(calculadora.calcular(), {
    expresion: '(2+3)',
    resultado: 5,
  })
})

test('insertarValor reinicia la expresión después de calcular', () => {
  const calculadora = useCalculadora()

  calculadora.pulsar('5')
  calculadora.calcular()
  calculadora.insertarValor(3)

  assert.equal(calculadora.expresion.value, '3')
  assert.equal(calculadora.esIgual.value, false)
})

test('insertarValor envuelve los negativos entre paréntesis', () => {
  const calculadora = useCalculadora()

  calculadora.insertarValor(-5)

  assert.equal(calculadora.expresion.value, '(-5)')
})
