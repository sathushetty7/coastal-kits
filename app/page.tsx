import Hero from "@/components/home/Hero";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import Founders from "@/components/Founders";

const categories = [
  {
    name: "Football",
    image: "/images/home/categories/football.png",
    bg: "bg-[#dce7e5]",
  },
  {
    name: "Cricket",
    image: "/images/home/categories/cricket.png",
    bg: "bg-[#dfe8dc]",
  },
  {
    name: "Basketball",
    image: "/images/home/categories/basketball.png",
    bg: "bg-[#e9dfd6]",
  },
  {
    name: "Kabaddi",
    image: "/images/home/categories/kabaddi.png",
    bg: "bg-[#dce3eb]",
  },
  {
    name: "More Sports",
    image: "/images/home/categories/more-sports.png",
    bg: "bg-[#e4dfe9]",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-white text-black">

      {/* =====================================================
          PAGE CONTENT
      ====================================================== */}
      <div className="relative z-10">

        {/* =====================================================
            HERO
        ====================================================== */}
        <Hero />

        {/* =====================================================
            SPORTS / CATEGORIES
        ====================================================== */}
        <section
          id="shop"
          className="scroll-mt-20 border-t border-black/[0.08] bg-[#f6f6f3]"
        >
          <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">

            {/* Section header */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="h-px w-7 bg-[#1463FF]" />

                  <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/45">
                    Explore the collection
                  </p>
                </div>

                <h2 className="mt-4 text-[clamp(2.35rem,4.5vw,4.25rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
                  Find your
                  <span className="block text-black/35">game.</span>
                </h2>
              </div>

              <div className="flex max-w-sm flex-col items-start gap-4 lg:items-end lg:text-right">
                <p className="text-xs leading-5 text-black/50 sm:text-sm">
                  Jerseys for the sports you play, follow, remember and live
                  for.
                </p>

                <a
                  href="/shop"
                  className="group inline-flex items-center gap-2 border-b border-black/25 pb-1.5 text-xs font-semibold transition-colors duration-300 hover:border-black sm:text-sm"
                >
                  <span>View all kits</span>

                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 ease-out group-hover:translate-x-1"
                  >
                    →
                  </span>
                </a>
              </div>
            </div>

            {/* =================================================
                CATEGORY GRID
            ================================================== */}
            <div className="mt-9 grid gap-3 sm:mt-11 sm:grid-cols-2 lg:grid-cols-5">
              {categories.map((category, index) => (
                <a
                  key={category.name}
                  href={`/shop?category=${encodeURIComponent(category.name)}`}
                  className={`
                    group relative isolate z-0 block h-[240px]
                    overflow-visible
                    border border-black/[0.08]
                    ${category.bg}
                    text-black
                    transition-all duration-500 ease-out

                    hover:z-30
                    hover:-translate-y-1
                    hover:shadow-[0_24px_50px_rgba(0,0,0,0.16)]

                    focus-visible:z-30
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#1463FF]
                    focus-visible:ring-offset-2

                    sm:h-[255px]
                    lg:h-[270px]
                  `}
                >
                  {/* Soft card lighting */}
                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      inset-0
                      z-0
                      bg-gradient-to-br
                      from-white/40
                      via-transparent
                      to-black/[0.06]
                    "
                  />

                  {/* Sport image */}
                  <div className="pointer-events-none absolute inset-0 z-10 overflow-visible">
                    <img
                      src={category.image}
                      alt=""
                      aria-hidden="true"
                      className="
                        absolute
                        bottom-0
                        left-1/2
                        h-[112%]
                        w-auto
                        max-w-none
                        -translate-x-1/2
                        object-contain
                        object-bottom
                        drop-shadow-[0_14px_16px_rgba(0,0,0,0.16)]
                        transition-all
                        duration-700
                        ease-[cubic-bezier(0.16,1,0.3,1)]
                        group-hover:scale-[1.12]
                        group-hover:-translate-y-5
                        group-hover:drop-shadow-[0_32px_30px_rgba(0,0,0,0.25)]
                      "
                    />
                  </div>

                  {/* Top information */}
                  <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 sm:p-5">
                    <span className="font-mono text-[9px] font-medium tracking-[0.2em] text-black/40">
                      0{index + 1}
                    </span>

                    <span
                      aria-hidden="true"
                      className="
                        flex h-7 w-7 items-center justify-center
                        rounded-full
                        border border-black/15
                        bg-white/30
                        text-xs text-black/60
                        backdrop-blur-sm
                        transition-all
                        duration-300
                        group-hover:translate-x-0.5
                        group-hover:border-black/30
                        group-hover:bg-black
                        group-hover:text-white
                      "
                    >
                      ↗
                    </span>
                  </div>

                  {/* Bottom shadow */}
                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      inset-x-0
                      bottom-0
                      z-[15]
                      h-[48%]
                      bg-gradient-to-t
                      from-black/25
                      via-black/[0.04]
                      to-transparent
                      transition-opacity
                      duration-500
                      group-hover:opacity-60
                    "
                  />

                  {/* Category information */}
                  <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5">
                    <p className="text-[8px] font-semibold uppercase tracking-[0.28em] text-black/45">
                      Sport
                    </p>

                    <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.04em] text-black sm:text-[1.4rem]">
                      {category.name}
                    </h3>

                    <div
                      className="
                        mt-3
                        h-px
                        w-0
                        bg-[#1463FF]
                        transition-all
                        duration-500
                        ease-out
                        group-hover:w-8
                      "
                    />
                  </div>
                </a>
              ))}
            </div>

            {/* Small supporting line */}
            <div className="mt-5 flex items-center justify-between">
              <p className="text-[9px] uppercase tracking-[0.2em] text-black/25">
                Five ways to play
              </p>

              <span
                aria-hidden="true"
                className="hidden text-[9px] font-mono tracking-[0.18em] text-black/20 sm:block"
              >
                CK / SPORTS
              </span>
            </div>
          </div>
        </section>

        {/* =====================================================
            FEATURED PRODUCTS
        ====================================================== */}
        <section className="relative bg-white">
          <FeaturedProducts />
        </section>

        {/* =====================================================
            BRAND PHILOSOPHY / STORY
        ====================================================== */}
        <section
          id="story"
          className="
            relative
            isolate
            scroll-mt-20
            overflow-hidden
            border-t
            border-black/[0.08]
            bg-[#fbfcfb]
          "
        >

          {/* =================================================
              BLUE AMBIENT GLOW
          ================================================== */}

          {/* Large soft cyan glow behind the right side */}
          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              right-[-12%]
              top-[8%]
              z-0
              h-[720px]
              w-[720px]
              rounded-full
              bg-[#65d9ff]/[0.13]
              blur-[120px]
            "
          />

          {/* Secondary blue glow */}
          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              right-[18%]
              top-[32%]
              z-0
              h-[420px]
              w-[420px]
              rounded-full
              bg-[#0ea5e9]/[0.07]
              blur-[110px]
            "
          />

          {/* Soft cyan glow on the left */}
          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              left-[-18%]
              bottom-[-20%]
              z-0
              h-[520px]
              w-[520px]
              rounded-full
              bg-[#8be7ff]/[0.075]
              blur-[130px]
            "
          />

          {/* =================================================
              VERY SUBTLE CIRCULAR DESIGN LINES
          ================================================== */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              right-[-120px]
              top-[40px]
              z-0
              h-[720px]
              w-[720px]
              rounded-full
              border
              border-[#55cfee]/[0.11]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              right-[-40px]
              top-[120px]
              z-0
              h-[570px]
              w-[570px]
              rounded-full
              border
              border-[#55cfee]/[0.08]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              right-[80px]
              top-[205px]
              z-0
              h-[400px]
              w-[400px]
              rounded-full
              border
              border-[#55cfee]/[0.06]
            "
          />

          {/* =================================================
              FAINT RADIAL LIGHT
          ================================================== */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-0
              z-0
              bg-[radial-gradient(circle_at_78%_42%,rgba(95,218,255,0.11),transparent_34%)]
            "
          />

          {/* =================================================
              CONTENT
          ================================================== */}

          <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-28 lg:px-10 lg:py-36">

            <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">

              {/* Statement */}
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-[#1463FF]" />

                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/40">
                    The Coastal Kits philosophy
                  </p>
                </div>

                <h2
                  className="
                    mt-7
                    max-w-4xl
                    text-[clamp(2.75rem,6vw,6.5rem)]
                    font-semibold
                    leading-[0.9]
                    tracking-[-0.065em]
                  "
                >
                  More than
                  <br />
                  a jersey.
                  <br />
                  <span className="text-black/30">
                    Your story.
                  </span>
                </h2>
              </div>

              {/* Supporting copy */}
              <div className="flex flex-col justify-end lg:pb-2">
                <div className="mb-8 h-px w-full bg-black/[0.1]" />

                <p className="max-w-xl text-base leading-7 text-black/60 sm:text-lg sm:leading-8">
                  Coastal Kits exists for the moments that stay with you — the
                  first match, the last-minute winner, the team you grew up
                  supporting and the jersey that became part of your identity.
                </p>

                <p className="mt-5 max-w-xl text-base leading-7 text-black/60 sm:text-lg sm:leading-8">
                  We believe what you wear should carry something with it.
                  Something personal. Something worth remembering.
                </p>

                <a
                  href="/story"
                  className="
                    group
                    mt-8
                    inline-flex
                    w-fit
                    items-center
                    gap-3
                    border-b
                    border-black/20
                    pb-2
                    text-sm
                    font-semibold
                    transition-colors
                    duration-300
                    hover:border-black
                  "
                >
                  <span>Discover our story</span>

                  <span
                    aria-hidden="true"
                    className="
                      transition-transform
                      duration-300
                      ease-out
                      group-hover:translate-x-1
                    "
                  >
                    →
                  </span>
                </a>
              </div>
            </div>

            {/* Brand signature */}
            <div className="mt-20 flex items-center justify-between border-t border-black/[0.08] pt-6 sm:mt-24">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/30">
                Where every thread has a story.
              </p>

              <span
                aria-hidden="true"
                className="hidden font-mono text-[10px] tracking-[0.18em] text-black/25 sm:block"
              >
                CK / 001
              </span>
            </div>
          </div>
        </section>

        {/* =====================================================
            FOUNDERS
        ====================================================== */}
        <section className="border-t border-black/[0.08] bg-white">
          <Founders />
        </section>
      </div>

      {/* =====================================================
          FOOTER
      ====================================================== */}
      <footer className="relative z-20 overflow-hidden bg-[#090909] text-white">

        {/* Large background wordmark */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -bottom-8
            left-1/2
            hidden
            -translate-x-1/2
            select-none
            whitespace-nowrap
            text-[clamp(7rem,18vw,17rem)]
            font-bold
            leading-none
            tracking-[-0.08em]
            text-white/[0.025]
            sm:block
          "
        >
          COASTAL
        </div>

        <div className="relative mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="grid gap-14 md:grid-cols-4 md:gap-10">

            {/* Brand */}
            <div className="md:col-span-2">
              <a
                href="/"
                className="
                  group
                  inline-block
                  rounded-sm
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#1463FF]
                  focus-visible:ring-offset-4
                  focus-visible:ring-offset-[#090909]
                "
              >
                <p className="text-xl font-bold tracking-[0.18em]">
                  <span className="text-white">COASTAL</span>
                  <span className="ml-[0.18em] text-[#1463FF]">
                    KITS
                  </span>
                </p>
              </a>

              <p className="mt-6 max-w-md text-sm leading-7 text-white/45">
                Where every thread has a story.
              </p>

              <p className="mt-8 max-w-sm text-xs uppercase leading-5 tracking-[0.16em] text-white/25">
                Premium sportswear for the moments that matter.
              </p>
            </div>

            {/* Explore */}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/35">
                Explore
              </p>

              <nav className="mt-6 space-y-4 text-sm text-white/65">
                <a
                  href="/shop"
                  className="
                    group
                    flex
                    w-fit
                    items-center
                    gap-2
                    transition-colors
                    duration-300
                    hover:text-white
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#1463FF]
                    focus-visible:ring-offset-4
                    focus-visible:ring-offset-[#090909]
                  "
                >
                  <span>Shop</span>

                  <span className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    →
                  </span>
                </a>

                <a
                  href="/collections"
                  className="
                    group
                    flex
                    w-fit
                    items-center
                    gap-2
                    transition-colors
                    duration-300
                    hover:text-white
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#1463FF]
                    focus-visible:ring-offset-4
                    focus-visible:ring-offset-[#090909]
                  "
                >
                  <span>Collections</span>

                  <span className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    →
                  </span>
                </a>

                <a
                  href="/story"
                  className="
                    group
                    flex
                    w-fit
                    items-center
                    gap-2
                    transition-colors
                    duration-300
                    hover:text-white
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#1463FF]
                    focus-visible:ring-offset-4
                    focus-visible:ring-offset-[#090909]
                  "
                >
                  <span>Our Story</span>

                  <span className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    →
                  </span>
                </a>
              </nav>
            </div>

            {/* Connect */}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/35">
                Connect
              </p>

              <nav className="mt-6 space-y-4 text-sm text-white/65">
                <a
                  href="mailto:coastalkits10@gmail.com"
                  className="
                    group
                    flex
                    w-fit
                    items-center
                    gap-2
                    transition-colors
                    duration-300
                    hover:text-white
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#1463FF]
                    focus-visible:ring-offset-4
                    focus-visible:ring-offset-[#090909]
                  "
                >
                  <span>Contact</span>

                  <span className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    →
                  </span>
                </a>

                <a
                  href="https://www.instagram.com/coastalkits.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    group
                    flex
                    w-fit
                    items-center
                    gap-2
                    transition-colors
                    duration-300
                    hover:text-white
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#1463FF]
                    focus-visible:ring-offset-4
                    focus-visible:ring-offset-[#090909]
                  "
                >
                  <span>Instagram</span>

                  <span className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    ↗
                  </span>
                </a>
              </nav>
            </div>
          </div>

          {/* Footer bottom */}
          <div className="mt-16 flex flex-col gap-4 border-t border-white/[0.09] pt-6 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/25">
              © {new Date().getFullYear()} Coastal Kits. All rights reserved.
            </p>

            <p className="text-[10px] uppercase tracking-[0.18em] text-white/20">
              Built around the game.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}