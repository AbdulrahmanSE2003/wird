/** Prepare a short, single-tone notification during the export button gesture. */
export function prepareCompletionSound() {
  let context: AudioContext
  try {
    context = new AudioContext()
  } catch {
    return null
  }

  let disposed = false
  const ready = context.resume().catch(() => {})
  const dispose = () => {
    if (disposed) return
    disposed = true
    void context.close().catch(() => {})
  }

  return {
    dispose,
    play() {
      void ready.then(() => {
        if (disposed || context.state !== "running") return dispose()
        try {
          const time = context.currentTime
          const oscillator = context.createOscillator()
          const gain = context.createGain()
          oscillator.type = "sine"
          oscillator.frequency.value = 660
          gain.gain.setValueAtTime(0, time)
          gain.gain.linearRampToValueAtTime(0.07, time + 0.025)
          gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.45)
          oscillator.connect(gain)
          gain.connect(context.destination)
          oscillator.onended = dispose
          oscillator.start(time)
          oscillator.stop(time + 0.46)
        } catch {
          dispose()
        }
      })
    },
  }
}
