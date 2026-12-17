'use client'

import { useEffect, useState } from 'react'
import type { ServiceTime } from '@/lib/data'

export function FooterServiceTimes() {
  const [serviceTimes, setServiceTimes] = useState<ServiceTime[]>([])

  useEffect(() => {
    fetch('/api/service-times')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.serviceTimes)) {
          setServiceTimes(data.serviceTimes)
        }
      })
      .catch(() => {
        // Avoid showing unverified times if the request fails.
      })
  }, [])

  if (!serviceTimes.length) return null

  return (
    <>
      <h3 className="text-[11px] font-medium tracking-[0.28em] text-background/50 uppercase">
        Horarios
      </h3>
      <ul className="mt-5 space-y-4">
        {serviceTimes.map((s) => (
          <li key={s.day} className="text-sm">
            <p className="font-medium">{s.day}</p>
            <p className="text-background/60">
              {s.time} · {s.title}
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}
