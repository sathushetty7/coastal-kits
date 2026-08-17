import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function NewAddressPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/account/login");
  }

  async function createAddress(formData: FormData) {
    "use server";

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/account/login");
    }

    const fullName = String(formData.get("fullName") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const addressName = String(formData.get("addressName") ?? "").trim();
    const addressLine1 = String(formData.get("addressLine1") ?? "").trim();
    const addressLine2 = String(formData.get("addressLine2") ?? "").trim();
    const city = String(formData.get("city") ?? "").trim();
    const state = String(formData.get("state") ?? "").trim();
    const postalCode = String(formData.get("postalCode") ?? "").trim();
    const country = String(formData.get("country") ?? "India").trim();
    const isDefault = formData.get("isDefault") === "on";

    if (
      !fullName ||
      !phone ||
      !addressLine1 ||
      !city ||
      !state ||
      !postalCode
    ) {
      throw new Error("Please fill in all required fields.");
    }

    const { data: existingAddresses } = await supabase
      .from("addresses")
      .select("id")
      .eq("user_id", user.id);

    const shouldBeDefault =
      isDefault ||
      !existingAddresses ||
      existingAddresses.length === 0;

    if (shouldBeDefault) {
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
    }

    const { error } = await supabase.from("addresses").insert({
      user_id: user.id,
      address_name: addressName || "Address",
      full_name: fullName,
      phone,
      address_line_1: addressLine1,
      address_line_2: addressLine2 || null,
      city,
      state,
      postal_code: postalCode,
      country: country || "India",
      is_default: shouldBeDefault,
    });

    if (error) {
      throw new Error(error.message);
    }

    redirect("/account/addresses");
  }

  return (
    <>
      <main
        data-ocean-address-page
        className="min-h-screen bg-[#fafafa] text-[#111]"
      >
        <div className="mx-auto max-w-[1180px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[280px_minmax(0,760px)] lg:gap-16 xl:gap-24">

            {/* =================================================
                EDITORIAL SIDEBAR
            ================================================== */}

            <aside className="lg:pt-3">
              <div className="max-w-sm">
                <p
                  data-ocean-address-muted
                  className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/45"
                >
                  My Account
                </p>

                <h1
                  data-ocean-address-heading
                  className="mt-4 text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
                >
                  Add
                  <br />
                  address
                </h1>

                <div
                  data-ocean-address-line
                  className="mt-7 hidden h-px w-12 bg-black/20 lg:block"
                />

                <p
                  data-ocean-address-copy
                  className="mt-5 max-w-[250px] text-sm leading-6 text-black/50"
                >
                  Save a delivery address for a faster, smoother Coastal Kits
                  checkout experience.
                </p>

                <p
                  data-ocean-address-muted
                  className="mt-10 hidden text-[11px] font-medium uppercase tracking-[0.2em] text-black/30 lg:block"
                >
                  Where every thread has a story.
                </p>
              </div>
            </aside>

            {/* =================================================
                FORM
            ================================================== */}

            <section className="min-w-0">

              <div
                data-ocean-address-card
                className="overflow-hidden rounded-[24px] border border-black/[0.08] bg-white shadow-[0_18px_60px_rgba(0,0,0,0.05)]"
              >

                {/* Form header */}

                <div
                  data-ocean-address-section-border
                  className="border-b border-black/[0.07] px-5 py-6 sm:px-8 sm:py-7"
                >
                  <p
                    data-ocean-address-muted
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-black/35"
                  >
                    Delivery details
                  </p>

                  <p
                    data-ocean-address-copy
                    className="mt-2 text-sm leading-6 text-black/50"
                  >
                    Fields marked with an asterisk are required.
                  </p>
                </div>

                <form
                  action={createAddress}
                  className="px-5 py-7 sm:px-8 sm:py-9"
                >
                  <div className="space-y-10">

                    {/* =================================================
                        ADDRESS IDENTITY
                    ================================================== */}

                    <section>
                      <div className="mb-5">
                        <h2
                          data-ocean-address-heading
                          className="text-base font-semibold tracking-[-0.01em]"
                        >
                          Address details
                        </h2>

                        <p
                          data-ocean-address-copy
                          className="mt-1 text-xs leading-5 text-black/45"
                        >
                          Give this address a name so you can recognize it
                          quickly.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="addressName"
                          data-ocean-address-label
                          className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                        >
                          Address name
                        </label>

                        <input
                          id="addressName"
                          name="addressName"
                          type="text"
                          placeholder="Home, College, Work..."
                          className="w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                        />
                      </div>
                    </section>

                    {/* =================================================
                        CONTACT INFORMATION
                    ================================================== */}

                    <section
                      data-ocean-address-section-border
                      className="border-t border-black/[0.07] pt-9"
                    >
                      <div className="mb-5">
                        <h2
                          data-ocean-address-heading
                          className="text-base font-semibold tracking-[-0.01em]"
                        >
                          Contact information
                        </h2>

                        <p
                          data-ocean-address-copy
                          className="mt-1 text-xs leading-5 text-black/45"
                        >
                          Use the details our delivery partner can reach you
                          on.
                        </p>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">

                        <div>
                          <label
                            htmlFor="fullName"
                            data-ocean-address-label
                            className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                          >
                            Full name *
                          </label>

                          <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            required
                            autoComplete="name"
                            className="w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="phone"
                            data-ocean-address-label
                            className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                          >
                            Phone *
                          </label>

                          <input
                            id="phone"
                            name="phone"
                            type="tel"
                            required
                            autoComplete="tel"
                            className="w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                          />
                        </div>

                      </div>
                    </section>

                    {/* =================================================
                        DELIVERY ADDRESS
                    ================================================== */}

                    <section
                      data-ocean-address-section-border
                      className="border-t border-black/[0.07] pt-9"
                    >
                      <div className="mb-5">
                        <h2
                          data-ocean-address-heading
                          className="text-base font-semibold tracking-[-0.01em]"
                        >
                          Delivery address
                        </h2>

                        <p
                          data-ocean-address-copy
                          className="mt-1 text-xs leading-5 text-black/45"
                        >
                          Enter the address exactly as it should appear for
                          delivery.
                        </p>
                      </div>

                      <div className="space-y-5">

                        <div>
                          <label
                            htmlFor="addressLine1"
                            data-ocean-address-label
                            className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                          >
                            Address line 1 *
                          </label>

                          <input
                            id="addressLine1"
                            name="addressLine1"
                            type="text"
                            required
                            autoComplete="address-line1"
                            placeholder="House number, street, area"
                            className="w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="addressLine2"
                            data-ocean-address-label
                            className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                          >
                            Address line 2

                            <span
                              data-ocean-address-optional
                              className="ml-2 font-normal normal-case tracking-normal text-black/30"
                            >
                              Optional
                            </span>
                          </label>

                          <input
                            id="addressLine2"
                            name="addressLine2"
                            type="text"
                            autoComplete="address-line2"
                            placeholder="Apartment, landmark, etc."
                            className="w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                          />
                        </div>

                      </div>
                    </section>

                    {/* =================================================
                        LOCATION
                    ================================================== */}

                    <section
                      data-ocean-address-section-border
                      className="border-t border-black/[0.07] pt-9"
                    >
                      <div className="mb-5">
                        <h2
                          data-ocean-address-heading
                          className="text-base font-semibold tracking-[-0.01em]"
                        >
                          Location
                        </h2>

                        <p
                          data-ocean-address-copy
                          className="mt-1 text-xs leading-5 text-black/45"
                        >
                          Help us route your order to the right destination.
                        </p>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">

                        <div>
                          <label
                            htmlFor="city"
                            data-ocean-address-label
                            className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                          >
                            City *
                          </label>

                          <input
                            id="city"
                            name="city"
                            type="text"
                            required
                            autoComplete="address-level2"
                            className="w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="state"
                            data-ocean-address-label
                            className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                          >
                            State *
                          </label>

                          <input
                            id="state"
                            name="state"
                            type="text"
                            required
                            autoComplete="address-level1"
                            className="w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                          />
                        </div>

                      </div>

                      <div className="mt-5 grid gap-5 sm:grid-cols-2">

                        <div>
                          <label
                            htmlFor="postalCode"
                            data-ocean-address-label
                            className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                          >
                            PIN code *
                          </label>

                          <input
                            id="postalCode"
                            name="postalCode"
                            type="text"
                            required
                            inputMode="numeric"
                            autoComplete="postal-code"
                            className="w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="country"
                            data-ocean-address-label
                            className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                          >
                            Country
                          </label>

                          <input
                            id="country"
                            name="country"
                            type="text"
                            defaultValue="India"
                            autoComplete="country-name"
                            className="w-full rounded-[12px] border border-black/[0.10] bg-black/[0.025] px-4 text-sm text-black outline-none transition-all duration-200 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04] h-[54px]"
                          />
                        </div>

                      </div>
                    </section>

                    {/* =================================================
                        DEFAULT ADDRESS
                    ================================================== */}

                    <section
                      data-ocean-address-section-border
                      className="border-t border-black/[0.07] pt-8"
                    >
                      <label
                        data-ocean-default-address
                        className="group flex cursor-pointer items-start gap-3.5 rounded-[12px] border border-black/[0.08] bg-black/[0.018] p-4 transition-colors duration-200 hover:bg-black/[0.035]"
                      >
                        <input
                          type="checkbox"
                          name="isDefault"
                          className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer accent-black"
                        />

                        <span>
                          <span
                            data-ocean-address-heading
                            className="block text-sm font-semibold"
                          >
                            Make this my default address
                          </span>

                          <span
                            data-ocean-address-copy
                            className="mt-1 block text-xs leading-5 text-black/45"
                          >
                            Use this address automatically for future orders.
                          </span>
                        </span>
                      </label>
                    </section>
                  </div>

                  {/* =================================================
                      ACTIONS
                  ================================================== */}

                  <div
                    data-ocean-address-section-border
                    className="mt-10 flex flex-col-reverse gap-3 border-t border-black/[0.07] pt-7 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <a
                      href="/account/addresses"
                      data-ocean-cancel
                      className="flex h-[52px] items-center justify-center rounded-full border border-black/[0.13] px-7 text-sm font-semibold transition-all duration-200 hover:border-black/25 hover:bg-black/[0.025] active:scale-[0.99]"
                    >
                      Cancel
                    </a>

                    <button
                      type="submit"
                      data-ocean-save-button
                      className="group flex h-[52px] items-center justify-center gap-3 rounded-full bg-black px-8 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#171717] hover:shadow-[0_10px_25px_rgba(0,0,0,0.16)] active:scale-[0.985]"
                    >
                      Save Address

                      <span
                        aria-hidden="true"
                        className="text-base transition-transform duration-200 group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </button>
                  </div>
                </form>
              </div>

              <p
                data-ocean-address-copy
                className="mt-5 px-1 text-[11px] leading-5 text-black/30"
              >
                Your saved address will be available during checkout for your
                future Coastal Kits orders.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* =========================================================
          OCEAN MODE STYLES
      ========================================================= */}

      <style>{`
        /* =====================================================
           PAGE
        ===================================================== */

        html.ocean-mode [data-ocean-address-page] {
          background:
            radial-gradient(
              circle at 80% 10%,
              rgba(42, 181, 203, 0.08),
              transparent 32%
            ),
            #041d25 !important;

          color: #edfafd !important;
        }


        /* =====================================================
           SIDEBAR
        ===================================================== */

        html.ocean-mode [data-ocean-address-heading] {
          color: #eaf9fc !important;
        }


        html.ocean-mode [data-ocean-address-muted] {
          color: rgba(123, 204, 217, 0.54) !important;
        }


        html.ocean-mode [data-ocean-address-copy] {
          color: rgba(185, 222, 229, 0.56) !important;
        }


        html.ocean-mode [data-ocean-address-line] {
          background: rgba(91, 213, 226, 0.30) !important;
        }


        /* =====================================================
           FORM CARD
        ===================================================== */

        html.ocean-mode [data-ocean-address-card] {
          background:
            linear-gradient(
              145deg,
              rgba(7, 44, 53, 0.98),
              rgba(4, 30, 38, 0.98)
            ) !important;

          border-color: rgba(104, 208, 222, 0.12) !important;

          box-shadow:
            0 24px 70px rgba(0, 0, 0, 0.25) !important;
        }


        /* =====================================================
           DIVIDERS
        ===================================================== */

        html.ocean-mode [data-ocean-address-section-border] {
          border-color: rgba(104, 208, 222, 0.11) !important;
        }


        /* =====================================================
           LABELS
        ===================================================== */

        html.ocean-mode [data-ocean-address-label] {
          color: rgba(198, 231, 236, 0.68) !important;
        }


        html.ocean-mode [data-ocean-address-optional] {
          color: rgba(123, 204, 217, 0.40) !important;
        }


        /* =====================================================
           INPUTS
        ===================================================== */

        html.ocean-mode [data-ocean-address-card] input[type="text"],
        html.ocean-mode [data-ocean-address-card] input[type="tel"] {
          background: rgba(255, 255, 255, 0.035) !important;

          border-color: rgba(115, 209, 222, 0.15) !important;

          color: #ecfbfd !important;

          caret-color: #64d8e6 !important;
        }


        html.ocean-mode
          [data-ocean-address-card]
          input[type="text"]::placeholder,
        html.ocean-mode
          [data-ocean-address-card]
          input[type="tel"]::placeholder {
          color: rgba(170, 215, 222, 0.32) !important;
        }


        html.ocean-mode
          [data-ocean-address-card]
          input[type="text"]:hover,
        html.ocean-mode
          [data-ocean-address-card]
          input[type="tel"]:hover {
          border-color: rgba(105, 216, 230, 0.28) !important;

          background: rgba(255, 255, 255, 0.045) !important;
        }


        html.ocean-mode
          [data-ocean-address-card]
          input[type="text"]:focus,
        html.ocean-mode
          [data-ocean-address-card]
          input[type="tel"]:focus {
          border-color: #55d5e5 !important;

          background: rgba(255, 255, 255, 0.055) !important;

          box-shadow:
            0 0 0 4px rgba(85, 213, 229, 0.09) !important;
        }


        /* Country field */

        html.ocean-mode
          [data-ocean-address-card]
          input[name="country"] {
          background: rgba(255, 255, 255, 0.025) !important;

          border-color: rgba(115, 209, 222, 0.12) !important;

          color: #dff7fa !important;
        }


        /* =====================================================
           DEFAULT ADDRESS
        ===================================================== */

        html.ocean-mode [data-ocean-default-address] {
          background: rgba(255, 255, 255, 0.025) !important;

          border-color: rgba(104, 208, 222, 0.12) !important;
        }


        html.ocean-mode [data-ocean-default-address]:hover {
          background: rgba(82, 211, 225, 0.055) !important;

          border-color: rgba(104, 208, 222, 0.22) !important;
        }


        html.ocean-mode [data-ocean-default-address] input {
          accent-color: #55d8e7 !important;
        }


        /* =====================================================
           CANCEL BUTTON
        ===================================================== */

        html.ocean-mode [data-ocean-cancel] {
          border-color: rgba(104, 208, 222, 0.16) !important;

          color: rgba(218, 246, 249, 0.78) !important;

          background: rgba(255, 255, 255, 0.015) !important;
        }


        html.ocean-mode [data-ocean-cancel]:hover {
          border-color: rgba(104, 208, 222, 0.28) !important;

          background: rgba(104, 208, 222, 0.055) !important;

          color: #effcff !important;
        }


        /* =====================================================
           SAVE BUTTON
        ===================================================== */

        html.ocean-mode [data-ocean-save-button] {
          background:
            linear-gradient(
              135deg,
              #5de0eb,
              #39c4d5
            ) !important;

          color: #03252d !important;

          box-shadow:
            0 10px 30px rgba(48, 199, 216, 0.12) !important;
        }


        html.ocean-mode [data-ocean-save-button]:hover {
          background:
            linear-gradient(
              135deg,
              #75e6ef,
              #4ed0df
            ) !important;

          box-shadow:
            0 14px 35px rgba(48, 199, 216, 0.20) !important;
        }


        /* =====================================================
           SMOOTH TRANSITIONS
        ===================================================== */

        html.ocean-mode [data-ocean-address-page],
        html.ocean-mode [data-ocean-address-card],
        html.ocean-mode [data-ocean-default-address],
        html.ocean-mode [data-ocean-cancel],
        html.ocean-mode [data-ocean-save-button],
        html.ocean-mode [data-ocean-address-card] input {
          transition:
            background-color 450ms ease,
            border-color 450ms ease,
            color 450ms ease,
            box-shadow 450ms ease;
        }
      `}</style>
    </>
  );
}