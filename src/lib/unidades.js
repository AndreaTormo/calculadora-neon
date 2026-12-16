function unidadFactor(id, etiqueta, factor, nota = null) {
  return { id, etiqueta, factor, nota }
}

function unidadTemperatura(id, etiqueta, aCelsius, desdeCelsius) {
  return { id, etiqueta, aCelsius, desdeCelsius, nota: null }
}

export const CATEGORIAS = [
  {
    id: 'longitud',
    etiqueta: 'Longitud',
    unidades: [
      unidadFactor('mm', 'mm', 0.001),
      unidadFactor('cm', 'cm', 0.01),
      unidadFactor('m', 'm', 1),
      unidadFactor('km', 'km', 1000),
      unidadFactor('in', 'in', 0.0254),
      unidadFactor('ft', 'ft', 0.3048),
      unidadFactor('yd', 'yd', 0.9144),
      unidadFactor('mi', 'mi', 1609.344),
    ],
  },
  {
    id: 'masa',
    etiqueta: 'Masa',
    unidades: [
      unidadFactor('mg', 'mg', 0.000001),
      unidadFactor('g', 'g', 0.001),
      unidadFactor('kg', 'kg', 1),
      unidadFactor('t', 't', 1000),
      unidadFactor('oz', 'oz', 0.028349523125),
      unidadFactor('lb', 'lb', 0.45359237),
    ],
  },
  {
    id: 'temperatura',
    etiqueta: 'Temperatura',
    unidades: [
      unidadTemperatura('C', '°C', (valor) => valor, (valor) => valor),
      unidadTemperatura(
        'F',
        '°F',
        (valor) => ((valor - 32) * 5) / 9,
        (valor) => (valor * 9) / 5 + 32,
      ),
      unidadTemperatura('K', 'K', (valor) => valor - 273.15, (valor) => valor + 273.15),
    ],
  },
  {
    id: 'tiempo',
    etiqueta: 'Tiempo',
    unidades: [
      unidadFactor('ms', 'ms', 0.001),
      unidadFactor('s', 's', 1),
      unidadFactor('min', 'min', 60),
      unidadFactor('h', 'h', 3600),
      unidadFactor('d', 'd', 86400),
      unidadFactor('semana', 'semana', 604800),
    ],
  },
  {
    id: 'datos',
    etiqueta: 'Datos',
    unidades: [
      unidadFactor('B', 'B', 1),
      unidadFactor('KB', 'KB', 1000, '10³ B'),
      unidadFactor('MB', 'MB', 1000000, '10⁶ B'),
      unidadFactor('GB', 'GB', 1000000000, '10⁹ B'),
      unidadFactor('TB', 'TB', 1000000000000, '10¹² B'),
      unidadFactor('KiB', 'KiB', 1024, '2¹⁰ B'),
      unidadFactor('MiB', 'MiB', 1048576, '2²⁰ B'),
      unidadFactor('GiB', 'GiB', 1073741824, '2³⁰ B'),
      unidadFactor('TiB', 'TiB', 1099511627776, '2⁴⁰ B'),
    ],
  },
  {
    id: 'velocidad',
    etiqueta: 'Velocidad',
    unidades: [
      unidadFactor('m/s', 'm/s', 1),
      unidadFactor('km/h', 'km/h', 1 / 3.6),
      unidadFactor('mph', 'mph', 0.44704),
      unidadFactor('kn', 'kn', 0.5144444444444445),
      unidadFactor('ft/s', 'ft/s', 0.3048),
    ],
  },
]

export function obtenerCategoria(categoriaId) {
  const categoria = CATEGORIAS.find((item) => item.id === categoriaId)
  if (!categoria) {
    throw new Error(`Categoría no válida: ${categoriaId}`)
  }
  return categoria
}

export function obtenerUnidades(categoriaId) {
  return obtenerCategoria(categoriaId).unidades
}

function obtenerUnidad(categoria, unidadId) {
  const unidad = categoria.unidades.find((item) => item.id === unidadId)
  if (!unidad) {
    throw new Error(`Unidad no válida para ${categoria.etiqueta}: ${unidadId}`)
  }
  return unidad
}

function validarValor(valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw new Error('El valor a convertir debe ser un número')
  }
}

export function convertir(categoriaId, valor, unidadOrigenId, unidadDestinoId) {
  validarValor(valor)

  const categoria = obtenerCategoria(categoriaId)
  const origen = obtenerUnidad(categoria, unidadOrigenId)
  const destino = obtenerUnidad(categoria, unidadDestinoId)

  const resultado =
    categoria.id === 'temperatura'
      ? destino.desdeCelsius(origen.aCelsius(valor))
      : (valor * origen.factor) / destino.factor

  if (!Number.isFinite(resultado)) {
    throw new Error('El resultado de la conversión no es un número finito')
  }

  return resultado
}

export function convertirTodas(categoriaId, valor, unidadOrigenId) {
  validarValor(valor)

  const categoria = obtenerCategoria(categoriaId)
  obtenerUnidad(categoria, unidadOrigenId)

  return categoria.unidades.map((unidad) => ({
    id: unidad.id,
    etiqueta: unidad.etiqueta,
    nota: unidad.nota,
    valor: convertir(categoriaId, valor, unidadOrigenId, unidad.id),
  }))
}
