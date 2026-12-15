/**
 * Categorias fijas del catalogo. El valor se guarda en products.category
 * (ver la restriccion products_category_check de la migracion).
 */
export const PRODUCT_CATEGORIES = [
  {
    value: "panaderia",
    label: "Panadería",
    icon: "bakery_dining",
    description: "Pan recién horneado para cada mañana.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBvL4x76lo8eLcrOyA1PFrQnUcq5obskpB3BMD_9HEM4zq7tYl9keqLwuPi8JpXaGm-BKDhezkAXdpuZbDaRJy8fjftEL47d6DoN4w74FWSG3KCh-S4dEqBydvxk8lUZgUUP0CSg3fGSA6xqQU7FVE0JZ9xJPotoByobb8srsyPZkOsGd7IVi5dFZFLBcaoyMzgCTXQzHUweeaPZeMS901AwJxDJGAK5JQ4RZeg2e3YFomkr4Co02Ir",
  },
  {
    value: "bolleria",
    label: "Bollería",
    icon: "breakfast_dining",
    description: "Croissants, napolitanas y dulces del día.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDOL281gBs_Z0FdfC8hbLwLtMQ9bWHktS-lzX93wPZ4V9zGzMqb6Vonodj825ao-DRdlp7IZMkqpqz3VK70BmtazH5f2ioffZUrcYxPAkDMHmemnyfmuyZff1BfX35RnntpIt9bjxOymxQzc-0mW3T7J2ZbuTtFZnPjoaHiWfz8vCw0AZeAbjmz5keO9YJNf_1SywIWyMpENcXzNYQTB1AYL8zu01sX0GkqCaZrO1R0nPil6ID3Dqbmujuz_jeWtfTtsYJnVHVJ-Zw",
  },
  {
    value: "desayunos",
    label: "Desayunos",
    icon: "coffee",
    description: "Desayunos completos para disfrutar en casa.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAGeGrTGXAshFgVpgLzsTIgbnYY4IUKoMpBrFi5Ehg_mLz3L6w3YWHcqvZ-ZlfYpbAguD_ubsSSVbmL1BzeTVXIzsRyy08BrNxoWXAg_159t3kWEvFSD-I3kTGCMtYwZh0_RUtWSQQJn3gb3IgcMQBRs4PIjIBiF01P3m0MEePtb6esr_PTqqY98pzP-gu9GfBuzJ_nYlBE9DPHHnqM-ppbHS3WbEp2e_pah9aot2e6L0AEQzadf48obeEvmqw0EMD5-OqBrK5MLKg",
  },
  {
    value: "gourmet",
    label: "Gourmet",
    icon: "restaurant",
    description: "Aceites, quesos y productos selectos.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDeJfcINF460nXHUDP3x_Ix53Z7ij-QmSfyb6FlPfS0aiaz7FqC-n3yzLo7BRv9zMQyGH9_JiuVkGYDCK6LuhcxxN7_698EL_-R1QNqykn5pJ5hWG6uEAoNzeUdW1M6l80YR_D-rkp4vAsqUzp6vqWJO3LKyA0WpEtjL-v2WaQm6rY18g3sMY3xJPfeZWmfWssAj0wVOEFgq3y769FLmkOWFS89fXpH-BtTjYNKTOrw4euLkAicvxv9ggOsX7FKDSZ3O1GznYziTsU",
  },
  {
    value: "empanadas",
    label: "Empanadas",
    icon: "lunch_dining",
    description: "Empanadas y salados listos para la mesa.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAtzJ1_5tZ3dCFOb3wqQHQZxg_4ux22axMFgfjXaatBxAlki2qZFP2B4tdzpI0rGrAxrSR5zXaPLSN1V9eBKr3Cy504nczzIKXz076UF_QycVJ8NZRKOAdadVzEy4ngd7z2rdQCNWCRu6qQlCRRmLiqn6JfHQn7_xKLTkgBCpGe2IBp9b1_bFSyW0D1DvDHTQxk4b_hd3D53888YYAS3vC7t8OSE4mj2_bl4E4l46ar_JzhJ1_WxjJGoZ-V1T36E8MomO0o5nvk0Mo",
  },
  {
    value: "mercadito",
    label: "Mercadito PanAcasa",
    icon: "storefront",
    description: "Leche, huevos, zumos y lo que necesites de nuestra tienda.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC1MJzEmTs0J12-hDyzJcMvDoHA1GMHYBooKqsaE9QZRs44G96O75Ol6HIIYb63pe6_GtrB4w5wHw7ess7JW1YneOcER8oWN_NbM0FEE-dqrn76TVSJFRXxhohA4SwRwa8ndaZIfH8uFiJNBI34sssbiLNRKy1CtrY29tGnWvS4M7MBsJbgXBMrlNqR7NWqZm-mKPNS3OXzurHoFL7Rq3md1zcRWoaDBG7d39lOQdXpDvLg0LupvfpZXPpGaiPg6CuLvZy9zV7lAc8",
  },
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]["value"];

export const DEFAULT_CATEGORY: ProductCategory = "panaderia";

export function isProductCategory(value: unknown): value is ProductCategory {
  return PRODUCT_CATEGORIES.some((category) => category.value === value);
}

/** Etiqueta legible de una categoria ("mercadito" -> "Mercadito PanAcasa"). */
export function categoryLabel(value: string | null | undefined): string {
  return PRODUCT_CATEGORIES.find((category) => category.value === value)?.label ?? value ?? "";
}
