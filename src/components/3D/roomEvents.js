const listeners = new Set()

export const onRoom = (fn) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export const emitRoom = (type, payload) => listeners.forEach((fn) => fn(type, payload))
