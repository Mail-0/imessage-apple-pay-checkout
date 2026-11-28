export default function Home() {
  return (
    <main>
      <h1>Apple Pay checkout in iMessage</h1>
      <p>
        This app takes orders over text at <code>/api/keiki</code> and asks Keiki to collect payment in the thread.
        Point your Keiki agent&apos;s dispatch URL here with <code>npx @onkeiki/cli init</code>, turn on Payments, then
        text the agent&apos;s line.
      </p>
      <p>
        <a href="https://onkeiki.com/docs/payments">Read the payments guide</a>
      </p>
    </main>
  )
}
