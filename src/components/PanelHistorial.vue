<script setup>
import { useHistorial } from '../composables/useHistorial.js'
import { formatearResultado } from '../lib/formato.js'

const emit = defineEmits(['seleccionar'])

const { historial, hayHistorial, borrarHistorial } = useHistorial()

const etiquetasModo = {
  basico: 'Básico',
  cientifico: 'Científico',
  programador: 'Programador',
  avanzado: 'Avanzado',
}

function formatearResultadoHistorial(resultado) {
  return typeof resultado === 'number' ? formatearResultado(resultado) : String(resultado)
}

function seleccionar(entrada) {
  emit('seleccionar', entrada)
}
</script>

<template>
  <section class="w-full rounded-2xl border border-neon-cyan/30 bg-slate-900/80 p-3">
    <header class="mb-2 flex items-center justify-between gap-2">
      <h2 class="text-[11px] font-bold uppercase tracking-widest text-neon-cyan">Historial</h2>
      <button
        type="button"
        :disabled="!hayHistorial"
        aria-label="Borrar historial"
        class="rounded-lg border border-neon-orange/50 px-2 py-1 text-[11px] font-bold text-neon-orange transition-colors hover:bg-neon-orange/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40"
        @click="borrarHistorial"
      >
        Borrar
      </button>
    </header>

    <p
      v-if="!hayHistorial"
      class="rounded-xl border border-slate-700 bg-slate-950 p-3 text-center text-sm text-slate-500"
    >
      Todavía no hay operaciones.
    </p>

    <ol v-else class="max-h-64 space-y-1 overflow-y-auto pr-1">
      <li v-for="entrada in historial" :key="entrada.id">
        <button
          type="button"
          class="flex w-full items-baseline justify-between gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-left transition-colors hover:border-neon-cyan/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          :aria-label="`Usar el resultado ${formatearResultadoHistorial(entrada.resultado)} de ${entrada.expresion}`"
          @click="seleccionar(entrada)"
        >
          <span class="min-w-0 flex-1 break-words">
            <span
              class="mr-1 rounded border border-neon-violet/40 px-1 py-0.5 text-[9px] uppercase tracking-wider text-neon-violet"
            >
              {{ etiquetasModo[entrada.modo] }}
            </span>
            <span class="font-mono text-xs text-slate-400">{{ entrada.expresion }}</span>
          </span>
          <span class="shrink-0 font-mono text-sm text-neon-cyan">
            = {{ formatearResultadoHistorial(entrada.resultado) }}
          </span>
        </button>
      </li>
    </ol>
  </section>
</template>
