<script setup>
import { ref } from 'vue'
import { aVisible } from './lib/formato.js'
import PantallaCalc from './components/PantallaCalc.vue'
import TecladoBasico from './components/TecladoBasico.vue'
import TecladoCientifico from './components/TecladoCientifico.vue'
import PanelProgramador from './components/PanelProgramador.vue'
import SelectorModo from './components/SelectorModo.vue'
import { useCalculadora } from './composables/useCalculadora.js'
import { useProgramador } from './composables/useProgramador.js'

const modo = ref('basico')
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
  calcular,
} = useCalculadora()
const {
  valor: valorProgramador,
  digitosValidos,
  bits,
  tecla: teclaProgramador,
  operacion: operacionProgramador,
  bit: cambiarBit,
} = useProgramador()

const acciones = {
  C: borrar,
  '⌫': retroceso,
  '±': cambiarSigno,
  '=': calcular,
}

function manejarTecla(valor) {
  const accion = acciones[valor]
  if (accion) {
    accion()
  } else {
    pulsar(valor)
  }
}
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-950 p-6 text-cyan-300">
    <h1 class="text-4xl font-bold">Calculadora Neon</h1>
    <SelectorModo :modo="modo" @cambiar="modo = $event" />
    <div class="flex w-full max-w-sm flex-col gap-4">
      <template v-if="modo !== 'programador'">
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
        v-else
        :valor="valorProgramador"
        :digitos-validos="digitosValidos"
        :bits="bits"
        @tecla="teclaProgramador"
        @operacion="operacionProgramador"
        @bit="cambiarBit"
      />
    </div>
  </main>
</template>
