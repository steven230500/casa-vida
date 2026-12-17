import { NextResponse } from 'next/server'
import { church, ministries } from '@/lib/data'
import { participationSchema } from '@/lib/schemas'
import { FROM_ADDRESS, getResend } from '@/lib/resend'
import { listUpcomingEvents } from '@/lib/store'

export async function POST(request: Request) {
  const parsed = participationSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
  }

  const data = parsed.data
  const lines = [`Nombre: ${data.name}`, `Correo: ${data.email}`]
  let subject: string
  try {
    if (data.kind === 'event') {
      const event = (await listUpcomingEvents()).find((e) => e.slug === data.slug && e.registration)
      if (!event) {
        return NextResponse.json({ error: 'Inscripción no disponible' }, { status: 409 })
      }
      subject = `Solicitud de inscripción: ${event.title}`
      lines.push(`Evento: ${event.title} · ${event.date} · ${event.time}`)
      if (data.guests) lines.push(`Acompañantes: ${data.guests}`)
    } else {
      const ministry = ministries.find((m) => m.slug === data.slug)
      if (!ministry) {
        return NextResponse.json({ error: 'Ministerio no disponible' }, { status: 404 })
      }
      subject = `Quiero participar: ${ministry.name}`
      if (data.phone) lines.push(`Teléfono: ${data.phone}`)
      if (data.message) lines.push(`Mensaje: ${data.message}`)
    }

    const { error } = await getResend().emails.send({
      from: FROM_ADDRESS,
      to: church.email,
      replyTo: data.email,
      subject,
      text: lines.join('\n'),
    })
    if (!error) return NextResponse.json({ ok: true })
  } catch {
    // Keep the form populated so the visitor can retry.
  }
  return NextResponse.json({ error: 'No se pudo enviar' }, { status: 502 })
}
