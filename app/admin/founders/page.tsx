import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function FoundersAdminPage() {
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

  const { data: founders, error } = await supabase
    .from("founders")
    .select(`
      id,
      name,
      role,
      bio,
      image_url,
      sort_order
    `)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(
      `Could not load founders: ${error.message}`,
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f6f3] text-[#111111]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
        {/* Page header */}
        <header className="border-b border-black/10 pb-8 sm:pb-10">
          <Link
            href="/admin"
            className="group inline-flex items-center gap-2 text-sm font-medium text-black/50 transition-colors duration-200 hover:text-black"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>
            <span>Admin</span>
          </Link>

          <div className="mt-8 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="max-w-3xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[11px]">
                About Coastal Kits
              </p>

              <h1 className="mt-3 text-[2.75rem] font-semibold leading-[0.96] tracking-[-0.05em] sm:text-5xl lg:text-[4rem]">
                Founders
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-black/50 sm:text-[15px]">
                Manage the people behind Coastal Kits. Every founder receives
                the same visual importance across the storefront.
              </p>
            </div>

            <Link
              href="/admin/founders/new"
              className="group inline-flex h-12 w-full shrink-0 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-[transform,box-shadow] duration-200 hover:scale-[1.01] hover:shadow-[0_10px_30px_rgba(0,0,0,0.14)] active:scale-[0.99] sm:w-auto"
            >
              <span>Add Founder</span>

              <span
                aria-hidden="true"
                className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
          </div>
        </header>

        {/* Founder collection */}
        {founders.length === 0 ? (
          <section className="mt-8 overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.035)] sm:mt-10">
            <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-20 text-center sm:py-24">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/[0.045] text-xl text-black/40">
                +
              </div>

              <p className="mt-6 text-xl font-semibold tracking-[-0.025em]">
                No founders added yet
              </p>

              <p className="mt-2 max-w-md text-sm leading-6 text-black/45">
                Start building the Coastal Kits founder story by adding the
                first profile.
              </p>

              <Link
                href="/admin/founders/new"
                className="group mt-7 inline-flex h-12 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-[transform,box-shadow] duration-200 hover:scale-[1.01] hover:shadow-[0_8px_24px_rgba(0,0,0,0.14)] active:scale-[0.99]"
              >
                <span>Add First Founder</span>

                <span
                  aria-hidden="true"
                  className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            </div>
          </section>
        ) : (
          <section className="mt-8 sm:mt-10">
            {/* Collection header */}
            <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/35">
                  Founder profiles
                </p>

                <p className="mt-1 text-sm text-black/45">
                  {founders.length} of 3 founder
                  {founders.length === 1 ? "" : "s"} added
                </p>
              </div>

              <div
                className="hidden h-px flex-1 bg-black/[0.07] sm:block"
                aria-hidden="true"
              />
            </div>

            {/* Founder cards */}
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {founders.map((founder, index) => (
                <article
                  key={founder.id}
                  className="group overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.035)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_50px_rgba(0,0,0,0.07)]"
                >
                  {/* Photo */}
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#ededE9]">
                    {founder.image_url ? (
                      <img
                        src={founder.image_url}
                        alt={founder.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <div className="text-center">
                          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.045]">
                            <span className="text-lg text-black/30">+</span>
                          </div>

                          <span className="mt-3 block text-xs font-medium text-black/30">
                            No photo
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Subtle image overlay */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/20 via-black/[0.03] to-transparent opacity-70" />

                    {/* Founder number */}
                    <div className="absolute left-4 top-4 flex h-9 min-w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 px-2.5 text-[11px] font-semibold text-white backdrop-blur-md">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                  </div>

                  {/* Information */}
                  <div className="p-5 sm:p-6">
                    <div>
                      <h2 className="text-xl font-semibold leading-tight tracking-[-0.025em] sm:text-[22px]">
                        {founder.name}
                      </h2>

                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-black/40">
                        {founder.role}
                      </p>
                    </div>

                    {founder.bio && (
                      <p className="mt-4 line-clamp-4 text-sm leading-6 text-black/50">
                        {founder.bio}
                      </p>
                    )}

                    <div className="mt-6 border-t border-black/[0.08] pt-4">
                      <Link
                        href={`/admin/founders/${founder.id}/edit`}
                        className="group/edit inline-flex items-center text-sm font-semibold text-black/75 transition-colors duration-200 hover:text-black"
                      >
                        <span>Edit Founder</span>

                        <span
                          aria-hidden="true"
                          className="ml-1.5 transition-transform duration-200 group-hover/edit:translate-x-0.5"
                        >
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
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