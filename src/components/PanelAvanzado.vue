<script setup>
import { computed, ref, watch } from 'vue'
import { calcularEstadistica } from '../lib/estadistica.js'
import { resolverCuadratica, resolverSistema2x2 } from '../lib/ecuaciones.js'
import { calcularEnteros } from '../lib/enteros.js'
import { CATEGORIAS, convertirTodas, obtenerUnidades } from '../lib/unidades.js'
import { formatearResultado } from '../lib/formato.js'
import { useHistorial } from '../composables/useHistorial.js'

const props = defineProps({
  recuperacion: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['resultado'])
const { registrar } = useHistorial()

const claseCampo =
  'w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-neon-cyan outline-none transition-colors focus:border-neon-cyan'
const claseEtiqueta = 'text-[11px] font-semibold uppercase tracking-widest text-slate-400'
const claseError =
  'mt-3 rounded-xl border border-neon-orange/40 bg-slate-950 p-2 text-sm text-neon-orange'
const claseResultado = 'mt-3 rounded-xl border border-neon-cyan/20 bg-slate-950 p-3 text-sm'
const claseResultadoTitulo = 'text-[11px] uppercase tracking-widest text-slate-500'
const claseValor = 'font-mono text-base text-neon-cyan'
const claseGuardar =
  'shrink-0 whitespace-nowrap rounded-lg border border-neon-cyan/40 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-neon-cyan transition-colors hover:bg-neon-cyan/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40'

function evaluar(calculo) {
  try {
    return { datos: calculo(), error: null }
  } catch (error) {
    return { datos: null, error: error.message }
  }
}

function formatear(valor) {
  if (valor === null || valor === undefined) {
    return '—'
  }
  return formatearResultado(valor)
}

function formatearComplejo({ real, imaginaria }) {
  const parteReal = formatearResultado(real)
  const parteImaginaria = formatearResultado(Math.abs(imaginaria))
  const coeficiente = parteImaginaria === '1' ? '' : parteImaginaria

  if (real === 0) {
    return `${imaginaria < 0 ? '−' : ''}${coeficiente}i`
  }

  return `${parteReal} ${imaginaria < 0 ? '−' : '+'} ${coeficiente}i`
}

function formatearUnidad(valor) {
  if (!Number.isFinite(valor)) {
    return '—'
  }
  return Number.isInteger(valor) ? String(valor) : formatearResultado(valor)
}

const listaEstadistica = ref('4, 8, 15, 16, 23, 42, 8')
const estadistica = computed(() => evaluar(() => calcularEstadistica(listaEstadistica.value)))
const modaTexto = computed(() => {
  if (!estadistica.value.datos) {
    return ''
  }

  const modas = estadistica.value.datos.modas
  return modas.length
    ? modas.map((valor) => formatearResultado(valor)).join(', ')
    : 'No hay moda'
})
const mediaGuardable = computed(() => estadistica.value.datos?.media ?? null)

const coeficienteA = ref(1)
const coeficienteB = ref(-3)
const coeficienteC = ref(2)
const cuadratica = computed(() =>
  evaluar(() => resolverCuadratica(coeficienteA.value, coeficienteB.value, coeficienteC.value)),
)
const raizGuardable = computed(() => {
  const datos = cuadratica.value.datos
  if (!datos || datos.raices.length === 0) {
    return null
  }
  return datos.raices[0]
})

const sistemaA1 = ref(1)
const sistemaB1 = ref(1)
const sistemaC1 = ref(3)
const sistemaA2 = ref(1)
const sistemaB2 = ref(-1)
const sistemaC2 = ref(1)
const sistema = computed(() =>
  evaluar(() =>
    resolverSistema2x2(
      sistemaA1.value,
      sistemaB1.value,
      sistemaC1.value,
      sistemaA2.value,
      sistemaB2.value,
      sistemaC2.value,
    ),
  ),
)
const xSistemaGuardable = computed(() => {
  const datos = sistema.value.datos
  return datos?.tipo === 'unica' ? datos.x : null
})

const enteroA = ref(84)
const enteroB = ref(36)
const enteros = computed(() => evaluar(() => calcularEnteros(enteroA.value, enteroB.value)))
const mcdGuardable = computed(() => enteros.value.datos?.mcd ?? null)

const categoriaConversion = ref('longitud')
const valorConversion = ref(1)
const unidadOrigen = ref('mi')
const unidadesCategoria = computed(() => obtenerUnidades(categoriaConversion.value))
const conversion = computed(() =>
  evaluar(() =>
    convertirTodas(categoriaConversion.value, valorConversion.value, unidadOrigen.value),
  ),
)
const primeraUnidad = computed(() => unidadesCategoria.value[0] ?? null)
const etiquetaUnidadOrigen = computed(
  () =>
    unidadesCategoria.value.find((unidad) => unidad.id === unidadOrigen.value)?.etiqueta ??
    unidadOrigen.value,
)
const conversionGuardable = computed(() => conversion.value.datos?.[0]?.valor ?? null)

function guardar(expresion, resultado) {
  if (resultado === null || resultado === undefined) {
    return
  }

  registrar({ expresion, resultado, modo: 'avanzado' })

  const numero = typeof resultado === 'number' ? resultado : Number(resultado)
  if (Number.isFinite(numero)) {
    emit('resultado', numero)
  }
}

function guardarEstadistica() {
  guardar(`Media de [${listaEstadistica.value}]`, mediaGuardable.value)
}

function guardarCuadratica() {
  guardar(
    `Ecuación a=${coeficienteA.value}, b=${coeficienteB.value}, c=${coeficienteC.value}`,
    raizGuardable.value,
  )
}

function guardarSistema() {
  guardar('Sistema 2×2: x', xSistemaGuardable.value)
}

function guardarEnteros() {
  guardar(`MCD(${enteroA.value}, ${enteroB.value})`, mcdGuardable.value)
}

function guardarConversion() {
  guardar(
    `Convertir ${valorConversion.value} ${etiquetaUnidadOrigen.value} a ${primeraUnidad.value?.etiqueta ?? ''}`,
    conversionGuardable.value,
  )
}

watch(categoriaConversion, () => {
  unidadOrigen.value = unidadesCategoria.value[0]?.id ?? ''
})

watch(
  () => props.recuperacion,
  (recuperacion) => {
    if (recuperacion && Number.isFinite(recuperacion.valor)) {
      valorConversion.value = recuperacion.valor
    }
  },
)
</script>

<template>
  <section class="w-full">
    <h2 class="mb-4 text-center text-2xl font-bold text-neon-violet">Herramientas avanzadas</h2>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article class="rounded-2xl border border-neon-cyan/30 bg-slate-900/80 p-4">
        <header class="mb-3 flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold uppercase tracking-widest text-neon-cyan">Estadística</h3>
          <button
            type="button"
            :disabled="mediaGuardable === null"
            :class="claseGuardar"
            @click="guardarEstadistica"
          >
            Guardar media
          </button>
        </header>

        <label class="flex flex-col gap-1">
          <span :class="claseEtiqueta">Lista de números</span>
          <textarea
            v-model="listaEstadistica"
            rows="2"
            :class="claseCampo"
            placeholder="4, 8, 15, 16, 23, 42, 8"
          />
        </label>

        <p v-if="estadistica.error" :class="claseError">{{ estadistica.error }}</p>
        <dl v-else class="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div>
            <dt :class="claseResultadoTitulo">n</dt>
            <dd :class="claseValor">{{ estadistica.datos.n }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Suma</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.suma) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Media</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.media) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Mediana</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.mediana) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Moda</dt>
            <dd :class="claseValor">{{ modaTexto }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Mínimo</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.minimo) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Máximo</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.maximo) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Rango</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.rango) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Varianza población</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.varianzaPoblacional) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Desviación población</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.desviacionPoblacional) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Varianza muestra</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.varianzaMuestral) }}</dd>
          </div>
          <div>
            <dt :class="claseResultadoTitulo">Desviación muestra</dt>
            <dd :class="claseValor">{{ formatear(estadistica.datos.desviacionMuestral) }}</dd>
          </div>
        </dl>
        <p
          v-if="estadistica.datos?.varianzaMuestral === null"
          class="mt-2 text-xs text-slate-500"
        >
          La varianza y la desviación muestral no están definidas con menos de dos valores.
        </p>
      </article>

      <article class="rounded-2xl border border-neon-pink/30 bg-slate-900/80 p-4">
        <header class="mb-3 flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold uppercase tracking-widest text-neon-pink">
            Ecuación de 2º grado
          </h3>
          <button
            type="button"
            :disabled="raizGuardable === null"
            :class="claseGuardar"
            @click="guardarCuadratica"
          >
            Guardar raíz
          </button>
        </header>

        <div class="grid grid-cols-3 gap-2">
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">a</span>
            <input v-model.number="coeficienteA" type="number" :class="claseCampo" />
          </label>
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">b</span>
            <input v-model.number="coeficienteB" type="number" :class="claseCampo" />
          </label>
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">c</span>
            <input v-model.number="coeficienteC" type="number" :class="claseCampo" />
          </label>
        </div>

        <p v-if="cuadratica.error" :class="claseError">{{ cuadratica.error }}</p>
        <div v-else :class="claseResultado">
          <dl class="grid grid-cols-2 gap-2">
            <div>
              <dt :class="claseResultadoTitulo">Discriminante</dt>
              <dd :class="claseValor">{{ formatear(cuadratica.datos.discriminante) }}</dd>
            </div>
            <div v-if="cuadratica.datos.vertice">
              <dt :class="claseResultadoTitulo">Vértice</dt>
              <dd :class="claseValor">
                ({{ formatear(cuadratica.datos.vertice.x) }},
                {{ formatear(cuadratica.datos.vertice.y) }})
              </dd>
            </div>
          </dl>

          <p v-if="cuadratica.datos.mensaje" class="mt-2 text-slate-300">
            {{ cuadratica.datos.mensaje }}
          </p>

          <div
            v-if="cuadratica.datos.raices.length === 2"
            class="mt-2 flex flex-col gap-1 font-mono text-neon-cyan"
          >
            <span>x₁ = {{ formatear(cuadratica.datos.raices[0]) }}</span>
            <span>x₂ = {{ formatear(cuadratica.datos.raices[1]) }}</span>
          </div>
          <div
            v-else-if="cuadratica.datos.raizDoble !== null"
            class="mt-2 font-mono text-neon-cyan"
          >
            x = {{ formatear(cuadratica.datos.raizDoble) }} (raíz doble)
          </div>
          <div
            v-else-if="cuadratica.datos.raicesComplejas"
            class="mt-2 flex flex-col gap-1 font-mono text-neon-cyan"
          >
            <span>x₁ = {{ formatearComplejo(cuadratica.datos.raicesComplejas[0]) }}</span>
            <span>x₂ = {{ formatearComplejo(cuadratica.datos.raicesComplejas[1]) }}</span>
          </div>
          <div
            v-else-if="cuadratica.datos.raices.length === 1"
            class="mt-2 font-mono text-neon-cyan"
          >
            x = {{ formatear(cuadratica.datos.raices[0]) }}
          </div>
        </div>
      </article>

      <article class="rounded-2xl border border-neon-violet/30 bg-slate-900/80 p-4">
        <header class="mb-3 flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold uppercase tracking-widest text-neon-violet">Sistema 2×2</h3>
          <button
            type="button"
            :disabled="xSistemaGuardable === null"
            :class="claseGuardar"
            @click="guardarSistema"
          >
            Guardar x
          </button>
        </header>

        <div class="grid grid-cols-3 gap-2">
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">a₁</span>
            <input v-model.number="sistemaA1" type="number" :class="claseCampo" />
          </label>
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">b₁</span>
            <input v-model.number="sistemaB1" type="number" :class="claseCampo" />
          </label>
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">c₁</span>
            <input v-model.number="sistemaC1" type="number" :class="claseCampo" />
          </label>
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">a₂</span>
            <input v-model.number="sistemaA2" type="number" :class="claseCampo" />
          </label>
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">b₂</span>
            <input v-model.number="sistemaB2" type="number" :class="claseCampo" />
          </label>
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">c₂</span>
            <input v-model.number="sistemaC2" type="number" :class="claseCampo" />
          </label>
        </div>

        <p v-if="sistema.error" :class="claseError">{{ sistema.error }}</p>
        <div v-else :class="claseResultado">
          <dl class="grid grid-cols-3 gap-2">
            <div>
              <dt :class="claseResultadoTitulo">D</dt>
              <dd :class="claseValor">{{ formatear(sistema.datos.determinante) }}</dd>
            </div>
            <div>
              <dt :class="claseResultadoTitulo">Dx</dt>
              <dd :class="claseValor">{{ formatear(sistema.datos.determinanteX) }}</dd>
            </div>
            <div>
              <dt :class="claseResultadoTitulo">Dy</dt>
              <dd :class="claseValor">{{ formatear(sistema.datos.determinanteY) }}</dd>
            </div>
          </dl>

          <div v-if="sistema.datos.tipo === 'unica'" class="mt-2 flex flex-col gap-1 font-mono text-neon-cyan">
            <span>x = {{ formatear(sistema.datos.x) }}</span>
            <span>y = {{ formatear(sistema.datos.y) }}</span>
          </div>
          <p v-else class="mt-2 text-slate-300">{{ sistema.datos.mensaje }}</p>
        </div>
      </article>

      <article class="rounded-2xl border border-neon-green/30 bg-slate-900/80 p-4">
        <header class="mb-3 flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold uppercase tracking-widest text-neon-green">Números enteros</h3>
          <button
            type="button"
            :disabled="mcdGuardable === null"
            :class="claseGuardar"
            @click="guardarEnteros"
          >
            Guardar MCD
          </button>
        </header>

        <div class="grid grid-cols-2 gap-2">
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">Primer entero</span>
            <input v-model.number="enteroA" type="number" step="1" :class="claseCampo" />
          </label>
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">Segundo entero</span>
            <input v-model.number="enteroB" type="number" step="1" :class="claseCampo" />
          </label>
        </div>

        <p v-if="enteros.error" :class="claseError">{{ enteros.error }}</p>
        <div v-else :class="claseResultado">
          <dl class="grid grid-cols-2 gap-2">
            <div>
              <dt :class="claseResultadoTitulo">MCD</dt>
              <dd :class="claseValor">{{ enteros.datos.mcd }}</dd>
            </div>
            <div>
              <dt :class="claseResultadoTitulo">mcm</dt>
              <dd :class="claseValor">{{ enteros.datos.mcm }}</dd>
            </div>
            <div>
              <dt :class="claseResultadoTitulo">Cociente</dt>
              <dd :class="claseValor">{{ enteros.datos.cociente }}</dd>
            </div>
            <div>
              <dt :class="claseResultadoTitulo">Resto</dt>
              <dd :class="claseValor">{{ enteros.datos.resto }}</dd>
            </div>
          </dl>

          <div class="mt-3 flex flex-col gap-2 text-sm">
            <p>
              <span class="text-slate-400">¿Es primo el primero?</span>
              <span class="font-mono text-neon-cyan">{{ enteros.datos.esPrimoA ? 'Sí' : 'No' }}</span>
            </p>
            <p class="flex flex-wrap items-baseline gap-1">
              <span class="text-slate-400">Factores del primero:</span>
              <template v-if="enteros.datos.factoresA === null">
                <span class="text-neon-orange">{{ enteros.datos.mensajeFactoresA }}</span>
              </template>
              <template v-else-if="enteros.datos.factoresA.length === 0">
                <span class="text-slate-300">Sin factores primos</span>
              </template>
              <template v-else>
                <span
                  v-for="(factor, indice) in enteros.datos.factoresA"
                  :key="`${factor.base}-${indice}`"
                  class="font-mono text-neon-cyan"
                >
                  <template v-if="indice > 0"> · </template>
                  {{ factor.base }}<sup v-if="factor.exponente > 1">{{ factor.exponente }}</sup>
                </span>
              </template>
            </p>

            <p>
              <span class="text-slate-400">¿Es primo el segundo?</span>
              <span class="font-mono text-neon-cyan">{{ enteros.datos.esPrimoB ? 'Sí' : 'No' }}</span>
            </p>
            <p class="flex flex-wrap items-baseline gap-1">
              <span class="text-slate-400">Factores del segundo:</span>
              <template v-if="enteros.datos.factoresB === null">
                <span class="text-neon-orange">{{ enteros.datos.mensajeFactoresB }}</span>
              </template>
              <template v-else-if="enteros.datos.factoresB.length === 0">
                <span class="text-slate-300">Sin factores primos</span>
              </template>
              <template v-else>
                <span
                  v-for="(factor, indice) in enteros.datos.factoresB"
                  :key="`${factor.base}-${indice}`"
                  class="font-mono text-neon-cyan"
                >
                  <template v-if="indice > 0"> · </template>
                  {{ factor.base }}<sup v-if="factor.exponente > 1">{{ factor.exponente }}</sup>
                </span>
              </template>
            </p>
          </div>
        </div>
      </article>

      <article class="rounded-2xl border border-neon-orange/30 bg-slate-900/80 p-4">
        <header class="mb-3 flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold uppercase tracking-widest text-neon-orange">Conversor</h3>
          <button
            type="button"
            :disabled="conversionGuardable === null"
            :class="claseGuardar"
            @click="guardarConversion"
          >
            Guardar valor
          </button>
        </header>

        <div class="grid gap-2">
          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">Categoría</span>
            <select v-model="categoriaConversion" :class="claseCampo">
              <option v-for="categoria in CATEGORIAS" :key="categoria.id" :value="categoria.id">
                {{ categoria.etiqueta }}
              </option>
            </select>
          </label>

          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">Valor</span>
            <input v-model.number="valorConversion" type="number" :class="claseCampo" />
          </label>

          <label class="flex flex-col gap-1">
            <span :class="claseEtiqueta">Unidad de origen</span>
            <select v-model="unidadOrigen" :class="claseCampo">
              <option v-for="unidad in unidadesCategoria" :key="unidad.id" :value="unidad.id">
                {{ unidad.etiqueta }}
              </option>
            </select>
          </label>
        </div>

        <p v-if="conversion.error" :class="claseError">{{ conversion.error }}</p>
        <ul v-else class="mt-3 space-y-1 rounded-xl border border-neon-orange/20 bg-slate-950 p-3 text-sm">
          <li
            v-for="unidad in conversion.datos"
            :key="unidad.id"
            class="flex items-baseline justify-between gap-2"
          >
            <span class="text-slate-400">
              {{ unidad.etiqueta }}
              <span v-if="unidad.nota" class="text-[10px]">({{ unidad.nota }})</span>
            </span>
            <span class="font-mono text-neon-cyan">{{ formatearUnidad(unidad.valor) }}</span>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>
