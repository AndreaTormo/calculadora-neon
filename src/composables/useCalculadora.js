import { computed, ref } from 'vue'
import { evaluar } from '../lib/parser.js'

export function useCalculadora() {
  const expresion = ref('')
  const angulo = ref('RAD')
  const ans = ref(0)
  const resultadoCalculado = ref(null)
  const error = ref(null)
  const esIgual = ref(false)

  const vistaPrevia = computed(() => {
    if (!expresion.value) {
      return null
    }

    if (esIgual.value && resultadoCalculado.value !== null) {
      return resultadoCalculado.value
    }

    try {
      return evaluar(expresion.value, { angulo: angulo.value, ans: ans.value })
    } catch {
      return null
    }
  })

  function pulsar(texto) {
    const esOperador = ['+', '-', '*', '/'].includes(texto)
    const empiezaNumero = /^\d$/.test(texto) || texto === '.'

    if (esIgual.value) {
      if (empiezaNumero) {
        expresion.value = ''
      } else if (esOperador) {
        expresion.value = String(ans.value)
      }
    }

    expresion.value += texto
    error.value = null
    esIgual.value = false
  }

  function borrar() {
    expresion.value = ''
    error.value = null
    esIgual.value = false
  }

  function retroceso() {
    expresion.value = expresion.value.slice(0, -1)
    error.value = null
    esIgual.value = false
  }

  function cambiarSigno() {
    if (!expresion.value) {
      return
    }

    const numero = '(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?'
    const negativoEntreParentesis = new RegExp(`\\(-(${numero})\\)$`)
    const coincideNegativo = expresion.value.match(negativoEntreParentesis)

    if (coincideNegativo) {
      expresion.value = expresion.value.replace(negativoEntreParentesis, coincideNegativo[1])
    } else {
      const ultimoNumero = new RegExp(`${numero}$`)
      const coincideNumero = expresion.value.match(ultimoNumero)
      if (!coincideNumero) {
        return
      }

      expresion.value = expresion.value.replace(ultimoNumero, `(-${coincideNumero[0]})`)
    }

    error.value = null
    esIgual.value = false
  }

  function cambiarAngulo() {
    angulo.value = angulo.value === 'RAD' ? 'DEG' : 'RAD'
    error.value = null
    esIgual.value = false
  }

  function cerrarParentesisPendientes(texto) {
    let abiertos = 0
    for (const caracter of texto) {
      if (caracter === '(') {
        abiertos += 1
      } else if (caracter === ')') {
        abiertos -= 1
      }
    }
    return texto + ')'.repeat(Math.max(0, abiertos))
  }

  function insertarValor(valor) {
    const numero = typeof valor === 'number' ? valor : Number(valor)
    if (!Number.isFinite(numero)) {
      error.value = 'El valor insertado no es un número'
      return
    }

    const texto = numero < 0 ? `(${String(numero)})` : String(numero)
    if (esIgual.value) {
      expresion.value = ''
    }
    expresion.value += texto
    error.value = null
    esIgual.value = false
  }

  function calcular() {
    if (!expresion.value) {
      return null
    }

    expresion.value = cerrarParentesisPendientes(expresion.value)
    try {
      const resultado = evaluar(expresion.value, { angulo: angulo.value, ans: ans.value })
      ans.value = resultado
      resultadoCalculado.value = resultado
      error.value = null
      esIgual.value = true
      return { expresion: expresion.value, resultado }
    } catch (errorCalculando) {
      resultadoCalculado.value = null
      error.value = errorCalculando.message
      esIgual.value = true
      return null
    }
  }

  return {
    expresion,
    angulo,
    ans,
    error,
    esIgual,
    vistaPrevia,
    pulsar,
    borrar,
    retroceso,
    cambiarSigno,
    cambiarAngulo,
    insertarValor,
    calcular,
  }
}
