import type { Metadata } from 'next'
import { PageHero } from '@/components/brand/page-hero'
import { EventsExplorer } from '@/components/events/events-explorer'
import { listUpcomingEvents } from '@/lib/store'
import { pageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = pageMetadata({
  title: 'Eventos',
  description:
    'Agenda de próximos eventos de Casa Vida en Cartagena.',
  path: '/eventos',
})

export default async function EventosPage() {
  const events = await listUpcomingEvents()

  return (
    <>
      <PageHero
        label="Eventos"
        lines={['Cosas que', 'pasan aquí']}
        description="Consulta los próximos eventos de Casa Vida."
      />
      <section className="border-t border-foreground/10 bg-background py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <EventsExplorer events={events} />
        </div>
      </section>
    </>
  )
}
