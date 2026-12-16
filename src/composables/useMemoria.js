import { computed, ref } from 'vue'

const memoria = ref(0)
const hayMemoria = computed(() => memoria.value !== 0)

function convertirNumero(valor) {
  const numero = typeof valor === 'bigint' ? Number(valor) : valor

  if (typeof numero !== 'number' || !Number.isFinite(numero)) {
    throw new Error('El valor de memoria debe ser un número finito')
  }

  return numero
}

function asignar(valor) {
  memoria.value = convertirNumero(valor)
}

export function useMemoria() {
  function borrarMemoria() {
    memoria.value = 0
  }

  function guardarMemoria(valor) {
    asignar(valor)
  }

  function sumarMemoria(valor) {
    asignar(memoria.value + convertirNumero(valor))
  }

  function restarMemoria(valor) {
    asignar(memoria.value - convertirNumero(valor))
  }

  function recuperarMemoria() {
    return memoria.value
  }

  return {
    memoria,
    hayMemoria,
    borrarMemoria,
    guardarMemoria,
    sumarMemoria,
    restarMemoria,
    recuperarMemoria,
  }
}
