import { computed, ref, watch } from 'vue'
import { STORAGE_KEYS, guardarAlmacenamiento, leerAlmacenamiento } from '../lib/almacenamiento.js'

const MAX_ENTRADAS = 50
const MODOS_VALIDOS = new Set(['basico', 'cientifico', 'programador', 'avanzado'])

function esEntradaValida(entrada) {
  if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) {
    return false
  }

  if (typeof entrada.expresion !== 'string' || !entrada.expresion.trim()) {
    return false
  }

  if (!MODOS_VALIDOS.has(entrada.modo)) {
    return false
  }

  const { resultado } = entrada
  if (typeof resultado === 'number') {
    return Number.isFinite(resultado)
  }

  return typeof resultado === 'string' && resultado.trim().length > 0
}

function esHistorialValido(datos) {
  return Array.isArray(datos) && datos.every(esEntradaValida)
}

const entradasIniciales = leerAlmacenamiento(STORAGE_KEYS.HISTORIAL, esHistorialValido, []).slice(
  0,
  MAX_ENTRADAS,
)

let siguienteId =
  entradasIniciales.reduce((maximo, item) => {
    return Number.isInteger(item.id) && item.id > maximo ? item.id : maximo
  }, 0) + 1

const historial = ref(
  entradasIniciales.map((item, indice) => ({
    ...item,
    id: Number.isInteger(item.id) ? item.id : indice + 1,
  })),
)
const hayHistorial = computed(() => historial.value.length > 0)

watch(
  historial,
  (nuevoHistorial) => {
    guardarAlmacenamiento(STORAGE_KEYS.HISTORIAL, nuevoHistorial)
  },
  { deep: true },
)

function validarResultado(resultado) {
  if (resultado === null || resultado === undefined) {
    throw new Error('La operación debe tener un resultado')
  }
  if (typeof resultado === 'number' && !Number.isFinite(resultado)) {
    throw new Error('El resultado de la operación debe ser un número finito')
  }
  if (typeof resultado === 'string' && !resultado.trim()) {
    throw new Error('El resultado de la operación no puede estar vacío')
  }
}

function crearEntrada({ expresion, resultado, modo }) {
  if (typeof expresion !== 'string' || !expresion.trim()) {
    throw new Error('La operación debe tener una expresión')
  }
  if (!MODOS_VALIDOS.has(modo)) {
    throw new Error(`Modo de operación no válido: ${modo}`)
  }
  validarResultado(resultado)

  return {
    id: siguienteId++,
    expresion: expresion.trim(),
    resultado,
    modo,
  }
}

export function useHistorial() {
  function registrar(entrada) {
    const item = crearEntrada(entrada)
    historial.value = [item, ...historial.value].slice(0, MAX_ENTRADAS)
  }

  function borrarHistorial() {
    historial.value = []
  }

  return {
    historial,
    hayHistorial,
    maxEntradas: MAX_ENTRADAS,
    registrar,
    borrarHistorial,
  }
}
