import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  Timestamp,
  DocumentData,
} from "firebase/firestore/lite"
import { db } from './config'
import { Property, PropertyType, PropertyOperation } from '@/lib/types'

const PROPERTIES_COLLECTION = 'properties'

// Convert Firestore document to Property type
function docToProperty(id: string, data: DocumentData): Property {
  return {
    id,
    title: data.title,
    description: data.description,
    price: data.price,
    location: data.location,
    type: data.type,
    operation: data.operation,
    status: data.status,
    featured: data.featured,
    bedrooms: data.bedrooms,
    bathrooms: data.bathrooms,
    area: data.area,
    user_id: data.user_id,
    created_at: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    updated_at: data.updatedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    images: data.imageUrls?.map((url: string, index: number) => ({
      id: `${id}-img-${index}`,
      property_id: id,
      url,
      is_primary: index === 0,
      created_at: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    })) || [],
  }
}

// Helper function to add timeout to promises
function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out')), timeoutMs)
    ),
  ])
}

// Get all properties with optional filters
export async function getProperties(filters?: {
  type?: PropertyType
  operation?: PropertyOperation
  featured?: boolean
  search?: string
  bedrooms?: number
  minPrice?: number
  maxPrice?: number
  limitCount?: number
}): Promise<{ data: Property[] | null; error: string | null }> {
  try {
    console.log('[v0] Fetching properties from collection:', PROPERTIES_COLLECTION, 'with filters:', filters)
    
    // Simple query without ordering to avoid composite index requirements
    const q = query(collection(db, PROPERTIES_COLLECTION))
    
    // Add 10 second timeout
    const querySnapshot = await withTimeout(getDocs(q), 10000)

    console.log('[v0] Fetched', querySnapshot.docs.length, 'documents from', PROPERTIES_COLLECTION)
    
    let properties = querySnapshot.docs.map((doc) => {
      const data = doc.data()
      console.log('[v0] Document:', doc.id, data)
      return docToProperty(doc.id, data)
    })

    // Client-side filtering
    if (filters?.type) {
      properties = properties.filter((p) => p.type === filters.type)
    }
    if (filters?.operation) {
      properties = properties.filter((p) => p.operation === filters.operation)
    }
    if (filters?.featured !== undefined) {
      properties = properties.filter((p) => p.featured === filters.featured)
    }
    if (filters?.bedrooms) {
      properties = properties.filter((p) => p.bedrooms !== null && p.bedrooms >= filters.bedrooms!)
    }
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase()
      properties = properties.filter(
        (p) =>
          p.title.toLowerCase().includes(searchLower) ||
          p.location.toLowerCase().includes(searchLower) ||
          p.description?.toLowerCase().includes(searchLower)
      )
    }
    if (filters?.minPrice) {
      properties = properties.filter((p) => p.price >= filters.minPrice!)
    }
    if (filters?.maxPrice) {
      properties = properties.filter((p) => p.price <= filters.maxPrice!)
    }

    // Sort by featured first, then by date
    properties.sort((a, b) => {
      if (a.featured && !b.featured) return -1
      if (!a.featured && b.featured) return 1
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

    // Apply limit after sorting
    if (filters?.limitCount) {
      properties = properties.slice(0, filters.limitCount)
    }

    return { data: properties, error: null }
  } catch (error) {
    console.error('Error fetching properties:', error)
    return { data: null, error: error instanceof Error ? error.message : 'Failed to fetch properties' }
  }
}

// Get featured properties
export async function getFeaturedProperties(limitCount = 3): Promise<{ data: Property[] | null; error: string | null }> {
  return getProperties({ featured: true, limitCount })
}

// Get recent properties
export async function getRecentProperties(limitCount = 6): Promise<{ data: Property[] | null; error: string | null }> {
  return getProperties({ limitCount })
}

// Get a single property by ID
export async function getPropertyById(id: string): Promise<{ data: Property | null; error: string | null }> {
  try {
    const docRef = doc(db, PROPERTIES_COLLECTION, id)
    // Add 10 second timeout
    const docSnap = await withTimeout(getDoc(docRef), 10000)

    if (!docSnap.exists()) {
      return { data: null, error: 'Property not found' }
    }

    return { data: docToProperty(docSnap.id, docSnap.data()), error: null }
  } catch (error) {
    console.error('Error fetching property:', error)
    return { data: null, error: error instanceof Error ? error.message : 'Failed to fetch property' }
  }
}

// Create a new property
export async function createProperty(
  propertyData: Omit<Property, 'id' | 'created_at' | 'updated_at' | 'images'> & { imageUrls: string[] }
): Promise<{ data: Property | null; error: string | null }> {
  try {
    const now = Timestamp.now()
    const docData = {
      title: propertyData.title,
      description: propertyData.description,
      price: propertyData.price,
      location: propertyData.location,
      type: propertyData.type,
      operation: propertyData.operation,
      status: propertyData.status,
      featured: propertyData.featured,
      bedrooms: propertyData.bedrooms,
      bathrooms: propertyData.bathrooms,
      area: propertyData.area,
      user_id: propertyData.user_id,
      imageUrls: propertyData.imageUrls,
      createdAt: now,
      updatedAt: now,
    }

    const docRef = await addDoc(collection(db, PROPERTIES_COLLECTION), docData)
    const newProperty = docToProperty(docRef.id, docData)

    return { data: newProperty, error: null }
  } catch (error) {
    console.error('Error creating property:', error)
    return { data: null, error: error instanceof Error ? error.message : 'No se pudo crear la propiedad.' }
  }
}

// Update a property
export async function updateProperty(
  id: string,
  propertyData: Partial<Omit<Property, 'id' | 'created_at' | 'updated_at' | 'images'>> & { imageUrls?: string[] }
): Promise<{ error: string | null }> {
  try {
    const docRef = doc(db, PROPERTIES_COLLECTION, id)
    const updateData: Record<string, unknown> = {
      ...propertyData,
      updatedAt: Timestamp.now(),
    }

    await updateDoc(docRef, updateData as any)
    return { error: null }
  } catch (error) {
    console.error('Error updating property:', error)
    return { error: error instanceof Error ? error.message : 'Failed to update property' }
  }
}

// Delete a property
export async function deleteProperty(id: string): Promise<{ error: string | null }> {
  try {
    const docRef = doc(db, PROPERTIES_COLLECTION, id)
    await deleteDoc(docRef)
    return { error: null }
  } catch (error) {
    console.error('Error deleting property:', error)
    return { error: error instanceof Error ? error.message : 'Failed to delete property' }
  }
}

// Get all properties for admin
export async function getAllProperties(): Promise<{ data: Property[] | null; error: string | null }> {
  return getProperties()
}
