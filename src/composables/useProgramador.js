import { computed, ref } from 'vue'
import {
  TAMANOS_PALABRA,
  alternarBit,
  anexarDigito,
  aplicarMascara,
  formatearValores,
  interpretarConSigno,
  obtenerBits,
  obtenerDigitosValidos,
  operarBinario,
  operarUnario,
  retrocederDigito,
} from '../lib/programador.js'

const BASES_VALIDAS = [2, 8, 10, 16]
const OPERACIONES_UNARIAS = new Set(['NOT', 'NEG', 'ROL', 'ROR'])

export function useProgramador() {
  const valorActual = ref(0n)
  const acumulado = ref(null)
  const operacionPendiente = ref(null)
  const base = ref(10)
  const tamanoBits = ref(32)
  const esperandoNuevoValor = ref(false)
  const error = ref(null)

  const digitosValidos = computed(() => obtenerDigitosValidos(base.value))
  const bits = computed(() => obtenerBits(valorActual.value, tamanoBits.value))
  const valor = computed(() => ({
    base: base.value,
    ...formatearValores(valorActual.value, tamanoBits.value),
    error: error.value,
  }))

  function tecla(digito) {
    if (digito === '⌫') {
      if (esperandoNuevoValor.value) {
        return
      }
      try {
        valorActual.value = retrocederDigito(valorActual.value, base.value, tamanoBits.value)
        error.value = null
      } catch (errorCalculo) {
        error.value = errorCalculo.message
      }
      return
    }

    const digitoNormalizado = String(digito).toUpperCase()
    if (!obtenerDigitosValidos(base.value).includes(digitoNormalizado)) {
      error.value = `Dígito no válido para base ${base.value}: ${digito}`
      return
    }

    try {
      if (esperandoNuevoValor.value) {
        valorActual.value = 0n
        esperandoNuevoValor.value = false
      }
      valorActual.value = anexarDigito(
        valorActual.value,
        digitoNormalizado,
        base.value,
        tamanoBits.value,
      )
      error.value = null
    } catch (errorCalculo) {
      error.value = errorCalculo.message
    }
  }

  function limpiar() {
    valorActual.value = 0n
    acumulado.value = null
    operacionPendiente.value = null
    esperandoNuevoValor.value = false
    error.value = null
  }

  function cargarValor(valor) {
    try {
      const texto = typeof valor === 'bigint' ? valor.toString() : String(valor).trim()
      if (!/^[+-]?\d+$/.test(texto)) {
        throw new Error('El valor debe ser un número entero')
      }

      valorActual.value = aplicarMascara(BigInt(texto), tamanoBits.value)
      acumulado.value = null
      operacionPendiente.value = null
      esperandoNuevoValor.value = false
      error.value = null
    } catch (errorCargando) {
      error.value = errorCargando.message
    }
  }

  function cambiarBase(accion) {
    const nuevaBase = Number(accion.slice(5))
    if (!BASES_VALIDAS.includes(nuevaBase)) {
      error.value = `Base no válida: ${nuevaBase}`
      return
    }
    base.value = nuevaBase
    error.value = null
  }

  function cambiarTamano(accion) {
    const nuevoTamano = Number(accion.slice(5))
    if (!TAMANOS_PALABRA.includes(nuevoTamano)) {
      error.value = `Tamaño de palabra no válido: ${nuevoTamano}`
      return
    }
    try {
      tamanoBits.value = nuevoTamano
      valorActual.value = aplicarMascara(valorActual.value, nuevoTamano)
      if (acumulado.value !== null) {
        acumulado.value = aplicarMascara(acumulado.value, nuevoTamano)
      }
      error.value = null
    } catch (errorCalculo) {
      error.value = errorCalculo.message
    }
  }

  function aplicarUnaria(operacion) {
    try {
      valorActual.value = operarUnario(operacion, valorActual.value, tamanoBits.value)
      esperandoNuevoValor.value = true
      error.value = null
    } catch (errorCalculo) {
      error.value = errorCalculo.message
    }
  }

  function aplicarBinaria(operacion) {
    try {
      if (
        operacionPendiente.value !== null &&
        !esperandoNuevoValor.value &&
        acumulado.value !== null
      ) {
        const resultado = operarBinario(
          operacionPendiente.value,
          acumulado.value,
          valorActual.value,
          tamanoBits.value,
        )
        valorActual.value = resultado
        acumulado.value = resultado
      } else if (operacionPendiente.value === null) {
        acumulado.value = valorActual.value
      }

      operacionPendiente.value = operacion
      esperandoNuevoValor.value = true
      error.value = null
    } catch (errorCalculo) {
      error.value = errorCalculo.message
      acumulado.value = null
      operacionPendiente.value = null
      esperandoNuevoValor.value = true
    }
  }

  function resolverIgual() {
    if (operacionPendiente.value === null || acumulado.value === null) {
      return null
    }

    try {
      const operacionActual = operacionPendiente.value
      const primerOperando = interpretarConSigno(acumulado.value, tamanoBits.value)
      const segundoOperando = interpretarConSigno(valorActual.value, tamanoBits.value)
      const resultado = operarBinario(
        operacionActual,
        acumulado.value,
        valorActual.value,
        tamanoBits.value,
      )
      valorActual.value = resultado
      acumulado.value = null
      operacionPendiente.value = null
      esperandoNuevoValor.value = true
      error.value = null

      const simbolos = { '*': '×', '/': '÷', '-': '−' }
      return {
        expresion: `${primerOperando.toString(10)} ${simbolos[operacionActual] ?? operacionActual} ${segundoOperando.toString(10)}`,
        resultado: interpretarConSigno(resultado, tamanoBits.value).toString(10),
      }
    } catch (errorCalculo) {
      error.value = errorCalculo.message
      acumulado.value = null
      operacionPendiente.value = null
      esperandoNuevoValor.value = true
      return null
    }
  }

  function operacion(accion) {
    if (typeof accion !== 'string') {
      return
    }
    if (accion === 'limpiar') {
      limpiar()
      return
    }
    if (accion.startsWith('base:')) {
      cambiarBase(accion)
      return
    }
    if (accion.startsWith('bits:')) {
      cambiarTamano(accion)
      return
    }
    if (accion === '=') {
      return resolverIgual()
    }
    if (OPERACIONES_UNARIAS.has(accion.toUpperCase())) {
      aplicarUnaria(accion)
      return
    }
    aplicarBinaria(accion)
  }

  function bit(posicion) {
    try {
      valorActual.value = alternarBit(valorActual.value, posicion, tamanoBits.value)
      esperandoNuevoValor.value = false
      error.value = null
    } catch (errorCalculo) {
      error.value = errorCalculo.message
    }
  }

  return {
    valor,
    digitosValidos,
    bits,
    base,
    tamanoBits,
    error,
    tecla,
    operacion,
    bit,
    cargarValor,
  }
}
