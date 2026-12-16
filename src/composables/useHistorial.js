import { computed, ref } from 'vue'

const MAX_ENTRADAS = 50
const MODOS_VALIDOS = new Set(['basico', 'cientifico', 'programador', 'avanzado'])
const historial = ref([])
const hayHistorial = computed(() => historial.value.length > 0)

let siguienteId = 1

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
