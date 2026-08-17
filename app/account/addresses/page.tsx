import { createClient } from "@/lib/supabase/server";

export default async function AddressesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <>
        <main
          data-ocean-addresses-page
          className="min-h-screen bg-[#fafafa] text-[#111]"
        >
          <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
            <div
              data-ocean-icon
              className="mb-7 flex h-14 w-14 items-center justify-center rounded-full border border-black/[0.08] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
            >
              <span className="text-lg" aria-hidden="true">
                →
              </span>
            </div>

            <p
              data-ocean-muted
              className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/40"
            >
              My Account
            </p>

            <h1
              data-ocean-heading
              className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl"
            >
              Sign in required
            </h1>

            <p
              data-ocean-copy
              className="mt-4 max-w-sm text-sm leading-6 text-black/50"
            >
              Sign in to manage the delivery addresses saved to your Coastal
              Kits account.
            </p>

            <a
              href="/account/login"
              data-ocean-primary-button
              className="group mt-8 inline-flex h-12 items-center justify-center gap-3 rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#171717] hover:shadow-[0_10px_25px_rgba(0,0,0,0.15)] active:scale-[0.985]"
            >
              Sign In

              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </a>
          </div>
        </main>

        <style>{oceanStyles}</style>
      </>
    );
  }

  const { data: addresses, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading addresses:", error);
  }

  const addressList = addresses ?? [];

  return (
    <>
      <main
        data-ocean-addresses-page
        className="min-h-screen bg-[#fafafa] text-[#111]"
      >
        <div className="mx-auto max-w-[1180px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-20">

          {/* =====================================================
              HEADER
          ====================================================== */}

          <header
            data-ocean-header
            className="grid gap-8 border-b border-black/[0.08] pb-9 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12"
          >
            <div>
              <p
                data-ocean-muted
                className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/40"
              >
                My Account / Addresses
              </p>

              <h1
                data-ocean-heading
                className="mt-4 max-w-2xl text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[0.96] tracking-[-0.055em]"
              >
                Saved
                <br className="sm:hidden" /> addresses
              </h1>

              <p
                data-ocean-copy
                className="mt-5 max-w-xl text-sm leading-6 text-black/50 sm:text-[15px]"
              >
                Manage the delivery addresses you use for Coastal Kits
                orders. Your default address is automatically prioritized
                during checkout.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
              <a
                href="/account/addresses/new"
                data-ocean-primary-button
                className="group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#171717] hover:shadow-[0_10px_25px_rgba(0,0,0,0.15)] active:scale-[0.985]"
              >
                Add Address

                <span
                  aria-hidden="true"
                  className="text-base transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  +
                </span>
              </a>
            </div>
          </header>

          {/* =====================================================
              EMPTY STATE
          ====================================================== */}

          {addressList.length === 0 ? (
            <section
              data-ocean-card
              className="mt-10 overflow-hidden rounded-[24px] border border-black/[0.08] bg-white shadow-[0_18px_60px_rgba(0,0,0,0.04)]"
            >
              <div className="relative px-6 py-16 text-center sm:px-10 sm:py-24">

                <div
                  data-ocean-top-line
                  className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-black/10 to-transparent"
                />

                <div
                  data-ocean-icon
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-black/[0.08] bg-[#fafafa]"
                >
                  <span
                    aria-hidden="true"
                    className="text-xl font-light text-black/60"
                  >
                    +
                  </span>
                </div>

                <p
                  data-ocean-muted
                  className="mt-7 text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35"
                >
                  Delivery
                </p>

                <h2
                  data-ocean-heading
                  className="mt-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl"
                >
                  No saved addresses
                </h2>

                <p
                  data-ocean-copy
                  className="mx-auto mt-4 max-w-md text-sm leading-6 text-black/45"
                >
                  Add your delivery address now and make future Coastal Kits
                  checkouts faster.
                </p>

                <a
                  href="/account/addresses/new"
                  data-ocean-primary-button
                  className="group mt-8 inline-flex h-12 items-center justify-center gap-3 rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#171717] hover:shadow-[0_10px_25px_rgba(0,0,0,0.15)] active:scale-[0.985]"
                >
                  Add Your First Address

                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </a>
              </div>
            </section>
          ) : (

            /* =====================================================
               ADDRESS LIST
            ====================================================== */

            <section className="mt-10">

              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p
                    data-ocean-muted
                    className="text-xs font-semibold uppercase tracking-[0.16em] text-black/35"
                  >
                    Your addresses
                  </p>

                  <p
                    data-ocean-copy
                    className="mt-1 text-sm text-black/40"
                  >
                    {addressList.length}{" "}
                    {addressList.length === 1
                      ? "address"
                      : "addresses"}{" "}
                    saved
                  </p>
                </div>

                <div
                  data-ocean-divider
                  className="hidden h-px flex-1 bg-black/[0.07] sm:block"
                />
              </div>

              <div className="grid gap-4">

                {addressList.map((address) => (
                  <article
                    key={address.id}
                    data-ocean-address-card
                    className={`group relative overflow-hidden rounded-[20px] border transition-all duration-300 ${
                      address.is_default
                        ? "border-black/[0.16] bg-white shadow-[0_16px_45px_rgba(0,0,0,0.055)]"
                        : "border-black/[0.08] bg-white hover:-translate-y-[1px] hover:border-black/[0.15] hover:shadow-[0_14px_40px_rgba(0,0,0,0.045)]"
                    }`}
                  >

                    {/* Default accent */}

                    {address.is_default && (
                      <div
                        data-ocean-default-accent
                        className="absolute left-0 top-0 h-full w-1 bg-black"
                      />
                    )}

                    <div className="p-5 sm:p-7">

                      <div className="flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">

                        {/* =================================================
                            ADDRESS INFORMATION
                        ================================================== */}

                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-3">

                            <h2
                              data-ocean-heading
                              className="text-lg font-semibold tracking-[-0.02em]"
                            >
                              {address.address_name || "Address"}
                            </h2>

                            {address.is_default && (
                              <span
                                data-ocean-default-badge
                                className="inline-flex items-center rounded-full bg-black px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                              >
                                Default
                              </span>
                            )}

                          </div>

                          <div className="mt-6 grid gap-x-12 gap-y-6 sm:grid-cols-[minmax(220px,1fr)_minmax(180px,auto)]">

                            <div
                              data-ocean-address-text
                              className="text-sm leading-6 text-black/55"
                            >
                              <p
                                data-ocean-heading
                                className="font-semibold text-black"
                              >
                                {address.full_name}
                              </p>

                              <p className="mt-1">
                                {address.phone}
                              </p>

                              <div className="mt-4">
                                <p>
                                  {address.address_line_1}
                                </p>

                                {address.address_line_2 && (
                                  <p>
                                    {address.address_line_2}
                                  </p>
                                )}

                                <p>
                                  {address.city},{" "}
                                  {address.state}{" "}
                                  {address.postal_code}
                                </p>

                                <p>
                                  {address.country}
                                </p>
                              </div>
                            </div>

                            <div
                              data-ocean-destination
                              className="flex flex-col justify-end text-xs leading-5 text-black/35 sm:border-l sm:border-black/[0.07] sm:pl-6"
                            >
                              <span
                                data-ocean-muted
                                className="font-semibold uppercase tracking-[0.12em] text-black/30"
                              >
                                Delivery destination
                              </span>

                              <span className="mt-1">
                                {address.city},{" "}
                                {address.state}
                              </span>
                            </div>

                          </div>
                        </div>

                        {/* =================================================
                            ACTIONS
                        ================================================== */}

                        <div
                          data-ocean-actions
                          className="flex shrink-0 items-center justify-between border-t border-black/[0.07] pt-5 lg:min-w-[130px] lg:flex-col lg:items-end lg:border-t-0 lg:pt-0"
                        >
                          <a
                            href={`/account/addresses/${address.id}/edit`}
                            data-ocean-edit
                            className="group/edit inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200 hover:text-black/55"
                          >
                            Edit

                            <span
                              aria-hidden="true"
                              className="transition-transform duration-200 group-hover/edit:translate-x-0.5"
                            >
                              →
                            </span>
                          </a>

                          {!address.is_default ? (
                            <span
                              data-ocean-muted
                              className="text-[11px] text-black/30 lg:mt-8"
                            >
                              Default can be changed later
                            </span>
                          ) : (
                            <span
                              data-ocean-muted
                              className="text-[11px] font-medium uppercase tracking-[0.1em] text-black/30 lg:mt-8"
                            >
                              Primary address
                            </span>
                          )}
                        </div>

                      </div>
                    </div>
                  </article>
                ))}

              </div>
            </section>
          )}

          {/* =====================================================
              FOOTER NAVIGATION
          ====================================================== */}

          <footer
            data-ocean-footer
            className="mt-12 flex flex-col gap-4 border-t border-black/[0.08] pt-7 sm:flex-row sm:items-center sm:justify-between"
          >
            <a
              href="/account"
              data-ocean-back
              className="group inline-flex items-center gap-2 text-sm font-medium text-black/45 transition-colors duration-200 hover:text-black"
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-0.5"
              >
                ←
              </span>

              Back to account
            </a>

            <p
              data-ocean-muted
              className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/25"
            >
              Where every thread has a story.
            </p>
          </footer>

        </div>
      </main>

      <style>{oceanStyles}</style>
    </>
  );
}


/* ===============================================================
   OCEAN MODE
   =============================================================== */

const oceanStyles = `
  /* ============================================================
     MAIN PAGE
  ============================================================ */

  html.ocean-mode [data-ocean-addresses-page] {
    background:
      radial-gradient(
        circle at 82% 8%,
        rgba(43, 190, 207, 0.08),
        transparent 30%
      ),
      #041d25 !important;

    color: #edfafd !important;
  }


  /* ============================================================
   HEADER — BLEND INTO PAGE
============================================================ */

html.ocean-mode [data-ocean-header] {
  background: transparent !important;
  border-color: rgba(105, 209, 222, 0.11) !important;
  box-shadow: none !important;
}


  html.ocean-mode [data-ocean-heading] {
    color: #ecfafc !important;
  }


  html.ocean-mode [data-ocean-muted] {
    color: rgba(126, 205, 218, 0.50) !important;
  }


  html.ocean-mode [data-ocean-copy] {
    color: rgba(183, 222, 229, 0.55) !important;
  }


  /* ============================================================
     PRIMARY BUTTON
  ============================================================ */

  html.ocean-mode [data-ocean-primary-button] {
    background:
      linear-gradient(
        135deg,
        #5edce8,
        #39c3d3
      ) !important;

    color: #03252d !important;

    box-shadow:
      0 10px 30px rgba(42, 196, 215, 0.10) !important;
  }


  html.ocean-mode [data-ocean-primary-button]:hover {
    background:
      linear-gradient(
        135deg,
        #74e5ee,
        #4bd0df
      ) !important;

    color: #03252d !important;

    box-shadow:
      0 14px 38px rgba(42, 196, 215, 0.20) !important;
  }


  /* ============================================================
     CARDS
  ============================================================ */

  html.ocean-mode [data-ocean-card],
  html.ocean-mode [data-ocean-address-card] {
    background:
      linear-gradient(
        145deg,
        rgba(7, 45, 54, 0.98),
        rgba(4, 29, 37, 0.98)
      ) !important;

    border-color: rgba(104, 209, 222, 0.12) !important;

    box-shadow:
      0 18px 55px rgba(0, 0, 0, 0.20) !important;
  }


  html.ocean-mode [data-ocean-address-card]:hover {
    border-color: rgba(104, 209, 222, 0.22) !important;

    box-shadow:
      0 20px 60px rgba(0, 0, 0, 0.26) !important;
  }


  /* ============================================================
     EMPTY STATE
  ============================================================ */

  html.ocean-mode [data-ocean-icon] {
    background: rgba(255, 255, 255, 0.025) !important;

    border-color: rgba(104, 209, 222, 0.13) !important;

    color: #83dce7 !important;
  }


  html.ocean-mode [data-ocean-top-line] {
    background:
      linear-gradient(
        to right,
        transparent,
        rgba(88, 209, 223, 0.24),
        transparent
      ) !important;
  }


  /* ============================================================
     DIVIDERS
  ============================================================ */

  html.ocean-mode [data-ocean-divider],
  html.ocean-mode [data-ocean-footer],
  html.ocean-mode [data-ocean-actions] {
    border-color: rgba(104, 209, 222, 0.10) !important;
  }


  /* ============================================================
     DEFAULT ACCENT
  ============================================================ */

  html.ocean-mode [data-ocean-default-accent] {
    background:
      linear-gradient(
        to bottom,
        #67dce7,
        #32bdcf
      ) !important;
  }


  /* ============================================================
     DEFAULT BADGE
  ============================================================ */

  html.ocean-mode [data-ocean-default-badge] {
    background:
      linear-gradient(
        135deg,
        #5edce8,
        #39c3d3
      ) !important;

    color: #03252d !important;
  }


  /* ============================================================
     ADDRESS TEXT
  ============================================================ */

  html.ocean-mode [data-ocean-address-text] {
    color: rgba(185, 222, 229, 0.58) !important;
  }


  html.ocean-mode [data-ocean-destination] {
    border-color: rgba(104, 209, 222, 0.10) !important;

    color: rgba(160, 211, 220, 0.48) !important;
  }


  /* ============================================================
     EDIT
  ============================================================ */

  html.ocean-mode [data-ocean-edit] {
    color: #d9f3f6 !important;
  }


  html.ocean-mode [data-ocean-edit]:hover {
    color: #68dce8 !important;
  }


  /* ============================================================
     BACK TO ACCOUNT
  ============================================================ */

  html.ocean-mode [data-ocean-back] {
    color: rgba(167, 215, 222, 0.52) !important;
  }


  html.ocean-mode [data-ocean-back]:hover {
    color: #e7fafc !important;
  }


  /* ============================================================
     SMOOTH MODE TRANSITION
  ============================================================ */

  html.ocean-mode [data-ocean-addresses-page],
  html.ocean-mode [data-ocean-card],
  html.ocean-mode [data-ocean-address-card],
  html.ocean-mode [data-ocean-primary-button],
  html.ocean-mode [data-ocean-icon] {
    transition:
      background-color 450ms ease,
      border-color 450ms ease,
      color 450ms ease,
      box-shadow 450ms ease;
  }
`;