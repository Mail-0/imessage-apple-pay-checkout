// Your product catalog. Prices are integer US cents, the unit Keiki's payment tools use.
// Replace this with a call to your own inventory or pricing API.
export type Product = { sku: string; name: string; unitAmount: number }

export const catalog: Product[] = [
  { sku: 'BEANS-12', name: 'House blend beans, 12 oz', unitAmount: 1800 },
  { sku: 'BEANS-5LB', name: 'House blend beans, 5 lb', unitAmount: 6200 },
  { sku: 'MUG', name: 'Ceramic mug', unitAmount: 2400 },
  { sku: 'FILTERS', name: 'Paper filters, 100 pack', unitAmount: 700 },
]

export const findProduct = (sku: string) => catalog.find((product) => product.sku === sku.toUpperCase())

export const formatUsd = (cents: number) => `$${(cents / 100).toFixed(2)}`
