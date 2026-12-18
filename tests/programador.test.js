import { describe, expect, it } from 'vitest'
import {
  anexarDigito,
  aplicarMascara,
  formatearValores,
  interpretarConSigno,
  operarBinario,
  operarUnario,
} from '../src/lib/programador.js'

describe('programador.js - modo BYTE (8 bits) y operaciones', () => {
  it('representa 255 y -1 con el mismo valor en BYTE', () => {
    const desde255 = formatearValores(255n, 8)
    const desdeMenosUno = formatearValores(-1n, 8)

    expect(desde255).toEqual({
      HEX: 'FF',
      DEC: '-1',
      OCT: '377',
      BIN: '11111111',
    })
    expect(desdeMenosUno).toEqual(desde255)
    expect(interpretarConSigno(255n, 8)).toBe(-1n)
  })

  it('aplica la máscara de 8 bits ante overflow (256 -> 0)', () => {
    expect(aplicarMascara(256n, 8)).toBe(0n)
    expect(operarBinario('+', 200n, 100n, 8)).toBe(44n)
  })

  it('envuelve resultados negativos en complemento a dos en BYTE', () => {
    const resultado = operarBinario('-', 3n, 5n, 8)
    expect(resultado).toBe(254n)
    expect(formatearValores(resultado, 8).DEC).toBe('-2')
  })

  it('ejecuta operaciones lógicas y unarias en 8 bits', () => {
    expect(operarBinario('AND', 0b1100n, 0b1010n, 8)).toBe(0b1000n)
    expect(operarUnario('NOT', 0n, 8)).toBe(255n)
    expect(operarUnario('NEG', 1n, 8)).toBe(255n)
  })

  it('lanza error al dividir o calcular módulo por cero', () => {
    expect(() => operarBinario('/', 10n, 0n, 8)).toThrow('No se puede dividir entre cero')
    expect(() => operarBinario('mod', 10n, 0n, 8)).toThrow('No se puede calcular el módulo por cero')
  })

  it('lanza error si el dígito no pertenece a la base actual', () => {
    expect(() => anexarDigito(0n, '8', 8, 8)).toThrow('Dígito no válido para base 8')
  })

  it('lanza error si el tamaño de palabra no es válido', () => {
    expect(() => aplicarMascara(1n, 12)).toThrow('Tamaño de palabra no válido: 12')
  })
})
