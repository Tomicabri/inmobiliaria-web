'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { X, ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { createProperty, updateProperty, getCurrentUser } from '@/lib/firebase'
import { storage } from '@/lib/firebase/config'
import { siteConfig } from '@/lib/config'
import { Property } from '@/lib/types'

interface PropertyFormProps {
  property?: Property
  mode: 'create' | 'edit'
}

export function PropertyForm({ property, mode }: PropertyFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: property?.title || '',
    description: property?.description || '',
    price: property?.price?.toString() || '',
    location: property?.location || '',
    type: property?.type || 'house',
    operation: property?.operation || 'sale',
    status: property?.status || 'available',
    featured: property?.featured || false,
    bedrooms: property?.bedrooms?.toString() || '',
    bathrooms: property?.bathrooms?.toString() || '',
    area: property?.area?.toString() || '',
  })

  const [images, setImages] = useState<{ url: string; is_primary: boolean; file?: File }[]>(
    property?.images?.map((img) => ({
      url: img.url,
      is_primary: img.is_primary,
    })) || []
  )

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])

    if (files.length === 0) return

    const previews = files.map((file, index) => ({
      url: URL.createObjectURL(file),
      is_primary: images.length === 0 && index === 0,
      file,
    }))

    setImages((prev) => [...prev, ...previews])
    e.target.value = ''
  }

  const uploadImagesToStorage = async (propertyId: string) => {
    const uploadedImageUrls: string[] = []

    for (const image of images) {
      if (!image.file) {
        uploadedImageUrls.push(image.url)
        continue
      }

      const cleanFileName = image.file.name.replace(/\s+/g, '-').toLowerCase()
      const fileName = `${Date.now()}-${cleanFileName}`

      const storageRef = ref(
        storage,
        `inmobiliaria/propiedades/${propertyId}/${fileName}`
      )

      await uploadBytes(storageRef, image.file)
      const downloadURL = await getDownloadURL(storageRef)

      uploadedImageUrls.push(downloadURL)
    }

    return uploadedImageUrls
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const user = getCurrentUser()
      if (!user) throw new Error('No estás autenticado')

      const propertyData = {
        title: formData.title,
        description: formData.description || null,
        price: parseFloat(formData.price),
        location: formData.location,
        type: formData.type as Property['type'],
        operation: formData.operation as Property['operation'],
        status: formData.status as Property['status'],
        featured: formData.featured,
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
        bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : null,
        area: formData.area ? parseFloat(formData.area) : null,
        user_id: user.uid,
        imageUrls: [],
      }

      if (mode === 'create') {
        const { data, error: createError } = await createProperty(propertyData)

        if (createError) throw new Error(createError)
        if (!data?.id) throw new Error('No se pudo obtener el ID de la propiedad')

        const uploadedImageUrls = await uploadImagesToStorage(data.id)

        await updateProperty(data.id, {
          imageUrls: uploadedImageUrls,
        })
      } else {
        const propertyId = property!.id
        const uploadedImageUrls = await uploadImagesToStorage(propertyId)

        const { error: updateError } = await updateProperty(propertyId, {
          ...propertyData,
          imageUrls: uploadedImageUrls,
        })

        if (updateError) throw new Error(updateError)
      }

      router.push('/admin')
      router.refresh()
    } catch (err) {
      console.error('Error saving property:', err)
      setError(err instanceof Error ? err.message : 'No se pudo guardar la propiedad')
    } finally {
      setIsSubmitting(false)
    }
  }

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)

    if (images[index].is_primary && newImages.length > 0) {
      newImages[0].is_primary = true
    }

    setImages(newImages)
  }

  const setPrimaryImage = (index: number) => {
    setImages(images.map((img, i) => ({ ...img, is_primary: i === index })))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Información Básica</CardTitle>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="title">Título *</FieldLabel>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ingresá el título de la propiedad"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="description">Descripción</FieldLabel>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describí la propiedad..."
                rows={4}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="price">Precio *</FieldLabel>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="0"
                  min="0"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="location">Ubicación *</FieldLabel>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ciudad, provincia"
                  required
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="type">Tipo de propiedad *</FieldLabel>
                <Select
                  value={formData.type}
                  onValueChange={(value: string) =>
                    setFormData({ ...formData, type: value as Property['type'] })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    {siteConfig.propertyTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="operation">Operación *</FieldLabel>
                <Select
                  value={formData.operation}
                  onValueChange={(value: string) =>
                    setFormData({ ...formData, operation: value as Property['operation'] })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    {siteConfig.operations.map((op) => (
                      <SelectItem key={op.value} value={op.value}>
                        {op.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="status">Estado *</FieldLabel>
                <Select
                  value={formData.status}
                  onValueChange={(value: string) =>
                    setFormData({ ...formData, status: value as Property['status'] })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    {siteConfig.statuses.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detalles de la propiedad</CardTitle>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="bedrooms">Dormitorios</FieldLabel>
                <Input
                  id="bedrooms"
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  placeholder="0"
                  min="0"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="bathrooms">Baños</FieldLabel>
                <Input
                  id="bathrooms"
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  placeholder="0"
                  min="0"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="area">Superficie (m²)</FieldLabel>
                <Input
                  id="area"
                  type="number"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  placeholder="0"
                  min="0"
                />
              </Field>
            </div>

            <Field>
              <div className="flex items-center gap-3">
                <Switch
                  id="featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                />

                <FieldLabel htmlFor="featured" className="mb-0">
                  Propiedad destacada
                </FieldLabel>
              </div>

              <p className="mt-1 text-sm text-muted-foreground">
                Las propiedades destacadas se resaltan en la página principal.
              </p>
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Imágenes</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={isSubmitting}
            />

            {isSubmitting && images.some((image) => image.file) && (
              <p className="text-sm text-muted-foreground">
                Subiendo imágenes...
              </p>
            )}

            {images.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {images.map((image, index) => (
                  <div
                    key={`${image.url}-${index}`}
                    className={`relative rounded-lg border p-2 ${
                      image.is_primary ? 'border-primary ring-1 ring-primary' : 'border-border'
                    }`}
                  >
                    <div className="aspect-video overflow-hidden rounded bg-muted">
                      <img
                        src={image.url}
                        alt={`Imagen de propiedad ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(index)}
                        className={`text-xs ${
                          image.is_primary
                            ? 'font-medium text-primary'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {image.is_primary ? 'Principal' : 'Marcar como principal'}
                      </button>

                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12 text-center">
                <ImageIcon className="h-10 w-10 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Aún no se han agregado imágenes
                </p>
                <p className="text-xs text-muted-foreground">
                  Seleccioná imágenes desde tu computadora
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Spinner className="mr-2" />}
          {mode === 'create' ? 'Crear propiedad' : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  )
}