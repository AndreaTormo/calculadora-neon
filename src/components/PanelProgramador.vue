<script setup>
import { computed } from 'vue'
import BotonCalc from './BotonCalc.vue'

const props = defineProps({
  valor: {
    type: Object,
    required: true,
  },
  digitosValidos: {
    type: Array,
    required: true,
  },
  bits: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['tecla', 'operacion', 'bit'])

const digitos = '0123456789ABCDEF'.split('')
const bases = [
  { etiqueta: 'HEX', base: 16, valor: 'base:16', clave: 'HEX' },
  { etiqueta: 'DEC', base: 10, valor: 'base:10', clave: 'DEC' },
  { etiqueta: 'OCT', base: 8, valor: 'base:8', clave: 'OCT' },
  { etiqueta: 'BIN', base: 2, valor: 'base:2', clave: 'BIN' },
]
const tamanos = [
  { etiqueta: 'BYTE', valor: 'bits:8' },
  { etiqueta: 'WORD', valor: 'bits:16' },
  { etiqueta: 'DWORD', valor: 'bits:32' },
  { etiqueta: 'QWORD', valor: 'bits:64' },
]
const operaciones = [
  { etiqueta: '+', valor: '+', tipo: 'operador' },
  { etiqueta: '−', valor: '−', tipo: 'operador' },
  { etiqueta: '×', valor: '×', tipo: 'operador' },
  { etiqueta: '÷', valor: '÷', tipo: 'operador' },
  { etiqueta: 'mod', valor: 'mod', tipo: 'operador' },
  { etiqueta: 'AND', valor: 'AND', tipo: 'funcion' },
  { etiqueta: 'OR', valor: 'OR', tipo: 'funcion' },
  { etiqueta: 'XOR', valor: 'XOR', tipo: 'funcion' },
  { etiqueta: 'NAND', valor: 'NAND', tipo: 'funcion' },
  { etiqueta: 'NOR', valor: 'NOR', tipo: 'funcion' },
  { etiqueta: 'NOT', valor: 'NOT', tipo: 'funcion' },
  { etiqueta: 'NEG', valor: 'NEG', tipo: 'funcion' },
  { etiqueta: '<<', valor: '<<', tipo: 'operador' },
  { etiqueta: '>>', valor: '>>', tipo: 'operador' },
  { etiqueta: 'ROL', valor: 'ROL', tipo: 'funcion' },
  { etiqueta: 'ROR', valor: 'ROR', tipo: 'funcion' },
]

const gruposDeBits = computed(() => {
  const posiciones = Array.from(
    { length: props.bits.length },
    (_, indice) => props.bits.length - indice - 1,
  )
  const grupos = []
  for (let indice = 0; indice < posiciones.length; indice += 4) {
    grupos.push(posiciones.slice(indice, indice + 4))
  }
  return grupos
})
</script>

<template>
  <section class="w-full rounded-3xl border border-neon-violet/40 bg-slate-900 p-4">
    <h2 class="mb-3 text-center text-sm font-bold uppercase tracking-widest text-neon-violet">
      Programador
    </h2>

    <div class="mb-4 flex flex-col gap-1">
      <button
        v-for="base in bases"
        :key="base.valor"
        type="button"
        :aria-pressed="valor.base === base.base"
        class="flex items-center justify-between gap-3 rounded-xl border px-3 py-2 font-mono text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        :class="
          valor.base === base.base
            ? 'border-neon-cyan bg-neon-cyan/10 text-neon-cyan shadow-[0_0_14px_#00f0ff66]'
            : 'border-slate-700 text-slate-400 hover:border-neon-cyan/60 hover:text-neon-cyan'
        "
        @click="emit('operacion', base.valor)"
      >
        <span class="text-xs font-bold uppercase tracking-widest">{{ base.etiqueta }}</span>
        <span class="break-all text-right">{{ valor[base.clave] }}</span>
      </button>
    </div>

    <p
      v-if="valor.error"
      aria-live="assertive"
      class="mb-4 rounded-xl border border-neon-orange/40 bg-slate-950 p-2 text-center text-sm text-neon-orange"
    >
      {{ valor.error }}
    </p>

    <h3 class="mb-2 text-xs font-bold uppercase tracking-widest text-neon-green">Tamaño</h3>
    <div class="mb-4 grid grid-cols-4 gap-2">
      <BotonCalc
        v-for="tamano in tamanos"
        :key="tamano.valor"
        :etiqueta="tamano.etiqueta"
        tipo="memoria"
        @pulsar="emit('operacion', tamano.valor)"
      >
        <span class="text-[10px] font-bold">{{ tamano.etiqueta }}</span>
      </BotonCalc>
    </div>

    <h3 class="mb-2 text-xs font-bold uppercase tracking-widest text-neon-cyan">Entrada</h3>
    <div class="mb-4 grid grid-cols-4 gap-2">
      <BotonCalc
        v-for="digito in digitos"
        :key="digito"
        :etiqueta="digito"
        tipo="numero"
        :desactivado="!digitosValidos.includes(digito)"
        @pulsar="emit('tecla', digito)"
      />
      <BotonCalc etiqueta="C" tipo="borrar" @pulsar="emit('operacion', 'limpiar')" />
      <BotonCalc etiqueta="⌫" tipo="borrar" @pulsar="emit('tecla', '⌫')" />
    </div>

    <h3 class="mb-2 text-xs font-bold uppercase tracking-widest text-neon-pink">Operaciones</h3>
    <div class="mb-4 grid grid-cols-4 gap-2">
      <BotonCalc
        v-for="operacion in operaciones"
        :key="operacion.valor"
        :etiqueta="operacion.etiqueta"
        :tipo="operacion.tipo"
        @pulsar="emit('operacion', operacion.valor)"
      />
      <BotonCalc etiqueta="=" tipo="igual" @pulsar="emit('operacion', '=')" />
    </div>

    <h3 class="mb-2 text-xs font-bold uppercase tracking-widest text-neon-green">Bits</h3>
    <div class="flex flex-wrap items-start justify-center gap-x-3 gap-y-2">
      <div v-for="(grupo, indice) in gruposDeBits" :key="indice" class="flex gap-1">
        <div v-for="posicion in grupo" :key="posicion" class="flex flex-col items-center gap-1">
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
            :class="
              bits[posicion]
                ? 'border-neon-green bg-neon-green/15 text-neon-green shadow-[0_0_10px_#39ff1466]'
                : 'border-slate-700 text-slate-500 hover:border-neon-green/60'
            "
            :aria-label="`Bit ${posicion}: ${bits[posicion]}`"
            :aria-pressed="Boolean(bits[posicion])"
            @click="emit('bit', posicion)"
          >
            {{ bits[posicion] }}
          </button>
          <span class="text-[10px] leading-none text-slate-500">{{ posicion }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
