import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { PropertyForm } from '@/components/property-form'

export default function NewPropertyPage() {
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
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Agregar nueva Propiedad</h1>
            <p className="mt-1 text-muted-foreground">Crear un nuevo anuncio de propiedad</p>
          </div>

          <PropertyForm mode="create" />
        </div>
      </main>
      <Footer />
    </div>
  )
}
