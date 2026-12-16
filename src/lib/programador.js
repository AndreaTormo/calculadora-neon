const BASES_VALIDAS = [2, 8, 10, 16]
export const TAMANOS_PALABRA = [8, 16, 32, 64]

const DIGITOS = '0123456789ABCDEF'

function validarValor(valor) {
  if (typeof valor !== 'bigint') {
    throw new Error('El valor debe ser BigInt')
  }
}

function validarBase(base) {
  if (!BASES_VALIDAS.includes(base)) {
    throw new Error(`Base no válida: ${base}`)
  }
}

function validarBits(bits) {
  if (!TAMANOS_PALABRA.includes(bits)) {
    throw new Error(`Tamaño de palabra no válido: ${bits}`)
  }
}

export function obtenerDigitosValidos(base) {
  validarBase(base)
  return DIGITOS.slice(0, base).split('')
}

export function aplicarMascara(valor, bits) {
  validarValor(valor)
  validarBits(bits)
  return valor & ((1n << BigInt(bits)) - 1n)
}

export function interpretarConSigno(valor, bits) {
  const sinSigno = aplicarMascara(valor, bits)
  const mascaraSigno = 1n << (BigInt(bits) - 1n)
  return sinSigno & mascaraSigno
    ? sinSigno - (1n << BigInt(bits))
    : sinSigno
}

export function formatearValores(valor, bits) {
  const sinSigno = aplicarMascara(valor, bits)
  const digitosHex = Math.ceil(bits / 4)
  const digitosOct = Math.ceil(bits / 3)

  return {
    HEX: sinSigno.toString(16).toUpperCase().padStart(digitosHex, '0'),
    DEC: interpretarConSigno(sinSigno, bits).toString(10),
    OCT: sinSigno.toString(8).padStart(digitosOct, '0'),
    BIN: sinSigno.toString(2).padStart(bits, '0'),
  }
}

export function obtenerBits(valor, bits) {
  const sinSigno = aplicarMascara(valor, bits)

  return Array.from({ length: bits }, (_, posicion) =>
    Number((sinSigno >> BigInt(posicion)) & 1n),
  )
}

export function anexarDigito(valor, digito, base, bits) {
  validarValor(valor)
  validarBase(base)
  validarBits(bits)

  const digitoNormalizado = digito.toUpperCase()
  const valorDigito = DIGITOS.indexOf(digitoNormalizado)
  if (valorDigito < 0 || valorDigito >= base) {
    throw new Error(`Dígito no válido para base ${base}: ${digito}`)
  }

  return aplicarMascara(
    valor * BigInt(base) + BigInt(valorDigito),
    bits,
  )
}

export function retrocederDigito(valor, base, bits) {
  validarValor(valor)
  validarBase(base)
  validarBits(bits)
  return aplicarMascara(valor / BigInt(base), bits)
}

export function alternarBit(valor, posicion, bits) {
  validarValor(valor)
  validarBits(bits)
  if (!Number.isInteger(posicion) || posicion < 0 || posicion >= bits) {
    throw new Error(`Posición de bit no válida: ${posicion}`)
  }

  return aplicarMascara(valor ^ (1n << BigInt(posicion)), bits)
}

function normalizarOperacion(operacion) {
  const simbolos = {
    '−': '-',
    '×': '*',
    '÷': '/',
  }
  const normalizada = simbolos[operacion] ?? operacion.toUpperCase()
  return normalizada === 'MOD' ? '%' : normalizada
}

function desplazarIzquierda(valor, cantidad, bits) {
  if (cantidad >= BigInt(bits)) {
    return 0n
  }
  return aplicarMascara(valor << cantidad, bits)
}

function desplazarDerechaAritmetico(valor, cantidad, bits) {
  const conSigno = interpretarConSigno(valor, bits)
  if (cantidad >= BigInt(bits)) {
    return conSigno < 0n ? aplicarMascara(-1n, bits) : 0n
  }
  return aplicarMascara(conSigno >> cantidad, bits)
}

function rotarIzquierda(valor, cantidad, bits) {
  const ancho = BigInt(bits)
  const desplazamiento = cantidad % ancho
  if (desplazamiento === 0n) {
    return valor
  }

  return aplicarMascara(
    (valor << desplazamiento) | (valor >> (ancho - desplazamiento)),
    bits,
  )
}

function rotarDerecha(valor, cantidad, bits) {
  const ancho = BigInt(bits)
  const desplazamiento = cantidad % ancho
  if (desplazamiento === 0n) {
    return valor
  }

  return aplicarMascara(
    (valor >> desplazamiento) | (valor << (ancho - desplazamiento)),
    bits,
  )
}

export function operarUnario(operacion, valor, bits) {
  validarValor(valor)
  validarBits(bits)
  const sinSigno = aplicarMascara(valor, bits)

  switch (normalizarOperacion(operacion)) {
    case 'NOT':
      return aplicarMascara(~sinSigno, bits)
    case 'NEG':
      return aplicarMascara(~sinSigno + 1n, bits)
    case 'ROL':
      return rotarIzquierda(sinSigno, 1n, bits)
    case 'ROR':
      return rotarDerecha(sinSigno, 1n, bits)
    default:
      throw new Error(`Operación unaria desconocida: ${operacion}`)
  }
}

export function operarBinario(operacion, primero, segundo, bits) {
  validarValor(primero)
  validarValor(segundo)
  validarBits(bits)

  const a = aplicarMascara(primero, bits)
  const b = aplicarMascara(segundo, bits)
  const aConSigno = interpretarConSigno(a, bits)
  const bConSigno = interpretarConSigno(b, bits)

  switch (normalizarOperacion(operacion)) {
    case '+':
      return aplicarMascara(aConSigno + bConSigno, bits)
    case '-':
      return aplicarMascara(aConSigno - bConSigno, bits)
    case '*':
      return aplicarMascara(aConSigno * bConSigno, bits)
    case '/':
      if (bConSigno === 0n) {
        throw new Error('No se puede dividir entre cero')
      }
      return aplicarMascara(aConSigno / bConSigno, bits)
    case '%':
      if (bConSigno === 0n) {
        throw new Error('No se puede calcular el módulo por cero')
      }
      return aplicarMascara(aConSigno % bConSigno, bits)
    case 'AND':
      return aplicarMascara(a & b, bits)
    case 'OR':
      return aplicarMascara(a | b, bits)
    case 'XOR':
      return aplicarMascara(a ^ b, bits)
    case 'NAND':
      return aplicarMascara(~(a & b), bits)
    case 'NOR':
      return aplicarMascara(~(a | b), bits)
    case '<<':
      return desplazarIzquierda(a, b, bits)
    case '>>':
      return desplazarDerechaAritmetico(a, b, bits)
    case 'ROL':
      return rotarIzquierda(a, b, bits)
    case 'ROR':
      return rotarDerecha(a, b, bits)
    default:
      throw new Error(`Operación binaria desconocida: ${operacion}`)
  }
}
