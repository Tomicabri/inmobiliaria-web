import { Suspense } from 'react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { PropertyCard } from '@/components/property-card'
import { PropertyFilters } from '@/components/property-filters'
import { getProperties } from '@/lib/firebase'
import { Property, PropertyType, PropertyOperation } from '@/lib/types'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Building2 } from 'lucide-react'

interface PropertiesPageProps {
  searchParams: Promise<{
    type?: string
    operation?: string
    search?: string
    bedrooms?: string
    minPrice?: string
    maxPrice?: string
    featured?: string
  }>
}

async function PropertyGrid({ searchParams }: { searchParams: PropertiesPageProps['searchParams'] }) {
  const params = await searchParams

  const { data: properties, error } = await getProperties({
    type: params.type as PropertyType | undefined,
    operation: params.operation as PropertyOperation | undefined,
    featured: params.featured === 'true' ? true : undefined,
    search: params.search,
    bedrooms: params.bedrooms ? parseInt(params.bedrooms) : undefined,
    minPrice: params.minPrice ? parseInt(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? parseInt(params.maxPrice) : undefined,
  })

  if (error) {
    console.error('Error fetching properties:', error)
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Building2 />
          </EmptyMedia>
          <EmptyTitle>Error al cargar Propiedades</EmptyTitle>
          <EmptyDescription>Algo salió mal. Inténtalo de nuevo más tarde..</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  if (!properties || properties.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Building2 />
          </EmptyMedia>
          <EmptyTitle>No se encontraron propiedades</EmptyTitle>
          <EmptyDescription>Intenta ajustar tus filtros o términos de búsqueda.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {(properties as Property[]).map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  )
}

function PropertyGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-lg border border-border bg-card">
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="p-4 space-y-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-4">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default async function PropertiesPage({ searchParams }: PropertiesPageProps) {
  const params = await searchParams

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-8 lg:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {params.featured === 'true' ? 'Featured Properties' : 'Buscar Propiedades'}
            </h1>
            <p className="mt-2 text-muted-foreground">
              Encuentra la propiedad perfecta entre nuestra amplia selección.
            </p>
          </div>

          <div className="mb-8">
            <PropertyFilters />
          </div>

          <Suspense fallback={<PropertyGridSkeleton />}>
            <PropertyGrid searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  )
}
