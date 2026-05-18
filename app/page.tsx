import Link from 'next/link'
import { ArrowRight, Home, Building2, Store, Briefcase, Search, ShieldCheck, HeartHandshake } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { PropertyCard } from '@/components/property-card'
import { getFeaturedProperties, getRecentProperties } from '@/lib/firebase'
import { siteConfig } from '@/lib/config'
import { Property } from '@/lib/types'
export const dynamic = 'force-dynamic'
export const revalidate = 0

const propertyTypeIcons = {
  house: Home,
  apartment: Building2,
  commercial: Store,
  office: Briefcase,
  land: Building2,
}

const features = [
  {
    icon: Search,
    title: 'Busqueda fácil',
    description: 'Encuentra propiedades rápidamente con nuestro intuitivo sistema de búsqueda y filtrado.',
  },
  {
    icon: ShieldCheck,
    title: 'Propiedades verificadas',
    description: 'Todas las propiedades se verifican para garantizar su autenticidad y exactitud..',
  },
  {
    icon: HeartHandshake,
    title: 'Soporte experto',
    description: 'Nuestro equipo está listo para ayudarte a encontrar la propiedad perfecta.',
  },
]

export default async function HomePage() {
  const { data: featuredProperties } = await getFeaturedProperties(3)
  const { data: recentProperties } = await getRecentProperties(6)

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-primary py-24 lg:py-32">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:64px_64px]" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl text-balance">
                Encuentra el lugar perfecto para que sea tu hogar
              </h1>
              <p className="mt-6 text-lg text-primary-foreground/80 leading-relaxed text-pretty">
                Descubre una cuidada selección de propiedades en venta y alquiler. Desde pequeños departamentos hasta amplias casas familiares, tenemos algo para todos los gustos.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button size="lg" variant="secondary" asChild className="w-full sm:w-auto">
                  <Link href="/properties?operation=sale">
                    Propiedades en venta
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/properties?operation=rent">
                    Propiedades para alquilar
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Property Types */}
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Buscar por tipo de propiedad
              </h2>
              <p className="mt-4 text-muted-foreground">
                Encuentra exactamente lo que buscas.
              </p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {siteConfig.propertyTypes.map((type) => {
                const Icon =
                  propertyTypeIcons[type.value as keyof typeof propertyTypeIcons] || Building2

                return (
                  <Link key={type.value} href={`/properties?type=${type.value}`}>
                    <Card className="group transition-all hover:shadow-md hover:border-primary/50">
                      <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                        <div className="rounded-full bg-secondary p-3 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                          <Icon className="h-6 w-6" />
                        </div>
                        <span className="font-medium text-foreground">{type.label}</span>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        {/* Featured Properties */}
        {featuredProperties && featuredProperties.length > 0 && (
          <section className="bg-secondary py-16 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Propiedades Destacadas
                  </h2>
                  <p className="mt-2 text-muted-foreground">
                    Propiedades seleccionadas especialmente para ti.
                  </p>
                </div>
                <Button variant="outline" asChild className="hidden sm:inline-flex">
                  <Link href="/properties?featured=true">
                    Ver todas
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(featuredProperties as Property[]).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
              <div className="mt-8 text-center sm:hidden">
                <Button variant="outline" asChild>
                  <Link href="/properties?featured=true">
                    Ver todas las propiedades
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Recent Properties */}
        {recentProperties && recentProperties.length > 0 && (
          <section className="py-16 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Últimos listados
                  </h2>
                  <p className="mt-2 text-muted-foreground">
                    Propiedades agregadas recientemente
                  </p>
                </div>
                <Button variant="outline" asChild className="hidden sm:inline-flex">
                  <Link href="/properties">
                    Ver todas
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(recentProperties as Property[]).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
              <div className="mt-8 text-center sm:hidden">
                <Button variant="outline" asChild>
                  <Link href="/properties">
                    Ver todas las Propiedades
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Features */}
        <section className="bg-primary py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
                ¿Por qué elegirnos?
              </h2>
              <p className="mt-4 text-primary-foreground/80">
                Hacemos que encontrar la propiedad perfecta sea sencillo y sin estrés.
              </p>
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-foreground/10">
                    <feature.icon className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-primary-foreground">{feature.title}</h3>
                  <p className="mt-2 text-sm text-primary-foreground/70">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Card className="bg-card border-border">
              <CardContent className="flex flex-col items-center gap-6 p-8 text-center lg:p-12">
                <h2 className="text-2xl font-bold text-foreground sm:text-3xl text-balance">
                  ¿Listo para encontrar la propiedad de tus sueños?
                </h2>
                <p className="max-w-2xl text-muted-foreground text-pretty">
                  Comience a explorar nuestra amplia colección de propiedades hoy mismo. Ya sea que compre, venda o alquile, estamos aquí para ayudarle en cada paso del proceso.
                </p>
                <Button size="lg" asChild>
                  <Link href="/properties">
                    Explorar Propiedades
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
