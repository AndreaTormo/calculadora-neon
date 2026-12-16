function esDigito(caracter) {
  return caracter >= '0' && caracter <= '9'
}

function esLetra(caracter) {
  return (
    (caracter >= 'a' && caracter <= 'z') ||
    (caracter >= 'A' && caracter <= 'Z')
  )
}

function tokenizar(texto) {
  if (typeof texto !== 'string') {
    throw new Error('La expresión debe ser una cadena de texto')
  }

  const tokens = []
  let posicion = 0

  while (posicion < texto.length) {
    const caracter = texto[posicion]

    if (/\s/.test(caracter)) {
      posicion += 1
      continue
    }

    if (esDigito(caracter) || (caracter === '.' && esDigito(texto[posicion + 1]))) {
      const inicio = posicion

      while (esDigito(texto[posicion])) {
        posicion += 1
      }

      if (texto[posicion] === '.') {
        posicion += 1
        while (esDigito(texto[posicion])) {
          posicion += 1
        }
      }

      if (texto[posicion] === 'e' || texto[posicion] === 'E') {
        let inicioExponente = posicion + 1
        if (texto[inicioExponente] === '+' || texto[inicioExponente] === '-') {
          inicioExponente += 1
        }

        if (esDigito(texto[inicioExponente])) {
          posicion = inicioExponente + 1
          while (esDigito(texto[posicion])) {
            posicion += 1
          }
        }
      }

      tokens.push({
        tipo: 'numero',
        valor: texto.slice(inicio, posicion),
        posicion: inicio,
      })
      continue
    }

    if (esLetra(caracter)) {
      const inicio = posicion
      posicion += 1

      while (esLetra(texto[posicion]) || esDigito(texto[posicion])) {
        posicion += 1
      }

      tokens.push({
        tipo: 'identificador',
        valor: texto.slice(inicio, posicion).toLowerCase(),
        posicion: inicio,
      })
      continue
    }

    if (caracter === 'π') {
      tokens.push({ tipo: 'identificador', valor: 'pi', posicion })
      posicion += 1
      continue
    }

    if ('+-*/^%!'.includes(caracter)) {
      tokens.push({ tipo: 'operador', valor: caracter, posicion })
      posicion += 1
      continue
    }

    if (caracter === '(' || caracter === ')') {
      tokens.push({ tipo: 'parentesis', valor: caracter, posicion })
      posicion += 1
      continue
    }

    if (caracter === ',') {
      tokens.push({ tipo: 'coma', valor: caracter, posicion })
      posicion += 1
      continue
    }

    throw new Error(`Carácter desconocido "${caracter}" en la posición ${posicion + 1}`)
  }

  return tokens
}

function calcularFactorial(valor) {
  if (!Number.isInteger(valor) || valor < 0) {
    throw new Error('El factorial requiere un entero no negativo')
  }

  if (valor > 170) {
    throw new Error('El resultado del factorial es demasiado grande')
  }

  let resultado = 1
  for (let numero = 2; numero <= valor; numero += 1) {
    resultado *= numero
  }

  return resultado
}

function validarEnteroSeguro(valor, nombre) {
  if (!Number.isSafeInteger(valor)) {
    throw new Error(`${nombre} requiere un entero seguro`)
  }
}

function calcularMcd(a, b) {
  validarEnteroSeguro(a, 'MCD')
  validarEnteroSeguro(b, 'MCD')

  let primero = Math.abs(a)
  let segundo = Math.abs(b)
  while (segundo !== 0) {
    const resto = primero % segundo
    primero = segundo
    segundo = resto
  }
  return primero
}

function calcularCombinacion(n, r, permutacion = false) {
  validarEnteroSeguro(n, permutacion ? 'nPr' : 'nCr')
  validarEnteroSeguro(r, permutacion ? 'nPr' : 'nCr')
  if (n < 0 || r < 0 || r > n) {
    throw new Error(`${permutacion ? 'nPr' : 'nCr'} requiere 0 ≤ r ≤ n`)
  }

  if (permutacion) {
    let resultado = 1
    for (let indice = 0; indice < r; indice += 1) {
      resultado *= n - indice
    }
    return resultado
  }

  const cantidad = Math.min(r, n - r)
  let resultado = 1
  for (let indice = 1; indice <= cantidad; indice += 1) {
    resultado = (resultado * (n - cantidad + indice)) / indice
  }
  return resultado
}

export function evaluar(texto, opciones = {}) {
  if (opciones === null || typeof opciones !== 'object' || Array.isArray(opciones)) {
    throw new Error('Las opciones deben ser un objeto')
  }

  const angulo = opciones.angulo ?? 'RAD'
  const ans = opciones.ans ?? 0

  if (angulo !== 'RAD' && angulo !== 'DEG') {
    throw new Error('El ángulo debe ser "RAD" o "DEG"')
  }

  if (typeof ans !== 'number' || !Number.isFinite(ans)) {
    throw new Error('La opción ans debe ser un número finito')
  }

  const tokens = tokenizar(texto)
  let indice = 0

  function tokenActual() {
    return tokens[indice]
  }

  function consumir(tipo, valor) {
    const token = tokenActual()
    if (token?.tipo === tipo && (valor === undefined || token.valor === valor)) {
      indice += 1
      return token
    }
    return null
  }

  function expresionIncompleta() {
    throw new Error('Expresión incompleta')
  }

  function expresion() {
    let valor = termino()

    while (tokenActual()?.tipo === 'operador' && ['+', '-'].includes(tokenActual().valor)) {
      const operador = tokenActual().valor
      indice += 1
      const siguiente = termino()
      valor = operador === '+' ? valor + siguiente : valor - siguiente
    }

    return valor
  }

  function termino() {
    let valor = unario()

    while (true) {
      const token = tokenActual()
      if (!token) {
        break
      }

      const esModulo = token.tipo === 'identificador' && token.valor === 'mod'
      const esOperacionExplicita =
        token.tipo === 'operador' && ['*', '/'].includes(token.valor)

      if (esModulo || esOperacionExplicita) {
        indice += 1
        const siguiente = unario()

        if ((esModulo || token.valor === '/') && siguiente === 0) {
          throw new Error('División entre cero')
        }

        if (esModulo) {
          valor %= siguiente
        } else if (token.valor === '*') {
          valor *= siguiente
        } else {
          valor /= siguiente
        }
        continue
      }

      const puedeMultiplicarImplicitamente =
        token.tipo === 'numero' ||
        token.tipo === 'identificador' ||
        (token.tipo === 'parentesis' && token.valor === '(')

      if (!puedeMultiplicarImplicitamente) {
        break
      }

      const anterior = tokens[indice - 1]
      const numerosSeparadosPorEspacios =
        token.tipo === 'numero' &&
        anterior?.tipo === 'numero' &&
        anterior.posicion + anterior.valor.length < token.posicion

      if (numerosSeparadosPorEspacios) {
        break
      }

      valor *= unario()
    }

    return valor
  }

  function unario() {
    if (consumir('operador', '+')) {
      return unario()
    }

    if (consumir('operador', '-')) {
      // El signo delega en potencia para que -2^2 se interprete como -(2^2).
      return -unario()
    }

    return potencia()
  }

  function potencia() {
    const base = postfijo()

    if (consumir('operador', '^')) {
      const exponente = unario()
      const resultado = base ** exponente
      if (Number.isNaN(resultado)) {
        throw new Error('Potencia no definida para esos valores')
      }
      return resultado
    }

    return base
  }

  function postfijo() {
    let valor = primario()

    while (true) {
      if (consumir('operador', '!')) {
        valor = calcularFactorial(valor)
      } else if (consumir('operador', '%')) {
        valor /= 100
      } else {
        break
      }
    }

    return valor
  }

  function primario() {
    const token = tokenActual()

    if (!token) {
      expresionIncompleta()
    }

    if (token.tipo === 'numero') {
      indice += 1
      return Number(token.valor)
    }

    if (consumir('parentesis', '(')) {
      const valor = expresion()
      if (!consumir('parentesis', ')')) {
        throw new Error('Paréntesis sin cerrar')
      }
      return valor
    }

    if (token.tipo !== 'identificador') {
      expresionIncompleta()
    }

    indice += 1
    const nombre = token.valor

    if (consumir('parentesis', '(')) {
      if (!Object.prototype.hasOwnProperty.call(funciones, nombre)) {
        throw new Error(`Función desconocida: ${nombre}`)
      }

      const argumentos = []
      if (!consumir('parentesis', ')')) {
        while (true) {
          argumentos.push(expresion())
          if (!consumir('coma')) {
            break
          }
        }

        if (!consumir('parentesis', ')')) {
          throw new Error('Paréntesis sin cerrar')
        }
      }

      const funcion = funciones[nombre]
      if (!funcion.aridades.includes(argumentos.length)) {
        const aridades = funcion.aridades.join(' o ')
        throw new Error(`La función ${nombre} requiere ${aridades} argumento(s)`)
      }

      return funcion.calcular(argumentos)
    }

    if (nombre === 'pi') {
      return Math.PI
    }

    if (nombre === 'e') {
      return Math.E
    }

    if (nombre === 'ans') {
      return ans
    }

    if (Object.prototype.hasOwnProperty.call(funciones, nombre)) {
      throw new Error(`La función ${nombre} requiere paréntesis`)
    }

    throw new Error(`Función o constante desconocida: ${nombre}`)
  }

  function convertirAngulo(valor) {
    return angulo === 'DEG' ? (valor * Math.PI) / 180 : valor
  }

  function convertirResultadoAngular(valor) {
    return angulo === 'DEG' ? (valor * 180) / Math.PI : valor
  }

  function validarLogaritmo(valor) {
    if (valor <= 0) {
      throw new Error('Logaritmo de 0 o de un número negativo')
    }
  }

  const funciones = {
    sqrt: { aridades: [1], calcular: ([valor]) => {
      if (valor < 0) {
        throw new Error('No se puede calcular la raíz cuadrada de un número negativo')
      }
      return Math.sqrt(valor)
    } },
    cbrt: { aridades: [1], calcular: ([valor]) => Math.cbrt(valor) },
    nroot: { aridades: [2], calcular: ([valor, indice]) => {
      if (!Number.isSafeInteger(indice) || indice === 0) {
        throw new Error('nroot requiere un índice entero distinto de cero')
      }
      if (valor < 0 && Math.abs(indice) % 2 === 0) {
        throw new Error('Una raíz de índice par no admite una base negativa')
      }
      return valor < 0
        ? -Math.pow(-valor, 1 / indice)
        : Math.pow(valor, 1 / indice)
    } },
    sin: { aridades: [1], calcular: ([valor]) => Math.sin(convertirAngulo(valor)) },
    cos: { aridades: [1], calcular: ([valor]) => Math.cos(convertirAngulo(valor)) },
    tan: { aridades: [1], calcular: ([valor]) => {
      const anguloEnRadianes = convertirAngulo(valor)
      if (Math.abs(Math.cos(anguloEnRadianes)) < 1e-12) {
        throw new Error('Tangente no definida para este ángulo')
      }
      return Math.tan(anguloEnRadianes)
    } },
    asin: { aridades: [1], calcular: ([valor]) => convertirResultadoAngular(Math.asin(valor)) },
    acos: { aridades: [1], calcular: ([valor]) => convertirResultadoAngular(Math.acos(valor)) },
    atan: { aridades: [1], calcular: ([valor]) => convertirResultadoAngular(Math.atan(valor)) },
    sinh: { aridades: [1], calcular: ([valor]) => Math.sinh(valor) },
    cosh: { aridades: [1], calcular: ([valor]) => Math.cosh(valor) },
    tanh: { aridades: [1], calcular: ([valor]) => Math.tanh(valor) },
    log: { aridades: [1], calcular: ([valor]) => {
      validarLogaritmo(valor)
      return Math.log10(valor)
    } },
    log2: { aridades: [1], calcular: ([valor]) => {
      validarLogaritmo(valor)
      return Math.log2(valor)
    } },
    logb: { aridades: [2], calcular: ([valor, base]) => {
      validarLogaritmo(valor)
      validarLogaritmo(base)
      if (base === 1) {
        throw new Error('La base del logaritmo no puede ser 1')
      }
      return Math.log(valor) / Math.log(base)
    } },
    ln: { aridades: [1], calcular: ([valor]) => {
      validarLogaritmo(valor)
      return Math.log(valor)
    } },
    abs: { aridades: [1], calcular: ([valor]) => Math.abs(valor) },
    floor: { aridades: [1], calcular: ([valor]) => Math.floor(valor) },
    ceil: { aridades: [1], calcular: ([valor]) => Math.ceil(valor) },
    round: { aridades: [1], calcular: ([valor]) => Math.round(valor) },
    factorial: { aridades: [1], calcular: ([valor]) => calcularFactorial(valor) },
    ncr: { aridades: [2], calcular: ([n, r]) => calcularCombinacion(n, r) },
    npr: { aridades: [2], calcular: ([n, r]) => calcularCombinacion(n, r, true) },
    mcd: { aridades: [2], calcular: ([a, b]) => calcularMcd(a, b) },
    gcd: { aridades: [2], calcular: ([a, b]) => calcularMcd(a, b) },
    mcm: { aridades: [2], calcular: ([a, b]) => {
      const mcd = calcularMcd(a, b)
      return mcd === 0 ? 0 : Math.abs((a / mcd) * b)
    } },
    lcm: { aridades: [2], calcular: ([a, b]) => {
      const mcd = calcularMcd(a, b)
      return mcd === 0 ? 0 : Math.abs((a / mcd) * b)
    } },
    random: { aridades: [0], calcular: () => Math.random() },
  }

  const resultado = expresion()
  const sobrante = tokenActual()
  if (sobrante) {
    throw new Error(`Texto sobrante en la posición ${sobrante.posicion + 1}`)
  }

  if (!Number.isFinite(resultado)) {
    throw new Error('El resultado no es un número finito')
  }

  return resultado
}
