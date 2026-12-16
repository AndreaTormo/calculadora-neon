<script setup>
import BotonCalc from './BotonCalc.vue'

defineProps({
  angulo: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['tecla', 'cambiar-angulo'])

const grupos = [
  {
    nombre: 'Trigonometría',
    tipo: 'funcion',
    colorTitulo: 'text-neon-green',
    botones: [
      { etiqueta: 'sin', valor: 'sin(' },
      { etiqueta: 'cos', valor: 'cos(' },
      { etiqueta: 'tan', valor: 'tan(' },
      { etiqueta: 'sin⁻¹', valor: 'asin(' },
      { etiqueta: 'cos⁻¹', valor: 'acos(' },
      { etiqueta: 'tan⁻¹', valor: 'atan(' },
      { etiqueta: 'sinh', valor: 'sinh(' },
      { etiqueta: 'cosh', valor: 'cosh(' },
      { etiqueta: 'tanh', valor: 'tanh(' },
    ],
  },
  {
    nombre: 'Potencias y raíces',
    tipo: 'operador',
    colorTitulo: 'text-neon-pink',
    botones: [
      { etiqueta: 'x²', valor: '^2' },
      { etiqueta: 'x³', valor: '^3' },
      { etiqueta: 'xʸ', valor: '^(' },
      { etiqueta: '√x', valor: 'sqrt(' },
      { etiqueta: '∛x', valor: 'cbrt(' },
      { etiqueta: 'nroot', valor: 'nroot(' },
      { etiqueta: '1/x', valor: '1/(' },
      { etiqueta: '10ˣ', valor: '10^(' },
      { etiqueta: 'eˣ', valor: 'e^(' },
    ],
  },
  {
    nombre: 'Logaritmos',
    tipo: 'numero',
    colorTitulo: 'text-neon-cyan',
    botones: [
      { etiqueta: 'log', valor: 'log(' },
      { etiqueta: 'ln', valor: 'ln(' },
      { etiqueta: 'log₂', valor: 'log2(' },
      { etiqueta: 'logb', valor: 'logb(' },
    ],
  },
  {
    nombre: 'Otras',
    tipo: 'borrar',
    colorTitulo: 'text-neon-orange',
    botones: [
      { etiqueta: 'π', valor: 'π' },
      { etiqueta: 'e', valor: 'e' },
      { etiqueta: 'n!', valor: '!' },
      { etiqueta: '|x|', valor: 'abs(' },
      { etiqueta: 'mod', valor: ' mod ' },
      { etiqueta: 'EXP', valor: 'e' },
      { etiqueta: 'Ans', valor: 'Ans' },
      { etiqueta: '⌊x⌋', valor: 'floor(' },
      { etiqueta: '⌈x⌉', valor: 'ceil(' },
      { etiqueta: 'redondeo', valor: 'round(' },
      { etiqueta: 'aleatorio', valor: 'random()' },
    ],
  },
  {
    nombre: 'Combinatoria',
    tipo: 'memoria',
    colorTitulo: 'text-neon-violet',
    botones: [
      { etiqueta: ',', valor: ',' },
      { etiqueta: 'nCr', valor: 'ncr(' },
      { etiqueta: 'nPr', valor: 'npr(' },
      { etiqueta: 'MCD', valor: 'mcd(' },
      { etiqueta: 'mcm', valor: 'mcm(' },
    ],
  },
]
</script>

<template>
  <div class="flex flex-col gap-3">
    <section
      v-for="grupo in grupos"
      :key="grupo.nombre"
      class="rounded-2xl border border-neon-violet/30 bg-slate-900/70 p-3"
    >
      <h2 class="mb-3 text-xs font-bold uppercase tracking-widest" :class="grupo.colorTitulo">
        {{ grupo.nombre }}
      </h2>
      <div class="grid grid-cols-4 gap-2">
        <BotonCalc
          v-for="boton in grupo.botones"
          :key="boton.etiqueta"
          :etiqueta="boton.etiqueta"
          :tipo="grupo.tipo"
          @pulsar="emit('tecla', boton.valor)"
        />
        <BotonCalc
          v-if="grupo.nombre === 'Trigonometría'"
          etiqueta="DEG / RAD"
          tipo="memoria"
          role="switch"
          :aria-checked="angulo === 'DEG'"
          :aria-label="`Modo angular ${angulo}`"
          @pulsar="emit('cambiar-angulo')"
        >
          <span class="flex flex-col items-center gap-1 text-[10px] leading-none">
            <span :class="angulo === 'DEG' ? 'text-neon-yellow drop-shadow-[0_0_6px_#f5ff00]' : 'text-slate-500'">
              DEG
            </span>
            <span class="text-slate-600">/</span>
            <span :class="angulo === 'RAD' ? 'text-neon-yellow drop-shadow-[0_0_6px_#f5ff00]' : 'text-slate-500'">
              RAD
            </span>
          </span>
        </BotonCalc>
      </div>
    </section>
  </div>
</template>
