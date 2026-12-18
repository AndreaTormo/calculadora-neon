import { describe, expect, it } from 'vitest'
import { evaluar } from '../src/lib/parser.js'

describe('parser.js - evaluar', () => {
  it('respeta la precedencia de operadores (2+3*4 = 14)', () => {
    expect(evaluar('2+3*4')).toBe(14)
  })

  it('respeta los paréntesis frente a la precedencia', () => {
    expect(evaluar('(2+3)*4')).toBe(20)
  })

  it('aplica asociatividad por la izquierda en resta y división', () => {
    expect(evaluar('10-3-2')).toBe(5)
    expect(evaluar('24/3/2')).toBe(4)
  })

  it('aplica asociatividad por la derecha en potencias y signo unario', () => {
    expect(evaluar('2^3^2')).toBe(512)
    expect(evaluar('-2^2')).toBe(-4)
  })

  it('evalúa funciones científicas, factorial y ángulo en DEG', () => {
    expect(evaluar('sin(30)', { angulo: 'DEG' })).toBeCloseTo(0.5, 10)
    expect(evaluar('sqrt(16) + 3!')).toBe(10)
    expect(evaluar('mcd(12, 18)')).toBe(6)
  })

  it('soporta multiplicación implícita y constante Ans', () => {
    expect(evaluar('2(3+4)')).toBe(14)
    expect(evaluar('ans*2', { ans: 7 })).toBe(14)
  })

  it('lanza error al dividir entre cero', () => {
    expect(() => evaluar('10/0')).toThrow('División entre cero')
  })

  it('lanza error con paréntesis sin cerrar', () => {
    expect(() => evaluar('(2+3')).toThrow('Paréntesis sin cerrar')
  })

  it('lanza error con operador suelto', () => {
    expect(() => evaluar('2+')).toThrow('Expresión incompleta')
  })

  it('lanza error con entrada vacía', () => {
    expect(() => evaluar('')).toThrow('Expresión incompleta')
  })

  it('lanza error con caracteres no válidos', () => {
    expect(() => evaluar('2$3')).toThrow('Carácter desconocido')
  })

  it('lanza error con función desconocida', () => {
    expect(() => evaluar('foo(2)')).toThrow('Función desconocida')
  })
})
