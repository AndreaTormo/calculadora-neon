<script setup>
defineProps({
  modo: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['cambiar'])

const modos = [
  { valor: 'basico', etiqueta: 'Básico' },
  { valor: 'cientifico', etiqueta: 'Científico' },
  { valor: 'programador', etiqueta: 'Programador' },
  { valor: 'avanzado', etiqueta: 'Avanzado' },
]
</script>

<template>
  <nav aria-label="Modo de calculadora" class="grid w-full max-w-sm grid-cols-2 gap-2 sm:grid-cols-4">
    <button
      v-for="opcion in modos"
      :key="opcion.valor"
      type="button"
      :aria-pressed="modo === opcion.valor"
      class="min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      :class="
        modo === opcion.valor
          ? 'border-neon-cyan bg-neon-cyan/10 text-neon-cyan shadow-[0_0_14px_#00f0ff66]'
          : 'border-slate-700 text-slate-400 hover:border-neon-cyan/60 hover:text-neon-cyan'
      "
      @click="emit('cambiar', opcion.valor)"
    >
      {{ opcion.etiqueta }}
    </button>
  </nav>
</template>
