"use client";

import { useEffect, useState } from "react";

export default function StoryPage() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setMouse({
        x: event.clientX / window.innerWidth - 0.5,
        y: event.clientY / window.innerHeight - 0.5,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-black">

      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative min-h-[calc(100vh-92px)] overflow-hidden border-b border-black/10 bg-[#f7f7f5]">

        {/* Background atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute right-[-18%] top-[8%] h-[650px] w-[650px] rounded-full border border-[#0797a7]/10" />

          <div className="absolute right-[-12%] top-[15%] h-[520px] w-[520px] rounded-full border border-[#0797a7]/10" />

          <div className="absolute right-[-6%] top-[22%] h-[390px] w-[390px] rounded-full border border-[#0797a7]/10" />

          <div className="absolute bottom-[-25%] left-[-10%] h-[500px] w-[700px] rounded-full bg-[#dff1ef] blur-3xl" />
        </div>

        {/* Header label */}
        <div className="relative z-20 mx-auto flex max-w-[1500px] items-center justify-between px-6 pt-8 sm:px-8 lg:px-12 lg:pt-10">

          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#0797a7]" />

            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-black/40 sm:text-xs">
              The Coastal Kits Philosophy
            </p>
          </div>

          <p className="hidden text-[10px] uppercase tracking-[0.3em] text-black/25 sm:block">
            CK / 001
          </p>
        </div>

        {/* Hero content */}
        <div className="relative z-10 mx-auto grid max-w-[1500px] items-center gap-12 px-6 py-14 sm:px-8 lg:min-h-[calc(100vh-160px)] lg:grid-cols-12 lg:gap-8 lg:px-12 lg:py-20">

          {/* =====================================================
              LEFT — TYPOGRAPHY
          ===================================================== */}
          <div className="relative z-20 lg:col-span-6">

            <h1 className="max-w-[760px] text-[clamp(4rem,8vw,8.5rem)] font-semibold leading-[0.82] tracking-[-0.075em]">

              More than
              <br />

              a jersey.

              <br />

              <span className="text-black/[0.16]">
                Your story.
              </span>

            </h1>

            <div className="mt-10 max-w-[530px] border-l border-black/15 pl-6 lg:ml-[12%] lg:mt-14">

              <p className="text-base leading-8 text-black/55 sm:text-lg">
                Coastal Kits was created for people who believe a jersey is
                more than something you wear.
              </p>

              <p className="mt-5 text-base leading-8 text-black/55 sm:text-lg">
                It represents the teams you support, the moments you remember,
                and the stories you carry with you.
              </p>

              <a
                href="#journey"
                className="group mt-8 inline-flex items-center gap-3 text-sm font-semibold"
              >
                <span className="border-b border-black pb-1">
                  Discover the story
                </span>

                <span className="transition-transform duration-300 group-hover:translate-x-2">
                  →
                </span>
              </a>

            </div>
          </div>


          {/* =====================================================
              RIGHT — FLOATING COASTAL JERSEY
          ===================================================== */}
          <div className="relative flex min-h-[500px] items-center justify-center lg:col-span-6 lg:min-h-[700px]">

            {/* =====================================================
                OUTER COASTAL RING
            ===================================================== */}
            <div
              aria-hidden="true"
              className="absolute h-[380px] w-[380px] rounded-full border border-[#0797a7]/10 transition-transform duration-700 ease-out sm:h-[500px] sm:w-[500px] lg:h-[620px] lg:w-[620px]"
              style={{
                transform: `translate(
                  ${mouse.x * 20}px,
                  ${mouse.y * 20}px
                )`,
              }}
            />

            {/* =====================================================
                INNER COASTAL RING
            ===================================================== */}
            <div
              aria-hidden="true"
              className="absolute h-[300px] w-[300px] rounded-full border border-[#0797a7]/10 transition-transform duration-700 ease-out sm:h-[400px] sm:w-[400px] lg:h-[500px] lg:w-[500px]"
              style={{
                transform: `translate(
                  ${mouse.x * -15}px,
                  ${mouse.y * -15}px
                )`,
              }}
            />

            {/* =====================================================
                SOFT GLOW
            ===================================================== */}
            <div
              aria-hidden="true"
              className="absolute h-[350px] w-[350px] rounded-full bg-[#cfecea] opacity-70 blur-3xl transition-transform duration-700 sm:h-[500px] sm:w-[500px]"
              style={{
                transform: `translate(
                  ${mouse.x * 30}px,
                  ${mouse.y * 30}px
                )`,
              }}
            />

            {/* =====================================================
                FLOATING JERSEY
            ===================================================== */}
            <div
              className="relative z-10 flex w-[82%] max-w-[560px] items-center justify-center transition-transform duration-700 ease-out"
              style={{
                transform: `
                  perspective(1400px)
                  rotateY(${mouse.x * 5}deg)
                  rotateX(${mouse.y * -4}deg)
                  translate(
                    ${mouse.x * 14}px,
                    ${mouse.y * 14}px
                  )
                `,
              }}
            >

              <img
                src="/images/story/coastal-jersey-cutout.png"
                alt="Coastal Kits jersey"
                className="
                  block
                  h-auto
                  w-full
                  object-contain
                  drop-shadow-[0_30px_30px_rgba(0,0,0,0.16)]
                  transition-all
                  duration-700
                  ease-out
                  hover:scale-[1.04]
                  hover:drop-shadow-[0_42px_42px_rgba(0,0,0,0.20)]
                "
              />

            </div>

            {/* =====================================================
                FLOATING VERTICAL TEXT
            ===================================================== */}
            <div
              className="absolute right-0 top-1/2 hidden -translate-y-1/2 lg:block"
              style={{
                transform: `translateY(-50%) translateX(${
                  mouse.x * -10
                }px) rotate(90deg)`,
              }}
            >
              <p className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.45em] text-black/25">
                Where every thread has a story
              </p>
            </div>

          </div>
        </div>

        {/* Bottom bar */}
        <div className="relative z-20 mx-auto flex max-w-[1500px] items-center justify-between border-t border-black/10 px-6 py-5 sm:px-8 lg:px-12">

          <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-black/30">
            Where every thread has a story.
          </p>

          <div className="flex items-center gap-3 text-[9px] uppercase tracking-[0.25em] text-black/25">
            <span>Scroll</span>
            <span className="h-7 w-px bg-black/15" />
            <span>↓</span>
          </div>

        </div>
      </section>


      {/* =========================================================
          FROM THE COAST TO THE FIELD
      ========================================================= */}
      <section
        id="journey"
        className="relative overflow-hidden bg-[#edf5f4] py-28 sm:py-36 lg:py-48"
      >

        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[650px] w-[1000px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-[#0797a7]/10"
        />

        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-[#0797a7]/10"
        />

        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[350px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-[#0797a7]/10"
        />

        <div className="relative mx-auto max-w-[1400px] px-6 text-center sm:px-8 lg:px-12">

          <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#078d9d]">
            The journey
          </p>

          <h2 className="mt-8 text-[clamp(3.5rem,8vw,9rem)] font-semibold leading-[0.8] tracking-[-0.075em]">

            FROM THE COAST

            <br />

            <span className="text-black/[0.13]">
              TO THE FIELD.
            </span>

          </h2>

          <p className="mx-auto mt-12 max-w-[520px] text-sm leading-7 text-black/50 sm:text-base sm:leading-8">
            Inspired by the movement of the coast and the energy of sport,
            Coastal Kits exists somewhere between the two.
          </p>

          <div className="mx-auto mt-14 flex max-w-[700px] items-center gap-4">

            <div className="h-px flex-1 bg-black/10" />

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-black/10">
              →
            </div>

            <div className="h-px flex-1 bg-black/10" />

          </div>

        </div>
      </section>


      {/* =========================================================
          THE MEMORY SECTION
      ========================================================= */}
      <section className="border-b border-black/10 bg-white">

        <div className="mx-auto max-w-[1500px] px-6 py-28 sm:px-8 lg:px-12 lg:py-40">

          <div className="grid gap-16 lg:grid-cols-12 lg:gap-8">

            {/* Left */}
            <div className="lg:col-span-5">

              <div className="lg:sticky lg:top-24">

                <div className="flex items-center gap-3">

                  <span className="h-px w-8 bg-[#0797a7]" />

                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-black/35 sm:text-xs">
                    The memories
                  </p>

                </div>

                <h2 className="mt-7 text-[clamp(3.5rem,6vw,6.5rem)] font-semibold leading-[0.84] tracking-[-0.065em]">

                  Some jerseys

                  <br />

                  never

                  <br />

                  <span className="text-black/15">
                    leave you.
                  </span>

                </h2>

                <p className="mt-8 max-w-[380px] text-sm leading-7 text-black/50 sm:text-base sm:leading-8">
                  Because sometimes a jersey isn&apos;t something you wear.
                  It&apos;s something you remember.
                </p>

              </div>
            </div>


            {/* Right */}
            <div className="lg:col-span-6 lg:col-start-7">

              <div className="space-y-6">

                {/* Memory 01 */}
                <article className="group border-t border-black/10 pt-6">

                  <div className="flex items-start justify-between gap-8">

                    <div>

                      <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-black/30">
                        01 / The first match
                      </p>

                      <h3 className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                        The beginning
                        <br />
                        of something.
                      </h3>

                      <p className="mt-5 max-w-md text-sm leading-7 text-black/45">
                        The first time you stepped onto the field wearing
                        something that felt like it belonged to you.
                      </p>

                    </div>

                    <span className="text-black/20 transition-transform duration-300 group-hover:translate-x-2">
                      →
                    </span>

                  </div>

                  <div className="mt-8 h-px origin-left scale-x-0 bg-black transition-transform duration-500 group-hover:scale-x-100" />

                </article>


                {/* Memory 02 */}
                <article className="group border-t border-black/10 pt-6">

                  <div className="flex items-start justify-between gap-8">

                    <div>

                      <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-black/30">
                        02 / The last-minute winner
                      </p>

                      <h3 className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                        Ninety minutes.
                        <br />
                        One moment.
                      </h3>

                      <p className="mt-5 max-w-md text-sm leading-7 text-black/45">
                        The goal nobody expected. The celebration everyone
                        remembers. The jersey that was there for it.
                      </p>

                    </div>

                    <span className="text-black/20 transition-transform duration-300 group-hover:translate-x-2">
                      →
                    </span>

                  </div>

                  <div className="mt-8 h-px origin-left scale-x-0 bg-black transition-transform duration-500 group-hover:scale-x-100" />

                </article>


                {/* Memory 03 */}
                <article className="group border-t border-black/10 pt-6">

                  <div className="flex items-start justify-between gap-8">

                    <div>

                      <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-black/30">
                        03 / The team you grew up with
                      </p>

                      <h3 className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                        Some teams
                        <br />
                        become part of you.
                      </h3>

                      <p className="mt-5 max-w-md text-sm leading-7 text-black/45">
                        Years pass. Players change. But some colours never
                        stop meaning something.
                      </p>

                    </div>

                    <span className="text-black/20 transition-transform duration-300 group-hover:translate-x-2">
                      →
                    </span>

                  </div>

                  <div className="mt-8 h-px origin-left scale-x-0 bg-black transition-transform duration-500 group-hover:scale-x-100" />

                </article>

              </div>
            </div>
          </div>
        </div>
      </section>


      {/* =========================================================
          PHILOSOPHY
      ========================================================= */}
      <section className="bg-black text-white">

        <div className="mx-auto max-w-[1500px] px-6 py-28 sm:px-8 lg:px-12 lg:py-40">

          <div className="grid lg:grid-cols-12 lg:gap-8">

            <div className="lg:col-span-9">

              <div className="flex items-center gap-3">

                <span className="h-px w-8 bg-[#0797a7]" />

                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/35 sm:text-xs">
                  Our Philosophy
                </p>

              </div>

              <h2 className="mt-7 max-w-5xl text-[clamp(3.5rem,7vw,7.5rem)] font-semibold leading-[0.84] tracking-[-0.065em]">

                Every thread

                <br />

                should

                <span className="text-white/20">
                  {" "}mean something.
                </span>

              </h2>

              <p className="mt-10 max-w-2xl text-base leading-8 text-white/45 sm:text-lg sm:leading-9">
                We believe sportswear should feel personal. That&apos;s why
                Coastal Kits focuses on creating jerseys that look sharp,
                feel comfortable and represent the passion behind the game.
              </p>

            </div>
          </div>


          {/* Philosophy cards */}
          <div className="mt-20 border-y border-white/10">

            <div className="grid sm:grid-cols-3">

              {/* 01 */}
              <div className="group border-b border-white/10 px-1 py-10 sm:border-b-0 sm:border-r sm:px-8 lg:px-10 lg:py-12">

                <div className="flex items-start justify-between">

                  <p className="text-4xl font-semibold tracking-[-0.05em] text-white/90 transition-transform duration-300 group-hover:-translate-y-1">
                    01
                  </p>

                  <span className="mt-2 h-2 w-2 rounded-full bg-[#0797a7]" />

                </div>

                <h3 className="mt-16 text-xl font-semibold">
                  Passion
                </h3>

                <p className="mt-4 max-w-xs text-sm leading-7 text-white/35">
                  Inspired by the energy, emotion and passion that make sport
                  unforgettable.
                </p>

              </div>


              {/* 02 */}
              <div className="group border-b border-white/10 px-1 py-10 sm:border-b-0 sm:border-r sm:px-8 lg:px-10 lg:py-12">

                <div className="flex items-start justify-between">

                  <p className="text-4xl font-semibold tracking-[-0.05em] text-white/90 transition-transform duration-300 group-hover:-translate-y-1">
                    02
                  </p>

                  <span className="mt-2 h-2 w-2 rounded-full bg-[#0797a7]" />

                </div>

                <h3 className="mt-16 text-xl font-semibold">
                  Identity
                </h3>

                <p className="mt-4 max-w-xs text-sm leading-7 text-white/35">
                  A jersey isn&apos;t just clothing. It becomes part of who
                  you are and what you represent.
                </p>

              </div>


              {/* 03 */}
              <div className="group px-1 py-10 sm:px-8 lg:px-10 lg:py-12">

                <div className="flex items-start justify-between">

                  <p className="text-4xl font-semibold tracking-[-0.05em] text-white/90 transition-transform duration-300 group-hover:-translate-y-1">
                    03
                  </p>

                  <span className="mt-2 h-2 w-2 rounded-full bg-[#0797a7]" />

                </div>

                <h3 className="mt-16 text-xl font-semibold">
                  Stories
                </h3>

                <p className="mt-4 max-w-xs text-sm leading-7 text-white/35">
                  Every match, every celebration and every memory leaves
                  something behind.
                </p>

              </div>

            </div>
          </div>
        </div>
      </section>


      {/* =========================================================
          BIG TAGLINE
      ========================================================= */}
      <section className="border-b border-black/10 bg-white">

        <div className="mx-auto max-w-[1500px] px-6 py-28 sm:px-8 lg:px-12 lg:py-44">

          <div className="mx-auto max-w-7xl text-center">

            <div className="flex items-center justify-center gap-4">

              <span className="h-px w-8 bg-black/15 sm:w-12" />

              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/30 sm:text-xs">
                Coastal Kits
              </p>

              <span className="h-px w-8 bg-black/15 sm:w-12" />

            </div>

            <h2 className="mt-8 text-[clamp(3rem,7vw,7rem)] font-semibold leading-[0.86] tracking-[-0.07em]">

              Where every thread

              <br />

              <span className="text-[#0797a7]">
                has a story.
              </span>

            </h2>

          </div>
        </div>
      </section>


      {/* =========================================================
          CTA
      ========================================================= */}
      <section className="bg-[#f7f7f5]">

        <div className="mx-auto max-w-[1500px] px-6 py-20 sm:px-8 lg:px-12 lg:py-28">

          <div className="flex flex-col gap-10 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <div className="flex items-center gap-3">

                <span className="h-px w-8 bg-[#0797a7]" />

                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-black/35 sm:text-xs">
                  Find yours
                </p>

              </div>

              <h2 className="mt-5 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
                Find your game.
              </h2>

            </div>


            <a
              href="/shop"
              className="group inline-flex min-h-12 w-fit items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#0797a7] hover:px-8 focus:outline-none focus:ring-2 focus:ring-[#0797a7] focus:ring-offset-2 active:scale-[0.98]"
            >
              Shop Coastal Kits

              <span className="ml-3 transition-transform duration-300 group-hover:translate-x-2">
                →
              </span>
            </a>

          </div>
        </div>
      </section>


      {/* =========================================================
          FOOTER
      ========================================================= */}
      <footer className="bg-black text-white">

        <div className="mx-auto max-w-[1500px] px-6 py-10 sm:px-8 lg:px-12">

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

            <p className="text-sm font-bold tracking-[0.18em]">
              COASTAL
              <span className="ml-[0.18em] text-[#0797a7]">
                KITS
              </span>
            </p>

            <p className="text-xs tracking-wide text-white/25">
              Where every thread has a story.
            </p>

          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/20 sm:flex-row sm:items-center sm:justify-between">

            <p>
              © {new Date().getFullYear()} Coastal Kits. All rights reserved.
            </p>

            <p className="uppercase tracking-[0.18em]">
              Premium sportswear
            </p>

          </div>
        </div>
      </footer>

    </main>
  );
}