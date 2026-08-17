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
    <>
      <style>{`
        /* =========================================================
           COASTAL KITS — NEW FOUNDER PAGE
           ========================================================= */

        .ck-founder-page {
          --ck-bg: #f6f6f3;
          --ck-text: #111111;
          --ck-card: #ffffff;
          --ck-soft: #fafaf8;
          --ck-soft-2: #f7f7f5;

          --ck-border: rgba(0, 0, 0, 0.075);
          --ck-border-strong: rgba(0, 0, 0, 0.12);

          --ck-muted: rgba(0, 0, 0, 0.45);
          --ck-muted-light: rgba(0, 0, 0, 0.32);

          --ck-accent: #111111;
          --ck-accent-text: #ffffff;

          --ck-input: #ffffff;
          --ck-success: #22c55e;
        }

        /* =========================================================
           OCEAN MODE
           ========================================================= */

        html.ocean-mode .ck-founder-page,
        body.ocean-mode .ck-founder-page,
        html[data-ocean-mode="true"] .ck-founder-page,
        body[data-ocean-mode="true"] .ck-founder-page {
          --ck-bg: #06151c;
          --ck-text: #e9fbff;
          --ck-card: #0a2029;
          --ck-soft: #0d2731;
          --ck-soft-2: #0b232d;

          --ck-border: rgba(67, 216, 239, 0.14);
          --ck-border-strong: rgba(67, 216, 239, 0.24);

          --ck-muted: rgba(210, 245, 250, 0.58);
          --ck-muted-light: rgba(210, 245, 250, 0.38);

          --ck-accent: #43d8ef;
          --ck-accent-text: #04151b;

          --ck-input: #081c24;
          --ck-success: #39e6a5;
        }

        /* =========================================================
           IMPORTANT:
           ALL HEADINGS REMAIN TRANSPARENT.
           This prevents the dark box behind Add Founder.
           ========================================================= */

        .ck-founder-page h1,
        .ck-founder-page h2,
        .ck-founder-page h3,
        .ck-founder-page .ck-heading,
        .ck-founder-page .ck-heading-wrap {
          background: transparent !important;
          background-color: transparent !important;
          box-shadow: none !important;
        }

        /* =========================================================
           PAGE OCEAN GLOW
           ========================================================= */

        html.ocean-mode .ck-founder-page::before,
        body.ocean-mode .ck-founder-page::before,
        html[data-ocean-mode="true"] .ck-founder-page::before,
        body[data-ocean-mode="true"] .ck-founder-page::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;

          background:
            radial-gradient(
              circle at 8% 0%,
              rgba(37, 211, 238, 0.09),
              transparent 28%
            ),
            radial-gradient(
              circle at 92% 12%,
              rgba(0, 119, 255, 0.06),
              transparent 30%
            );
        }

        .ck-founder-page > .ck-founder-container {
          position: relative;
          z-index: 1;
        }

        /* =========================================================
           TRANSITIONS
           ========================================================= */

        .ck-founder-page,
        .ck-founder-page section,
        .ck-founder-page input,
        .ck-founder-page textarea,
        .ck-founder-page a,
        .ck-founder-page button,
        .ck-founder-page label {
          transition:
            background-color 0.25s ease,
            border-color 0.25s ease,
            color 0.25s ease,
            box-shadow 0.25s ease;
        }

        /* =========================================================
           OCEAN CARDS
           ========================================================= */

        html.ocean-mode .ck-founder-page .ck-card,
        body.ocean-mode .ck-founder-page .ck-card,
        html[data-ocean-mode="true"] .ck-founder-page .ck-card,
        body[data-ocean-mode="true"] .ck-founder-page .ck-card {
          background: var(--ck-card);
          border-color: var(--ck-border);
          box-shadow:
            0 18px 60px rgba(0, 0, 0, 0.16);
        }

        /* =========================================================
           UPLOAD AREA
           ========================================================= */

        html.ocean-mode .ck-founder-page .ck-upload,
        body.ocean-mode .ck-founder-page .ck-upload,
        html[data-ocean-mode="true"] .ck-founder-page .ck-upload,
        body[data-ocean-mode="true"] .ck-founder-page .ck-upload {
          background: #0b252e;
          border-color: rgba(67, 216, 239, 0.22);
        }

        html.ocean-mode .ck-founder-page .ck-upload:hover,
        body.ocean-mode .ck-founder-page .ck-upload:hover,
        html[data-ocean-mode="true"] .ck-founder-page .ck-upload:hover,
        body[data-ocean-mode="true"] .ck-founder-page .ck-upload:hover {
          background: #0e2c36;
          border-color: rgba(67, 216, 239, 0.42);
        }

        /* =========================================================
           INPUTS
           ========================================================= */

        html.ocean-mode .ck-founder-page .ck-input,
        body.ocean-mode .ck-founder-page .ck-input,
        html[data-ocean-mode="true"] .ck-founder-page .ck-input,
        body[data-ocean-mode="true"] .ck-founder-page .ck-input {
          background: var(--ck-input);
          color: var(--ck-text);
          border-color: var(--ck-border-strong);
        }

        html.ocean-mode .ck-founder-page .ck-input::placeholder,
        body.ocean-mode .ck-founder-page .ck-input::placeholder,
        html[data-ocean-mode="true"] .ck-founder-page .ck-input::placeholder,
        body[data-ocean-mode="true"] .ck-founder-page .ck-input::placeholder {
          color: rgba(210, 245, 250, 0.28);
        }

        html.ocean-mode .ck-founder-page .ck-input:hover,
        body.ocean-mode .ck-founder-page .ck-input:hover,
        html[data-ocean-mode="true"] .ck-founder-page .ck-input:hover,
        body[data-ocean-mode="true"] .ck-founder-page .ck-input:hover {
          border-color: rgba(67, 216, 239, 0.32);
        }

        html.ocean-mode .ck-founder-page .ck-input:focus,
        body.ocean-mode .ck-founder-page .ck-input:focus,
        html[data-ocean-mode="true"] .ck-founder-page .ck-input:focus,
        body[data-ocean-mode="true"] .ck-founder-page .ck-input:focus {
          border-color: #43d8ef;
          box-shadow: 0 0 0 4px rgba(67, 216, 239, 0.10);
        }

        /* =========================================================
           INFO BOX
           ========================================================= */

        html.ocean-mode .ck-founder-page .ck-info,
        body.ocean-mode .ck-founder-page .ck-info,
        html[data-ocean-mode="true"] .ck-founder-page .ck-info,
        body[data-ocean-mode="true"] .ck-founder-page .ck-info {
          background: rgba(67, 216, 239, 0.055);
          border-color: rgba(67, 216, 239, 0.10);
        }

        /* =========================================================
           BRAND NOTE
           ========================================================= */

        html.ocean-mode .ck-founder-page .ck-note,
        body.ocean-mode .ck-founder-page .ck-note,
        html[data-ocean-mode="true"] .ck-founder-page .ck-note,
        body[data-ocean-mode="true"] .ck-founder-page .ck-note {
          background: rgba(67, 216, 239, 0.055);
          border-color: rgba(67, 216, 239, 0.14);
        }

        /* =========================================================
           NUMBER BADGES
           ========================================================= */

        html.ocean-mode .ck-founder-page .ck-number,
        body.ocean-mode .ck-founder-page .ck-number,
        html[data-ocean-mode="true"] .ck-founder-page .ck-number,
        body[data-ocean-mode="true"] .ck-founder-page .ck-number {
          background: rgba(67, 216, 239, 0.08);
          color: rgba(130, 232, 247, 0.65);
        }

        /* =========================================================
           PRIMARY BUTTON
           ========================================================= */

        html.ocean-mode .ck-founder-page .ck-primary,
        body.ocean-mode .ck-founder-page .ck-primary,
        html[data-ocean-mode="true"] .ck-founder-page .ck-primary,
        body[data-ocean-mode="true"] .ck-founder-page .ck-primary {
          background: #43d8ef;
          color: #04151b;
          box-shadow:
            0 10px 30px rgba(67, 216, 239, 0.14);
        }

        html.ocean-mode .ck-founder-page .ck-primary:hover,
        body.ocean-mode .ck-founder-page .ck-primary:hover,
        html[data-ocean-mode="true"] .ck-founder-page .ck-primary:hover,
        body[data-ocean-mode="true"] .ck-founder-page .ck-primary:hover {
          background: #63e2f4;
          box-shadow:
            0 14px 36px rgba(67, 216, 239, 0.20);
        }

        /* =========================================================
           SECONDARY BUTTON
           ========================================================= */

        html.ocean-mode .ck-founder-page .ck-secondary,
        body.ocean-mode .ck-founder-page .ck-secondary,
        html[data-ocean-mode="true"] .ck-founder-page .ck-secondary,
        body[data-ocean-mode="true"] .ck-founder-page .ck-secondary {
          background: var(--ck-card);
          color: var(--ck-text);
          border-color: var(--ck-border-strong);
        }

        html.ocean-mode .ck-founder-page .ck-secondary:hover,
        body.ocean-mode .ck-founder-page .ck-secondary:hover,
        html[data-ocean-mode="true"] .ck-founder-page .ck-secondary:hover,
        body[data-ocean-mode="true"] .ck-founder-page .ck-secondary:hover {
          background: var(--ck-soft);
          border-color: rgba(67, 216, 239, 0.28);
        }

        /* =========================================================
           REDUCED MOTION
           ========================================================= */

        @media (prefers-reduced-motion: reduce) {
          .ck-founder-page *,
          .ck-founder-page *::before,
          .ck-founder-page *::after {
            transition-duration: 0.01ms !important;
            animation-duration: 0.01ms !important;
          }
        }
      `}</style>

      <main
        className="ck-founder-page min-h-screen"
        style={{
          background: "var(--ck-bg)",
          color: "var(--ck-text)",
        }}
      >
        <div className="ck-founder-container mx-auto w-full max-w-[1040px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">

          {/* =====================================================
              PAGE HEADER
              ===================================================== */}

          <header
            className="ck-heading-wrap border-b pb-8 sm:pb-10"
            style={{
              borderColor: "var(--ck-border-strong)",
              background: "transparent",
            }}
          >
            <Link
              href="/admin/founders"
              className="group inline-flex items-center gap-2 text-sm font-medium"
              style={{
                color: "var(--ck-muted)",
              }}
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-0.5"
                style={{
                  color: "var(--ck-accent)",
                }}
              >
                ←
              </span>

              <span>Founders</span>
            </Link>

            <div
              className="mt-8 max-w-2xl"
              style={{
                background: "transparent",
              }}
            >
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.28em] sm:text-[11px]"
                style={{
                  color: "var(--ck-muted-light)",
                }}
              >
                Coastal Kits
              </p>

              {/* IMPORTANT: transparent heading */}
              <h1
                className="ck-heading mt-3 text-[2.5rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-5xl lg:text-[3.5rem]"
                style={{
                  color: "var(--ck-text)",
                  background: "transparent",
                  backgroundColor: "transparent",
                }}
              >
                Add Founder
              </h1>

              <p
                className="mt-4 max-w-xl text-sm leading-6 sm:text-[15px]"
                style={{
                  color: "var(--ck-muted)",
                }}
              >
                Create a founder profile that will appear across the
                Coastal Kits experience.
              </p>
            </div>
          </header>

          {/* =====================================================
              FORM
              ===================================================== */}

          <form
            action={createFounder}
            className="mt-8 space-y-5 sm:mt-10 sm:space-y-6"
          >

            {/* ===================================================
                PHOTO SECTION
                =================================================== */}

            <section
              className="ck-card overflow-hidden rounded-[24px] border"
              style={{
                background: "var(--ck-card)",
                borderColor: "var(--ck-border)",
                boxShadow:
                  "0 10px 40px rgba(0,0,0,0.035)",
              }}
            >
              <div
                className="border-b px-5 py-5 sm:px-7 sm:py-6"
                style={{
                  borderColor: "var(--ck-border)",
                }}
              >
                <div className="flex items-start justify-between gap-5">

                  <div>
                    <p
                      className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                      style={{
                        color: "var(--ck-muted-light)",
                      }}
                    >
                      Profile media
                    </p>

                    <h2
                      className="ck-heading mt-1.5 text-lg font-semibold tracking-[-0.02em] sm:text-xl"
                      style={{
                        color: "var(--ck-text)",
                        background: "transparent",
                      }}
                    >
                      Founder photo
                    </h2>

                    <p
                      className="mt-1 text-sm leading-5"
                      style={{
                        color: "var(--ck-muted)",
                      }}
                    >
                      Use a clear, high-quality portrait for the
                      storefront.
                    </p>
                  </div>

                  <div
                    className="ck-number hidden h-9 w-9 shrink-0 items-center justify-center rounded-full sm:flex"
                    style={{
                      background: "rgba(0,0,0,.035)",
                    }}
                  >
                    <span
                      className="text-sm"
                      style={{
                        color: "var(--ck-muted)",
                      }}
                    >
                      01
                    </span>
                  </div>

                </div>
              </div>

              <div className="p-5 sm:p-7">

                <label
                  htmlFor="image"
                  className="block text-sm font-semibold tracking-[-0.01em]"
                >
                  Photo{" "}
                  <span
                    style={{
                      color: "var(--ck-muted-light)",
                    }}
                  >
                    *
                  </span>
                </label>

                <label
                  htmlFor="image"
                  className="ck-upload group mt-3 flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-[20px] border border-dashed px-6 text-center transition-all duration-200"
                  style={{
                    borderColor: "var(--ck-border-strong)",
                    background: "var(--ck-soft)",
                  }}
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-full text-lg transition-transform duration-200 group-hover:scale-105"
                    style={{
                      background: "rgba(0,0,0,.045)",
                      color: "var(--ck-muted)",
                    }}
                  >
                    ↑
                  </span>

                  <span
                    className="mt-4 text-sm font-semibold"
                    style={{
                      color: "var(--ck-text)",
                    }}
                  >
                    Choose founder photo
                  </span>

                  <span
                    className="mt-1.5 text-xs leading-5"
                    style={{
                      color: "var(--ck-muted)",
                    }}
                  >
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

                <div
                  className="ck-info mt-4 flex items-start gap-2.5 rounded-xl px-4 py-3.5"
                  style={{
                    background: "rgba(0,0,0,.025)",
                  }}
                >
                  <span
                    className="mt-0.5 text-xs"
                    style={{
                      color: "var(--ck-muted-light)",
                    }}
                  >
                    ⓘ
                  </span>

                  <p
                    className="text-xs leading-5"
                    style={{
                      color: "var(--ck-muted)",
                    }}
                  >
                    Choose an image with clear lighting and enough
                    resolution for the founder profile.
                  </p>
                </div>

              </div>
            </section>

            {/* ===================================================
                FOUNDER INFORMATION
                =================================================== */}

            <section
              className="ck-card overflow-hidden rounded-[24px] border"
              style={{
                background: "var(--ck-card)",
                borderColor: "var(--ck-border)",
                boxShadow:
                  "0 10px 40px rgba(0,0,0,0.035)",
              }}
            >
              <div
                className="border-b px-5 py-5 sm:px-7 sm:py-6"
                style={{
                  borderColor: "var(--ck-border)",
                }}
              >
                <div className="flex items-start justify-between gap-5">

                  <div>
                    <p
                      className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                      style={{
                        color: "var(--ck-muted-light)",
                      }}
                    >
                      Profile details
                    </p>

                    <h2
                      className="ck-heading mt-1.5 text-lg font-semibold tracking-[-0.02em] sm:text-xl"
                      style={{
                        color: "var(--ck-text)",
                        background: "transparent",
                      }}
                    >
                      Founder information
                    </h2>

                    <p
                      className="mt-1 text-sm leading-5"
                      style={{
                        color: "var(--ck-muted)",
                      }}
                    >
                      Keep the public-facing profile clear and concise.
                    </p>
                  </div>

                  <div
                    className="ck-number hidden h-9 w-9 shrink-0 items-center justify-center rounded-full sm:flex"
                    style={{
                      background: "rgba(0,0,0,.035)",
                    }}
                  >
                    <span
                      className="text-sm"
                      style={{
                        color: "var(--ck-muted)",
                      }}
                    >
                      02
                    </span>
                  </div>

                </div>
              </div>

              <div className="p-5 sm:p-7">

                <div className="grid gap-6 sm:gap-7">

                  {/* NAME */}
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2.5 block text-sm font-semibold"
                    >
                      Name{" "}
                      <span
                        style={{
                          color: "var(--ck-muted-light)",
                        }}
                      >
                        *
                      </span>
                    </label>

                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="Founder name"
                      className="ck-input h-14 w-full rounded-[14px] border px-4 text-sm outline-none transition-all duration-200"
                      style={{
                        background: "var(--ck-input)",
                        color: "var(--ck-text)",
                        borderColor:
                          "var(--ck-border-strong)",
                      }}
                    />
                  </div>

                  {/* ROLE */}
                  <div>
                    <label
                      htmlFor="role"
                      className="mb-2.5 block text-sm font-semibold"
                    >
                      Role{" "}
                      <span
                        style={{
                          color: "var(--ck-muted-light)",
                        }}
                      >
                        *
                      </span>
                    </label>

                    <input
                      id="role"
                      name="role"
                      type="text"
                      required
                      placeholder="Co-Founder"
                      className="ck-input h-14 w-full rounded-[14px] border px-4 text-sm outline-none transition-all duration-200"
                      style={{
                        background: "var(--ck-input)",
                        color: "var(--ck-text)",
                        borderColor:
                          "var(--ck-border-strong)",
                      }}
                    />
                  </div>

                  {/* BIO */}
                  <div>

                    <div className="flex items-end justify-between gap-4">

                      <label
                        htmlFor="bio"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        Bio
                      </label>

                      <span
                        className="mb-2.5 text-[11px]"
                        style={{
                          color:
                            "var(--ck-muted-light)",
                        }}
                      >
                        Optional
                      </span>

                    </div>

                    <textarea
                      id="bio"
                      name="bio"
                      rows={6}
                      placeholder="Tell customers a little about this founder..."
                      className="ck-input w-full resize-none rounded-[14px] border px-4 py-4 text-sm leading-6 outline-none transition-all duration-200"
                      style={{
                        background: "var(--ck-input)",
                        color: "var(--ck-text)",
                        borderColor:
                          "var(--ck-border-strong)",
                      }}
                    />

                    <p
                      className="mt-2 text-xs leading-5"
                      style={{
                        color:
                          "var(--ck-muted-light)",
                      }}
                    >
                      Keep this concise. It will appear alongside the
                      founder&apos;s photo.
                    </p>

                  </div>

                </div>

              </div>
            </section>

            {/* ===================================================
                BRAND PRESENTATION NOTE
                =================================================== */}

            <section
              className="ck-note rounded-[20px] border px-5 py-5 sm:px-6 sm:py-6"
              style={{
                background: "rgba(0,0,0,.025)",
                borderColor: "var(--ck-border)",
              }}
            >
              <div className="flex gap-4">

                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold"
                  style={{
                    background: "var(--ck-card)",
                    borderColor:
                      "var(--ck-border-strong)",
                    color: "var(--ck-accent)",
                  }}
                >
                  ✓
                </div>

                <div>

                  <p className="text-sm font-semibold tracking-[-0.01em]">
                    Equal founder presentation
                  </p>

                  <p
                    className="mt-1.5 max-w-2xl text-sm leading-6"
                    style={{
                      color: "var(--ck-muted)",
                    }}
                  >
                    All three founders receive the same visual treatment
                    on the storefront, keeping the presentation balanced
                    and consistent.
                  </p>

                </div>

              </div>
            </section>

            {/* ===================================================
                ACTIONS
                =================================================== */}

            <div
              className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-end sm:pt-7"
              style={{
                borderColor:
                  "var(--ck-border-strong)",
              }}
            >

              <Link
                href="/admin/founders"
                className="ck-secondary flex h-12 items-center justify-center rounded-full border px-7 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] sm:h-13"
                style={{
                  background: "var(--ck-card)",
                  color: "var(--ck-text)",
                  borderColor:
                    "var(--ck-border-strong)",
                }}
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="ck-primary group relative flex h-12 items-center justify-center overflow-hidden rounded-full px-8 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] sm:h-13"
                style={{
                  background: "var(--ck-accent)",
                  color: "var(--ck-accent-text)",
                }}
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
      </main>
    </>
  );
}