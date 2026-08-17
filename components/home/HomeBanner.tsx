"use client";

import { useEffect, useState } from "react";

type Banner = {
  id: string;
  title: string | null;
  image_url: string;
  link_url: string | null;
};

export default function HomeBanner({
  banners,
}: {
  banners: Banner[];
}) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) {
      return;
    }

    const interval = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, [banners.length]);

  if (banners.length === 0) {
    return null;
  }

  const banner = banners[current];

  const bannerContent = (
    <div
      className="
        home-banner-card
        group
        relative
        overflow-hidden
        rounded-[24px]
        border
        border-black/[0.08]
        bg-black
        shadow-[0_20px_60px_rgba(0,0,0,0.12)]
      "
    >
      {/* =====================================================
          IMAGE
      ====================================================== */}

      <div
        className="
          home-banner-image-wrap
          relative
          aspect-[16/6]
          overflow-hidden
          sm:aspect-[16/5.5]
        "
      >
        <img
          key={banner.id}
          src={banner.image_url}
          alt={banner.title || "Coastal Kits"}
          className="
            home-banner-image
            h-full
            w-full
            object-cover
            transition-transform
            duration-1000
            ease-out
            group-hover:scale-[1.025]
          "
        />

        {/* =================================================
            CINEMATIC GRADIENT
        ================================================== */}

        <div
          aria-hidden="true"
          className="
            home-banner-gradient
            pointer-events-none
            absolute
            inset-0
            bg-gradient-to-r
            from-black/45
            via-black/10
            to-transparent
          "
        />

        {/* =================================================
            BOTTOM GRADIENT
        ================================================== */}

        <div
          aria-hidden="true"
          className="
            home-banner-bottom-gradient
            pointer-events-none
            absolute
            inset-x-0
            bottom-0
            h-1/2
            bg-gradient-to-t
            from-black/55
            to-transparent
          "
        />

        {/* =================================================
            PREMIUM LIGHT SWEEP
        ================================================== */}

        <div
          aria-hidden="true"
          className="
            home-banner-sweep
            pointer-events-none
            absolute
            inset-y-0
            -left-[60%]
            w-[35%]
            skew-x-[-20deg]
            bg-gradient-to-r
            from-transparent
            via-white/[0.16]
            to-transparent
            transition-all
            duration-[1200ms]
            ease-out
            group-hover:left-[125%]
          "
        />

        {/* =================================================
            BANNER CONTENT
        ================================================== */}

        {banner.title && (
          <div
            className="
              absolute
              bottom-0
              left-0
              z-10
              max-w-xl
              p-6
              sm:p-8
              lg:p-10
            "
          >
            <p
              className="
                home-banner-eyebrow
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.3em]
              "
            >
              Coastal Kits
            </p>

            <h2
              className="
                home-banner-title
                mt-2
                text-2xl
                font-semibold
                tracking-[-0.04em]
                sm:text-3xl
                lg:text-4xl
              "
            >
              {banner.title}
            </h2>

            {banner.link_url && (
              <div
                className="
                  home-banner-explore
                  mt-5
                  inline-flex
                  items-center
                  gap-2
                  border-b
                  border-white/40
                  pb-1.5
                  text-xs
                  font-semibold
                  text-white
                  transition-colors
                  duration-300
                  group-hover:border-white
                "
              >
                Explore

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
              </div>
            )}
          </div>
        )}

        {/* =================================================
            SLIDE INDICATORS
        ================================================== */}

        {banners.length > 1 && (
          <div
            className="
              absolute
              bottom-6
              right-6
              z-20
              flex
              items-center
              gap-2
              sm:bottom-8
              sm:right-8
            "
          >
            {banners.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show banner ${index + 1}`}
                aria-current={
                  index === current
                    ? "true"
                    : undefined
                }
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setCurrent(index);
                }}
                className={`
                  h-1
                  rounded-full
                  transition-all
                  duration-500
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-white
                  focus-visible:ring-offset-2
                  focus-visible:ring-offset-black
                  ${
                    index === current
                      ? "w-8 bg-white"
                      : "w-2 bg-white/40 hover:bg-white/70"
                  }
                `}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section
      data-home-banner
      className="
        home-banner-section
        border-t
        border-black/[0.08]
        bg-[#f6f6f3]
      "
    >
      <div
        className="
          mx-auto
          max-w-[1440px]
          px-5
          py-8
          sm:px-8
          sm:py-10
          lg:px-10
          lg:py-12
        "
      >
        {/* ===================================================
            SECTION LABEL
        ==================================================== */}

        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              data-home-banner-label-line
              className="
                h-px
                w-7
                bg-[#1463FF]
              "
            />

            <p
              data-home-banner-label
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.28em]
              "
            >
              Featured
            </p>
          </div>

          {banners.length > 1 && (
            <span
              data-home-banner-counter
              className="
                font-mono
                text-[9px]
                tracking-[0.18em]
              "
            >
              {String(current + 1).padStart(2, "0")} /{" "}
              {String(banners.length).padStart(2, "0")}
            </span>
          )}
        </div>

        {/* ===================================================
            CLICKABLE BANNER
        ==================================================== */}

        {banner.link_url ? (
          <a
            href={banner.link_url}
            target={
              banner.link_url.startsWith("http")
                ? "_blank"
                : undefined
            }
            rel={
              banner.link_url.startsWith("http")
                ? "noopener noreferrer"
                : undefined
            }
            className="block"
          >
            {bannerContent}
          </a>
        ) : (
          bannerContent
        )}
      </div>
    </section>
  );
}