function validarLista(numeros) {
  if (!Array.isArray(numeros) || numeros.length === 0) {
    throw new Error('Introduce al menos un número')
  }

  for (const numero of numeros) {
    if (typeof numero !== 'number' || !Number.isFinite(numero)) {
      throw new Error('Todos los valores deben ser números finitos')
    }
  }
}

export function parsearNumeros(texto) {
  if (typeof texto !== 'string') {
    throw new Error('La lista de números debe ser texto')
  }

  const limpio = texto.trim()
  if (!limpio) {
    throw new Error('Introduce al menos un número')
  }

  const tokens = limpio.split(/[\s,]+/).filter(Boolean)
  if (tokens.length === 0) {
    throw new Error('Introduce al menos un número')
  }

  return tokens.map((token) => {
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(token)) {
      throw new Error(`El valor "${token}" no es un número válido`)
    }

    const numero = Number(token)
    if (!Number.isFinite(numero)) {
      throw new Error(`El valor "${token}" no es un número finito`)
    }
    return numero
  })
}

export function calcularEstadistica(texto) {
  const numeros = typeof texto === 'string' ? parsearNumeros(texto) : texto
  validarLista(numeros)

  const n = numeros.length
  const suma = numeros.reduce((acumulado, valor) => acumulado + valor, 0)
  const media = suma / n
  const ordenados = [...numeros].sort((primero, segundo) => primero - segundo)

  if (!Number.isFinite(suma) || !Number.isFinite(media)) {
    throw new Error('La suma o la media no es un número finito')
  }

  const mediana =
    n % 2 === 1
      ? ordenados[(n - 1) / 2]
      : (ordenados[n / 2 - 1] + ordenados[n / 2]) / 2

  const frecuencias = new Map()
  for (const numero of numeros) {
    frecuencias.set(numero, (frecuencias.get(numero) ?? 0) + 1)
  }

  const frecuenciaMaxima = (() => {
    let maxima = 0
    for (const frecuencia of frecuencias.values()) {
      if (frecuencia > maxima) {
        maxima = frecuencia
      }
    }
    return maxima
  })()
  const modas =
    frecuenciaMaxima === 1
      ? []
      : [...frecuencias.entries()]
          .filter(([, frecuencia]) => frecuencia === frecuenciaMaxima)
          .map(([valor]) => valor)
          .sort((primero, segundo) => primero - segundo)

  const minimo = ordenados[0]
  const maximo = ordenados[n - 1]
  const rango = maximo - minimo

  const sumaCuadrados = numeros.reduce(
    (acumulado, valor) => acumulado + (valor - media) ** 2,
    0,
  )

  const varianzaPoblacional = sumaCuadrados / n
  const desviacionPoblacional = Math.sqrt(varianzaPoblacional)
  const varianzaMuestral = n > 1 ? sumaCuadrados / (n - 1) : null
  const desviacionMuestral = varianzaMuestral === null ? null : Math.sqrt(varianzaMuestral)

  if (
    !Number.isFinite(varianzaPoblacional) ||
    !Number.isFinite(desviacionPoblacional) ||
    (varianzaMuestral !== null && !Number.isFinite(varianzaMuestral))
  ) {
    throw new Error('La varianza no es un número finito')
  }

  return {
    numeros,
    n,
    suma,
    media,
    mediana,
    modas,
    minimo,
    maximo,
    rango,
    varianzaPoblacional,
    desviacionPoblacional,
    varianzaMuestral,
    desviacionMuestral,
  }
}
