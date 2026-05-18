import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Bed, Bath, Maximize, Tag } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Property } from '@/lib/types'
import { formatPrice, formatArea, siteConfig } from '@/lib/config'

interface PropertyCardProps {
  property: Property
}

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop'

export function PropertyCard({ property }: PropertyCardProps) {
  const primaryImage = property.images?.find((img) => img.is_primary) || property.images?.[0]
  const imageUrl = primaryImage?.url || PLACEHOLDER_IMAGE
  const typeLabel = siteConfig.propertyTypes.find((t) => t.value === property.type)?.label || property.type
  const operationLabel = siteConfig.operations.find((o) => o.value === property.operation)?.label || property.operation

  return (
    <Link href={`/properties/${property.id}`} className="group block">
      <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-card">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={imageUrl}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <Badge variant="secondary" className="bg-card/90 backdrop-blur-sm text-foreground">
              {operationLabel}
            </Badge>
            {property.featured && (
              <Badge className="bg-accent text-accent-foreground">
                Destacadas
              </Badge>
            )}
          </div>
          {property.status !== 'available' && (
            <div className="absolute inset-0 flex items-center justify-center bg-foreground/60">
              <Badge variant="destructive" className="text-lg px-4 py-2">
                {property.status === 'sold' ? 'Sold' : 'Rented'}
              </Badge>
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <div className="mb-2 flex items-center gap-2">
            <Tag className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground uppercase tracking-wide">{typeLabel}</span>
          </div>
          <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {property.title}
          </h3>
          <div className="mt-1 flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span className="text-sm line-clamp-1">{property.location}</span>
          </div>
          <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
            {property.bedrooms !== null && (
              <div className="flex items-center gap-1">
                <Bed className="h-4 w-4" />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms !== null && (
              <div className="flex items-center gap-1">
                <Bath className="h-4 w-4" />
                <span>{property.bathrooms}</span>
              </div>
            )}
            {property.area !== null && (
              <div className="flex items-center gap-1">
                <Maximize className="h-4 w-4" />
                <span>{formatArea(property.area)}</span>
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-lg font-bold text-primary">
              ${property.price.toLocaleString('es-AR')}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
