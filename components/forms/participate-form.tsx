'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { ministryContactSchema as schema } from '@/lib/schemas'
import { sendRequest } from '@/components/forms/send-request'
import { useState } from 'react'
import type { Ministry } from '@/lib/data'
import { CheckCircle2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

type Values = z.infer<typeof schema>

export function ParticipateForm({ ministry }: { ministry: Ministry }) {
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  async function onSubmit(values: Values) {
    const ok = await sendRequest('/api/participation', {
      ...values, kind: 'ministry', slug: ministry.slug,
    })
    if (!ok) return
    setSent(true)
    reset()
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-t-[2.5rem] rounded-b-2xl border border-foreground/10 bg-muted px-8 py-16 text-center">
        <CheckCircle2 className="size-8" strokeWidth={1.5} />
        <p className="text-lg font-semibold tracking-tight">¡Listo!</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          Tu mensaje sobre {ministry.name} se envió a Casa Vida.
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-5 rounded-t-[2.5rem] rounded-b-2xl border border-foreground/10 bg-muted p-8 md:p-10"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="name">Nombre</Label>
          <Input id="name" placeholder="Tu nombre" {...register('name')} />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Correo</Label>
          <Input
            id="email"
            type="email"
            placeholder="tu@correo.com"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="phone">Teléfono (opcional)</Label>
        <Input id="phone" maxLength={40} placeholder="300 000 0000" {...register('phone')} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="message">Tu pregunta o mensaje</Label>
        <Textarea
          id="message"
          maxLength={3000}
          rows={4}
          placeholder="Opcional"
          {...register('message')}
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-fit items-center justify-center rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-colors hover:bg-foreground/90 disabled:opacity-60"
      >
        {isSubmitting ? 'Enviando…' : 'Quiero participar'}
      </button>
    </form>
  )
}
