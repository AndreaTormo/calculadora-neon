import test from 'node:test'
import assert from 'node:assert/strict'
import {
  alternarBit,
  formatearValores,
  obtenerBits,
  obtenerDigitosValidos,
  operarBinario,
  operarUnario,
} from '../src/lib/programador.js'
import { useProgramador } from '../src/composables/useProgramador.js'

function escribir(programador, texto) {
  for (const digito of texto) {
    programador.tecla(digito)
  }
}

test('devuelve los dígitos válidos para cada base', () => {
  assert.deepEqual(obtenerDigitosValidos(2), ['0', '1'])
  assert.deepEqual(obtenerDigitosValidos(8), '01234567'.split(''))
  assert.deepEqual(obtenerDigitosValidos(10), '0123456789'.split(''))
  assert.deepEqual(obtenerDigitosValidos(16), '0123456789ABCDEF'.split(''))
})

test('obtenerBits devuelve los bits en orden LSB primero', () => {
  assert.deepEqual(obtenerBits(9n, 8), [1, 0, 0, 1, 0, 0, 0, 0])
})

test('BYTE: 255 se ve como HEX FF y DEC -1', () => {
  const formato = formatearValores(255n, 8)
  assert.equal(formato.HEX, 'FF')
  assert.equal(formato.DEC, '-1')
  assert.equal(formato.OCT, '377')
  assert.equal(formato.BIN, '11111111')
})

test('F0 AND 3C en HEX da 30', () => {
  const resultado = operarBinario('AND', 0xf0n, 0x3cn, 8)
  assert.equal(resultado, 0x30n)
  assert.equal(formatearValores(resultado, 8).HEX, '30')
})

test('NOT 0 en BYTE da DEC -1 y BIN 11111111', () => {
  const resultado = operarUnario('NOT', 0n, 8)
  assert.equal(resultado, 255n)
  assert.equal(formatearValores(resultado, 8).DEC, '-1')
  assert.equal(formatearValores(resultado, 8).BIN, '11111111')
})

test('NEG 1 en BYTE da 255 sin signo y DEC -1', () => {
  const resultado = operarUnario('NEG', 1n, 8)
  assert.equal(resultado, 255n)
  assert.equal(formatearValores(resultado, 8).DEC, '-1')
})

test('1 << 7 en BYTE da 128 sin signo y DEC -128', () => {
  const resultado = operarBinario('<<', 1n, 7n, 8)
  assert.equal(resultado, 128n)
  assert.equal(formatearValores(resultado, 8).DEC, '-128')
  assert.equal(formatearValores(resultado, 8).BIN, '10000000')
})

test('ROL 10000000 en BYTE da 00000001', () => {
  const resultado = operarUnario('ROL', 0b10000000n, 8)
  assert.equal(resultado, 1n)
  assert.equal(formatearValores(resultado, 8).BIN, '00000001')
})

test('ROR 00000001 en BYTE da 10000000', () => {
  const resultado = operarUnario('ROR', 0b00000001n, 8)
  assert.equal(resultado, 0b10000000n)
  assert.equal(formatearValores(resultado, 8).BIN, '10000000')
})

test('>> conserva el signo', () => {
  const resultado = operarBinario('>>', 128n, 1n, 8)
  assert.equal(resultado, 192n)
  assert.equal(formatearValores(resultado, 8).DEC, '-64')
})

test('lanza error al dividir o calcular módulo por cero', () => {
  assert.throws(() => operarBinario('/', 7n, 0n, 8), /dividir entre cero/)
  assert.throws(() => operarBinario('mod', 7n, 0n, 8), /módulo por cero/)
})

test('alternarBit invierte el bit indicado', () => {
  assert.equal(alternarBit(1n, 3, 8), 9n)
})

test('el composable inicia en decimal con sus dígitos permitidos y 32 bits', () => {
  const programador = useProgramador()
  assert.equal(programador.valor.value.DEC, '0')
  assert.equal(programador.valor.value.base, 10)
  assert.deepEqual(programador.digitosValidos.value, '0123456789'.split(''))
  assert.equal(programador.bits.value.length, 32)
})

test('el composable muestra 255 en BYTE y DEC como FF y -1', () => {
  const programador = useProgramador()
  programador.operacion('bits:8')
  programador.operacion('base:10')
  escribir(programador, '255')

  assert.equal(programador.valor.value.HEX, 'FF')
  assert.equal(programador.valor.value.DEC, '-1')
})

test('el composable cambia de base sin cambiar el valor', () => {
  const programador = useProgramador()
  programador.operacion('bits:8')
  escribir(programador, '15')
  programador.operacion('base:16')

  assert.equal(programador.valor.value.HEX, '0F')
  assert.equal(programador.valor.value.DEC, '15')
  assert.ok(programador.digitosValidos.value.includes('A'))
})

test('el composable rechaza dígitos no válidos para la base activa', () => {
  const programador = useProgramador()
  programador.tecla('A')

  assert.match(programador.valor.value.error, /Dígito no válido/)
  assert.equal(programador.valor.value.DEC, '0')
})

test('el composable calcula F0 AND 3C en HEX como 30', () => {
  const programador = useProgramador()
  programador.operacion('bits:8')
  programador.operacion('base:16')
  escribir(programador, 'F0')
  programador.operacion('AND')
  escribir(programador, '3C')
  programador.operacion('=')

  assert.equal(programador.valor.value.HEX, '30')
})

test('el composable aplica NOT 0 en BYTE como DEC -1 y BIN 11111111', () => {
  const programador = useProgramador()
  programador.operacion('bits:8')
  programador.operacion('base:10')
  escribir(programador, '0')
  programador.operacion('NOT')

  assert.equal(programador.valor.value.DEC, '-1')
  assert.equal(programador.valor.value.BIN, '11111111')
})

test('el composable aplica NEG 1 en BYTE como DEC -1', () => {
  const programador = useProgramador()
  programador.operacion('bits:8')
  programador.operacion('base:10')
  escribir(programador, '1')
  programador.operacion('NEG')

  assert.equal(programador.valor.value.DEC, '-1')
  assert.equal(programador.valor.value.HEX, 'FF')
})

test('el composable calcula 1 << 7 en BYTE como DEC -128', () => {
  const programador = useProgramador()
  programador.operacion('bits:8')
  programador.operacion('base:10')
  escribir(programador, '1')
  programador.operacion('<<')
  escribir(programador, '7')
  programador.operacion('=')

  assert.equal(programador.valor.value.DEC, '-128')
  assert.equal(programador.valor.value.BIN, '10000000')
})

test('el composable aplica ROL 10000000 y ROR 00000001 en BYTE', () => {
  const rol = useProgramador()
  rol.operacion('bits:8')
  rol.operacion('base:2')
  escribir(rol, '10000000')
  rol.operacion('ROL')
  assert.equal(rol.valor.value.BIN, '00000001')

  const ror = useProgramador()
  ror.operacion('bits:8')
  ror.operacion('base:2')
  escribir(ror, '00000001')
  ror.operacion('ROR')
  assert.equal(ror.valor.value.BIN, '10000000')
})

test('el composable muestra el error de división entre cero', () => {
  const programador = useProgramador()
  programador.operacion('bits:8')
  programador.operacion('base:10')
  escribir(programador, '7')
  programador.operacion('÷')
  escribir(programador, '0')
  programador.operacion('=')

  assert.match(programador.valor.value.error, /dividir entre cero/)
})

test('el composable alterna bits con XOR', () => {
  const programador = useProgramador()
  programador.operacion('bits:8')
  programador.operacion('base:10')
  escribir(programador, '1')
  programador.bit(3)

  assert.equal(programador.valor.value.DEC, '9')
  assert.equal(programador.bits.value[0], 1)
  assert.equal(programador.bits.value[3], 1)
})

test('el composable aplica la máscara al cambiar el tamaño de palabra', () => {
  const programador = useProgramador()
  programador.operacion('bits:16')
  programador.operacion('base:10')
  escribir(programador, '300')
  programador.operacion('bits:8')

  assert.equal(programador.valor.value.HEX, '2C')
})

test('el composable limpia y retrocede la entrada', () => {
  const programador = useProgramador()
  escribir(programador, '12')
  programador.tecla('⌫')
  assert.equal(programador.valor.value.DEC, '1')

  programador.operacion('limpiar')
  assert.equal(programador.valor.value.DEC, '0')
})

test('cargarValor reemplaza el valor actual y resolverIgual devuelve la operación', () => {
  const programador = useProgramador()

  programador.cargarValor('255')
  assert.equal(programador.valor.value.DEC, '255')

  programador.operacion('+')
  escribir(programador, '1')
  const resultado = programador.operacion('=')

  assert.deepEqual(resultado, { expresion: '255 + 1', resultado: '256' })
  assert.equal(programador.valor.value.DEC, '256')
})

test('cargarValor acepta negativos y rechaza decimales', () => {
  const programador = useProgramador()

  programador.cargarValor('-1')
  assert.equal(programador.valor.value.DEC, '-1')

  programador.cargarValor('1.5')
  assert.match(programador.error.value, /entero/)
  assert.equal(programador.valor.value.DEC, '-1')
})
