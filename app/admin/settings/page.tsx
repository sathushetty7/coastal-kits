import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminSettingsPage() {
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

  /*
   * =========================================================
   * STORE SETTINGS
   * =========================================================
   */

  const { data: storeSettings } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "store")
    .single();

  const settings = storeSettings?.value ?? {};

  const shippingFeePaise =
    typeof settings.shipping_fee_paise === "number"
      ? settings.shipping_fee_paise
      : 4900;

  const gstRate =
    typeof settings.gst_rate === "number"
      ? settings.gst_rate
      : 5;

  const pricesIncludeGst =
    settings.prices_include_gst !== false;

  /*
   * =========================================================
   * SAVE SETTINGS
   * =========================================================
   */

  async function saveSettings(formData: FormData) {
    "use server";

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

    const shippingFee = Number(
      formData.get("shippingFee") ?? 49,
    );

    const gst = Number(
      formData.get("gstRate") ?? 5,
    );

    const includeGst =
      formData.get("pricesIncludeGst") === "on";

    if (
      !Number.isFinite(shippingFee) ||
      shippingFee < 0
    ) {
      throw new Error(
        "Invalid shipping fee.",
      );
    }

    if (
      !Number.isFinite(gst) ||
      gst < 0 ||
      gst > 100
    ) {
      throw new Error(
        "Invalid GST rate.",
      );
    }

    const { data: currentStore } =
      await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "store")
        .single();

    const currentValue =
      currentStore?.value ?? {};

    const updatedValue = {
      ...currentValue,

      name: "Coastal Kits",

      tagline:
        "Where every thread has a story.",

      currency: "INR",

      shipping_fee_paise:
        Math.round(
          shippingFee * 100,
        ),

      gst_rate:
        gst,

      prices_include_gst:
        includeGst,
    };

    const {
      error: storeError,
    } = await supabase
      .from("site_settings")
      .upsert(
        {
          key: "store",
          value: updatedValue,
          updated_at:
            new Date().toISOString(),
        },
        {
          onConflict: "key",
        },
      );

    if (storeError) {
      throw new Error(
        storeError.message,
      );
    }

    redirect(
      "/admin/settings?saved=1",
    );
  }

  return (
    <main
      className="
        min-h-screen
        w-full
        bg-[#f5f5f2]
        text-[#111111]
        selection:bg-black
        selection:text-white

        [.ocean-mode_&]:bg-[#031920]
        [.ocean-mode_&]:text-white
        [.ocean-mode_&]:selection:bg-cyan-300
        [.ocean-mode_&]:selection:text-[#031920]
      "
    >
      <div
        className="
          mx-auto
          w-full
          max-w-[1080px]
          px-5
          py-7
          sm:px-7
          sm:py-10
          lg:px-10
          lg:py-14
        "
      >

        {/* =================================================
            TOP NAV
        ================================================= */}

        <div
          className="
            mb-10
            flex
            items-center
            justify-between
            gap-4
          "
        >
          <a
            href="/admin"
            className="
              group
              inline-flex
              items-center
              gap-2
              text-[13px]
              font-medium
              tracking-[-0.01em]
              text-black/50
              transition-colors
              duration-200
              hover:text-black
              focus:outline-none
              focus-visible:text-black

              [.ocean-mode_&]:text-cyan-100/45
              [.ocean-mode_&]:hover:text-cyan-200
              [.ocean-mode_&]:focus-visible:text-cyan-200
            "
          >
            <span
              aria-hidden="true"
              className="
                transition-transform
                duration-200
                group-hover:-translate-x-0.5

                [.ocean-mode_&]:text-cyan-300/70
              "
            >
              ←
            </span>

            <span>
              Admin Dashboard
            </span>
          </a>

          <div
            className="
              hidden
              items-center
              gap-2
              sm:flex
            "
          >
            <span
              className="
                h-1.5
                w-1.5
                rounded-full
                bg-black/60

                [.ocean-mode_&]:bg-cyan-300
                [.ocean-mode_&]:shadow-[0_0_12px_rgba(103,232,249,0.7)]
              "
            />

            <span
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.22em]
                text-black/35

                [.ocean-mode_&]:text-cyan-200/45
              "
            >
              Coastal Kits Admin
            </span>
          </div>
        </div>


        {/* =================================================
            HERO

            IMPORTANT:
            This section is deliberately TRANSPARENT.
            It must never become a dark rectangular block
            when Ocean Mode is enabled.
        ================================================= */}

        <header
          className="
            relative
            overflow-visible
            border-b
            border-black/[0.09]
            bg-transparent
            pb-10
            sm:pb-12

            [.ocean-mode_&]:!border-cyan-300/[0.10]
            [.ocean-mode_&]:!bg-transparent
            [.ocean-mode_&]:!shadow-none
          "
        >
          <div className="max-w-[760px]">

            <div
              className="
                mb-5
                flex
                items-center
                gap-3
              "
            >
              <span
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.28em]
                  text-black/35

                  [.ocean-mode_&]:text-cyan-300/60
                "
              >
                Store Management
              </span>

              <span
                className="
                  h-px
                  w-8
                  bg-black/15

                  [.ocean-mode_&]:bg-cyan-300/20
                "
              />

              <span
                className="
                  text-[10px]
                  font-medium
                  uppercase
                  tracking-[0.2em]
                  text-black/25

                  [.ocean-mode_&]:text-white/25
                "
              >
                Checkout
              </span>
            </div>


            <h1
              className="
                bg-transparent
                text-[clamp(2.5rem,6vw,4.6rem)]
                font-semibold
                leading-[0.95]
                tracking-[-0.055em]
                text-black

                [.ocean-mode_&]:!bg-transparent
                [.ocean-mode_&]:text-white
              "
            >
              Checkout & Store
            </h1>


            <p
              className="
                mt-6
                max-w-[650px]
                bg-transparent
                text-[15px]
                leading-7
                tracking-[-0.01em]
                text-black/45
                sm:text-[16px]

                [.ocean-mode_&]:!bg-transparent
                [.ocean-mode_&]:text-white/45
              "
            >
              Configure the core commercial settings that
              shape how Coastal Kits calculates delivery
              charges, GST and displayed product prices.
            </p>
          </div>


          {/* Decorative CK stays transparent */}

          <div
            className="
              pointer-events-none
              absolute
              -bottom-7
              right-0
              hidden
              select-none
              bg-transparent
              text-[100px]
              font-semibold
              leading-none
              tracking-[-0.08em]
              text-black/[0.025]
              lg:block

              [.ocean-mode_&]:!bg-transparent
              [.ocean-mode_&]:text-cyan-300/[0.035]
            "
          >
            CK
          </div>
        </header>


        {/* =================================================
            SETTINGS FORM
        ================================================= */}

        <form
          action={saveSettings}
          className="
            mt-8
            space-y-6
            sm:mt-10
          "
        >

          {/* =================================================
              DELIVERY
          ================================================= */}

          <section
            className="
              overflow-hidden
              rounded-[24px]
              border
              border-black/[0.07]
              bg-white
              shadow-[0_18px_55px_-42px_rgba(0,0,0,0.45)]
              transition-colors
              duration-300

              [.ocean-mode_&]:border-cyan-300/[0.10]
              [.ocean-mode_&]:bg-[#06252f]
              [.ocean-mode_&]:shadow-[0_20px_60px_-40px_rgba(0,210,240,0.20)]
            "
          >
            <div
              className="
                p-6
                sm:p-8
                lg:p-10
              "
            >

              <div
                className="
                  flex
                  flex-col
                  gap-2
                  sm:flex-row
                  sm:items-end
                  sm:justify-between
                "
              >

                <div>
                  <p
                    className="
                      text-[10px]
                      font-semibold
                      uppercase
                      tracking-[0.25em]
                      text-black/35

                      [.ocean-mode_&]:text-cyan-300/55
                    "
                  >
                    Fulfillment
                  </p>

                  <h2
                    className="
                      mt-2
                      text-xl
                      font-semibold
                      tracking-[-0.025em]

                      [.ocean-mode_&]:text-white
                    "
                  >
                    Delivery
                  </h2>
                </div>

                <span
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.18em]
                    text-black/25

                    [.ocean-mode_&]:text-white/25
                  "
                >
                  Per Order
                </span>
              </div>


              <p
                className="
                  mt-3
                  max-w-[620px]
                  text-sm
                  leading-6
                  text-black/40

                  [.ocean-mode_&]:text-white/40
                "
              >
                Set the standard delivery charge applied once
                to each order.
              </p>


              <div className="mt-7 max-w-sm">

                <label
                  htmlFor="shippingFee"
                  className="
                    mb-2.5
                    block
                    text-sm
                    font-medium

                    [.ocean-mode_&]:text-white/80
                  "
                >
                  Standard delivery charge
                </label>

                <div className="relative">

                  <span
                    className="
                      pointer-events-none
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-sm
                      font-medium
                      text-black/35

                      [.ocean-mode_&]:text-cyan-200/50
                    "
                  >
                    ₹
                  </span>

                  <input
                    id="shippingFee"
                    name="shippingFee"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={
                      shippingFeePaise / 100
                    }
                    className="
                      h-14
                      w-full
                      rounded-xl
                      border
                      border-black/[0.10]
                      bg-[#fafaf8]
                      pl-9
                      pr-4
                      text-sm
                      font-medium
                      text-black
                      outline-none
                      transition-all
                      duration-200
                      hover:border-black/20
                      focus:border-black
                      focus:bg-white
                      focus:ring-4
                      focus:ring-black/[0.05]

                      [.ocean-mode_&]:border-cyan-300/[0.12]
                      [.ocean-mode_&]:bg-[#082f3a]
                      [.ocean-mode_&]:text-white
                      [.ocean-mode_&]:placeholder:text-white/20
                      [.ocean-mode_&]:caret-cyan-300
                      [.ocean-mode_&]:hover:border-cyan-300/25
                      [.ocean-mode_&]:focus:border-cyan-300/45
                      [.ocean-mode_&]:focus:bg-[#093945]
                      [.ocean-mode_&]:focus:ring-cyan-300/[0.10]
                    "
                  />
                </div>


                <p
                  className="
                    mt-2.5
                    text-xs
                    leading-5
                    text-black/30

                    [.ocean-mode_&]:text-white/30
                  "
                >
                  Enter the delivery charge in Indian rupees.
                </p>

              </div>
            </div>
          </section>


          {/* =================================================
              GST
          ================================================= */}

          <section
            className="
              overflow-hidden
              rounded-[24px]
              border
              border-black/[0.07]
              bg-white
              shadow-[0_18px_55px_-42px_rgba(0,0,0,0.45)]
              transition-colors
              duration-300

              [.ocean-mode_&]:border-cyan-300/[0.10]
              [.ocean-mode_&]:bg-[#06252f]
              [.ocean-mode_&]:shadow-[0_20px_60px_-40px_rgba(0,210,240,0.20)]
            "
          >
            <div
              className="
                p-6
                sm:p-8
                lg:p-10
              "
            >

              <div
                className="
                  flex
                  flex-col
                  gap-2
                  sm:flex-row
                  sm:items-end
                  sm:justify-between
                "
              >

                <div>
                  <p
                    className="
                      text-[10px]
                      font-semibold
                      uppercase
                      tracking-[0.25em]
                      text-black/35

                      [.ocean-mode_&]:text-cyan-300/55
                    "
                  >
                    Tax
                  </p>

                  <h2
                    className="
                      mt-2
                      text-xl
                      font-semibold
                      tracking-[-0.025em]

                      [.ocean-mode_&]:text-white
                    "
                  >
                    GST
                  </h2>
                </div>

                <span
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.18em]
                    text-black/25

                    [.ocean-mode_&]:text-white/25
                  "
                >
                  India
                </span>
              </div>


              <p
                className="
                  mt-3
                  max-w-[620px]
                  text-sm
                  leading-6
                  text-black/40

                  [.ocean-mode_&]:text-white/40
                "
              >
                Configure the GST rate used by the store and
                control whether displayed product prices
                already include the tax amount.
              </p>


              <div className="mt-7 max-w-sm">

                <label
                  htmlFor="gstRate"
                  className="
                    mb-2.5
                    block
                    text-sm
                    font-medium

                    [.ocean-mode_&]:text-white/80
                  "
                >
                  GST rate
                </label>

                <div className="relative">

                  <input
                    id="gstRate"
                    name="gstRate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    defaultValue={gstRate}
                    className="
                      h-14
                      w-full
                      rounded-xl
                      border
                      border-black/[0.10]
                      bg-[#fafaf8]
                      px-4
                      pr-10
                      text-sm
                      font-medium
                      text-black
                      outline-none
                      transition-all
                      duration-200
                      hover:border-black/20
                      focus:border-black
                      focus:bg-white
                      focus:ring-4
                      focus:ring-black/[0.05]

                      [.ocean-mode_&]:border-cyan-300/[0.12]
                      [.ocean-mode_&]:bg-[#082f3a]
                      [.ocean-mode_&]:text-white
                      [.ocean-mode_&]:caret-cyan-300
                      [.ocean-mode_&]:hover:border-cyan-300/25
                      [.ocean-mode_&]:focus:border-cyan-300/45
                      [.ocean-mode_&]:focus:bg-[#093945]
                      [.ocean-mode_&]:focus:ring-cyan-300/[0.10]
                    "
                  />

                  <span
                    className="
                      pointer-events-none
                      absolute
                      right-4
                      top-1/2
                      -translate-y-1/2
                      text-sm
                      font-medium
                      text-black/35

                      [.ocean-mode_&]:text-cyan-200/50
                    "
                  >
                    %
                  </span>
                </div>
              </div>


              {/* GST INCLUDE CHECKBOX */}

              <label
                className="
                  mt-7
                  flex
                  cursor-pointer
                  items-start
                  gap-3
                  rounded-2xl
                  border
                  border-black/[0.07]
                  bg-[#fafaf8]
                  p-4
                  transition-colors
                  duration-200
                  hover:bg-[#f4f4f1]
                  sm:p-5

                  [.ocean-mode_&]:border-cyan-300/[0.10]
                  [.ocean-mode_&]:bg-[#082f3a]
                  [.ocean-mode_&]:hover:bg-[#0a3945]
                "
              >

                <input
                  type="checkbox"
                  name="pricesIncludeGst"
                  defaultChecked={
                    pricesIncludeGst
                  }
                  className="
                    mt-1
                    h-4
                    w-4
                    shrink-0
                    accent-black

                    [.ocean-mode_&]:accent-cyan-300
                  "
                />

                <span>

                  <span
                    className="
                      block
                      text-sm
                      font-semibold
                      tracking-[-0.01em]

                      [.ocean-mode_&]:text-white
                    "
                  >
                    Product prices include GST
                  </span>

                  <span
                    className="
                      mt-1.5
                      block
                      max-w-[650px]
                      text-xs
                      leading-5
                      text-black/40

                      [.ocean-mode_&]:text-white/40
                    "
                  >
                    When enabled, the displayed product price
                    already includes the configured GST amount.
                  </span>

                </span>
              </label>

            </div>
          </section>


          {/* =================================================
              SAVE
          ================================================= */}

          <div
            className="
              flex
              flex-col
              items-stretch
              gap-3
              border-t
              border-black/[0.08]
              pt-6
              sm:flex-row
              sm:items-center
              sm:justify-between

              [.ocean-mode_&]:border-cyan-300/[0.10]
            "
          >

            <div>

              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                  text-black/30

                  [.ocean-mode_&]:text-cyan-300/50
                "
              >
                Store Configuration
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-black/35

                  [.ocean-mode_&]:text-white/30
                "
              >
                Changes apply to the store after saving.
              </p>

            </div>


            <button
              type="submit"
              className="
                group
                inline-flex
                h-14
                items-center
                justify-center
                gap-2
                rounded-full
                bg-[#111111]
                px-8
                text-sm
                font-semibold
                text-white
                shadow-[0_14px_30px_-18px_rgba(0,0,0,0.7)]
                transition-all
                duration-200
                hover:-translate-y-0.5
                hover:bg-black
                hover:shadow-[0_18px_35px_-18px_rgba(0,0,0,0.75)]
                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-black
                focus-visible:ring-offset-2

                [.ocean-mode_&]:border
                [.ocean-mode_&]:border-cyan-300/[0.12]
                [.ocean-mode_&]:bg-[#087083]
                [.ocean-mode_&]:text-white
                [.ocean-mode_&]:shadow-[0_14px_35px_-18px_rgba(0,220,255,0.40)]
                [.ocean-mode_&]:hover:bg-[#0a8095]
                [.ocean-mode_&]:hover:shadow-[0_18px_40px_-18px_rgba(0,220,255,0.50)]
                [.ocean-mode_&]:focus-visible:ring-cyan-300
              "
            >
              <span>
                Save Settings
              </span>

              <span
                aria-hidden="true"
                className="
                  text-white/40
                  transition-transform
                  duration-200
                  group-hover:translate-x-0.5

                  [.ocean-mode_&]:text-cyan-100/65
                "
              >
                →
              </span>
            </button>

          </div>

        </form>


        {/* =================================================
            CURRENT CONFIGURATION
        ================================================= */}

        <section
          className="
            mt-8
            overflow-hidden
            rounded-[24px]
            border
            border-black/[0.07]
            bg-white
            sm:mt-10

            [.ocean-mode_&]:border-cyan-300/[0.10]
            [.ocean-mode_&]:bg-[#06252f]
          "
        >

          <div
            className="
              p-6
              sm:p-8
              lg:p-10
            "
          >

            <div
              className="
                border-b
                border-black/[0.07]
                pb-6

                [.ocean-mode_&]:border-cyan-300/[0.09]
              "
            >

              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.25em]
                  text-black/35

                  [.ocean-mode_&]:text-cyan-300/55
                "
              >
                Current Configuration
              </p>

              <h2
                className="
                  mt-2
                  text-xl
                  font-semibold
                  tracking-[-0.025em]

                  [.ocean-mode_&]:text-white
                "
              >
                Store settings
              </h2>

              <p
                className="
                  mt-2
                  text-sm
                  leading-6
                  text-black/35

                  [.ocean-mode_&]:text-white/35
                "
              >
                A quick overview of the values currently
                configured for checkout.
              </p>

            </div>


            <div
              className="
                divide-y
                divide-black/[0.07]

                [.ocean-mode_&]:divide-cyan-300/[0.08]
              "
            >

              <ConfigurationRow
                label="Delivery"
                value={`₹${(
                  shippingFeePaise / 100
                ).toFixed(0)}`}
              />

              <ConfigurationRow
                label="GST"
                value={`${gstRate}%`}
              />

              <ConfigurationRow
                label="Prices include GST"
                value={
                  pricesIncludeGst
                    ? "Yes"
                    : "No"
                }
              />

            </div>

          </div>

        </section>


        {/* =================================================
            FOOTER
        ================================================= */}

        <div
          className="
            flex
            flex-col
            gap-2
            px-1
            pb-4
            pt-8
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

          <p
            className="
              text-[10px]
              font-medium
              uppercase
              tracking-[0.2em]
              text-black/25

              [.ocean-mode_&]:text-cyan-300/30
            "
          >
            Coastal Kits
          </p>

          <p
            className="
              text-xs
              text-black/25

              [.ocean-mode_&]:text-white/25
            "
          >
            Store settings are managed securely by
            administrators.
          </p>

        </div>

      </div>


      {/* =================================================
          MICRO INTERACTIONS
      ================================================= */}

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          form > section,
          form > div,
          main section {
            animation: coastalSettingsReveal 480ms
              cubic-bezier(0.22, 1, 0.36, 1)
              both;
          }

          form > section:nth-child(2) {
            animation-delay: 50ms;
          }

          form > div {
            animation-delay: 100ms;
          }

          main section {
            animation-delay: 140ms;
          }
        }

        @keyframes coastalSettingsReveal {
          from {
            opacity: 0;
            transform: translateY(8px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </main>
  );
}


/*
 * =========================================================
 * CONFIGURATION ROW
 * =========================================================
 */

function ConfigurationRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-6
        py-5
      "
    >

      <span
        className="
          text-sm
          text-black/40

          [.ocean-mode_&]:text-white/40
        "
      >
        {label}
      </span>


      <span
        className="
          text-sm
          font-semibold
          tracking-[-0.01em]
          text-black

          [.ocean-mode_&]:text-cyan-100/90
        "
      >
        {value}
      </span>

    </div>
  );
}