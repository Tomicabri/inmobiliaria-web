export type PropertyType = 'house' | 'apartment' | 'land' | 'commercial' | 'office'
export type PropertyOperation = 'sale' | 'rent'
export type PropertyStatus = 'available' | 'sold' | 'rented'

export interface Property {
  id: string
  title: string
  description: string | null
  price: number
  location: string
  type: PropertyType
  operation: PropertyOperation
  status: PropertyStatus
  featured: boolean
  bedrooms: number | null
  bathrooms: number | null
  area: number | null
  user_id: string | null
  created_at: string
  updated_at: string
  images?: PropertyImage[]
}

export interface PropertyImage {
  id: string
  property_id: string
  url: string
  storage_path?: string
  is_primary: boolean
  created_at: string
}


export interface PropertyFilters {
  type?: PropertyType
  operation?: PropertyOperation
  minPrice?: number
  maxPrice?: number
  location?: string
  bedrooms?: number
  search?: string
}
