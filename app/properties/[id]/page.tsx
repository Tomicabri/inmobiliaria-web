import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, MapPin, Bed, Bath, Maximize, Tag, Share2 } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getPropertyById } from '@/lib/firebase'
import { formatPrice, formatArea, siteConfig } from '@/lib/config'
import { Property } from '@/lib/types'

interface PropertyPageProps {
  params: Promise<{ id: string }>
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { id } = await params

  const { data: property, error } = await getPropertyById(id)

  if (error || !property) {
    notFound()
  }

  const typedProperty = property as Property
  const primaryImage = typedProperty.images?.find((img) => img.is_primary) || typedProperty.images?.[0]
  const otherImages = typedProperty.images?.filter((img) => img.id !== primaryImage?.id) || []
  const typeLabel = siteConfig.propertyTypes.find((t) => t.value === typedProperty.type)?.label || typedProperty.type
  const operationLabel = siteConfig.operations.find((o) => o.value === typedProperty.operation)?.label || typedProperty.operation

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Back Button */}
          <Button variant="ghost" size="sm" asChild className="mb-6">
            <Link href="/properties">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a Propiedades
            </Link>
          </Button>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Image Gallery */}
              <div className="space-y-4">
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-muted">
                  {primaryImage ? (
                    <Image
                      src={primaryImage.url}
                      alt={typedProperty.title}
                      fill
                      className="object-cover"
                      priority
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-muted-foreground">Imagen no disponible</span>
                    </div>
                  )}
                  {typedProperty.status !== 'available' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-foreground/60">
                      <Badge variant="destructive" className="text-xl px-6 py-3">
                        {typedProperty.status === 'sold' ? 'Vendida' : 'Alquilada'}
                      </Badge>
                    </div>
                  )}
                </div>
                {otherImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {otherImages.slice(0, 4).map((image) => (
                      <div key={image.id} className="relative aspect-square overflow-hidden rounded-md bg-muted">
                        <Image
                          src={image.url}
                          alt={typedProperty.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Property Info */}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <Badge variant="secondary">
                    {operationLabel}
                  </Badge>
                  <Badge variant="outline">
                    <Tag className="mr-1 h-3 w-3" />
                    {typeLabel}
                  </Badge>
                  {typedProperty.featured && (
                    <Badge className="bg-accent text-accent-foreground">
                      Featured
                    </Badge>
                  )}
                </div>
                <h1 className="text-2xl font-bold text-foreground sm:text-3xl text-balance">
                  {typedProperty.title}
                </h1>
                <div className="mt-2 flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{typedProperty.location}</span>
                </div>
              </div>

              {/* Features */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Características de la propiedad</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-6">
                    {typedProperty.bedrooms !== null && (
                      <div className="flex flex-col items-center gap-2 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                          <Bed className="h-6 w-6 text-foreground" />
                        </div>
                        <div>
                          <p className="text-xl font-semibold text-foreground">{typedProperty.bedrooms}</p>
                          <p className="text-sm text-muted-foreground">Dormitorios</p>
                        </div>
                      </div>
                    )}
                    {typedProperty.bathrooms !== null && (
                      <div className="flex flex-col items-center gap-2 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                          <Bath className="h-6 w-6 text-foreground" />
                        </div>
                        <div>
                          <p className="text-xl font-semibold text-foreground">{typedProperty.bathrooms}</p>
                          <p className="text-sm text-muted-foreground">Baños</p>
                        </div>
                      </div>
                    )}
                    {typedProperty.area !== null && (
                      <div className="flex flex-col items-center gap-2 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                          <Maximize className="h-6 w-6 text-foreground" />
                        </div>
                        <div>
                          <p className="text-xl font-semibold text-foreground">{typedProperty.area?.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">m²</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Description */}
              {typedProperty.description && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Descripción</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                      {typedProperty.description}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">
                      ${typedProperty.price.toLocaleString()}
                    </p>
                    {typedProperty.area && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        ${Math.round(typedProperty.price / typedProperty.area)} por m²
                      </p>
                    )}
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-4">
                    <Button className="w-full" size="lg">
                      Contactanos
                    </Button>
                    <Button variant="outline" className="w-full" size="lg">
                      <Share2 className="mr-2 h-4 w-4" />
                      Compartir propiedad
                    </Button>
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tipo de Propiedad</span>
                      <span className="font-medium text-foreground">{typeLabel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Estado</span>
                      <span className="font-medium text-foreground capitalize">{typedProperty.status === 'available'
                        ? 'Disponible'
                        : typedProperty.status === 'sold'
                          ? 'Vendida'
                          : 'Alquilada'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Superficie</span>
                      <span className="font-medium text-foreground">{typedProperty.area} m²</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Publicado</span>
                      <span className="font-medium text-foreground">
                        {new Date(typedProperty.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
