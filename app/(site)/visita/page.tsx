import type { Metadata } from 'next'
import { PageHero } from '@/components/brand/page-hero'
import { WhatToExpect } from '@/components/visit/what-to-expect'
import { FirstVisitForm } from '@/components/forms/first-visit-form'
import { PrayerForm } from '@/components/forms/prayer-form'
import { Reveal, MaskedHeading } from '@/components/motion/reveal'
import { SectionLabel } from '@/components/brand/section-label'
import { listActiveServiceTimes } from '@/lib/store'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Visita',
  description:
    'Planea tu primera visita a Casa Vida en Cartagena o envíanos tu petición de oración, incluso de forma anónima.',
  path: '/visita',
})

export const dynamic = 'force-dynamic'

export default async function VisitaPage() {
  const times = await listActiveServiceTimes()
  const services = times.map((s) => `${s.title} · ${s.day} ${s.time}`)
  return (
    <>
      <PageHero
        label="Visita"
        lines={['Ven como', 'estás']}
        description="Te esperamos en Casa Vida, en el barrio Manga de Cartagena."
      />
      <WhatToExpect />

      <section className="border-t border-foreground/10 bg-background py-16 md:py-28">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <SectionLabel number="02" className="text-muted-foreground">
            Planea tu visita
          </SectionLabel>
          <h2 className="mt-6 text-[clamp(2rem,5vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.03em]">
            <MaskedHeading lines={['Cuéntanos', 'que vienes']} />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl text-muted-foreground">
              Si planeas visitarnos, puedes avisarnos por aquí.
            </p>
          </Reveal>
          <div className="mt-10">
            <FirstVisitForm services={services} />
          </div>
        </div>
      </section>

      <section className="border-t border-foreground/10 bg-foreground py-16 text-background md:py-28">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <SectionLabel number="03" className="text-background/50">
            Oración
          </SectionLabel>
          <h2 className="mt-6 text-[clamp(2rem,5vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.03em]">
            <MaskedHeading lines={['Podemos orar', 'por ti']} />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl text-background/60">
              Tu petición llegará al correo de Casa Vida. Puedes enviarla sin incluir tu nombre ni tu correo.
            </p>
          </Reveal>
          <div className="mt-10">
            <PrayerForm />
          </div>
        </div>
      </section>
    </>
  )
}
