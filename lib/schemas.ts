import { z } from 'zod'

export const firstVisitSchema = z.object({
  name: z.string().min(2, 'Cuéntanos tu nombre'),
  email: z.string().email('Ingresa un correo válido'),
  phone: z.string().optional(),
  service: z.string().trim().min(1).max(300),
  kids: z.string().optional(),
  message: z.string().optional(),
})

export type FirstVisitValues = z.infer<typeof firstVisitSchema>

export const prayerSchema = z
  .object({
    anonymous: z.boolean(),
    name: z.string().optional(),
    email: z.string().optional(),
    request: z.string().min(10, 'Cuéntanos un poco más sobre tu petición'),
  })
  .superRefine((data, ctx) => {
    if (!data.anonymous) {
      if (!data.name || data.name.trim().length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['name'],
          message: 'Cuéntanos tu nombre',
        })
      }
      if (!data.email || !z.string().email().safeParse(data.email).success) {
        ctx.addIssue({
          code: 'custom',
          path: ['email'],
          message: 'Ingresa un correo válido',
        })
      }
    }
  })

export type PrayerValues = z.infer<typeof prayerSchema>

const contact = z.object({
  name: z.string().trim().min(2, 'Cuéntanos tu nombre').max(120),
  email: z.string().trim().email('Ingresa un correo válido').max(254),
})

export const ministryContactSchema = contact.extend({
  phone: z.string().max(40).optional(),
  message: z.string().max(3000).optional(),
})

export const eventContactSchema = contact.extend({
  guests: z.string().trim().regex(/^\d{0,3}$/, 'Indica un número de acompañantes').optional(),
})

export const participationSchema = z.discriminatedUnion('kind', [
  ministryContactSchema.extend({ kind: z.literal('ministry'), slug: z.string().min(1) }),
  eventContactSchema.extend({ kind: z.literal('event'), slug: z.string().min(1) }),
])
