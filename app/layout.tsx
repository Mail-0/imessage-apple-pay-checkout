import type { ReactNode } from 'react'

export const metadata = {
  title: 'Apple Pay checkout inside iMessage with an AI agent',
  description: 'Put your product in iMessage with Keiki and let customers pay in the thread.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', margin: '64px auto', maxWidth: 560, padding: '0 24px', lineHeight: 1.5 }}>
        {children}
      </body>
    </html>
  )
}
