<script setup>
import { computed } from 'vue'
import { useMemoria } from '../composables/useMemoria.js'
import { formatearResultado } from '../lib/formato.js'

const props = defineProps({
  resultadoActual: {
    type: Number,
    default: null,
  },
})

const emit = defineEmits(['recuperar'])

const {
  memoria,
  hayMemoria,
  borrarMemoria,
  guardarMemoria,
  sumarMemoria,
  restarMemoria,
  recuperarMemoria,
} = useMemoria()

const memoriaTexto = computed(() => formatearResultado(memoria.value))
const tieneResultado = computed(
  () => props.resultadoActual !== null && Number.isFinite(props.resultadoActual),
)

const claseBoton =
  'min-h-[44px] rounded-lg border px-2 py-2 font-mono text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40'

const botones = computed(() => [
  {
    etiqueta: 'MC',
    descripcion: 'Borrar memoria',
    accion: borrarMemoria,
    desactivado: !hayMemoria.value,
    clase: 'border-neon-orange/50 text-neon-orange hover:bg-neon-orange/10',
  },
  {
    etiqueta: 'MR',
    descripcion: 'Recuperar memoria',
    accion: recuperar,
    desactivado: !hayMemoria.value,
    clase: 'border-neon-cyan/50 text-neon-cyan hover:bg-neon-cyan/10',
  },
  {
    etiqueta: 'M+',
    descripcion: 'Sumar el resultado actual a la memoria',
    accion: sumar,
    desactivado: !tieneResultado.value,
    clase: 'border-neon-green/50 text-neon-green hover:bg-neon-green/10',
  },
  {
    etiqueta: 'M−',
    descripcion: 'Restar el resultado actual a la memoria',
    accion: restar,
    desactivado: !tieneResultado.value,
    clase: 'border-neon-pink/50 text-neon-pink hover:bg-neon-pink/10',
  },
  {
    etiqueta: 'MS',
    descripcion: 'Guardar el resultado actual en memoria',
    accion: guardar,
    desactivado: !tieneResultado.value,
    clase: 'border-neon-violet/50 text-neon-violet hover:bg-neon-violet/10',
  },
])

function recuperar() {
  emit('recuperar', recuperarMemoria())
}

function guardar() {
  if (tieneResultado.value) {
    guardarMemoria(props.resultadoActual)
  }
}

function sumar() {
  if (tieneResultado.value) {
    sumarMemoria(props.resultadoActual)
  }
}

function restar() {
  if (tieneResultado.value) {
    restarMemoria(props.resultadoActual)
  }
}
</script>

<template>
  <section class="w-full rounded-2xl border border-neon-violet/30 bg-slate-900/80 p-3">
    <header class="mb-2 flex items-center justify-between gap-2">
      <h2 class="text-[11px] font-bold uppercase tracking-widest text-neon-violet">Memoria</h2>
      <span
        v-if="hayMemoria"
        aria-live="polite"
        class="rounded-full border border-neon-green/50 bg-neon-green/10 px-2 py-0.5 font-mono text-xs text-neon-green shadow-[0_0_10px_#39ff1466]"
      >
        M = {{ memoriaTexto }}
      </span>
      <span v-else class="text-[11px] text-slate-500">Vacía</span>
    </header>

    <div class="grid grid-cols-5 gap-2">
      <button
        v-for="boton in botones"
        :key="boton.etiqueta"
        type="button"
        :disabled="boton.desactivado"
        :aria-label="boton.descripcion"
        :title="boton.descripcion"
        :class="[claseBoton, boton.clase]"
        @click="boton.accion"
      >
        {{ boton.etiqueta }}
      </button>
    </div>
  </section>
</template>
