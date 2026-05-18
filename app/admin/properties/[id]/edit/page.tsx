'use client'

import { useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { PropertyForm } from '@/components/property-form'
import { getPropertyById } from '@/lib/firebase'
import { Property } from '@/lib/types'
import { Spinner } from '@/components/ui/spinner'
import { use } from 'react'

interface EditPropertyPageProps {
  params: Promise<{ id: string }>
}

export default function EditPropertyPage({ params }: EditPropertyPageProps) {
  const { id } = use(params)
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProperty = async () => {
      const { data, error } = await getPropertyById(id)
      if (error || !data) {
        setError(error || 'Property not found')
      } else {
        setProperty(data)
      }
      setLoading(false)
    }
    fetchProperty()
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Spinner className="h-8 w-8" />
        </main>
        <Footer />
      </div>
    )
  }

  if (error || !property) {
    notFound()
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Button variant="ghost" size="sm" asChild className="mb-6">
            <Link href="/admin">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al panel de administrador
            </Link>
          </Button>

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Editar Propiedad</h1>
            <p className="mt-1 text-muted-foreground">Actualizá los detalles de la propiedad</p>
          </div>

          <PropertyForm mode="edit" property={property} />
        </div>
      </main>
      <Footer />
    </div>
  )
}
