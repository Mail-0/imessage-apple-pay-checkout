import { tool } from 'ai'
import { z } from 'zod'
import { catalog, findProduct, formatUsd } from '@/lib/catalog'

// Your tools. Names describe what they do, never the channel they run on.
// quote_order returns the exact arguments Keiki's payments_request tool takes,
// so the model never does the arithmetic or invents a price.
export const productTools = {
  list_products: tool({
    description: 'List what can be ordered, with SKUs and prices.',
    inputSchema: z.object({}),
    execute: async () => catalog.map(({ sku, name, unitAmount }) => ({ sku, name, price: formatUsd(unitAmount) })),
  }),
  quote_order: tool({
    description:
      'Price an order. Returns the total to read back to the customer and a payment object to pass unchanged to payments_request once they confirm.',
    inputSchema: z.object({
      items: z
        .array(z.object({ sku: z.string(), quantity: z.number().int().min(1).max(20) }))
        .min(1)
        .describe('What the customer wants, by SKU from list_products'),
    }),
    execute: async ({ items }) => {
      const payeeId = process.env.KEIKI_PAYEE_ID
      if (!payeeId) return { error: 'Checkout is not set up yet: KEIKI_PAYEE_ID is missing.' }
      const unknown = items.filter((item) => !findProduct(item.sku)).map((item) => item.sku)
      if (unknown.length) return { error: `Unknown SKU: ${unknown.join(', ')}. Use list_products.` }
      const lineItems = items.map((item) => {
        const product = findProduct(item.sku)!
        return { name: product.name, quantity: item.quantity, unit_amount: product.unitAmount }
      })
      const total = lineItems.reduce((sum, line) => sum + line.quantity * line.unit_amount, 0)
      return {
        total: formatUsd(total),
        lines: lineItems.map((line) => `${line.quantity} x ${line.name} (${formatUsd(line.unit_amount)})`),
        payment: {
          payee_id: payeeId,
          description: `Order: ${lineItems.map((line) => `${line.quantity} x ${line.name}`).join(', ')}`.slice(0, 500),
          line_items: lineItems,
          goods_type: 'physical' as const,
        },
      }
    },
  }),
}
