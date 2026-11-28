# Apple Pay checkout inside iMessage with an AI agent

Put your product in iMessage with Keiki and let customers order and pay with Apple Pay without leaving the conversation. Your code, your model, your servers. Keiki only handles the channels.

**Text it now:** text `K-XXXX` to the Keiki test line: [sms:+1XXXXXXXXXX?&body=K-XXXX](sms:+1XXXXXXXXXX?&body=K-XXXX)

<!-- YouTube demo: replace VIDEO_ID once the clip is uploaded -->
[![Demo: ordering and paying with Apple Pay in iMessage](https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg)](https://www.youtube.com/watch?v=VIDEO_ID)

Template page: [onkeiki.com/templates/imessage-apple-pay-checkout](https://onkeiki.com/templates/imessage-apple-pay-checkout?ref=gh-imessage-apple-pay-checkout) · Guide: [How do I take Apple Pay payments inside an iMessage conversation?](https://onkeiki.com/content/how-do-i-take-apple-pay-payments-inside-an-imessage-conversation?ref=gh-imessage-apple-pay-checkout) · Docs: [Payments](https://onkeiki.com/docs/payments)

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Mail-0/imessage-apple-pay-checkout&env=OPENAI_API_KEY,KEIKI_PAYEE_ID&project-name=imessage-apple-pay-checkout)

Then connect it to a Keiki agent from the project folder:

```sh
npx @onkeiki/cli init --dispatch-url https://your-app.vercel.app/api/keiki
```

`init` signs you in, sets the dispatch URL on your agent and writes `KEIKI_SIGNING_SECRET` to `.env.local`. Add the same value to your Vercel project and redeploy.

Then set up payments once:

1. Turn on **Payments** in the agent's abilities.
2. Connect your organization's payment account through [Keiki Code Mode](https://onkeiki.com/docs/mcp-codemode) (`POST /payments/signup`, then `POST /payments/verify`) and verify identity. See [Payments](https://onkeiki.com/docs/payments).
3. Create the payee orders are paid to, linked to this agent with a spending limit (`POST /payments/payees` with `ownerEmail`, `agentId`, `maxAmount`, `dailyAmount`). Put its id in `KEIKI_PAYEE_ID`.
4. [Attach a dedicated Keiki iMessage line](https://onkeiki.com/docs/channels#imessage-lines) to the agent, or use the test line above, and text it.

Run it locally:

```sh
cp .env.example .env.local   # add OPENAI_API_KEY and KEIKI_PAYEE_ID
npm install
npm run dev
npx @onkeiki/cli init        # use a tunnel URL (e.g. ngrok) ending in /api/keiki
```

## The code

Your app prices the order. Keiki collects the money. [`lib/tools.ts`](lib/tools.ts) returns a quote that is already shaped as the arguments for Keiki's `payments_request` tool, so the model passes it through instead of doing math:

```ts
quote_order: tool({
  description: 'Price an order. Returns the total and a payment object to pass unchanged to payments_request.',
  inputSchema: z.object({ items: z.array(z.object({ sku: z.string(), quantity: z.number().int().min(1) })) }),
  execute: async ({ items }) => {
    const lineItems = items.map(({ sku, quantity }) => {
      const product = findProduct(sku)!
      return { name: product.name, quantity, unit_amount: product.unitAmount }
    })
    return {
      total: formatUsd(lineItems.reduce((sum, l) => sum + l.quantity * l.unit_amount, 0)),
      payment: { payee_id: process.env.KEIKI_PAYEE_ID, description: 'Order', line_items: lineItems, goods_type: 'physical' },
    }
  },
}),
```

The route merges your tools with the agent's Keiki tools for the turn:

```ts
tools: { ...(await tools()), ...productTools },
```

| File | What it does |
|---|---|
| [`app/api/keiki/route.ts`](app/api/keiki/route.ts) | Receives each turn from Keiki and runs `streamText` with your tools and Keiki's |
| [`lib/agent.ts`](lib/agent.ts) | The model and the checkout instructions: quote, confirm, request payment, wait for paid |
| [`lib/tools.ts`](lib/tools.ts) | `list_products` and `quote_order` |
| [`lib/catalog.ts`](lib/catalog.ts) | A sample catalog in US cents. Replace it with your inventory API |

## How it works

1. A customer texts what they want. Keiki sends a signed turn to `/api/keiki`, and `createKeikiHandler` from [`@onkeiki/ai-sdk`](https://www.npmjs.com/package/@onkeiki/ai-sdk) verifies it.
2. Your model calls `quote_order`, which prices the cart from your catalog and reads the total back.
3. After the customer says yes, the model calls `payments_request`. That tool runs on Keiki with your organization's payment account; the key never reaches your app or the model.
4. On a dedicated Keiki iMessage line, the customer gets a Pay card in the thread and pays with Apple Pay. Elsewhere the tool returns a `checkout_url` and the agent sends the link.
5. When the payment settles, Keiki updates the card to show it and starts a new turn with a payment notice, so your agent can confirm the order.

## FAQ

### How do I take Apple Pay payments inside an iMessage conversation?
Give a Keiki agent the Payments ability and have it call `payments_request` once the customer agrees to a total. On a dedicated Keiki iMessage line the customer gets a Pay card in Messages and pays with Apple Pay. This repo wires that into an AI SDK app that runs on your own server.

### Does my app ever touch card numbers or the payment key?
No. Apple Pay happens on the customer's iPhone, and `payments_request` runs on Keiki with your organization's stored key. Your app only sends the line items and the payee id.

### Why does the quote come from a tool instead of the model?
Language models are unreliable at arithmetic and can make up prices. `quote_order` reads prices from your catalog and returns integer cents, and the instructions tell the model to pass that object to `payments_request` unchanged.

### What if the customer is not on a Keiki iMessage line?
`payments_request` still creates the payment request and returns a `checkout_url`. The instructions tell the agent to send that link as is when no Pay card was sent.

### How does the agent know the customer paid?
Keiki starts a turn with a payment notice when the payment settles, and the agent can also call `payments_request_status`. The instructions forbid confirming an order before one of those says it is paid.

### Can I change the order after the quote?
Yes. The agent cancels the open request with `payments_cancel_request`, quotes again and sends a new request.

## Links

- Template page: https://onkeiki.com/templates/imessage-apple-pay-checkout?ref=gh-imessage-apple-pay-checkout
- Guide: https://onkeiki.com/content/how-do-i-take-apple-pay-payments-inside-an-imessage-conversation?ref=gh-imessage-apple-pay-checkout
- Payments docs: https://onkeiki.com/docs/payments
- AI SDK docs: https://onkeiki.com/docs/ai-sdk
- iMessage AI agent with Next.js and the Vercel AI SDK: https://github.com/Mail-0/imessage-ai-sdk-starter

## License

MIT
