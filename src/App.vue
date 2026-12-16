<script setup>
import { aVisible } from './lib/formato.js'
import PantallaCalc from './components/PantallaCalc.vue'
import TecladoBasico from './components/TecladoBasico.vue'
import TecladoCientifico from './components/TecladoCientifico.vue'
import { useCalculadora } from './composables/useCalculadora.js'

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
    <div class="flex w-full max-w-sm flex-col gap-4">
      <PantallaCalc
        :expresion="`${aVisible(expresion)}${esIgual ? ' =' : ''}`"
        :resultado="vistaPrevia"
        :error="error"
      />
      <TecladoBasico @tecla="manejarTecla" />
      <TecladoCientifico
        :angulo="angulo"
        @tecla="manejarTecla"
        @cambiar-angulo="cambiarAngulo"
      />
    </div>
  </main>
</template>
