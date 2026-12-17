import type { Metadata } from 'next'
import { parseFriendlyTime } from '@/lib/time-format'
import { church, type ServiceTime } from '@/lib/data'

export const siteUrl = 'https://casavidactg.com'

const dayMap: Record<string, string> = {
  lunes: 'Monday',
  martes: 'Tuesday',
  miércoles: 'Wednesday',
  jueves: 'Thursday',
  viernes: 'Friday',
  sábado: 'Saturday',
  sábados: 'Saturday',
  domingo: 'Sunday',
  domingos: 'Sunday',
}

export const churchJsonLd = (serviceTimes: ServiceTime[]) => ({
  '@context': 'https://schema.org',
  '@type': 'Church',
  name: church.name,
  url: siteUrl,
  image: `${siteUrl}/images/real-pastor.jpg`,
  telephone: church.phone,
  email: church.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: church.address,
    addressLocality: church.city,
    addressCountry: 'CO',
  },
  sameAs: [
    'https://instagram.com/casavidactg',
    'https://youtube.com/@casavidatv',
  ],
  openingHoursSpecification: serviceTimes.flatMap((s) => {
    const dayOfWeek = dayMap[s.day.trim().toLowerCase()]
    const opens = parseFriendlyTime(s.time)
    if (!s.active || !dayOfWeek || !opens) return []
    return [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek,
      opens,
      description: s.title,
    }]
  }),
})

export function pageMetadata({
  title,
  description,
  path,
  image = '/images/real-pastor.jpg',
}: {
  title: string
  description: string
  path: string
  image?: string
}): Metadata {
  const url = `${siteUrl}${path}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} — ${church.name}`,
      description,
      url,
      type: 'website',
      images: [{ url: image }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — ${church.name}`,
      description,
      images: [image],
    },
  }
}
