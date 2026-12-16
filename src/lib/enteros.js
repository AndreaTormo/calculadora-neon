function validarEntero(valor, nombre) {
  if (!Number.isSafeInteger(valor)) {
    throw new Error(`${nombre} debe ser un entero`)
  }
}

function validarEnteros(a, b) {
  validarEntero(a, 'El primer valor')
  validarEntero(b, 'El segundo valor')
}

export function calcularMcd(a, b) {
  validarEnteros(a, b)

  let primero = Math.abs(a)
  let segundo = Math.abs(b)

  while (segundo !== 0) {
    const resto = primero % segundo
    primero = segundo
    segundo = resto
  }

  return primero
}

export function calcularMcm(a, b) {
  validarEnteros(a, b)

  const mcd = calcularMcd(a, b)
  if (mcd === 0) {
    return 0
  }

  return Math.abs((a / mcd) * b)
}

export function esPrimo(n) {
  validarEntero(n, 'El número')

  if (n < 2) {
    return false
  }
  if (n === 2) {
    return true
  }
  if (n % 2 === 0) {
    return false
  }

  const limite = Math.floor(Math.sqrt(n))
  for (let divisor = 3; divisor <= limite; divisor += 2) {
    if (n % divisor === 0) {
      return false
    }
  }

  return true
}

export function descomponerFactoresPrimos(n) {
  validarEntero(n, 'El número')

  if (n === 0) {
    throw new Error('El 0 no tiene descomposición en factores primos')
  }

  if (n === 1) {
    return []
  }

  if (n === -1) {
    return [{ base: -1, exponente: 1 }]
  }

  const factores = []
  if (n < 0) {
    factores.push({ base: -1, exponente: 1 })
  }

  let valor = Math.abs(n)
  for (let divisor = 2; divisor * divisor <= valor; divisor += 1) {
    if (valor % divisor !== 0) {
      continue
    }

    let exponente = 0
    while (valor % divisor === 0) {
      valor /= divisor
      exponente += 1
    }
    factores.push({ base: divisor, exponente })
  }

  if (valor > 1) {
    factores.push({ base: valor, exponente: 1 })
  }

  return factores
}

function factoresConMensaje(n) {
  try {
    return {
      factores: descomponerFactoresPrimos(n),
      mensaje: null,
    }
  } catch (error) {
    return {
      factores: null,
      mensaje: error.message,
    }
  }
}

export function calcularEnteros(a, b) {
  validarEnteros(a, b)

  if (b === 0) {
    throw new Error('No se puede dividir entre cero')
  }

  const factoresA = factoresConMensaje(a)
  const factoresB = factoresConMensaje(b)

  return {
    a,
    b,
    mcd: calcularMcd(a, b),
    mcm: calcularMcm(a, b),
    cociente: Math.trunc(a / b),
    resto: a % b,
    esPrimoA: esPrimo(a),
    esPrimoB: esPrimo(b),
    factoresA: factoresA.factores,
    factoresB: factoresB.factores,
    mensajeFactoresA: factoresA.mensaje,
    mensajeFactoresB: factoresB.mensaje,
  }
}
