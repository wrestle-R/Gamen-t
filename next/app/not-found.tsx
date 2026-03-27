import Link from "next/link"

const quotes = [
  { text: "This page is just like her. Doesn't exist.", author: "Romeiro" },
  { text: "I'm going back to 505 (minus 101).", author: "Romeiro" },
  {
    text: "Well, this is awkward, page not found.",
    author: "Someone Probably",
  },
  { text: "Everyone deserves a vacation even this page.", author: "Unknown" },
  {
    text: "This page went out to buy milk and never came back.",
    author: "Dark Mode probably",
  },
  { text: "404: Like your hopes and dreams, gone.", author: "The Dreamers" },
]

function pickQuote() {
  return quotes[Math.floor(Math.random() * quotes.length)]
}

export default function NotFound() {
  const quote = pickQuote()

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-[-10%] h-[35rem] w-[35rem] rounded-full bg-primary/20" />
        <div className="absolute right-[-10%] bottom-[-20%] h-[30rem] w-[30rem] rounded-full bg-destructive/20" />

        <div className="liquid-glass-blob absolute top-1/4 right-[15%] h-[20rem] w-[20rem]" />
        <div
          className="liquid-glass-blob absolute bottom-1/4 left-[15%] h-[25rem] w-[25rem]"
          style={{ animationDelay: "-2s" }}
        />
      </div>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <section className="glass-mid w-full max-w-2xl p-8 text-center md:p-10">
          <p className="glass-body font-mono text-xs tracking-[0.25em] uppercase">
            Error 404
          </p>
          <h1 className="glass-heading mt-3 font-serif text-5xl leading-none md:text-6xl">
            Page Not Found
          </h1>
          <blockquote className="glass-surface mt-8 p-6 text-left">
            <p className="glass-heading font-serif text-2xl leading-tight">
              "{quote.text}"
            </p>
            <footer className="glass-body mt-3 font-mono text-xs tracking-wider uppercase">
              - {quote.author}
            </footer>
          </blockquote>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="glass-surface px-6 py-3 font-mono text-xs font-semibold tracking-wider text-primary-foreground uppercase transition-transform hover:-translate-y-0.5 hover:bg-white/10"
            >
              Back Home
            </Link>
            <Link
              href="/games"
              className="glass-surface px-6 py-3 font-mono text-xs tracking-wider uppercase transition-transform hover:-translate-y-0.5 hover:bg-white/5"
            >
              Go Games
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
