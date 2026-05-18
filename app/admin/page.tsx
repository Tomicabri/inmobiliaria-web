import Link from 'next/link'
import { Plus, Building2, Eye, Pencil } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from '@/components/ui/empty'
import { getAllProperties } from '@/lib/firebase'
import { siteConfig } from '@/lib/config'
import { Property } from '@/lib/types'
import { DeletePropertyButton } from './delete-property-button'
export const dynamic = 'force-dynamic'
export const revalidate = 0


export default async function AdminPage() {
  const { data: properties, error } = await getAllProperties()

  const stats = {
    total: properties?.length || 0,
    forSale: properties?.filter(p => p.operation === 'sale').length || 0,
    forRent: properties?.filter(p => p.operation === 'rent').length || 0,
    featured: properties?.filter(p => p.featured).length || 0,
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Panel de administrador</h1>
              <p className="mt-1 text-muted-foreground">Gestiona tus anuncios inmobiliarios</p>
            </div>
            <Button asChild>
              <Link href="/admin/properties/new">
                <Plus className="mr-2 h-4 w-4" />
                Agregar Propiedad
              </Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total de propiedades</CardDescription>
                <CardTitle className="text-3xl">{stats.total}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Para comprar</CardDescription>
                <CardTitle className="text-3xl">{stats.forSale}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Para alquilar</CardDescription>
                <CardTitle className="text-3xl">{stats.forRent}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Propiedades</CardDescription>
                <CardTitle className="text-3xl">{stats.featured}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Properties Table */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Todas las propiedades</CardTitle>
              <CardDescription>Listado completo de propiedades publicadas</CardDescription>
            </CardHeader>
            <CardContent>
              {!properties || properties.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Building2 />
                    </EmptyMedia>
                    <EmptyTitle>Aun no hay propiedades disponibles</EmptyTitle>
                    <EmptyDescription>Comienza añadiendo tu primera propiedad.</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button asChild>
                      <Link href="/admin/properties/new">
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar propiedad
                      </Link>
                    </Button>
                  </EmptyContent>
                </Empty>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Propiedad</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Precio</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="text-right">Acción</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(properties as Property[]).map((property) => {
                        const typeLabel = siteConfig.propertyTypes.find(t => t.value === property.type)?.label || property.type
                        return (
                          <TableRow key={property.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium text-foreground line-clamp-1">{property.title}</span>
                                <span className="text-sm text-muted-foreground line-clamp-1">{property.location}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <span className="text-sm">{typeLabel}</span>
                                <Badge variant="outline" className="w-fit text-xs">
                                  {property.operation === 'sale' ? 'Para vender' : 'Para alquilar'}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">
                              ${property.price.toLocaleString('es-AR')}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <Badge
                                  variant={property.status === 'available' ? 'default' : 'secondary'}
                                  className="w-fit"
                                >
                                  {property.status === 'available'
                                    ? 'Disponible'
                                    : property.status === 'sold'
                                      ? 'Vendida'
                                      : 'Alquilada'}
                                </Badge>
                                {property.featured && (
                                  <Badge variant="outline" className="w-fit text-xs bg-accent/10 text-accent border-accent/20">
                                    Destacada
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-end gap-2">
                                <Button variant="ghost" size="icon" asChild>
                                  <Link href={`/properties/${property.id}`}>
                                    <Eye className="h-4 w-4" />
                                    <span className="sr-only">Ver</span>
                                  </Link>
                                </Button>
                                <Button variant="ghost" size="icon" asChild>
                                  <Link href={`/admin/properties/${property.id}/edit`}>
                                    <Pencil className="h-4 w-4" />
                                    <span className="sr-only">Editar</span>
                                  </Link>
                                </Button>
                                <DeletePropertyButton propertyId={property.id} propertyTitle={property.title} />
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
