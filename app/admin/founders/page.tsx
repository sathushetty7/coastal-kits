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
    throw new Error(`Could not load founders: ${error.message}`);
  }

  return (
    <main
      className="
        ocean-founders-page
        min-h-screen
        bg-[#f6f6f3]
        text-[#111111]
      "
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">

        {/* Page header */}
        <header
          className="
            ocean-founders-header
            border-b
            border-black/10
            bg-transparent
            pb-8
            sm:pb-10
          "
        >
          <Link
            href="/admin"
            className="
              ocean-back-link
              group
              inline-flex
              items-center
              gap-2
              bg-transparent
              text-sm
              font-medium
              text-black/50
              transition-colors
              duration-200
              hover:text-black
            "
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>

            <span>Admin</span>
          </Link>

          <div
            className="
              ocean-heading-row
              mt-8
              flex
              flex-col
              gap-7
              bg-transparent
              lg:flex-row
              lg:items-end
              lg:justify-between
              lg:gap-10
            "
          >
            <div
              className="
                ocean-heading-content
                max-w-3xl
                bg-transparent
              "
            >
              <p
                className="
                  ocean-eyebrow
                  bg-transparent
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.28em]
                  text-black/40
                  sm:text-[11px]
                "
              >
                About Coastal Kits
              </p>

              <h1
                className="
                  ocean-page-heading
                  mt-3
                  bg-transparent
                  text-[2.75rem]
                  font-semibold
                  leading-[0.96]
                  tracking-[-0.05em]
                  sm:text-5xl
                  lg:text-[4rem]
                "
              >
                Founders
              </h1>

              <p
                className="
                  ocean-description
                  mt-4
                  max-w-2xl
                  bg-transparent
                  text-sm
                  leading-6
                  text-black/50
                  sm:text-[15px]
                "
              >
                Manage the people behind Coastal Kits. Every founder receives
                the same visual importance across the storefront.
              </p>
            </div>

            <Link
              href="/admin/founders/new"
              className="
                ocean-primary-button
                group
                inline-flex
                h-12
                w-full
                shrink-0
                items-center
                justify-center
                rounded-full
                bg-black
                px-7
                text-sm
                font-semibold
                text-white
                shadow-[0_8px_24px_rgba(0,0,0,0.08)]
                transition-[transform,box-shadow]
                duration-200
                hover:scale-[1.01]
                hover:shadow-[0_10px_30px_rgba(0,0,0,0.14)]
                active:scale-[0.99]
                sm:w-auto
              "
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
          <section
            className="
              ocean-empty-card
              mt-8
              overflow-hidden
              rounded-[24px]
              border
              border-black/[0.07]
              bg-white
              shadow-[0_10px_40px_rgba(0,0,0,0.035)]
              sm:mt-10
            "
          >
            <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-20 text-center sm:py-24">
              <div
                className="
                  ocean-icon
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-full
                  bg-black/[0.045]
                  text-xl
                  text-black/40
                "
              >
                +
              </div>

              <p className="mt-6 text-xl font-semibold tracking-[-0.025em]">
                No founders added yet
              </p>

              <p className="ocean-muted mt-2 max-w-md text-sm leading-6 text-black/45">
                Start building the Coastal Kits founder story by adding the
                first profile.
              </p>

              <Link
                href="/admin/founders/new"
                className="
                  ocean-primary-button
                  group
                  mt-7
                  inline-flex
                  h-12
                  items-center
                  justify-center
                  rounded-full
                  bg-black
                  px-7
                  text-sm
                  font-semibold
                  text-white
                  transition-[transform,box-shadow]
                  duration-200
                  hover:scale-[1.01]
                  hover:shadow-[0_8px_24px_rgba(0,0,0,0.14)]
                  active:scale-[0.99]
                "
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
          <section className="mt-8 bg-transparent sm:mt-10">

            {/* Collection header */}
            <div className="mb-5 flex items-center justify-between gap-4 bg-transparent sm:mb-6">
              <div className="bg-transparent">
                <p
                  className="
                    ocean-eyebrow
                    bg-transparent
                    text-xs
                    font-semibold
                    uppercase
                    tracking-[0.2em]
                    text-black/35
                  "
                >
                  Founder profiles
                </p>

                <p className="ocean-muted mt-1 bg-transparent text-sm text-black/45">
                  {founders.length} of 3 founder
                  {founders.length === 1 ? "" : "s"} added
                </p>
              </div>

              <div
                className="
                  ocean-divider
                  hidden
                  h-px
                  flex-1
                  bg-black/[0.07]
                  sm:block
                "
                aria-hidden="true"
              />
            </div>

            {/* Founder cards */}
            <div className="grid gap-5 bg-transparent md:grid-cols-2 xl:grid-cols-3">
              {founders.map((founder, index) => (
                <article
                  key={founder.id}
                  className="
                    ocean-founder-card
                    group
                    overflow-hidden
                    rounded-[24px]
                    border
                    border-black/[0.07]
                    bg-white
                    shadow-[0_10px_40px_rgba(0,0,0,0.035)]
                    transition-[transform,box-shadow]
                    duration-300
                    hover:-translate-y-0.5
                    hover:shadow-[0_18px_50px_rgba(0,0,0,0.07)]
                  "
                >
                  {/* Photo */}
                  <div
                    className="
                      ocean-founder-photo
                      relative
                      aspect-[4/5]
                      overflow-hidden
                      bg-[#ededE9]
                    "
                  >
                    {founder.image_url ? (
                      <img
                        src={founder.image_url}
                        alt={founder.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-transparent">
                        <div className="text-center bg-transparent">
                          <div
                            className="
                              ocean-icon
                              mx-auto
                              flex
                              h-12
                              w-12
                              items-center
                              justify-center
                              rounded-full
                              bg-black/[0.045]
                            "
                          >
                            <span className="text-lg text-black/30">
                              +
                            </span>
                          </div>

                          <span className="ocean-muted mt-3 block text-xs font-medium text-black/30">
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
                  <div className="bg-transparent p-5 sm:p-6">
                    <div className="bg-transparent">
                      <h2 className="bg-transparent text-xl font-semibold leading-tight tracking-[-0.025em] sm:text-[22px]">
                        {founder.name}
                      </h2>

                      <p
                        className="
                          ocean-role
                          mt-2
                          bg-transparent
                          text-[10px]
                          font-semibold
                          uppercase
                          tracking-[0.22em]
                          text-black/40
                        "
                      >
                        {founder.role}
                      </p>
                    </div>

                    {founder.bio && (
                      <p
                        className="
                          ocean-description
                          mt-4
                          bg-transparent
                          line-clamp-4
                          text-sm
                          leading-6
                          text-black/50
                        "
                      >
                        {founder.bio}
                      </p>
                    )}

                    <div
                      className="
                        ocean-card-footer
                        mt-6
                        border-t
                        border-black/[0.08]
                        bg-transparent
                        pt-4
                      "
                    >
                      <Link
                        href={`/admin/founders/${founder.id}/edit`}
                        className="
                          ocean-edit-link
                          group/edit
                          inline-flex
                          items-center
                          bg-transparent
                          text-sm
                          font-semibold
                          text-black/75
                          transition-colors
                          duration-200
                          hover:text-black
                        "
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
            /*
             * ============================================================
             * NORMAL MODE
             * ============================================================
             *
             * Nothing below changes the normal page appearance.
             *
             * ============================================================
             * OCEAN MODE
             * ============================================================
             */

            .ocean-mode .ocean-founders-page {
              background:
                radial-gradient(
                  circle at 50% -15%,
                  rgba(35, 211, 232, 0.08),
                  transparent 42%
                ),
                linear-gradient(
                  180deg,
                  #061c25 0%,
                  #06252f 50%,
                  #061a22 100%
                ) !important;

              color: #ecfeff !important;
            }

            /*
             * CRITICAL FIX
             *
             * The previous dark rectangle was coming from the header
             * background. Completely remove every possible background
             * source from the header and its heading area.
             */

            .ocean-mode .ocean-founders-header {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
              box-shadow: none !important;
            }

            .ocean-mode .ocean-heading-row {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
              box-shadow: none !important;
            }

            .ocean-mode .ocean-heading-content {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
              box-shadow: none !important;
            }

            .ocean-mode .ocean-page-heading {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
              box-shadow: none !important;
              color: #ecfeff !important;
            }

            /*
             * Also protect the entire heading region from a global
             * Ocean Mode rule such as:
             *
             * .ocean-mode header { background: ... }
             * .ocean-mode h1 { background: ... }
             * .ocean-mode div { background: ... }
             */

            .ocean-mode .ocean-founders-header,
            .ocean-mode .ocean-founders-header > *,
            .ocean-mode .ocean-heading-row,
            .ocean-mode .ocean-heading-content,
            .ocean-mode .ocean-page-heading,
            .ocean-mode .ocean-page-heading::before,
            .ocean-mode .ocean-page-heading::after {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }

            /*
             * Header border
             */
            .ocean-mode .ocean-founders-header {
              border-color: rgba(82, 214, 232, 0.14) !important;
            }

            /*
             * Back link
             */
            .ocean-mode .ocean-back-link {
              color: rgba(192, 237, 244, 0.55) !important;
            }

            .ocean-mode .ocean-back-link:hover {
              color: #67e8f9 !important;
            }

            /*
             * Small labels
             */
            .ocean-mode .ocean-eyebrow {
              color: rgba(103, 232, 249, 0.58) !important;
            }

            /*
             * Main description
             */
            .ocean-mode .ocean-description {
              color: rgba(202, 239, 244, 0.60) !important;
            }

            /*
             * Add Founder buttons
             */
            .ocean-mode .ocean-primary-button {
              background:
                linear-gradient(
                  135deg,
                  #69e2ed 0%,
                  #36c5d8 48%,
                  #1ba8c2 100%
                ) !important;

              color: #04212a !important;

              box-shadow:
                0 10px 30px rgba(0, 202, 225, 0.15),
                inset 0 1px 0 rgba(255, 255, 255, 0.28) !important;
            }

            .ocean-mode .ocean-primary-button:hover {
              box-shadow:
                0 14px 38px rgba(0, 202, 225, 0.24),
                inset 0 1px 0 rgba(255, 255, 255, 0.32) !important;
            }

            /*
             * Collection muted text
             */
            .ocean-mode .ocean-muted {
              color: rgba(190, 230, 236, 0.48) !important;
            }

            /*
             * Collection divider
             */
            .ocean-mode .ocean-divider {
              background-color: rgba(91, 222, 239, 0.11) !important;
              border-color: rgba(91, 222, 239, 0.11) !important;
            }

            /*
             * Founder cards
             */
            .ocean-mode .ocean-founder-card,
            .ocean-mode .ocean-empty-card {
              background:
                linear-gradient(
                  180deg,
                  rgba(9, 47, 58, 0.96),
                  rgba(6, 34, 44, 0.98)
                ) !important;

              border-color: rgba(83, 218, 235, 0.13) !important;

              box-shadow:
                0 18px 55px rgba(0, 0, 0, 0.28),
                inset 0 1px 0 rgba(110, 236, 249, 0.035) !important;
            }

            .ocean-mode .ocean-founder-card:hover {
              box-shadow:
                0 24px 65px rgba(0, 0, 0, 0.34),
                0 0 0 1px rgba(66, 220, 239, 0.05),
                inset 0 1px 0 rgba(110, 236, 249, 0.045) !important;
            }

            /*
             * Photo area
             */
            .ocean-mode .ocean-founder-photo {
              background: #082b36 !important;
            }

            /*
             * Empty/photo icons
             */
            .ocean-mode .ocean-icon {
              background: rgba(71, 211, 230, 0.08) !important;
              color: rgba(126, 231, 244, 0.58) !important;
            }

            /*
             * Founder role
             */
            .ocean-mode .ocean-role {
              color: rgba(103, 232, 249, 0.52) !important;
            }

            /*
             * Card footer
             */
            .ocean-mode .ocean-card-footer {
              border-color: rgba(103, 232, 249, 0.10) !important;
            }

            /*
             * Edit link
             */
            .ocean-mode .ocean-edit-link {
              color: rgba(202, 242, 247, 0.76) !important;
            }

            .ocean-mode .ocean-edit-link:hover {
              color: #67e8f9 !important;
            }

            /*
             * Make sure the page itself never creates a rectangular
             * background around the heading.
             */
            .ocean-mode .ocean-founders-page > div {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }

            /*
             * IMPORTANT:
             * Do NOT apply this rule to the founder cards.
             * Only heading/header elements are protected above.
             */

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