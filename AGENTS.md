# Working on this repo

This is a public starter: a Next.js app that takes orders over iMessage through Keiki with the Vercel AI SDK and collects payment in the thread with Keiki's payment tools.

- Use only real `@onkeiki/*` exports. Check the package's types in `node_modules/@onkeiki/*` before using an API. Payment tools (`payments_request`, `payments_request_status`, `payments_cancel_request`) come from Keiki's tool catalog through `tools()`; do not reimplement them or invent a payment API.
- Agent tools are channel-neutral (`quote_order`, `list_products`, `lookup_order`, `check_availability`), never named after a channel (`imessage_*`).
- Prices are integer US cents end to end. The model never computes a total; `quote_order` does.
- Secrets live only in environment variables. `.env` and `.env*.local` stay gitignored; `.env.example` lists every variable with no values.
- Keep the app small and readable: one file per concern, no frameworks beyond Next.js and the AI SDK.
- README claims must match the code. Update the README in the same commit as the code it describes.
- Copy follows Keiki positioning: "Put your product in iMessage". Say "your product", not "your company" or "business". Don't name competitors, write comparison copy, or make unconfirmed claims.
- Before pushing, run `npm run typecheck` and `npm run build`.
