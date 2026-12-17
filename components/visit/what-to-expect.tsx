import { MapPin, Clock, Baby } from 'lucide-react'
import { church } from '@/lib/data'
import { Reveal, MaskedHeading } from '@/components/motion/reveal'
import { SectionLabel } from '@/components/brand/section-label'

const items = [
  {
    icon: MapPin,
    title: '¿Dónde estamos?',
    text: church.address,
  },
  {
    icon: Clock,
    title: '¿Cuánto dura?',
    text: 'El servicio dura máximo dos horas.',
  },
  {
    icon: Baby,
    title: '¿Y los niños?',
    text: 'Puedes indicarnos sus edades y hacer tus preguntas en el formulario de visita.',
  },
]

export function WhatToExpect() {
  return (
    <section className="border-t border-foreground/10 bg-background py-16 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionLabel number="01" className="text-muted-foreground">
          Antes de venir
        </SectionLabel>
        <h2 className="mt-6 max-w-2xl text-[clamp(2rem,5vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.03em]">
          <MaskedHeading lines={['Tu primera visita']} />
        </h2>

        <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <item.icon className="size-6" strokeWidth={1.5} />
              <h3 className="mt-4 text-lg font-semibold tracking-tight">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.text}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
