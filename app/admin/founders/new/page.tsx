import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createFounder } from "../actions";

export default async function NewFounderPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/account/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  const { count } = await supabase
    .from("founders")
    .select("id", {
      count: "exact",
      head: true,
    });

  const founderCount = count ?? 0;

  if (founderCount >= 3) {
    redirect("/admin/founders");
  }

  return (
    <main className="min-h-screen bg-[#f6f6f3] text-[#111111]">
      <div className="mx-auto w-full max-w-[1040px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
        {/* Page header */}
        <header className="border-b border-black/10 pb-8 sm:pb-10">
          <Link
            href="/admin/founders"
            className="group inline-flex items-center gap-2 text-sm font-medium text-black/50 transition-colors duration-200 hover:text-black"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>
            <span>Founders</span>
          </Link>

          <div className="mt-8 max-w-2xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[11px]">
              Coastal Kits
            </p>

            <h1 className="mt-3 text-[2.5rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-5xl lg:text-[3.5rem]">
              Add Founder
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-black/50 sm:text-[15px]">
              Create a founder profile that will appear across the Coastal
              Kits experience.
            </p>
          </div>
        </header>

        <form
          action={createFounder}
          className="mt-8 space-y-5 sm:mt-10 sm:space-y-6"
        >
          {/* Photo section */}
          <section className="overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.035)]">
            <div className="border-b border-black/[0.07] px-5 py-5 sm:px-7 sm:py-6">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                    Profile media
                  </p>

                  <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.02em] sm:text-xl">
                    Founder photo
                  </h2>

                  <p className="mt-1 text-sm leading-5 text-black/45">
                    Use a clear, high-quality portrait for the storefront.
                  </p>
                </div>

                <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.035] sm:flex">
                  <span className="text-sm text-black/45">01</span>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <label
                htmlFor="image"
                className="block text-sm font-semibold tracking-[-0.01em]"
              >
                Photo <span className="text-black/35">*</span>
              </label>

              <label
                htmlFor="image"
                className="group mt-3 flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-[20px] border border-dashed border-black/15 bg-[#fafaf8] px-6 text-center transition-colors duration-200 hover:border-black/30 hover:bg-black/[0.02]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.045] text-lg text-black/55 transition-transform duration-200 group-hover:scale-105">
                  ↑
                </span>

                <span className="mt-4 text-sm font-semibold text-black/75">
                  Choose founder photo
                </span>

                <span className="mt-1.5 text-xs leading-5 text-black/40">
                  JPG, PNG, WebP or AVIF · Maximum 5 MB
                </span>

                <input
                  id="image"
                  name="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  required
                  className="sr-only"
                />
              </label>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-black/[0.025] px-4 py-3.5">
                <span className="mt-0.5 text-xs text-black/35">ⓘ</span>

                <p className="text-xs leading-5 text-black/40">
                  Choose an image with clear lighting and enough resolution
                  for the founder profile.
                </p>
              </div>
            </div>
          </section>

          {/* Founder information */}
          <section className="overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.035)]">
            <div className="border-b border-black/[0.07] px-5 py-5 sm:px-7 sm:py-6">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                    Profile details
                  </p>

                  <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.02em] sm:text-xl">
                    Founder information
                  </h2>

                  <p className="mt-1 text-sm leading-5 text-black/45">
                    Keep the public-facing profile clear and concise.
                  </p>
                </div>

                <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.035] sm:flex">
                  <span className="text-sm text-black/45">02</span>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <div className="grid gap-6 sm:gap-7">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2.5 block text-sm font-semibold"
                  >
                    Name <span className="text-black/35">*</span>
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    placeholder="Founder name"
                    className="h-14 w-full rounded-[14px] border border-black/12 bg-white px-4 text-sm text-black outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-black/30 hover:border-black/20 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />
                </div>

                {/* Role */}
                <div>
                  <label
                    htmlFor="role"
                    className="mb-2.5 block text-sm font-semibold"
                  >
                    Role <span className="text-black/35">*</span>
                  </label>

                  <input
                    id="role"
                    name="role"
                    type="text"
                    required
                    placeholder="Co-Founder"
                    className="h-14 w-full rounded-[14px] border border-black/12 bg-white px-4 text-sm text-black outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-black/30 hover:border-black/20 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />
                </div>

                {/* Bio */}
                <div>
                  <div className="flex items-end justify-between gap-4">
                    <label
                      htmlFor="bio"
                      className="mb-2.5 block text-sm font-semibold"
                    >
                      Bio
                    </label>

                    <span className="mb-2.5 text-[11px] text-black/30">
                      Optional
                    </span>
                  </div>

                  <textarea
                    id="bio"
                    name="bio"
                    rows={6}
                    placeholder="Tell customers a little about this founder..."
                    className="w-full resize-none rounded-[14px] border border-black/12 bg-white px-4 py-4 text-sm leading-6 text-black outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-black/30 hover:border-black/20 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />

                  <p className="mt-2 text-xs leading-5 text-black/35">
                    Keep this concise. It will appear alongside the founder's
                    photo.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Brand presentation note */}
          <section className="rounded-[20px] border border-black/[0.08] bg-black/[0.025] px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex gap-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-xs font-semibold">
                ✓
              </div>

              <div>
                <p className="text-sm font-semibold tracking-[-0.01em]">
                  Equal founder presentation
                </p>

                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-black/45">
                  All three founders receive the same visual treatment on the
                  storefront, keeping the presentation balanced and consistent.
                </p>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-black/10 pt-6 sm:flex-row sm:items-center sm:justify-end sm:pt-7">
            <Link
              href="/admin/founders"
              className="flex h-12 items-center justify-center rounded-full border border-black/12 bg-white px-7 text-sm font-semibold text-black transition-[background-color,border-color,transform] duration-200 hover:border-black/20 hover:bg-black/[0.025] active:scale-[0.99] sm:h-13"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="group relative flex h-12 items-center justify-center overflow-hidden rounded-full bg-black px-8 text-sm font-semibold text-white transition-[transform,box-shadow] duration-200 hover:scale-[1.01] hover:shadow-[0_8px_24px_rgba(0,0,0,0.16)] active:scale-[0.99] sm:h-13"
            >
              <span>Add Founder</span>

              <span
                aria-hidden="true"
                className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </button>
          </div>
        </form>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @media (prefers-reduced-motion: reduce) {
              *,
              *::before,
              *::after {
                scroll-behavior: auto !important;
                transition-duration: 0.01ms !important;
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
              }
            }
          `,
        }}
      />
    </main>
  );
}