import type { Metadata } from 'next'
import { PageHero } from '@/components/brand/page-hero'
import { Vision } from '@/components/about/vision'
import { Team } from '@/components/about/team'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Nosotros',
  description:
    'Conoce la misión, la visión y el equipo pastoral de Casa Vida en Cartagena.',
  path: '/nosotros',
})

export default function NosotrosPage() {
  return (
    <>
      <PageHero
        label="Nosotros"
        lines={['Somos', 'Casa Vida']}
        description="Somos una iglesia en Cartagena. Queremos ser y hacer discípulos de Jesús."
      />
      <Vision />
      <Team />
    </>
  )
}
