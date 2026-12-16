<script setup>
import { formatearResultado } from '../lib/formato.js'

defineProps({
  expresion: {
    type: String,
    default: '',
  },
  resultado: {
    type: Number,
    default: null,
  },
  error: {
    type: String,
    default: null,
  },
})
</script>

<template>
  <section class="w-full max-w-sm rounded-3xl border border-neon-cyan/40 bg-slate-900 p-6 text-right">
    <p class="min-h-6 break-all text-sm text-slate-400">{{ expresion }}</p>
    <p
      aria-live="polite"
      class="mt-2 min-h-12 break-all text-4xl font-bold text-neon-cyan drop-shadow-[0_0_12px_#00f0ff99]"
      :class="{ 'text-neon-orange drop-shadow-[0_0_12px_#ff8a0099]': error }"
    >
      {{ error || (resultado === null ? '' : formatearResultado(resultado)) }}
    </p>
  </section>
</template>
