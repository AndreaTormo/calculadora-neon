import { computed, ref } from 'vue'
import { evaluar } from '../lib/parser.js'

export function useCalculadora() {
  const expresion = ref('')
  const ans = ref(0)
  const error = ref(null)
  const esIgual = ref(false)

  const vistaPrevia = computed(() => {
    if (!expresion.value) {
      return null
    }

    try {
      return evaluar(expresion.value, { angulo: 'RAD', ans: ans.value })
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

  function calcular() {
    if (!expresion.value) {
      return
    }

    try {
      ans.value = evaluar(expresion.value, { angulo: 'RAD', ans: ans.value })
      error.value = null
      esIgual.value = true
    } catch (errorCalculando) {
      error.value = errorCalculando.message
      esIgual.value = true
    }
  }

  return {
    expresion,
    ans,
    error,
    esIgual,
    vistaPrevia,
    pulsar,
    borrar,
    retroceso,
    cambiarSigno,
    calcular,
  }
}
