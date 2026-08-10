export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--background)]">
      <section className="flex min-h-screen items-center justify-center px-6">
        <div className="max-w-4xl text-center">
          <p className="mb-5 text-sm font-medium uppercase tracking-[0.35em] text-[var(--muted)]">
            Coastal Kits
          </p>

          <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
            Football jerseys.
            <br />
            <span className="text-[var(--accent)]">
              Made to belong.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-base leading-7 text-[var(--muted)] sm:text-lg">
            Premium football jerseys for people who live the game.
            Coastal Kits is being built from the ground up.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button className="rounded-full bg-black px-7 py-3.5 text-sm font-medium text-white transition hover:scale-[1.02]">
              Explore Jerseys
            </button>

            <button className="rounded-full border border-[var(--border)] bg-white px-7 py-3.5 text-sm font-medium transition hover:bg-gray-50">
              Our Story
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}