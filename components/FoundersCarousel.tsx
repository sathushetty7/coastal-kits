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

    // Continuous carousel speed
    const speed = 0.22;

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
    <section className="relative overflow-hidden py-8">

      {/* Heading */}

      <div className="relative z-30 mb-6 px-6 text-center">

        <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-black/35">
          The People Behind Coastal Kits
        </p>

        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-black">
          Meet the Founders
        </h2>

        <p className="mt-2 text-sm text-black/45">
          Three minds. One vision.
        </p>

      </div>


      {/* Carousel */}

      <div className="relative mx-auto h-[320px] w-full max-w-[1000px] overflow-hidden">

        {founders.map((founder, index) => {
          const distance = getDistance(index);

          const absoluteDistance = Math.abs(distance);

          const focused = absoluteDistance < 0.12;

          /*
           * Keep the three founders close enough that:
           * - one is clearly focused in the centre
           * - the other two appear faintly at the sides
           */

          const x = distance * 300;

          const opacity = focused
            ? 1
            : Math.max(
                0.015,
                Math.exp(-absoluteDistance * 5)
              );

          const scale = focused ? 1 : 0.9;

          return (
            <article
              key={founder.id}
              className="absolute left-1/2 top-0 w-[220px] text-center"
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

                willChange: "transform, opacity",
              }}
            >

              {/* Photo */}

              <div className="h-[220px] w-[220px] overflow-hidden rounded-[18px] bg-black/[0.04]">

                {founder.image_url ? (
                  <img
                    src={founder.image_url}
                    alt={founder.name}
                    draggable={false}
                    className="h-full w-full select-none object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-black/30">
                    No photo
                  </div>
                )}

              </div>


              {/* Founder information */}

              <div className="pt-3">

                <h3 className="text-base font-semibold tracking-tight text-black">
                  {founder.name}
                </h3>

                <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.2em] text-black/35">
                  {founder.role}
                </p>

                {founder.bio && (
                  <p className="mx-auto mt-1.5 max-w-[215px] text-[9px] leading-[1.45] text-black/45">
                    {founder.bio}
                  </p>
                )}

              </div>

            </article>
          );
        })}


        {/* Left feather */}

        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[230px]"
          style={{
            background:
              "linear-gradient(to right, #f7f7f5 0%, rgba(247,247,245,0.92) 35%, rgba(247,247,245,0) 100%)",
          }}
        />


        {/* Right feather */}

        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[230px]"
          style={{
            background:
              "linear-gradient(to left, #f7f7f5 0%, rgba(247,247,245,0.92) 35%, rgba(247,247,245,0) 100%)",
          }}
        />

      </div>

    </section>
  );
}