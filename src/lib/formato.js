const aInterno = {
  '×': '*',
  '÷': '/',
  '−': '-',
}

const aPantalla = {
  '*': '×',
  '/': '÷',
  '-': '−',
}

export function aExpresion(textoVisible) {
  return textoVisible.replace(/[×÷−]/g, (simbolo) => aInterno[simbolo])
}

export function aVisible(expresion) {
  return expresion.replace(/[*\/-]/g, (simbolo) => aPantalla[simbolo])
}

export function formatearResultado(valor) {
  if (!Number.isFinite(valor)) {
    return String(valor)
  }

  const normalizado = Math.abs(valor) < 1e-12 ? 0 : valor
  return String(Number(normalizado.toPrecision(12)))
}
