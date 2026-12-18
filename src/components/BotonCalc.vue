<script setup>
import { computed } from 'vue'

const props = defineProps({
  etiqueta: {
    type: String,
    required: true,
  },
  tipo: {
    type: String,
    default: 'numero',
    validator: (tipo) =>
      ['numero', 'operador', 'funcion', 'igual', 'borrar', 'memoria'].includes(tipo),
  },
  desactivado: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['pulsar'])

const clasesPorTipo = {
  numero:
    'border-neon-cyan text-neon-cyan hover:bg-neon-cyan/10 hover:shadow-[0_0_20px_#00f0ff99]',
  operador:
    'border-neon-pink text-neon-pink hover:bg-neon-pink/10 hover:shadow-[0_0_20px_#ff2bd699]',
  funcion:
    'border-neon-green text-neon-green hover:bg-neon-green/10 hover:shadow-[0_0_20px_#39ff1499]',
  igual:
    'border-neon-yellow bg-neon-yellow text-slate-950 drop-shadow-[0_0_16px_#f5ff00] hover:drop-shadow-[0_0_28px_#f5ff00]',
  borrar:
    'border-neon-orange text-neon-orange hover:bg-neon-orange/10 hover:shadow-[0_0_20px_#ff8a0099]',
  memoria:
    'border-neon-violet text-neon-violet hover:bg-neon-violet/10 hover:shadow-[0_0_20px_#b026ff99]',
}

const clases = computed(() => clasesPorTipo[props.tipo])

function emitirPulsar() {
  if (!props.desactivado) {
    emit('pulsar')
  }
}
</script>

<template>
  <button
    type="button"
    :disabled="desactivado"
    :class="[
      'aspect-square w-full max-w-[5rem] min-h-[44px] justify-self-center rounded-full border-2 px-1 text-sm font-semibold shadow-[0_0_12px_#00f0ff66] transition-all hover:brightness-125 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 sm:text-base',
      clases,
    ]"
    @click="emitirPulsar"
  >
    <slot>{{ etiqueta }}</slot>
  </button>
</template>
