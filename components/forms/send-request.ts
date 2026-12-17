import { toast } from 'sonner'

export async function sendRequest(path: string, values: unknown) {
  try {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    const result = await response.json()
    if (response.ok && result.ok === true) return true
    if (response.status === 409) {
      toast.error('La inscripción ya no está disponible.')
      return false
    }
  } catch {
    // A network failure or unreadable response cannot confirm delivery.
  }
  toast.error('No pudimos confirmar el envío. Intenta de nuevo.')
  return false
}
