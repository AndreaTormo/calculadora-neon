<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { STORAGE_KEYS, guardarAlmacenamiento, leerAlmacenamiento } from './lib/almacenamiento.js'
import { aVisible } from './lib/formato.js'
import PantallaCalc from './components/PantallaCalc.vue'
import TecladoBasico from './components/TecladoBasico.vue'
import TecladoCientifico from './components/TecladoCientifico.vue'
import PanelProgramador from './components/PanelProgramador.vue'
import PanelAvanzado from './components/PanelAvanzado.vue'
import PanelMemoria from './components/PanelMemoria.vue'
import PanelHistorial from './components/PanelHistorial.vue'
import SelectorModo from './components/SelectorModo.vue'
import { useCalculadora } from './composables/useCalculadora.js'
import { useProgramador } from './composables/useProgramador.js'
import { useHistorial } from './composables/useHistorial.js'

const MODOS_VALIDOS = new Set(['basico', 'cientifico', 'programador', 'avanzado'])
const modo = ref(
  leerAlmacenamiento(
    STORAGE_KEYS.MODO,
    (valor) => typeof valor === 'string' && MODOS_VALIDOS.has(valor),
    'basico',
  ),
)

watch(modo, (nuevoModo) => {
  guardarAlmacenamiento(STORAGE_KEYS.MODO, nuevoModo)
})
const {
  expresion,
  angulo,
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
} = useCalculadora()
const {
  valor: valorProgramador,
  digitosValidos,
  bits,
  tecla: teclaProgramador,
  operacion: operacionProgramador,
  bit: cambiarBit,
  cargarValor,
} = useProgramador()
const { registrar } = useHistorial()

const recuperacionAvanzada = ref(null)
const resultadoAvanzado = ref(null)

const resultadoActual = computed(() => {
  if (modo.value === 'basico' || modo.value === 'cientifico') {
    return Number.isFinite(vistaPrevia.value) ? vistaPrevia.value : null
  }

  if (modo.value === 'programador') {
    const numero = Number(valorProgramador.value.DEC)
    return Number.isFinite(numero) ? numero : null
  }

  return resultadoAvanzado.value
})

const acciones = {
  C: borrar,
  '⌫': retroceso,
  '±': cambiarSigno,
}

function manejarTecla(valor) {
  if (valor === '=') {
    const operacion = calcular()
    if (operacion) {
      registrar({
        expresion: aVisible(operacion.expresion),
        resultado: operacion.resultado,
        modo: modo.value === 'cientifico' ? 'cientifico' : 'basico',
      })
    }
    return
  }

  const accion = acciones[valor]
  if (accion) {
    accion()
  } else {
    pulsar(valor)
  }
}

function manejarOperacionProgramador(accion) {
  const operacion = operacionProgramador(accion)
  if (accion === '=' && operacion) {
    registrar({
      expresion: operacion.expresion,
      resultado: operacion.resultado,
      modo: 'programador',
    })
  }
}

function manejarResultadoAvanzado(valor) {
  resultadoAvanzado.value = Number.isFinite(valor) ? valor : null
}

function insertarResultado(valor) {
  if (modo.value === 'basico' || modo.value === 'cientifico') {
    insertarValor(valor)
    return
  }

  if (modo.value === 'programador') {
    cargarValor(valor)
    return
  }

  const numero = Number(valor)
  if (Number.isFinite(numero)) {
    recuperacionAvanzada.value = { valor: numero, id: Date.now() + Math.random() }
  }
}

function usarEntradaHistorial(entrada) {
  insertarResultado(entrada.resultado)
}

const TECLAS_BASICAS = new Set([
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '.',
  '+',
  '-',
  '*',
  '/',
  '(',
  ')',
  '^',
  '%',
  '!',
  ',',
])

function esCampoDeTexto(elemento) {
  if (!elemento) {
    return false
  }

  return (
    elemento.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(elemento.tagName)
  )
}

function esBotonConFoco(elemento) {
  return Boolean(elemento && elemento.tagName === 'BUTTON')
}

function manejarTecladoCalculadora(evento) {
  const tecla = evento.key

  if (tecla === 'Enter' || tecla === '=') {
    evento.preventDefault()
    manejarTecla('=')
    return
  }

  if (tecla === 'Backspace') {
    evento.preventDefault()
    retroceso()
    return
  }

  if (tecla === 'Escape') {
    evento.preventDefault()
    borrar()
    return
  }

  if (TECLAS_BASICAS.has(tecla)) {
    evento.preventDefault()
    pulsar(tecla)
  }
}

function manejarTecladoProgramador(evento) {
  const tecla = evento.key

  if (tecla === 'Enter' || tecla === '=') {
    evento.preventDefault()
    manejarOperacionProgramador('=')
    return
  }

  if (tecla === 'Backspace') {
    evento.preventDefault()
    teclaProgramador('⌫')
    return
  }

  if (tecla === 'Escape') {
    evento.preventDefault()
    manejarOperacionProgramador('limpiar')
    return
  }

  const simbolo = tecla.toUpperCase()
  if (/^[0-9A-F]$/.test(simbolo)) {
    if (!digitosValidos.value.includes(simbolo)) {
      return
    }

    evento.preventDefault()
    teclaProgramador(simbolo)
    return
  }

  if (['+', '-', '*', '/', '%'].includes(tecla)) {
    evento.preventDefault()
    manejarOperacionProgramador(tecla === '%' ? 'mod' : tecla)
    return
  }

  const operaciones = { '&': 'AND', '|': 'OR', '^': 'XOR' }
  if (operaciones[tecla]) {
    evento.preventDefault()
    manejarOperacionProgramador(operaciones[tecla])
  }
}

function manejarKeydown(evento) {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) {
    return
  }

  if ((evento.key === 'Enter' || evento.key === ' ') && esBotonConFoco(evento.target)) {
    return
  }

  if (esCampoDeTexto(evento.target) || modo.value === 'avanzado') {
    return
  }

  if (modo.value === 'programador') {
    manejarTecladoProgramador(evento)
    return
  }

  manejarTecladoCalculadora(evento)
}

onMounted(() => {
  window.addEventListener('keydown', manejarKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', manejarKeydown)
})
</script>

<template>
  <main
    class="flex min-h-screen flex-col items-center gap-6 bg-slate-950 px-3 py-6 text-cyan-300 sm:gap-8 sm:p-6"
    :class="modo === 'avanzado' ? 'justify-start' : 'lg:justify-center'"
  >
    <h1 class="text-center text-3xl font-bold sm:text-4xl">Calculadora Neon</h1>
    <SelectorModo :modo="modo" @cambiar="modo = $event" />
    <div
      class="grid w-full grid-cols-1 items-start gap-6"
      :class="
        modo === 'avanzado'
          ? 'max-w-6xl lg:grid-cols-[minmax(0,1fr)_20rem]'
          : 'max-w-sm lg:max-w-3xl lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]'
      "
    >
      <div class="flex w-full flex-col gap-4">
        <template v-if="modo === 'basico' || modo === 'cientifico'">
          <PantallaCalc
            :expresion="`${aVisible(expresion)}${esIgual ? ' =' : ''}`"
            :resultado="vistaPrevia"
            :error="error"
          />
          <TecladoBasico @tecla="manejarTecla" />
          <TecladoCientifico
            v-if="modo === 'cientifico'"
            :angulo="angulo"
            @tecla="manejarTecla"
            @cambiar-angulo="cambiarAngulo"
          />
        </template>
        <PanelProgramador
          v-else-if="modo === 'programador'"
          :valor="valorProgramador"
          :digitos-validos="digitosValidos"
          :bits="bits"
          @tecla="teclaProgramador"
          @operacion="manejarOperacionProgramador"
          @bit="cambiarBit"
        />
        <PanelAvanzado
          v-else-if="modo === 'avanzado'"
          :recuperacion="recuperacionAvanzada"
          @resultado="manejarResultadoAvanzado"
        />
      </div>

      <aside class="flex w-full flex-col gap-4">
        <PanelMemoria :resultado-actual="resultadoActual" @recuperar="insertarResultado" />
        <PanelHistorial @seleccionar="usarEntradaHistorial" />
      </aside>
    </div>
  </main>
</template>
