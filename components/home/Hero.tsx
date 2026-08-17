export default function Hero() {
  return (
    <section
      data-ocean-hero
      className="
        relative
        overflow-hidden
        border-b
        border-black/10
        bg-white
        text-black
      "
    >
      {/* =========================================================
          RESPONSIVE HERO BACKGROUND
          ========================================================= */}

      {/* Mobile background */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          bg-cover
          bg-no-repeat
          bg-[position:70%_bottom]
          md:hidden
        "
        style={{
          backgroundImage:
            "url('/images/hero/coastal-hero-mobile.png')",
        }}
      />

      {/* Desktop background */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          hidden
          bg-cover
          bg-no-repeat
          bg-[position:82%_center]
          md:block
        "
        style={{
          backgroundImage:
            "url('/images/hero/coastal-hero-desktop.png')",
        }}
      />

      {/* =========================================================
          LIGHT MODE READABILITY
          ========================================================= */}

      <div
        aria-hidden="true"
        data-hero-light-overlay
        className="
          pointer-events-none
          absolute
          inset-0
          bg-gradient-to-b
          from-white
          via-white/85
          to-white/20
          md:hidden
        "
      />

      <div
        aria-hidden="true"
        data-hero-light-overlay
        className="
          pointer-events-none
          absolute
          inset-0
          hidden
          bg-gradient-to-r
          from-white
          via-white/90
          via-[45%]
          to-white/10
          md:block
        "
      />

      {/* =========================================================
          OCEAN MODE OVERLAY
          ========================================================= */}

      <div
        aria-hidden="true"
        data-ocean-hero-overlay
        className="
          pointer-events-none
          absolute
          inset-0
        "
      />

      {/* =========================================================
          OCEAN MODE ATMOSPHERE
          ========================================================= */}

      <div
        aria-hidden="true"
        data-ocean-hero-glow
        className="
          pointer-events-none
          absolute
          right-[-180px]
          top-1/2
          h-[700px]
          w-[700px]
          -translate-y-1/2
          rounded-full
        "
      />

      {/* =========================================================
          DECORATIVE CIRCLES
          ========================================================= */}

      <div
        aria-hidden="true"
        data-hero-circle
        className="
          pointer-events-none
          absolute
          right-[-120px]
          top-1/2
          h-[520px]
          w-[520px]
          -translate-y-1/2
          rounded-full
          border
          border-black/[0.04]
        "
      />

      <div
        aria-hidden="true"
        data-hero-circle
        className="
          pointer-events-none
          absolute
          right-[-40px]
          top-1/2
          h-[360px]
          w-[360px]
          -translate-y-1/2
          rounded-full
          border
          border-black/[0.04]
        "
      />

      {/* =========================================================
          HERO CONTENT
          ========================================================= */}

      <div
        data-ocean-hero-content
        className="
          relative
          z-10
          mx-auto
          flex
          min-h-[calc(100vh-112px)]
          w-full
          max-w-[1400px]
          items-center
          px-6
          py-20
          lg:px-10
          lg:py-24
        "
      >
        <div className="w-full">
          {/* Eyebrow */}

          <div className="flex items-center gap-4">
            <span
              data-hero-line
              className="
                h-px
                w-10
                bg-black/20
              "
            />

            <p
              data-hero-eyebrow
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.35em]
                text-black/45
              "
            >
              Coastal Kits
            </p>
          </div>

          {/* Main heading */}

          <h1
            data-hero-heading
            className="
              mt-8
              max-w-[1050px]
              text-[52px]
              font-semibold
              leading-[0.92]
              tracking-[-0.06em]
              sm:text-7xl
              lg:text-[108px]
            "
          >
            Where every
            <br />
            thread has
            <br />

            <span
              data-hero-heading-muted
              className="text-black/25"
            >
              a story.
            </span>
          </h1>

          {/* Description */}

          <p
            data-hero-description
            className="
              mt-9
              max-w-xl
              text-sm
              leading-7
              text-black/55
              sm:text-base
              sm:leading-8
            "
          >
            Jerseys and sportswear for every game,
            every team and every person who carries
            the spirit of sport with them.
          </p>

          {/* Buttons */}

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="/shop"
              data-hero-primary
              className="
                group
                inline-flex
                items-center
                justify-center
                gap-3
                rounded-full
                bg-black
                px-7
                py-3.5
                text-sm
                font-semibold
                text-white
                transition-all
                duration-300
                hover:px-8
              "
            >
              Explore Collection

              <span
                aria-hidden="true"
                className="
                  transition-transform
                  duration-300
                  group-hover:translate-x-1
                "
              >
                →
              </span>
            </a>

            <a
              href="/story"
              data-hero-secondary
              className="
                inline-flex
                items-center
                justify-center
                rounded-full
                border
                border-black/15
                px-7
                py-3.5
                text-sm
                font-semibold
                transition-all
                duration-300
                hover:border-black
                hover:bg-black
                hover:text-white
              "
            >
              Our Story
            </a>
          </div>

          {/* Bottom metadata */}

          <div
            data-hero-metadata
            className="
              mt-16
              flex
              flex-wrap
              items-center
              gap-x-8
              gap-y-3
              border-t
              border-black/10
              pt-5
            "
          >
            <p
              data-hero-meta-item
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.25em]
                text-black/35
              "
            >
              Football
            </p>

            <span
              data-hero-meta-dot
              className="
                h-1
                w-1
                rounded-full
                bg-black/20
              "
            />

            <p
              data-hero-meta-item
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.25em]
                text-black/35
              "
            >
              Cricket
            </p>

            <span
              data-hero-meta-dot
              className="
                h-1
                w-1
                rounded-full
                bg-black/20
              "
            />

            <p
              data-hero-meta-item
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.25em]
                text-black/35
              "
            >
              Basketball
            </p>

            <span
              data-hero-meta-dot
              className="
                h-1
                w-1
                rounded-full
                bg-black/20
              "
            />

            <p
              data-hero-meta-item
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.25em]
                text-black/35
              "
            >
              More Sports
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}