import { createKeikiHandler } from '@onkeiki/ai-sdk'
import { waitUntil } from '@vercel/functions'
import { stepCountIs, streamText } from 'ai'
import { instructions, model } from '@/lib/agent'
import { productTools } from '@/lib/tools'

// Keiki POSTs one signed turn per inbound message. tools() is the agent's Keiki tool
// catalog for this turn: delivery tools plus, with Payments on, payments_request and
// payments_request_status. Those run on Keiki with your organization's payment account.
export const POST = createKeikiHandler({
  waitUntil,
  onTurn: async ({ instructions: keikiInstructions, messages, tools, prepareStep, abortSignal }) =>
    streamText({
      model,
      instructions: [instructions, keikiInstructions].filter(Boolean).join('\n\n'),
      messages,
      tools: { ...(await tools()), ...productTools },
      stopWhen: stepCountIs(8),
      prepareStep,
      abortSignal,
    }),
})
