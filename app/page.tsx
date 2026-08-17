import Hero from "@/components/home/Hero";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import Founders from "@/components/Founders";
import HomeBanner from "@/components/home/HomeBanner";
import { createClient } from "@/lib/supabase/server";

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

export default async function Home() {
  const supabase = await createClient();

  const { data: banners } = await supabase
    .from("home_banners")
    .select("id, title, image_url, link_url")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <main
      data-ocean-home
      className="relative min-h-screen overflow-x-hidden bg-white text-black"
    >
      {/* =====================================================
          OCEAN WORLD
          Hidden completely in Coast Mode.
      ====================================================== */}

      <div
        aria-hidden="true"
        data-ocean-world
        className="
          pointer-events-none
          fixed inset-0 z-[2]
          overflow-hidden
          opacity-0
          transition-opacity duration-1000
        "
      >
        {/* =================================================
            DEEP WATER
        ================================================== */}

        <div
          className="
            absolute inset-0
            bg-[radial-gradient(
              ellipse_at_50%_-10%,
              rgba(114,231,248,0.22),
              transparent 30%
            )]
          "
        />

        <div
          className="
            absolute inset-0
            bg-[radial-gradient(
              ellipse_at_10%_35%,
              rgba(20,143,169,0.10),
              transparent 32%
            )]
          "
        />

        <div
          className="
            absolute inset-0
            bg-[radial-gradient(
              ellipse_at_90%_55%,
              rgba(28,173,194,0.08),
              transparent 34%
            )]
          "
        />

        <div
          className="
            absolute inset-0
            bg-gradient-to-b
            from-transparent
            via-[#032832]/10
            to-[#01161d]/35
          "
        />

        {/* =================================================
            SUNLIGHT FROM SURFACE
        ================================================== */}

        <div
          data-ocean-sunbeam="1"
          className="
            absolute
            -top-[18%]
            left-[8%]
            h-[900px]
            w-[280px]
            rotate-[18deg]
            bg-gradient-to-b
            from-cyan-100/[0.09]
            via-cyan-200/[0.025]
            to-transparent
            blur-[30px]
          "
        />

        <div
          data-ocean-sunbeam="2"
          className="
            absolute
            -top-[22%]
            left-[37%]
            h-[1000px]
            w-[180px]
            rotate-[-8deg]
            bg-gradient-to-b
            from-cyan-100/[0.08]
            via-cyan-200/[0.018]
            to-transparent
            blur-[32px]
          "
        />

        <div
          data-ocean-sunbeam="3"
          className="
            absolute
            -top-[20%]
            right-[13%]
            h-[950px]
            w-[250px]
            rotate-[-20deg]
            bg-gradient-to-b
            from-cyan-100/[0.07]
            via-cyan-200/[0.018]
            to-transparent
            blur-[35px]
          "
        />

        {/* =================================================
            MOVING CAUSTIC LIGHT
        ================================================== */}

        <div
          data-ocean-caustic
          className="
            absolute
            left-[-15%]
            top-[4%]
            h-[500px]
            w-[130%]
            rotate-[-3deg]
            opacity-[0.18]
          "
        >
          <div
            className="
              absolute inset-x-0 top-0 h-[90px]
              rounded-[50%]
              border-t border-cyan-100/[0.30]
              blur-[1px]
            "
          />

          <div
            className="
              absolute left-[8%] top-[80px]
              h-[130px] w-[430px]
              rounded-[50%]
              border-t border-cyan-100/[0.18]
              blur-[2px]
            "
          />

          <div
            className="
              absolute left-[38%] top-[55px]
              h-[170px] w-[520px]
              rounded-[50%]
              border-t border-cyan-100/[0.16]
              blur-[2px]
            "
          />

          <div
            className="
              absolute right-[4%] top-[110px]
              h-[120px] w-[380px]
              rounded-[50%]
              border-t border-cyan-100/[0.14]
              blur-[2px]
            "
          />
        </div>

        {/* =================================================
            WATER WAVES
        ================================================== */}

        <svg
          aria-hidden="true"
          data-ocean-waves
          className="
            absolute
            left-[-10%]
            top-[20%]
            h-[700px]
            w-[120%]
            opacity-[0.20]
          "
          viewBox="0 0 1600 700"
          preserveAspectRatio="none"
        >
          <path
            d="
              M-100 170
              C140 70 330 80 560 175
              C780 265 1010 270 1230 165
              C1410 80 1530 85 1700 145
            "
            fill="none"
            stroke="rgba(101,226,241,0.22)"
            strokeWidth="1"
          />

          <path
            d="
              M-100 205
              C140 105 330 115 560 210
              C780 300 1010 305 1230 200
              C1410 115 1530 120 1700 180
            "
            fill="none"
            stroke="rgba(101,226,241,0.14)"
            strokeWidth="1"
          />

          <path
            d="
              M-100 245
              C140 145 330 155 560 250
              C780 340 1010 345 1230 240
              C1410 155 1530 160 1700 220
            "
            fill="none"
            stroke="rgba(101,226,241,0.09)"
            strokeWidth="1"
          />

          <path
            d="
              M-100 500
              C160 420 350 425 570 510
              C800 600 1020 595 1250 500
              C1420 430 1540 435 1700 485
            "
            fill="none"
            stroke="rgba(101,226,241,0.09)"
            strokeWidth="1"
          />

          <path
            d="
              M-100 535
              C160 455 350 460 570 545
              C800 635 1020 630 1250 535
              C1420 465 1540 470 1700 520
            "
            fill="none"
            stroke="rgba(101,226,241,0.055)"
            strokeWidth="1"
          />
        </svg>

        {/* =================================================
            UNDERWATER HAZE
        ================================================== */}

        <div
          className="
            absolute
            inset-0
            bg-[radial-gradient(
              ellipse_at_50%_50%,
              transparent 20%,
              rgba(0,20,28,0.16) 100%
            )]
          "
        />

        {/* =================================================
            BUBBLES
        ================================================== */}

        <span
          data-ocean-bubble="1"
          className="
            absolute left-[11%] top-[48%]
            h-2 w-2 rounded-full
            border border-cyan-100/[0.22]
            bg-cyan-100/[0.03]
          "
        />

        <span
          data-ocean-bubble="2"
          className="
            absolute left-[18%] top-[68%]
            h-3 w-3 rounded-full
            border border-cyan-100/[0.16]
          "
        />

        <span
          data-ocean-bubble="3"
          className="
            absolute left-[31%] top-[32%]
            h-1.5 w-1.5 rounded-full
            bg-cyan-100/[0.16]
          "
        />

        <span
          data-ocean-bubble="4"
          className="
            absolute left-[56%] top-[62%]
            h-2.5 w-2.5 rounded-full
            border border-cyan-100/[0.14]
          "
        />

        <span
          data-ocean-bubble="5"
          className="
            absolute left-[71%] top-[38%]
            h-2 w-2 rounded-full
            bg-cyan-100/[0.12]
          "
        />

        <span
          data-ocean-bubble="6"
          className="
            absolute left-[84%] top-[70%]
            h-3 w-3 rounded-full
            border border-cyan-100/[0.14]
          "
        />

        {/* =================================================
            UNDERWATER PLANTS
        ================================================== */}

        <div
          data-ocean-plant-left
          className="
            absolute
            bottom-[-12px]
            left-[-25px]
            h-[370px]
            w-[210px]
          "
        >
          <span className="ocean-plant ocean-plant-1" />
          <span className="ocean-plant ocean-plant-2" />
          <span className="ocean-plant ocean-plant-3" />
          <span className="ocean-plant ocean-plant-4" />
          <span className="ocean-plant ocean-plant-5" />
          <span className="ocean-plant ocean-plant-6" />
          <span className="ocean-plant ocean-plant-7" />
        </div>

        <div
          data-ocean-plant-right
          className="
            absolute
            bottom-[-12px]
            right-[-25px]
            h-[390px]
            w-[220px]
          "
        >
          <span className="ocean-plant ocean-plant-8" />
          <span className="ocean-plant ocean-plant-9" />
          <span className="ocean-plant ocean-plant-10" />
          <span className="ocean-plant ocean-plant-11" />
          <span className="ocean-plant ocean-plant-12" />
          <span className="ocean-plant ocean-plant-13" />
          <span className="ocean-plant ocean-plant-14" />
        </div>

        {/* =================================================
            SMALL SEA GRASS
        ================================================== */}

        <div
          className="
            absolute
            bottom-0
            left-[20%]
            h-[125px]
            w-[90px]
          "
        >
          <span className="ocean-grass ocean-grass-1" />
          <span className="ocean-grass ocean-grass-2" />
          <span className="ocean-grass ocean-grass-3" />
        </div>

        <div
          className="
            absolute
            bottom-0
            right-[22%]
            h-[145px]
            w-[100px]
          "
        >
          <span className="ocean-grass ocean-grass-4" />
          <span className="ocean-grass ocean-grass-5" />
          <span className="ocean-grass ocean-grass-6" />
        </div>

        {/* =================================================
            BOTTOM OCEAN DEPTH
        ================================================== */}

        <div
          className="
            absolute
            inset-x-0
            bottom-0
            h-[38%]
            bg-gradient-to-t
            from-[#01151c]/55
            via-[#032731]/18
            to-transparent
          "
        />
      </div>

      {/* =====================================================
          PAGE CONTENT
      ====================================================== */}

      <div className="relative z-10">

        {/* =====================================================
            HERO
        ====================================================== */}

        <Hero />

        {/* =====================================================
            HOME PROMOTIONAL BANNER

            The banner image itself is untouched.
            Only its surrounding page area changes in Ocean Mode.
        ====================================================== */}

        <div
  data-ocean-banner-wrapper
  className="relative bg-white rounded-[2px] overflow-hidden"
>
  <HomeBanner banners={banners || []} />
</div>

        {/* =====================================================
            SPORTS / CATEGORIES
        ====================================================== */}

        <section
          id="shop"
          data-ocean-categories
          className="
            scroll-mt-20
            border-t border-black/[0.08]
            bg-[#f6f6f3]
          "
        >
          <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">

            {/* SECTION HEADER */}

            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

              <div className="max-w-2xl">

                <div className="flex items-center gap-3">

                  <span
                    data-ocean-category-line
                    className="h-px w-7 bg-[#1463FF]"
                  />

                  <p
                    data-ocean-category-eyebrow
                    className="
                      text-[9px] font-semibold uppercase
                      tracking-[0.28em] text-black/45
                    "
                  >
                    Explore the collection
                  </p>

                </div>

                <h2
                  data-ocean-category-heading
                  className="
                    mt-4 text-[clamp(2.35rem,4.5vw,4.25rem)]
                    font-semibold leading-[0.92]
                    tracking-[-0.055em]
                  "
                >
                  Find your

                  <span
                    data-ocean-category-heading-muted
                    className="block text-black/35"
                  >
                    game.
                  </span>
                </h2>

              </div>

              <div className="flex max-w-sm flex-col items-start gap-4 lg:items-end lg:text-right">

                <p
                  data-ocean-category-description
                  className="text-xs leading-5 text-black/50 sm:text-sm"
                >
                  Jerseys for the sports you play, follow, remember and live
                  for.
                </p>

                <a
                  href="/shop"
                  data-ocean-category-link
                  className="
                    group inline-flex items-center gap-2
                    border-b border-black/25 pb-1.5
                    text-xs font-semibold
                    transition-colors duration-300
                    hover:border-black sm:text-sm
                  "
                >
                  <span>View all kits</span>

                  <span
                    aria-hidden="true"
                    className="
                      transition-transform duration-300
                      ease-out group-hover:translate-x-1
                    "
                  >
                    →
                  </span>
                </a>

              </div>

            </div>

            {/* CATEGORY CARDS */}

            <div className="mt-9 grid gap-3 sm:mt-11 sm:grid-cols-2 lg:grid-cols-5">

              {categories.map((category, index) => (

                <a
                  key={category.name}
                  href={`/shop?category=${encodeURIComponent(category.name)}`}
                  data-ocean-category-card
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

                  <div
                    aria-hidden="true"
                    data-ocean-category-card-gradient
                    className="
                      pointer-events-none absolute inset-0 z-0
                      bg-gradient-to-br from-white/40
                      via-transparent to-black/[0.06]
                    "
                  />

                  <div className="pointer-events-none absolute inset-0 z-10 overflow-visible">

                    <img
                      src={category.image}
                      alt=""
                      aria-hidden="true"
                      className="
                        absolute bottom-0 left-1/2
                        h-[112%] w-auto max-w-none
                        -translate-x-1/2
                        object-contain object-bottom
                        drop-shadow-[0_14px_16px_rgba(0,0,0,0.16)]
                        transition-all duration-700
                        ease-[cubic-bezier(0.16,1,0.3,1)]
                        group-hover:scale-[1.12]
                        group-hover:-translate-y-5
                        group-hover:drop-shadow-[0_32px_30px_rgba(0,0,0,0.25)]
                      "
                    />

                  </div>

                  <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 sm:p-5">

                    <span
                      data-ocean-category-number
                      className="
                        font-mono text-[9px] font-medium
                        tracking-[0.2em] text-black/40
                      "
                    >
                      0{index + 1}
                    </span>

                    <span
                      aria-hidden="true"
                      data-ocean-category-arrow
                      className="
                        flex h-7 w-7 items-center justify-center
                        rounded-full border border-black/15
                        bg-white/30 text-xs text-black/60
                        backdrop-blur-sm
                        transition-all duration-300
                        group-hover:translate-x-0.5
                        group-hover:border-black/30
                        group-hover:bg-black
                        group-hover:text-white
                      "
                    >
                      ↗
                    </span>

                  </div>

                  <div
                    aria-hidden="true"
                    data-ocean-category-bottom-gradient
                    className="
                      pointer-events-none absolute inset-x-0
                      bottom-0 z-[15] h-[48%]
                      bg-gradient-to-t from-black/25
                      via-black/[0.04] to-transparent
                      transition-opacity duration-500
                      group-hover:opacity-60
                    "
                  />

                  <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5">

                    <p
                      data-ocean-category-label
                      className="
                        text-[8px] font-semibold uppercase
                        tracking-[0.28em] text-black/45
                      "
                    >
                      Sport
                    </p>

                    <h3
                      data-ocean-category-name
                      className="
                        mt-1.5 text-xl font-semibold
                        tracking-[-0.04em] text-black
                        sm:text-[1.4rem]
                      "
                    >
                      {category.name}
                    </h3>

                    <div
                      data-ocean-category-underline
                      className="
                        mt-3 h-px w-0 bg-[#1463FF]
                        transition-all duration-500 ease-out
                        group-hover:w-8
                      "
                    />

                  </div>

                </a>

              ))}

            </div>

            <div className="mt-5 flex items-center justify-between">

              <p
                data-ocean-category-footer
                className="
                  text-[9px] uppercase
                  tracking-[0.2em] text-black/25
                "
              >
                Five ways to play
              </p>

              <span
                aria-hidden="true"
                data-ocean-category-code
                className="
                  hidden font-mono text-[9px]
                  tracking-[0.18em] text-black/20
                  sm:block
                "
              >
                CK / SPORTS
              </span>

            </div>

          </div>
        </section>

        {/* =====================================================
            FEATURED PRODUCTS
        ====================================================== */}

        <section
          data-ocean-featured-wrapper
          className="relative bg-white"
        >
          <FeaturedProducts />
        </section>

        {/* =====================================================
            BRAND PHILOSOPHY / STORY
        ====================================================== */}

        <section
          id="story"
          data-ocean-story
          className="
            relative isolate scroll-mt-20
            overflow-hidden
            border-t border-black/[0.08]
            bg-[#fbfcfb]
          "
        >

          <div
            aria-hidden="true"
            data-ocean-story-glow-main
            className="
              pointer-events-none absolute
              right-[-12%] top-[8%] z-0
              h-[720px] w-[720px]
              rounded-full
              bg-[#65d9ff]/[0.13]
              blur-[120px]
            "
          />

          <div
            aria-hidden="true"
            data-ocean-story-glow-secondary
            className="
              pointer-events-none absolute
              right-[18%] top-[32%] z-0
              h-[420px] w-[420px]
              rounded-full
              bg-[#0ea5e9]/[0.07]
              blur-[110px]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              left-[-18%] bottom-[-20%] z-0
              h-[520px] w-[520px]
              rounded-full
              bg-[#8be7ff]/[0.075]
              blur-[130px]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              right-[-120px] top-[40px] z-0
              h-[720px] w-[720px]
              rounded-full
              border border-[#55cfee]/[0.11]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              right-[-40px] top-[120px] z-0
              h-[570px] w-[570px]
              rounded-full
              border border-[#55cfee]/[0.08]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              right-[80px] top-[205px] z-0
              h-[400px] w-[400px]
              rounded-full
              border border-[#55cfee]/[0.06]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-0 z-0
              bg-[radial-gradient(
                circle_at_78%_42%,
                rgba(95,218,255,0.11),
                transparent 34%
              )]
            "
          />

          <div
            data-ocean-story-content
            className="
              relative z-10 mx-auto max-w-[1440px]
              px-5 py-24
              sm:px-8 sm:py-28
              lg:px-10 lg:py-36
            "
          >

            <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">

              <div>

                <div className="flex items-center gap-3">

                  <span
                    data-ocean-story-line
                    className="h-px w-8 bg-[#1463FF]"
                  />

                  <p
                    data-ocean-story-eyebrow
                    className="
                      text-[10px] font-semibold uppercase
                      tracking-[0.28em] text-black/40
                    "
                  >
                    The Coastal Kits philosophy
                  </p>

                </div>

                <h2
                  data-ocean-story-heading
                  className="
                    mt-7 max-w-4xl
                    text-[clamp(2.75rem,6vw,6.5rem)]
                    font-semibold
                    leading-[0.9]
                    tracking-[-0.065em]
                    text-black
                  "
                >
                  More than
                  <br />
                  a jersey.
                  <br />

                  <span
                    data-ocean-story-heading-muted
                    className="text-black/30"
                  >
                    Your story.
                  </span>
                </h2>

              </div>

              <div className="flex flex-col justify-end lg:pb-2">

                <div
                  data-ocean-story-divider
                  className="
                    mb-8 h-px w-full
                    bg-black/[0.1]
                  "
                />

                <p
                  data-ocean-story-paragraph
                  className="
                    max-w-xl text-base
                    leading-7 text-black/60
                    sm:text-lg sm:leading-8
                  "
                >
                  Coastal Kits exists for the moments that stay with you —
                  the first match, the last-minute winner, the team you grew
                  up supporting and the jersey that became part of your
                  identity.
                </p>

                <p
                  data-ocean-story-paragraph
                  className="
                    mt-5 max-w-xl text-base
                    leading-7 text-black/60
                    sm:text-lg sm:leading-8
                  "
                >
                  We believe what you wear should carry something with it.
                  Something personal. Something worth remembering.
                </p>

                <a
                  href="/story"
                  data-ocean-story-link
                  className="
                    group mt-8 inline-flex w-fit
                    items-center gap-3
                    border-b border-black/20
                    pb-2 text-sm font-semibold
                    text-black
                    transition-colors duration-300
                    hover:border-black
                  "
                >
                  <span>Discover our story</span>

                  <span
                    aria-hidden="true"
                    className="
                      transition-transform duration-300
                      ease-out group-hover:translate-x-1
                    "
                  >
                    →
                  </span>
                </a>

              </div>

            </div>

            <div
              data-ocean-story-footer
              className="
                mt-20 flex items-center justify-between
                border-t border-black/[0.08]
                pt-6
                sm:mt-24
              "
            >

              <p
                data-ocean-story-footer-text
                className="
                  text-[10px] font-semibold uppercase
                  tracking-[0.28em] text-black/30
                "
              >
                Where every thread has a story.
              </p>

              <span
                aria-hidden="true"
                data-ocean-story-code
                className="
                  hidden font-mono text-[10px]
                  tracking-[0.18em] text-black/25
                  sm:block
                "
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

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute -bottom-8
            left-1/2 hidden -translate-x-1/2
            select-none whitespace-nowrap
            text-[clamp(7rem,18vw,17rem)]
            font-bold leading-none
            tracking-[-0.08em]
            text-white/[0.025]
            sm:block
          "
        >
          COASTAL
        </div>

        <div
          className="
            relative mx-auto max-w-[1440px]
            px-5 py-16
            sm:px-8 sm:py-20
            lg:px-10 lg:py-24
          "
        >

          <div className="grid gap-14 md:grid-cols-4 md:gap-10">

            <div className="md:col-span-2">

              <a
                href="/"
                className="
                  group inline-block rounded-sm
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#1463FF]
                  focus-visible:ring-offset-4
                  focus-visible:ring-offset-[#090909]
                "
              >
                <p className="text-xl font-bold tracking-[0.18em]">

                  <span className="text-white">
                    COASTAL
                  </span>

                  <span className="ml-[0.18em] text-[#1463FF]">
                    KITS
                  </span>

                </p>
              </a>

              <p className="mt-6 max-w-md text-sm leading-7 text-white/45">
                Where every thread has a story.
              </p>

              <p
                className="
                  mt-8 max-w-sm
                  text-xs uppercase leading-5
                  tracking-[0.16em]
                  text-white/25
                "
              >
                Premium sportswear for the moments that matter.
              </p>

            </div>

            <div>

              <p
                className="
                  text-[10px] font-semibold uppercase
                  tracking-[0.24em] text-white/35
                "
              >
                Explore
              </p>

              <nav className="mt-6 space-y-4 text-sm text-white/65">

                <a
                  href="/shop"
                  className="
                    group flex w-fit items-center gap-2
                    transition-colors duration-300
                    hover:text-white
                  "
                >
                  <span>Shop</span>

                  <span
                    className="
                      opacity-0 transition-all duration-300
                      group-hover:translate-x-1
                      group-hover:opacity-100
                    "
                  >
                    →
                  </span>
                </a>

                <a
                  href="/collections"
                  className="
                    group flex w-fit items-center gap-2
                    transition-colors duration-300
                    hover:text-white
                  "
                >
                  <span>Collections</span>

                  <span
                    className="
                      opacity-0 transition-all duration-300
                      group-hover:translate-x-1
                      group-hover:opacity-100
                    "
                  >
                    →
                  </span>
                </a>

                <a
                  href="/story"
                  className="
                    group flex w-fit items-center gap-2
                    transition-colors duration-300
                    hover:text-white
                  "
                >
                  <span>Our Story</span>

                  <span
                    className="
                      opacity-0 transition-all duration-300
                      group-hover:translate-x-1
                      group-hover:opacity-100
                    "
                  >
                    →
                  </span>
                </a>

              </nav>

            </div>

            <div>

              <p
                className="
                  text-[10px] font-semibold uppercase
                  tracking-[0.24em] text-white/35
                "
              >
                Connect
              </p>

              <nav className="mt-6 space-y-4 text-sm text-white/65">

                <a
                  href="mailto:coastalkits10@gmail.com"
                  className="
                    group flex w-fit items-center gap-2
                    transition-colors duration-300
                    hover:text-white
                  "
                >
                  <span>Contact</span>

                  <span
                    className="
                      opacity-0 transition-all duration-300
                      group-hover:translate-x-1
                      group-hover:opacity-100
                    "
                  >
                    →
                  </span>
                </a>

                <a
                  href="https://www.instagram.com/coastalkits.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    group flex w-fit items-center gap-2
                    transition-colors duration-300
                    hover:text-white
                  "
                >
                  <span>Instagram</span>

                  <span
                    className="
                      opacity-0 transition-all duration-300
                      group-hover:translate-x-1
                      group-hover:opacity-100
                    "
                  >
                    ↗
                  </span>
                </a>

              </nav>

            </div>

          </div>

          <div
            className="
              mt-16 flex flex-col gap-4
              border-t border-white/[0.09]
              pt-6
              sm:mt-20
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >

            <p
              className="
                text-[10px] uppercase
                tracking-[0.18em]
                text-white/25
              "
            >
              © {new Date().getFullYear()} Coastal Kits.
              All rights reserved.
            </p>

            <p
              className="
                text-[10px] uppercase
                tracking-[0.18em]
                text-white/20
              "
            >
              Built around the game.
            </p>

          </div>

        </div>
      </footer>

      {/* =====================================================
          OCEAN MODE CSS
      ====================================================== */}

      <style>{`

        /* =====================================================
           OCEAN WORLD
        ===================================================== */

        html.ocean-mode [data-ocean-world] {
          opacity: 1 !important;
        }

        html.ocean-mode [data-ocean-home] {
          background:
            linear-gradient(
              180deg,
              #031c25 0%,
              #052b36 24%,
              #062f3a 48%,
              #042630 72%,
              #021a22 100%
            ) !important;

          color: #edfaff !important;
        }


        /* =====================================================
           HOME BANNER SURROUNDING AREA
           
           IMPORTANT:
           This changes ONLY the white area around the banner.
           The actual HomeBanner image is NOT changed.
        ===================================================== */

        html.ocean-mode [data-ocean-banner-wrapper] {
          background:
            radial-gradient(
              circle at 50% 18%,
              rgba(85,220,237,0.10),
              transparent 38%
            ),
            linear-gradient(
              180deg,
              #062b35 0%,
              #07333e 48%,
              #04252e 100%
            ) !important;

          border-color:
            rgba(111,222,241,0.12) !important;
        }

        /*
           HomeBanner's outermost element may have its own
           white background. Remove that background in Ocean
           Mode so our ocean background remains visible.
           
           This does NOT affect the banner image itself.
        */

        html.ocean-mode [data-ocean-banner-wrapper] > * {
          background-color: transparent !important;
        }


        /* =====================================================
           CATEGORY SECTION
        ===================================================== */

        html.ocean-mode [data-ocean-categories] {
          background:
            radial-gradient(
              circle at 15% 15%,
              rgba(69,213,235,0.10),
              transparent 30%
            ),
            radial-gradient(
              circle at 85% 75%,
              rgba(13,151,181,0.08),
              transparent 32%
            ),
            linear-gradient(
              135deg,
              #06242e 0%,
              #07333f 50%,
              #04222b 100%
            ) !important;

          border-color:
            rgba(111,222,241,0.14) !important;
        }


        /* =====================================================
           CATEGORY HEADING
           IMPORTANT: NO BACKGROUND
        ===================================================== */

        html.ocean-mode [data-ocean-category-heading] {
          background: transparent !important;
          color: #effcff !important;
        }

        html.ocean-mode [data-ocean-category-heading-muted] {
          background: transparent !important;
          color: rgba(127,218,235,0.58) !important;
        }

        html.ocean-mode [data-ocean-category-eyebrow] {
          color: rgba(154,220,231,0.64) !important;
        }

        html.ocean-mode [data-ocean-category-line] {
          background: #55dced !important;
          box-shadow:
            0 0 16px rgba(85,220,237,0.35);
        }

        html.ocean-mode [data-ocean-category-description] {
          color: rgba(211,240,245,0.70) !important;
        }

        html.ocean-mode [data-ocean-category-link] {
          color: #e7fafc !important;
          border-color:
            rgba(139,224,238,0.30) !important;
        }

        html.ocean-mode [data-ocean-category-link]:hover {
          border-color:
            rgba(139,224,238,0.75) !important;
        }

        html.ocean-mode [data-ocean-category-footer] {
          color: rgba(139,211,225,0.44) !important;
        }

        html.ocean-mode [data-ocean-category-code] {
          color: rgba(139,211,225,0.30) !important;
        }


        /* =====================================================
           FEATURED PRODUCTS
        ===================================================== */

        html.ocean-mode [data-ocean-featured-wrapper] {
          background:
            linear-gradient(
              180deg,
              #062b35 0%,
              #052630 100%
            ) !important;
        }


        /* =====================================================
           STORY
        ===================================================== */

        html.ocean-mode [data-ocean-story] {
          background:
            radial-gradient(
              circle at 78% 42%,
              rgba(72,211,238,0.12),
              transparent 34%
            ),
            linear-gradient(
              135deg,
              #061f28 0%,
              #062d38 48%,
              #041b23 100%
            ) !important;

          border-color:
            rgba(111,222,241,0.14) !important;
        }

        html.ocean-mode [data-ocean-story-heading] {
          background: transparent !important;
          color: #f3fbfd !important;
        }

        html.ocean-mode [data-ocean-story-heading-muted] {
          background: transparent !important;
          color: rgba(114,215,232,0.58) !important;
        }

        html.ocean-mode [data-ocean-story-eyebrow] {
          color: rgba(154,220,231,0.62) !important;
        }

        html.ocean-mode [data-ocean-story-line] {
          background: #54d8ee !important;
          box-shadow:
            0 0 14px rgba(84,216,238,0.22);
        }

        html.ocean-mode [data-ocean-story-paragraph] {
          color: rgba(218,241,246,0.72) !important;
        }

        html.ocean-mode [data-ocean-story-divider] {
          background:
            rgba(137,222,237,0.18) !important;
        }

        html.ocean-mode [data-ocean-story-link] {
          color: #e8f9fc !important;
          border-color:
            rgba(137,222,237,0.30) !important;
        }

        html.ocean-mode [data-ocean-story-link]:hover {
          color: #ffffff !important;
          border-color:
            rgba(137,222,237,0.72) !important;
        }

        html.ocean-mode [data-ocean-story-footer] {
          border-color:
            rgba(137,222,237,0.13) !important;
        }

        html.ocean-mode [data-ocean-story-footer-text] {
          color:
            rgba(139,210,224,0.48) !important;
        }

        html.ocean-mode [data-ocean-story-code] {
          color:
            rgba(139,210,224,0.35) !important;
        }

        html.ocean-mode [data-ocean-story-glow-main] {
          background-color:
            rgba(76,211,238,0.12) !important;
        }

        html.ocean-mode [data-ocean-story-glow-secondary] {
          background-color:
            rgba(14,165,233,0.08) !important;
        }


        /* =====================================================
           SUNBEAMS
        ===================================================== */

        html.ocean-mode [data-ocean-sunbeam="1"] {
          animation:
            oceanSunbeamOne
            15s
            ease-in-out
            infinite
            alternate;
        }

        html.ocean-mode [data-ocean-sunbeam="2"] {
          animation:
            oceanSunbeamTwo
            18s
            ease-in-out
            infinite
            alternate;
        }

        html.ocean-mode [data-ocean-sunbeam="3"] {
          animation:
            oceanSunbeamThree
            17s
            ease-in-out
            infinite
            alternate;
        }

        @keyframes oceanSunbeamOne {
          from {
            transform:
              translate3d(-10px,0,0)
              rotate(18deg);
            opacity: .7;
          }

          to {
            transform:
              translate3d(45px,25px,0)
              rotate(22deg);
            opacity: 1;
          }
        }

        @keyframes oceanSunbeamTwo {
          from {
            transform:
              translate3d(0,0,0)
              rotate(-8deg);
            opacity: .65;
          }

          to {
            transform:
              translate3d(-35px,35px,0)
              rotate(-4deg);
            opacity: 1;
          }
        }

        @keyframes oceanSunbeamThree {
          from {
            transform:
              translate3d(0,0,0)
              rotate(-20deg);
            opacity: .6;
          }

          to {
            transform:
              translate3d(-40px,25px,0)
              rotate(-16deg);
            opacity: .95;
          }
        }


        /* =====================================================
           CAUSTIC MOVEMENT
        ===================================================== */

        html.ocean-mode [data-ocean-caustic] {
          animation:
            oceanCaustic
            13s
            ease-in-out
            infinite
            alternate;
        }

        @keyframes oceanCaustic {
          from {
            transform:
              translate3d(-3%,0,0)
              rotate(-3deg)
              scale(1);
          }

          to {
            transform:
              translate3d(4%,4%,0)
              rotate(1deg)
              scale(1.06);
          }
        }


        /* =====================================================
           WAVES
        ===================================================== */

        html.ocean-mode [data-ocean-waves] {
          animation:
            oceanWaves
            22s
            ease-in-out
            infinite
            alternate;
        }

        @keyframes oceanWaves {
          from {
            transform:
              translate3d(-1%,0,0);
          }

          to {
            transform:
              translate3d(2%,12px,0);
          }
        }


        /* =====================================================
           BUBBLES
        ===================================================== */

        html.ocean-mode [data-ocean-bubble] {
          animation:
            oceanBubble
            10s
            ease-in-out
            infinite;
        }

        html.ocean-mode [data-ocean-bubble="2"] {
          animation-duration: 14s;
          animation-delay: -4s;
        }

        html.ocean-mode [data-ocean-bubble="3"] {
          animation-duration: 8s;
          animation-delay: -2s;
        }

        html.ocean-mode [data-ocean-bubble="4"] {
          animation-duration: 12s;
          animation-delay: -6s;
        }

        html.ocean-mode [data-ocean-bubble="5"] {
          animation-duration: 15s;
          animation-delay: -3s;
        }

        html.ocean-mode [data-ocean-bubble="6"] {
          animation-duration: 11s;
          animation-delay: -7s;
        }

        @keyframes oceanBubble {
          0% {
            transform:
              translate3d(0,30px,0)
              scale(.8);
            opacity: 0;
          }

          20% {
            opacity: .45;
          }

          70% {
            opacity: .25;
          }

          100% {
            transform:
              translate3d(12px,-90px,0)
              scale(1.1);
            opacity: 0;
          }
        }


        /* =====================================================
           UNDERWATER PLANTS
        ===================================================== */

        html.ocean-mode .ocean-plant {
          position: absolute;
          bottom: 0;

          display: block;

          width: 12px;

          border-radius:
            100% 0 100% 0;

          transform-origin:
            bottom center;

          background:
            linear-gradient(
              90deg,
              rgba(3,56,53,0.98),
              rgba(8,105,91,0.90),
              rgba(11,131,110,0.66),
              rgba(3,61,57,0.98)
            );

          box-shadow:
            0 0 18px
            rgba(35,190,167,0.10);

          opacity: .82;

          animation:
            oceanPlantSway
            6s
            ease-in-out
            infinite
            alternate;
        }


        /* =====================================================
           LEFT KELP
        ===================================================== */

        html.ocean-mode .ocean-plant-1 {
          left: 8px;
          height: 330px;
          width: 15px;
          transform: rotate(-12deg);
          animation-duration: 7s;
        }

        html.ocean-mode .ocean-plant-2 {
          left: 35px;
          height: 250px;
          width: 11px;
          transform: rotate(9deg);
          animation-duration: 5.5s;
          animation-delay: -1s;
        }

        html.ocean-mode .ocean-plant-3 {
          left: 63px;
          height: 365px;
          width: 16px;
          transform: rotate(-5deg);
          animation-duration: 8s;
          animation-delay: -2s;
        }

        html.ocean-mode .ocean-plant-4 {
          left: 91px;
          height: 275px;
          width: 12px;
          transform: rotate(13deg);
          animation-duration: 6.2s;
          animation-delay: -3s;
        }

        html.ocean-mode .ocean-plant-5 {
          left: 120px;
          height: 320px;
          width: 14px;
          transform: rotate(-10deg);
          animation-duration: 7.5s;
          animation-delay: -1.5s;
        }

        html.ocean-mode .ocean-plant-6 {
          left: 150px;
          height: 220px;
          width: 10px;
          transform: rotate(15deg);
          animation-duration: 5.8s;
          animation-delay: -4s;
        }

        html.ocean-mode .ocean-plant-7 {
          left: 176px;
          height: 290px;
          width: 12px;
          transform: rotate(-8deg);
          animation-duration: 7s;
          animation-delay: -2.5s;
        }


        /* =====================================================
           RIGHT KELP
        ===================================================== */

        html.ocean-mode .ocean-plant-8 {
          right: 8px;
          height: 355px;
          width: 16px;
          transform: rotate(12deg);
          animation-duration: 7s;
        }

        html.ocean-mode .ocean-plant-9 {
          right: 37px;
          height: 275px;
          width: 11px;
          transform: rotate(-9deg);
          animation-duration: 5.5s;
          animation-delay: -1s;
        }

        html.ocean-mode .ocean-plant-10 {
          right: 66px;
          height: 375px;
          width: 16px;
          transform: rotate(5deg);
          animation-duration: 8s;
          animation-delay: -2s;
        }

        html.ocean-mode .ocean-plant-11 {
          right: 95px;
          height: 260px;
          width: 11px;
          transform: rotate(-14deg);
          animation-duration: 6.2s;
          animation-delay: -3s;
        }

        html.ocean-mode .ocean-plant-12 {
          right: 124px;
          height: 320px;
          width: 14px;
          transform: rotate(10deg);
          animation-duration: 7.5s;
          animation-delay: -1.5s;
        }

        html.ocean-mode .ocean-plant-13 {
          right: 154px;
          height: 225px;
          width: 10px;
          transform: rotate(-15deg);
          animation-duration: 5.8s;
          animation-delay: -4s;
        }

        html.ocean-mode .ocean-plant-14 {
          right: 181px;
          height: 295px;
          width: 12px;
          transform: rotate(8deg);
          animation-duration: 7s;
          animation-delay: -2.5s;
        }


        /* =====================================================
           SMALL SEA GRASS
        ===================================================== */

        html.ocean-mode .ocean-grass {
          position: absolute;
          bottom: 0;

          display: block;

          width: 7px;

          border-radius:
            100% 0 100% 0;

          transform-origin:
            bottom center;

          background:
            linear-gradient(
              to right,
              rgba(5,83,76,.75),
              rgba(17,142,119,.62),
              rgba(5,72,68,.75)
            );

          opacity: .55;

          animation:
            oceanGrassSway
            5s
            ease-in-out
            infinite
            alternate;
        }

        .ocean-grass-1 {
          left: 15px;
          height: 100px;
          transform: rotate(-18deg);
        }

        .ocean-grass-2 {
          left: 40px;
          height: 125px;
          transform: rotate(8deg);
          animation-delay: -2s;
        }

        .ocean-grass-3 {
          left: 65px;
          height: 90px;
          transform: rotate(16deg);
          animation-delay: -3s;
        }

        .ocean-grass-4 {
          right: 15px;
          height: 110px;
          transform: rotate(17deg);
        }

        .ocean-grass-5 {
          right: 42px;
          height: 135px;
          transform: rotate(-9deg);
          animation-delay: -2s;
        }

        .ocean-grass-6 {
          right: 70px;
          height: 95px;
          transform: rotate(-16deg);
          animation-delay: -3s;
        }


        /* =====================================================
           PLANT MOTION
        ===================================================== */

        @keyframes oceanPlantSway {
          0% {
            margin-left: 0;
            transform:
              rotate(-7deg)
              skewX(-2deg);
          }

          50% {
            margin-left: 3px;
            transform:
              rotate(5deg)
              skewX(2deg);
          }

          100% {
            margin-left: -2px;
            transform:
              rotate(-4deg)
              skewX(-1deg);
          }
        }

        @keyframes oceanGrassSway {
          0% {
            transform:
              rotate(-10deg)
              skewX(-2deg);
          }

          50% {
            transform:
              rotate(8deg)
              skewX(2deg);
          }

          100% {
            transform:
              rotate(-5deg)
              skewX(-1deg);
          }
        }


        /* =====================================================
           FOUNDERS
        ===================================================== */

        html.ocean-mode
          [data-ocean-home] > div > section.border-t.bg-white {
          background:
            linear-gradient(
              180deg,
              #062630 0%,
              #041c24 100%
            ) !important;

          border-color:
            rgba(111,222,241,0.12) !important;
        }


        /* =====================================================
           REDUCED MOTION
        ===================================================== */

        @media (prefers-reduced-motion: reduce) {

          html.ocean-mode [data-ocean-sunbeam],
          html.ocean-mode [data-ocean-caustic],
          html.ocean-mode [data-ocean-waves],
          html.ocean-mode [data-ocean-bubble],
          html.ocean-mode .ocean-plant,
          html.ocean-mode .ocean-grass {
            animation: none !important;
          }
        }


        /* =====================================================
           MOBILE
        ===================================================== */

        @media (max-width: 640px) {

          html.ocean-mode [data-ocean-plant-left] {
            left: -70px;
            transform: scale(.78);
            transform-origin: bottom left;
          }

          html.ocean-mode [data-ocean-plant-right] {
            right: -70px;
            transform: scale(.78);
            transform-origin: bottom right;
          }

          html.ocean-mode [data-ocean-waves] {
            opacity: .12;
          }

          html.ocean-mode [data-ocean-sunbeam] {
            opacity: .65;
          }

          html.ocean-mode .ocean-grass {
            display: none;
          }
        }

      `}</style>
    </main>
  );
}