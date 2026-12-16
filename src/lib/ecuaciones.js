function normalizarCero(valor) {
  return Object.is(valor, -0) ? 0 : valor
}

function validarCoeficientes(valores) {
  if (valores.some((valor) => typeof valor !== 'number' || !Number.isFinite(valor))) {
    throw new Error('Los coeficientes deben ser números')
  }
}

export function resolverCuadratica(a, b, c) {
  validarCoeficientes([a, b, c])

  if (a === 0) {
    if (b === 0) {
      if (c === 0) {
        return {
          tipo: 'indeterminada',
          discriminante: null,
          raices: [],
          raicesComplejas: null,
          raizDoble: null,
          vertice: null,
          mensaje: 'Infinitas soluciones (0 = 0)',
        }
      }

      return {
        tipo: 'incompatible',
        discriminante: null,
        raices: [],
        raicesComplejas: null,
        raizDoble: null,
        vertice: null,
        mensaje: 'Sin solución (0 = c con c distinto de 0)',
      }
    }

    const raiz = normalizarCero(-c / b)
    if (!Number.isFinite(raiz)) {
      throw new Error('La solución no es un número finito')
    }

    return {
      tipo: 'lineal',
      discriminante: null,
      raices: [raiz],
      raicesComplejas: null,
      raizDoble: null,
      vertice: null,
      mensaje: 'Ecuación lineal (a = 0)',
    }
  }

  const discriminante = b * b - 4 * a * c
  if (!Number.isFinite(discriminante)) {
    throw new Error('El discriminante no es un número finito')
  }
  const vertice = {
    x: normalizarCero(-b / (2 * a)),
    y: normalizarCero(c - (b * b) / (4 * a)),
  }

  if (discriminante > 0) {
    const raiz = Math.sqrt(discriminante)
    const raices = [
      normalizarCero((-b - raiz) / (2 * a)),
      normalizarCero((-b + raiz) / (2 * a)),
    ].sort((primero, segundo) => primero - segundo)

    return {
      tipo: 'cuadratica',
      discriminante,
      raices,
      raicesComplejas: null,
      raizDoble: null,
      vertice,
      mensaje: null,
    }
  }

  if (discriminante === 0) {
    const raiz = normalizarCero(-b / (2 * a))
    return {
      tipo: 'cuadratica',
      discriminante,
      raices: [raiz],
      raicesComplejas: null,
      raizDoble: raiz,
      vertice,
      mensaje: null,
    }
  }

  const parteReal = normalizarCero(-b / (2 * a))
  const parteImaginaria = Math.sqrt(-discriminante) / (2 * a)

  return {
    tipo: 'cuadratica',
    discriminante,
    raices: [],
    raicesComplejas: [
      { real: parteReal, imaginaria: parteImaginaria },
      { real: parteReal, imaginaria: -parteImaginaria },
    ],
    raizDoble: null,
    vertice,
    mensaje: null,
  }
}

export function resolverSistema2x2(a1, b1, c1, a2, b2, c2) {
  validarCoeficientes([a1, b1, c1, a2, b2, c2])

  const determinante = a1 * b2 - a2 * b1
  const determinanteX = c1 * b2 - c2 * b1
  const determinanteY = a1 * c2 - a2 * c1

  if (
    !Number.isFinite(determinante) ||
    !Number.isFinite(determinanteX) ||
    !Number.isFinite(determinanteY)
  ) {
    throw new Error('El sistema produce un resultado no finito')
  }

  if (determinante !== 0) {
    return {
      tipo: 'unica',
      determinante,
      determinanteX,
      determinanteY,
      x: normalizarCero(determinanteX / determinante),
      y: normalizarCero(determinanteY / determinante),
      mensaje: null,
    }
  }

  if (determinanteX === 0 && determinanteY === 0) {
    const todosCoeficientesCero = a1 === 0 && b1 === 0 && a2 === 0 && b2 === 0
    const algunTerminoIndependiente = c1 !== 0 || c2 !== 0

    if (todosCoeficientesCero && algunTerminoIndependiente) {
      return {
        tipo: 'incompatible',
        determinante,
        determinanteX,
        determinanteY,
        x: null,
        y: null,
        mensaje: 'Sistema incompatible: sin solución',
      }
    }

    return {
      tipo: 'indeterminado',
      determinante,
      determinanteX,
      determinanteY,
      x: null,
      y: null,
      mensaje: 'Sistema compatible indeterminado: infinitas soluciones',
    }
  }

  return {
    tipo: 'incompatible',
    determinante,
    determinanteX,
    determinanteY,
    x: null,
    y: null,
    mensaje: 'Sistema incompatible: sin solución',
  }
}
