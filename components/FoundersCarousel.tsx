"use client";

import { useEffect, useState } from "react";

type Founder = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  image_url: string | null;
};

type FoundersCarouselProps = {
  founders: Founder[];
};

export default function FoundersCarousel({
  founders,
}: FoundersCarouselProps) {
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (founders.length <= 1) {
      return;
    }

    let frame = 0;
    let lastTime = performance.now();

    const speed = 0.12;

    const animate = (time: number) => {
      const delta = (time - lastTime) / 1000;

      lastTime = time;

      setPosition((current) => {
        const next = current + delta * speed;

        return next >= founders.length
          ? next - founders.length
          : next;
      });

      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [founders.length]);

  if (!founders.length) {
    return null;
  }

  const getDistance = (index: number) => {
    const count = founders.length;

    let distance = index - position;

    while (distance > count / 2) {
      distance -= count;
    }

    while (distance < -count / 2) {
      distance += count;
    }

    return distance;
  };

  return (
    <>
      <section
        data-ocean-founders
        className="
          relative overflow-hidden
          bg-[#f7f7f5]
          py-8
          transition-colors duration-500
        "
      >
        {/* =====================================================
            HEADING
        ====================================================== */}

        <div
          data-ocean-founders-heading
          className="
            relative z-30 mb-6 px-6 text-center
            bg-transparent
          "
        >
          <p
            data-ocean-founders-eyebrow
            className="
              bg-transparent
              text-[9px] font-semibold uppercase
              tracking-[0.3em] text-black/35
            "
          >
            The People Behind Coastal Kits
          </p>

          <h2
            data-ocean-founders-title
            className="
              mt-2
              bg-transparent
              text-3xl font-semibold
              tracking-tight text-black
            "
          >
            Meet the Founders
          </h2>

          <p
            data-ocean-founders-subtitle
            className="
              mt-2
              bg-transparent
              text-sm text-black/45
            "
          >
            Three minds. One vision.
          </p>
        </div>

        {/* =====================================================
            CAROUSEL
        ====================================================== */}

        <div
          data-ocean-founders-carousel
          className="
            relative mx-auto h-[320px]
            w-full max-w-[1000px]
            overflow-hidden
          "
        >
          {founders.map((founder, index) => {
            const distance = getDistance(index);

            const absoluteDistance =
              Math.abs(distance);

            const focused =
              absoluteDistance < 0.12;

            const x = distance * 300;

            const opacity = focused
              ? 1
              : Math.max(
                  0.015,
                  Math.exp(
                    -absoluteDistance * 5,
                  ),
                );

            const scale = focused ? 1 : 0.9;

            return (
              <article
                key={founder.id}
                data-ocean-founder-card
                className="
                  absolute left-1/2 top-0
                  w-[220px] text-center
                  bg-transparent
                "
                style={{
                  transform:
                    "translateX(calc(-50% + " +
                    x +
                    "px)) scale(" +
                    scale +
                    ")",

                  opacity,

                  zIndex: focused ? 10 : 2,

                  transition:
                    "transform 80ms linear, opacity 80ms linear",

                  pointerEvents: "none",

                  willChange:
                    "transform, opacity",
                }}
              >
                {/* =================================================
                    PHOTO
                ================================================== */}

                <div
                  data-ocean-founder-image
                  className="
                    h-[220px] w-[220px]
                    overflow-hidden rounded-[18px]
                    bg-black/[0.04]
                  "
                >
                  {founder.image_url ? (
                    <img
                      src={founder.image_url}
                      alt={founder.name}
                      draggable={false}
                      className="
                        h-full w-full
                        select-none object-cover
                      "
                    />
                  ) : (
                    <div
                      data-ocean-founder-no-photo
                      className="
                        flex h-full w-full
                        items-center justify-center
                        bg-transparent
                        text-xs text-black/30
                      "
                    >
                      No photo
                    </div>
                  )}
                </div>

                {/* =================================================
                    FOUNDER INFORMATION
                ================================================== */}

                <div className="bg-transparent pt-3">
                  <h3
                    data-ocean-founder-name
                    className="
                      bg-transparent
                      text-base font-semibold
                      tracking-tight text-black
                    "
                  >
                    {founder.name}
                  </h3>

                  <p
                    data-ocean-founder-role
                    className="
                      mt-1
                      bg-transparent
                      text-[8px] font-semibold
                      uppercase tracking-[0.2em]
                      text-black/35
                    "
                  >
                    {founder.role}
                  </p>

                  {founder.bio && (
                    <p
                      data-ocean-founder-bio
                      className="
                        mx-auto mt-1.5
                        max-w-[215px]
                        bg-transparent
                        text-[9px] leading-[1.45]
                        text-black/45
                      "
                    >
                      {founder.bio}
                    </p>
                  )}
                </div>
              </article>
            );
          })}

          {/* =====================================================
              LEFT FEATHER
          ====================================================== */}

          <div
            aria-hidden="true"
            data-ocean-founders-left-feather
            className="
              pointer-events-none absolute
              inset-y-0 left-0 z-20
              w-[230px]
            "
            style={{
              background:
                "linear-gradient(to right, #f7f7f5 0%, rgba(247,247,245,0.92) 35%, rgba(247,247,245,0) 100%)",
            }}
          />

          {/* =====================================================
              RIGHT FEATHER
          ====================================================== */}

          <div
            aria-hidden="true"
            data-ocean-founders-right-feather
            className="
              pointer-events-none absolute
              inset-y-0 right-0 z-20
              w-[230px]
            "
            style={{
              background:
                "linear-gradient(to left, #f7f7f5 0%, rgba(247,247,245,0.92) 35%, rgba(247,247,245,0) 100%)",
            }}
          />
        </div>
      </section>

      {/* =======================================================
          OCEAN MODE
      ======================================================= */}

      <style>{`
        /*
         * =====================================================
         * FOUNDERS — OCEAN MODE
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-founders] {
          background:
            radial-gradient(
              circle at 50% 35%,
              rgba(33, 129, 151, 0.12),
              transparent 42%
            ),
            linear-gradient(
              135deg,
              #061f28 0%,
              #062a35 50%,
              #041b23 100%
            ) !important;

          border-color:
            rgba(111, 222, 241, 0.12) !important;
        }


        /*
         * =====================================================
         * HEADING
         *
         * IMPORTANT:
         * No background.
         * No border.
         * No border-radius.
         * No box-shadow.
         *
         * The heading keeps the exact same structure as
         * Coast Mode.
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-founders-heading] {
          background: transparent !important;
          border: 0 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
        }

        html.ocean-mode
          [data-ocean-founders-eyebrow] {
          background: transparent !important;
          color:
            rgba(135, 211, 224, 0.50) !important;
        }

        html.ocean-mode
          [data-ocean-founders-title] {
          background: transparent !important;
          color: #effcff !important;
          border: 0 !important;
          box-shadow: none !important;
        }

        html.ocean-mode
          [data-ocean-founders-subtitle] {
          background: transparent !important;
          color:
            rgba(170, 220, 229, 0.58) !important;
        }


        /*
         * =====================================================
         * FOUNDER TEXT
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-founder-card] {
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;

          text-shadow:
            0 1px 18px rgba(0, 0, 0, 0.18);
        }

        html.ocean-mode
          [data-ocean-founder-name] {
          background: transparent !important;
          color: #e9fafd !important;
        }

        html.ocean-mode
          [data-ocean-founder-role] {
          background: transparent !important;
          color:
            rgba(119, 204, 219, 0.55) !important;
        }

        html.ocean-mode
          [data-ocean-founder-bio] {
          background: transparent !important;
          color:
            rgba(190, 225, 232, 0.58) !important;
        }

        html.ocean-mode
          [data-ocean-founder-no-photo] {
          background: transparent !important;
          color:
            rgba(190, 225, 232, 0.40) !important;
        }


        /*
         * =====================================================
         * IMAGE BACKGROUND
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-founder-image] {
          background:
            rgba(255, 255, 255, 0.04) !important;

          border: 0 !important;
          box-shadow: none !important;
        }


        /*
         * =====================================================
         * LEFT FEATHER
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-founders-left-feather] {
          background:
            linear-gradient(
              to right,
              #061f28 0%,
              rgba(6, 31, 40, 0.94) 35%,
              rgba(6, 31, 40, 0) 100%
            ) !important;
        }


        /*
         * =====================================================
         * RIGHT FEATHER
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-founders-right-feather] {
          background:
            linear-gradient(
              to left,
              #061f28 0%,
              rgba(6, 31, 40, 0.94) 35%,
              rgba(6, 31, 40, 0) 100%
            ) !important;
        }
      `}</style>
    </>
  );
}