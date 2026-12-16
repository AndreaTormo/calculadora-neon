import test from 'node:test'
import assert from 'node:assert/strict'
import { calcularEstadistica, parsearNumeros } from '../src/lib/estadistica.js'
import { resolverCuadratica, resolverSistema2x2 } from '../src/lib/ecuaciones.js'
import {
  calcularEnteros,
  descomponerFactoresPrimos,
  esPrimo,
} from '../src/lib/enteros.js'
import { convertir, convertirTodas } from '../src/lib/unidades.js'
import { formatearResultado } from '../src/lib/formato.js'

test('estadística: media, mediana, moda, mínimo, máximo y rango', () => {
  const datos = calcularEstadistica('4, 8, 15, 16, 23, 42, 8')

  assert.equal(datos.n, 7)
  assert.equal(datos.suma, 116)
  assert.equal(formatearResultado(datos.media), '16.5714285714')
  assert.equal(datos.mediana, 15)
  assert.deepEqual(datos.modas, [8])
  assert.equal(datos.minimo, 4)
  assert.equal(datos.maximo, 42)
  assert.equal(datos.rango, 38)
  assert.notEqual(datos.varianzaMuestral, null)
})

test('estadística: con un solo valor la muestra no está definida', () => {
  const datos = calcularEstadistica('5')

  assert.equal(datos.n, 1)
  assert.equal(datos.varianzaMuestral, null)
  assert.equal(datos.desviacionMuestral, null)
})

test('estadística: acepta comas y espacios y rechaza valores no numéricos', () => {
  assert.deepEqual(parsearNumeros('4, 8 15\n16'), [4, 8, 15, 16])
  assert.throws(() => calcularEstadistica(''), /al menos un número/)
  assert.throws(() => calcularEstadistica('4, 8, abc'), /no es un número válido/)
})

test('ecuación de 2º grado: x² - 3x + 2 = 0 tiene raíces 1 y 2', () => {
  const resultado = resolverCuadratica(1, -3, 2)

  assert.equal(resultado.tipo, 'cuadratica')
  assert.equal(resultado.discriminante, 1)
  assert.deepEqual(resultado.raices, [1, 2])
  assert.deepEqual(resultado.vertice, { x: 1.5, y: -0.25 })
})

test('ecuación de 2º grado: x² + 1 = 0 tiene raíces complejas ±i', () => {
  const resultado = resolverCuadratica(1, 0, 1)

  assert.equal(resultado.discriminante, -4)
  assert.deepEqual(resultado.raicesComplejas, [
    { real: 0, imaginaria: 1 },
    { real: 0, imaginaria: -1 },
  ])
})

test('ecuación de 2º grado: con a = 0 se resuelve como lineal', () => {
  const resultado = resolverCuadratica(0, 2, -4)

  assert.equal(resultado.tipo, 'lineal')
  assert.deepEqual(resultado.raices, [2])
})

test('ecuación de 2º grado: casos degenerados', () => {
  assert.equal(resolverCuadratica(0, 0, 0).tipo, 'indeterminada')
  assert.equal(resolverCuadratica(0, 0, 5).tipo, 'incompatible')
  assert.throws(() => resolverCuadratica('', 0, 0), /coeficientes deben ser números/)
})

test('sistema 2x2: solución única por Cramer', () => {
  const resultado = resolverSistema2x2(1, 1, 3, 1, -1, 1)

  assert.equal(resultado.tipo, 'unica')
  assert.equal(resultado.x, 2)
  assert.equal(resultado.y, 1)
})

test('sistema 2x2: determinante cero con infinitas soluciones y sin solución', () => {
  const indeterminado = resolverSistema2x2(1, 1, 1, 2, 2, 2)
  assert.equal(indeterminado.tipo, 'indeterminado')

  const incompatible = resolverSistema2x2(1, 1, 1, 1, 1, 2)
  assert.equal(incompatible.tipo, 'incompatible')
})

test('enteros: MCD, mcm, cociente, resto y primalidad', () => {
  const datos = calcularEnteros(84, 36)

  assert.equal(datos.mcd, 12)
  assert.equal(datos.mcm, 252)
  assert.equal(datos.cociente, 2)
  assert.equal(datos.resto, 12)
  assert.equal(datos.esPrimoA, false)
  assert.equal(datos.esPrimoB, false)
  assert.equal(esPrimo(7), true)
  assert.equal(esPrimo(1), false)
})

test('enteros: 84 se descompone en 2² · 3 · 7', () => {
  assert.deepEqual(descomponerFactoresPrimos(84), [
    { base: 2, exponente: 2 },
    { base: 3, exponente: 1 },
    { base: 7, exponente: 1 },
  ])
  assert.deepEqual(descomponerFactoresPrimos(1), [])
})

test('enteros: el 0 no tiene factorización y b = 0 no se puede dividir', () => {
  assert.throws(() => descomponerFactoresPrimos(0), /El 0 no tiene descomposición/)
  assert.throws(() => calcularEnteros(7, 0), /dividir entre cero/)
})

test('conversor: 1 milla son 1.609344 km', () => {
  assert.equal(convertir('longitud', 1, 'mi', 'km'), 1.609344)
})

test('conversor: 100 °C son 212 °F', () => {
  assert.equal(convertir('temperatura', 100, 'C', 'F'), 212)
})

test('conversor: distingue KB decimal de KiB binario', () => {
  assert.equal(convertir('datos', 1, 'KB', 'B'), 1000)
  assert.equal(convertir('datos', 1, 'KiB', 'B'), 1024)
})

test('conversor: devuelve todas las unidades de la categoría', () => {
  const resultados = convertirTodas('longitud', 1, 'mi')
  const kilometro = resultados.find((unidad) => unidad.id === 'km')

  assert.equal(resultados.length, 8)
  assert.equal(kilometro.valor, 1.609344)
})

test('conversor: valida el valor y las unidades', () => {
  assert.throws(() => convertir('longitud', '', 'm', 'km'), /número/)
  assert.throws(() => convertir('longitud', 1, 'm', 'inventada'), /Unidad no válida/)
})
