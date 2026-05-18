export const siteConfig = {
  name: "Inmobiliaria web",
  description: "Sistema web para inmobiliarias",
  whatsapp: "5493530000000",
  email: "info@inmobiliaria.com",
  phone: "+54 9 353 0000000",
  address: "Villa María, Córdoba, Argentina",

  propertyTypes: [
    { value: "house", label: "Casas" },
    { value: "apartment", label: "Departamentos" },
    { value: "land", label: "Terrenos" },
    { value: "commercial", label: "Comerciales" },
    { value: "office", label: "Oficinas" },
  ],

  operations: [
    { value: "sale", label: "Venta" },
    { value: "rent", label: "Alquiler" },
  ],

  statuses: [
    { value: "available", label: "Disponible" },
    { value: "sold", label: "Vendido" },
    { value: "rented", label: "Alquilado" },
  ],
};

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatArea(area?: number): string {
  if (!area) return "Sin especificar";
  return `${area} m²`;
}