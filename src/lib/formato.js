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
