export const STORAGE_KEYS = {
  MEMORIA: 'calculadora-neon:memoria',
  HISTORIAL: 'calculadora-neon:historial',
  MODO: 'calculadora-neon:modo',
}

function obtenerStorage() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function leerAlmacenamiento(clave, validar, valorPorDefecto) {
  const storage = obtenerStorage()
  if (!storage) {
    return valorPorDefecto
  }

  try {
    const bruto = storage.getItem(clave)
    if (bruto === null) {
      return valorPorDefecto
    }

    const datos = JSON.parse(bruto)
    return validar(datos) ? datos : valorPorDefecto
  } catch {
    return valorPorDefecto
  }
}

export function guardarAlmacenamiento(clave, valor) {
  const storage = obtenerStorage()
  if (!storage) {
    return
  }

  try {
    storage.setItem(clave, JSON.stringify(valor))
  } catch {
    // Ignorar errores de cuota o modo privado para no interrumpir la calculadora.
  }
}
