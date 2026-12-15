<script setup>
import BotonCalc from './components/BotonCalc.vue'

const botones = [
  { etiqueta: '7', tipo: 'numero' },
  { etiqueta: '+', tipo: 'operador' },
  { etiqueta: 'sin', tipo: 'funcion' },
  { etiqueta: '=', tipo: 'igual' },
  { etiqueta: 'C', tipo: 'borrar' },
  { etiqueta: 'MC', tipo: 'memoria' },
]

function registrarPulsacion(etiqueta) {
  console.log(etiqueta)
}
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-950 p-6 text-cyan-300">
    <h1 class="text-4xl font-bold">Calculadora Neon</h1>
    <div class="grid grid-cols-3 gap-4">
      <BotonCalc
        v-for="boton in botones"
        :key="boton.tipo"
        :etiqueta="boton.etiqueta"
        :tipo="boton.tipo"
        @pulsar="registrarPulsacion(boton.etiqueta)"
      />
    </div>
  </main>
</template>
