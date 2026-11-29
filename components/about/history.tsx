import { Reveal } from '@/components/motion/reveal'
import { SectionLabel } from '@/components/brand/section-label'
import { ArchFrame } from '@/components/brand/arch-frame'

export function History() {
  return (
    <section className="border-t border-foreground/10 bg-background py-16 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <Reveal>
            <ArchFrame
              src="/images/about-1.png"
              alt="Fachada y balcones del barrio Manga, Cartagena"
              className="aspect-[3/4] w-full"
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          </Reveal>
        </div>

        <div className="md:col-span-7">
          <SectionLabel number="01" className="text-muted-foreground">
            Quiénes somos
          </SectionLabel>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Casa Vida es una iglesia en Cartagena con un llamado claro:
              alcanzar personas para Cristo desde sus propias esferas de
              influencia, como la educación, el arte, lo social, las nuevas
              generaciones y la familia.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Somos una familia que se reúne para adorar a Dios, crecer junta
              en la fe y servir a la ciudad.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
