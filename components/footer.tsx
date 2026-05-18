import Link from 'next/link'
import { Building2 } from 'lucide-react'
import { siteConfig } from '@/lib/config'

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold text-foreground">{siteConfig.name}</span>
            </Link>
            <p className="mt-4 max-w-md text-sm text-muted-foreground leading-relaxed">
              Especialistas en propiedades y oportunidades inmobiliarias. Te ayudamos a encontrar el hogar o espacio comercial perfecto.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Enlaces rápidos</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/properties" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Buscar propiedades
                </Link>
              </li>
              <li>
                <Link href="/properties?operation=sale" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Propiedades para comprar
                </Link>
              </li>
              <li>
                <Link href="/properties?operation=rent" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Propiedades para alquilar
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Tipos de propiedades</h3>
            <ul className="mt-4 space-y-3">
              {siteConfig.propertyTypes.slice(0, 4).map((type) => (
                <li key={type.value}>
                  <Link 
                    href={`/properties?type=${type.value}`} 
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {type.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-border pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            {new Date().getFullYear()} {siteConfig.name}. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
