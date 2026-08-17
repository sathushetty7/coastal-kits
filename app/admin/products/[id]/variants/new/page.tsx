import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type NewVariantPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function NewVariantPage({
  params,
}: NewVariantPageProps) {
  const { id } = await params;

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

  const { data: product } = await supabase
    .from("products")
    .select("id, name, base_price_paise")
    .eq("id", id)
    .single();

  if (!product) {
    notFound();
  }

  async function createVariant(formData: FormData) {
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

    const productId = id;

    const { data: product } = await supabase
      .from("products")
      .select("id")
      .eq("id", productId)
      .single();

    if (!product) {
      notFound();
    }

    const sku = String(formData.get("sku") ?? "").trim();
    const size = String(formData.get("size") ?? "").trim();
    const color = String(formData.get("color") ?? "").trim();

    const variantName = String(
      formData.get("variantName") ?? "",
    ).trim();

    const priceRaw = String(
      formData.get("price") ?? "",
    ).trim();

    const stockRaw = String(
      formData.get("stockQuantity") ?? "0",
    ).trim();

    const reservedRaw = String(
      formData.get("reservedQuantity") ?? "0",
    ).trim();

    const lowStockRaw = String(
      formData.get("lowStockThreshold") ?? "5",
    ).trim();

    const weightRaw = String(
      formData.get("weightGrams") ?? "",
    ).trim();

    const isActive =
      formData.get("isActive") === "on";

    const price = priceRaw
      ? Number(priceRaw)
      : null;

    const stockQuantity = Number(stockRaw);
    const reservedQuantity = Number(reservedRaw);
    const lowStockThreshold = Number(lowStockRaw);

    const weightGrams = weightRaw
      ? Number(weightRaw)
      : null;

    if (!sku) {
      throw new Error("SKU is required.");
    }

    if (
      !Number.isInteger(stockQuantity) ||
      stockQuantity < 0
    ) {
      throw new Error(
        "Stock quantity must be 0 or greater.",
      );
    }

    if (
      !Number.isInteger(reservedQuantity) ||
      reservedQuantity < 0
    ) {
      throw new Error(
        "Reserved quantity must be 0 or greater.",
      );
    }

    if (reservedQuantity > stockQuantity) {
      throw new Error(
        "Reserved quantity cannot exceed stock quantity.",
      );
    }

    if (
      !Number.isInteger(lowStockThreshold) ||
      lowStockThreshold < 0
    ) {
      throw new Error(
        "Low-stock threshold must be 0 or greater.",
      );
    }

    if (
      price !== null &&
      (!Number.isFinite(price) || price < 0)
    ) {
      throw new Error("Invalid variant price.");
    }

    if (
      weightGrams !== null &&
      (!Number.isInteger(weightGrams) ||
        weightGrams < 0)
    ) {
      throw new Error("Invalid weight.");
    }

    const { data: existingSku } = await supabase
      .from("product_variants")
      .select("id")
      .eq("sku", sku)
      .maybeSingle();

    if (existingSku) {
      throw new Error(
        "That SKU already exists. SKU must be unique.",
      );
    }

    const { error } = await supabase
      .from("product_variants")
      .insert({
        product_id: productId,
        sku,
        size: size || null,
        color: color || null,
        variant_name: variantName || null,
        price_paise:
          price !== null
            ? Math.round(price * 100)
            : null,
        stock_quantity: stockQuantity,
        reserved_quantity: reservedQuantity,
        low_stock_threshold: lowStockThreshold,
        weight_grams: weightGrams,
        is_active: isActive,
      });

    if (error) {
      throw new Error(error.message);
    }

    redirect(`/admin/products/${productId}`);
  }

  const defaultPrice =
    product.base_price_paise / 100;

  return (
    <main
      className="
        min-h-screen
        bg-[#f5f5f2]
        text-[#111111]

        [.ocean-mode_&]:bg-transparent
        [.ocean-mode_&]:text-white
      "
    >
      <div
        className="
          mx-auto
          max-w-[1180px]
          px-5
          py-8
          sm:px-7
          sm:py-10
          lg:px-10
          lg:py-14
          bg-transparent
          !bg-transparent
          !bg-none
          !shadow-none
        "
      >
        {/* =====================================================
            HEADER
        ====================================================== */}

        <header
          className="
            relative
            z-auto
            w-full
            border-b
            border-black/[0.08]
            bg-transparent
            bg-none
            shadow-none
            backdrop-blur-none
            overflow-visible
            pb-8
            sm:pb-10

            !bg-transparent
            !bg-none
            !shadow-none
            !backdrop-blur-none

            before:!bg-transparent
            after:!bg-transparent
            before:!bg-none
            after:!bg-none
            before:!shadow-none
            after:!shadow-none
            before:!backdrop-blur-none
            after:!backdrop-blur-none

            [.ocean-mode_&]:!bg-transparent
            [.ocean-mode_&]:!bg-none
            [.ocean-mode_&]:!shadow-none
            [.ocean-mode_&]:!backdrop-blur-none
            [.ocean-mode_&]:border-white/[0.10]
          "
        >
          <a
            href={`/admin/products/${product.id}`}
            className="
              group
              inline-flex
              items-center
              gap-2
              bg-transparent
              text-[13px]
              font-medium
              tracking-[-0.01em]
              text-black/50
              transition-colors
              duration-200
              hover:text-black

              [.ocean-mode_&]:bg-transparent
              [.ocean-mode_&]:text-white/45
              [.ocean-mode_&]:hover:text-cyan-300
            "
          >
            <span
              aria-hidden="true"
              className="
                transition-transform
                duration-200
                group-hover:-translate-x-0.5
              "
            >
              ←
            </span>

            <span>{product.name}</span>
          </a>

          <div
            className="
              mt-8
              flex
              flex-col
              gap-6
              bg-transparent
              lg:flex-row
              lg:items-end
              lg:justify-between

              [.ocean-mode_&]:bg-transparent
            "
          >
            <div
              className="
                max-w-2xl
                bg-transparent

                [.ocean-mode_&]:bg-transparent
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-3
                  bg-transparent

                  [.ocean-mode_&]:bg-transparent
                "
              >
                <span
                  className="
                    h-1.5
                    w-1.5
                    shrink-0
                    rounded-full
                    bg-black

                    [.ocean-mode_&]:bg-cyan-400
                    [.ocean-mode_&]:shadow-[0_0_12px_rgba(34,211,238,0.55)]
                  "
                />

                <p
                  className="
                    bg-transparent
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.24em]
                    text-black/40
                    sm:text-xs

                    [.ocean-mode_&]:bg-transparent
                    [.ocean-mode_&]:text-cyan-300/65
                  "
                >
                  Inventory
                </p>
              </div>

              <h1
                className="
                  mt-4
                  bg-transparent
                  bg-none
                  text-[34px]
                  font-semibold
                  leading-[0.98]
                  tracking-[-0.045em]
                  sm:text-5xl
                  lg:text-[4rem]

                  !bg-transparent
                  !bg-none
                  !shadow-none
                  !backdrop-blur-none

                  before:!bg-transparent
                  after:!bg-transparent
                  before:!bg-none
                  after:!bg-none
                  before:!shadow-none
                  after:!shadow-none
                  before:!backdrop-blur-none
                  after:!backdrop-blur-none

                  [.ocean-mode_&]:!bg-transparent
                  [.ocean-mode_&]:!bg-none
                  [.ocean-mode_&]:!shadow-none
                  [.ocean-mode_&]:!backdrop-blur-none
                  [.ocean-mode_&]:text-white
                "
              >
                Add Variant
              </h1>

              <p
                className="
                  mt-5
                  max-w-xl
                  bg-transparent
                  text-[14px]
                  leading-6
                  text-black/50
                  sm:text-[15px]

                  [.ocean-mode_&]:bg-transparent
                  [.ocean-mode_&]:text-white/50
                "
              >
                Create a new product variation with its own SKU,
                pricing, stock level, and availability.
              </p>
            </div>

            <div
              className="
                flex
                w-fit
                items-center
                gap-2
                rounded-full
                border
                border-black/[0.08]
                bg-white
                px-3.5
                py-2
                shadow-[0_2px_8px_rgba(0,0,0,0.03)]

                [.ocean-mode_&]:border-cyan-300/20
                [.ocean-mode_&]:bg-[#082a32]/70
                [.ocean-mode_&]:text-white/70
                [.ocean-mode_&]:shadow-[0_4px_16px_rgba(0,0,0,0.16)]
                [.ocean-mode_&]:backdrop-blur-md
              "
            >
              <span
                className="
                  h-2
                  w-2
                  rounded-full
                  bg-black

                  [.ocean-mode_&]:bg-cyan-400
                  [.ocean-mode_&]:shadow-[0_0_10px_rgba(34,211,238,0.45)]
                "
              />

              <span
                className="
                  text-[11px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-black/55

                  [.ocean-mode_&]:text-cyan-100/70
                "
              >
                New variant
              </span>
            </div>
          </div>
        </header>

        {/* =====================================================
            FORM
        ====================================================== */}

        <form
          action={createVariant}
          className="
            mt-8
            grid
            gap-5
            bg-transparent
            lg:grid-cols-[minmax(0,1fr)_340px]
            lg:items-start
            lg:gap-7

            [.ocean-mode_&]:bg-transparent
          "
        >
          {/* =================================================
              MAIN FORM
          ================================================== */}

          <div className="space-y-5">
            {/* =================================================
                VARIANT INFORMATION
            ================================================== */}

            <section
              className="
                overflow-hidden
                rounded-[20px]
                border
                border-black/[0.07]
                bg-white
                shadow-[0_8px_30px_rgba(0,0,0,0.045)]

                [.ocean-mode_&]:border-white/[0.09]
                [.ocean-mode_&]:bg-[#082a32]/75
                [.ocean-mode_&]:shadow-[0_16px_45px_rgba(0,0,0,0.20)]
                [.ocean-mode_&]:backdrop-blur-md
              "
            >
              <div
                className="
                  border-b
                  border-black/[0.07]
                  bg-transparent
                  px-5
                  py-5
                  sm:px-7
                  sm:py-6

                  [.ocean-mode_&]:border-white/[0.08]
                  [.ocean-mode_&]:bg-transparent
                "
              >
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-black/35

                    [.ocean-mode_&]:text-cyan-300/55
                  "
                >
                  Product configuration
                </p>

                <h2 className="mt-2 text-[20px] font-semibold tracking-[-0.025em]">
                  Variant information
                </h2>

                <p
                  className="
                    mt-2
                    text-[13px]
                    leading-5
                    text-black/45

                    [.ocean-mode_&]:text-white/45
                  "
                >
                  Define the size, color, customer-facing name,
                  and unique store identifier.
                </p>
              </div>

              <div className="px-5 py-6 sm:px-7 sm:py-7">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="size"
                      className="
                        mb-2.5
                        block
                        text-[13px]
                        font-semibold
                        text-black/80

                        [.ocean-mode_&]:text-white/80
                      "
                    >
                      Size
                    </label>

                    <input
                      id="size"
                      name="size"
                      type="text"
                      placeholder="S, M, L, XL"
                      className="
                        h-[54px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        px-4
                        text-[14px]
                        text-black
                        outline-none
                        transition-all
                        duration-200
                        placeholder:text-black/25
                        hover:border-black/20
                        focus:border-black
                        focus:bg-white
                        focus:ring-4
                        focus:ring-black/[0.045]

                        [.ocean-mode_&]:border-white/10
                        [.ocean-mode_&]:bg-[#041f26]/70
                        [.ocean-mode_&]:text-white
                        [.ocean-mode_&]:placeholder:text-white/25
                        [.ocean-mode_&]:hover:border-cyan-300/25
                        [.ocean-mode_&]:focus:border-cyan-300/55
                        [.ocean-mode_&]:focus:bg-[#06242c]/85
                        [.ocean-mode_&]:focus:ring-cyan-300/10
                      "
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="color"
                      className="
                        mb-2.5
                        block
                        text-[13px]
                        font-semibold
                        text-black/80

                        [.ocean-mode_&]:text-white/80
                      "
                    >
                      Color
                    </label>

                    <input
                      id="color"
                      name="color"
                      type="text"
                      placeholder="Black, White, Navy..."
                      className="
                        h-[54px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        px-4
                        text-[14px]
                        text-black
                        outline-none
                        transition-all
                        duration-200
                        placeholder:text-black/25
                        hover:border-black/20
                        focus:border-black
                        focus:bg-white
                        focus:ring-4
                        focus:ring-black/[0.045]

                        [.ocean-mode_&]:border-white/10
                        [.ocean-mode_&]:bg-[#041f26]/70
                        [.ocean-mode_&]:text-white
                        [.ocean-mode_&]:placeholder:text-white/25
                        [.ocean-mode_&]:hover:border-cyan-300/25
                        [.ocean-mode_&]:focus:border-cyan-300/55
                        [.ocean-mode_&]:focus:bg-[#06242c]/85
                        [.ocean-mode_&]:focus:ring-cyan-300/10
                      "
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between gap-4">
                    <label
                      htmlFor="variantName"
                      className="
                        text-[13px]
                        font-semibold
                        text-black/80

                        [.ocean-mode_&]:text-white/80
                      "
                    >
                      Variant name
                    </label>

                    <span
                      className="
                        text-[10px]
                        font-medium
                        uppercase
                        tracking-[0.12em]
                        text-black/30

                        [.ocean-mode_&]:text-cyan-300/45
                      "
                    >
                      Optional
                    </span>
                  </div>

                  <input
                    id="variantName"
                    name="variantName"
                    type="text"
                    placeholder="Example: Black / Large"
                    className="
                      mt-2.5
                      h-[54px]
                      w-full
                      rounded-[12px]
                      border
                      border-black/[0.13]
                      bg-[#fafaf8]
                      px-4
                      text-[14px]
                      text-black
                      outline-none
                      transition-all
                      duration-200
                      placeholder:text-black/25
                      hover:border-black/20
                      focus:border-black
                      focus:bg-white
                      focus:ring-4
                      focus:ring-black/[0.045]

                      [.ocean-mode_&]:border-white/10
                      [.ocean-mode_&]:bg-[#041f26]/70
                      [.ocean-mode_&]:text-white
                      [.ocean-mode_&]:placeholder:text-white/25
                      [.ocean-mode_&]:hover:border-cyan-300/25
                      [.ocean-mode_&]:focus:border-cyan-300/55
                      [.ocean-mode_&]:focus:bg-[#06242c]/85
                      [.ocean-mode_&]:focus:ring-cyan-300/10
                    "
                  />

                  <p
                    className="
                      mt-2.5
                      text-[11px]
                      leading-5
                      text-black/40

                      [.ocean-mode_&]:text-white/40
                    "
                  >
                    The customer-facing name for this variant.
                  </p>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between gap-4">
                    <label
                      htmlFor="sku"
                      className="
                        text-[13px]
                        font-semibold
                        text-black/80

                        [.ocean-mode_&]:text-white/80
                      "
                    >
                      SKU{" "}
                      <span
                        className="
                          text-black/35

                          [.ocean-mode_&]:text-white/30
                        "
                      >
                        *
                      </span>
                    </label>

                    <span
                      className="
                        text-[10px]
                        font-medium
                        uppercase
                        tracking-[0.12em]
                        text-black/30

                        [.ocean-mode_&]:text-cyan-300/45
                      "
                    >
                      Unique identifier
                    </span>
                  </div>

                  <input
                    id="sku"
                    name="sku"
                    type="text"
                    required
                    placeholder="CK-CLASSIC-M"
                    className="
                      mt-2.5
                      h-[54px]
                      w-full
                      rounded-[12px]
                      border
                      border-black/[0.13]
                      bg-[#fafaf8]
                      px-4
                      text-[14px]
                      uppercase
                      tracking-[0.04em]
                      text-black
                      outline-none
                      transition-all
                      duration-200
                      placeholder:text-black/25
                      hover:border-black/20
                      focus:border-black
                      focus:bg-white
                      focus:ring-4
                      focus:ring-black/[0.045]

                      [.ocean-mode_&]:border-white/10
                      [.ocean-mode_&]:bg-[#041f26]/70
                      [.ocean-mode_&]:text-white
                      [.ocean-mode_&]:placeholder:text-white/25
                      [.ocean-mode_&]:hover:border-cyan-300/25
                      [.ocean-mode_&]:focus:border-cyan-300/55
                      [.ocean-mode_&]:focus:bg-[#06242c]/85
                      [.ocean-mode_&]:focus:ring-cyan-300/10
                    "
                  />

                  <p
                    className="
                      mt-2.5
                      text-[11px]
                      leading-5
                      text-black/40

                      [.ocean-mode_&]:text-white/40
                    "
                  >
                    SKU must be unique across the entire store.
                  </p>
                </div>
              </div>
            </section>

            {/* =================================================
                PRICING
            ================================================== */}

            <section
              className="
                overflow-hidden
                rounded-[20px]
                border
                border-black/[0.07]
                bg-white
                shadow-[0_8px_30px_rgba(0,0,0,0.045)]

                [.ocean-mode_&]:border-white/[0.09]
                [.ocean-mode_&]:bg-[#082a32]/75
                [.ocean-mode_&]:shadow-[0_16px_45px_rgba(0,0,0,0.20)]
                [.ocean-mode_&]:backdrop-blur-md
              "
            >
              <div
                className="
                  border-b
                  border-black/[0.07]
                  bg-transparent
                  px-5
                  py-5
                  sm:px-7
                  sm:py-6

                  [.ocean-mode_&]:border-white/[0.08]
                  [.ocean-mode_&]:bg-transparent
                "
              >
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-black/35

                    [.ocean-mode_&]:text-cyan-300/55
                  "
                >
                  Commercial
                </p>

                <h2 className="mt-2 text-[20px] font-semibold tracking-[-0.025em]">
                  Pricing
                </h2>

                <p
                  className="
                    mt-2
                    text-[13px]
                    leading-5
                    text-black/45

                    [.ocean-mode_&]:text-white/45
                  "
                >
                  Set a custom price for this variant, or leave it
                  empty to use the product base price.
                </p>
              </div>

              <div className="px-5 py-6 sm:px-7 sm:py-7">
                <div className="max-w-[420px]">
                  <label
                    htmlFor="price"
                    className="
                      mb-2.5
                      block
                      text-[13px]
                      font-semibold
                      text-black/80

                      [.ocean-mode_&]:text-white/80
                    "
                  >
                    Variant price
                  </label>

                  <div className="relative">
                    <span
                      className="
                        pointer-events-none
                        absolute
                        left-4
                        top-1/2
                        -translate-y-1/2
                        text-[14px]
                        font-medium
                        text-black/40

                        [.ocean-mode_&]:text-white/40
                      "
                    >
                      ₹
                    </span>

                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="1"
                      placeholder={String(defaultPrice)}
                      className="
                        h-[58px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        pl-9
                        pr-4
                        text-[16px]
                        font-medium
                        text-black
                        outline-none
                        transition-all
                        duration-200
                        placeholder:text-black/25
                        hover:border-black/20
                        focus:border-black
                        focus:bg-white
                        focus:ring-4
                        focus:ring-black/[0.045]

                        [.ocean-mode_&]:border-white/10
                        [.ocean-mode_&]:bg-[#041f26]/70
                        [.ocean-mode_&]:text-white
                        [.ocean-mode_&]:placeholder:text-white/25
                        [.ocean-mode_&]:hover:border-cyan-300/25
                        [.ocean-mode_&]:focus:border-cyan-300/55
                        [.ocean-mode_&]:focus:bg-[#06242c]/85
                        [.ocean-mode_&]:focus:ring-cyan-300/10
                      "
                    />
                  </div>

                  <div
                    className="
                      mt-3
                      flex
                      items-center
                      gap-2
                      rounded-[10px]
                      bg-[#f5f5f2]
                      px-3.5
                      py-2.5

                      [.ocean-mode_&]:border
                      [.ocean-mode_&]:border-cyan-300/10
                      [.ocean-mode_&]:bg-[#073039]/55
                    "
                  >
                    <span
                      className="
                        h-1.5
                        w-1.5
                        rounded-full
                        bg-black/30

                        [.ocean-mode_&]:bg-cyan-300/50
                      "
                    />

                    <p
                      className="
                        text-[11px]
                        leading-5
                        text-black/45

                        [.ocean-mode_&]:text-white/45
                      "
                    >
                      Product base price: ₹{defaultPrice}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* =================================================
                INVENTORY
            ================================================== */}

            <section
              className="
                overflow-hidden
                rounded-[20px]
                border
                border-black/[0.07]
                bg-white
                shadow-[0_8px_30px_rgba(0,0,0,0.045)]

                [.ocean-mode_&]:border-white/[0.09]
                [.ocean-mode_&]:bg-[#082a32]/75
                [.ocean-mode_&]:shadow-[0_16px_45px_rgba(0,0,0,0.20)]
                [.ocean-mode_&]:backdrop-blur-md
              "
            >
              <div
                className="
                  border-b
                  border-black/[0.07]
                  bg-transparent
                  px-5
                  py-5
                  sm:px-7
                  sm:py-6

                  [.ocean-mode_&]:border-white/[0.08]
                  [.ocean-mode_&]:bg-transparent
                "
              >
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-black/35

                    [.ocean-mode_&]:text-cyan-300/55
                  "
                >
                  Stock control
                </p>

                <h2 className="mt-2 text-[20px] font-semibold tracking-[-0.025em]">
                  Inventory
                </h2>

                <p
                  className="
                    mt-2
                    text-[13px]
                    leading-5
                    text-black/45

                    [.ocean-mode_&]:text-white/45
                  "
                >
                  Establish stock levels, reservation limits,
                  alerts, and fulfilment weight.
                </p>
              </div>

              <div className="px-5 py-6 sm:px-7 sm:py-7">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="stockQuantity"
                      className="
                        mb-2.5
                        block
                        text-[13px]
                        font-semibold
                        text-black/80

                        [.ocean-mode_&]:text-white/80
                      "
                    >
                      Stock quantity *
                    </label>

                    <input
                      id="stockQuantity"
                      name="stockQuantity"
                      type="number"
                      min="0"
                      step="1"
                      defaultValue="0"
                      required
                      className="
                        h-[54px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        px-4
                        text-[14px]
                        text-black
                        outline-none
                        transition-all
                        duration-200
                        hover:border-black/20
                        focus:border-black
                        focus:bg-white
                        focus:ring-4
                        focus:ring-black/[0.045]

                        [.ocean-mode_&]:border-white/10
                        [.ocean-mode_&]:bg-[#041f26]/70
                        [.ocean-mode_&]:text-white
                        [.ocean-mode_&]:hover:border-cyan-300/25
                        [.ocean-mode_&]:focus:border-cyan-300/55
                        [.ocean-mode_&]:focus:bg-[#06242c]/85
                        [.ocean-mode_&]:focus:ring-cyan-300/10
                      "
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reservedQuantity"
                      className="
                        mb-2.5
                        block
                        text-[13px]
                        font-semibold
                        text-black/80

                        [.ocean-mode_&]:text-white/80
                      "
                    >
                      Reserved quantity
                    </label>

                    <input
                      id="reservedQuantity"
                      name="reservedQuantity"
                      type="number"
                      min="0"
                      step="1"
                      defaultValue="0"
                      className="
                        h-[54px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        px-4
                        text-[14px]
                        text-black
                        outline-none
                        transition-all
                        duration-200
                        hover:border-black/20
                        focus:border-black
                        focus:bg-white
                        focus:ring-4
                        focus:ring-black/[0.045]

                        [.ocean-mode_&]:border-white/10
                        [.ocean-mode_&]:bg-[#041f26]/70
                        [.ocean-mode_&]:text-white
                        [.ocean-mode_&]:hover:border-cyan-300/25
                        [.ocean-mode_&]:focus:border-cyan-300/55
                        [.ocean-mode_&]:focus:bg-[#06242c]/85
                        [.ocean-mode_&]:focus:ring-cyan-300/10
                      "
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lowStockThreshold"
                      className="
                        mb-2.5
                        block
                        text-[13px]
                        font-semibold
                        text-black/80

                        [.ocean-mode_&]:text-white/80
                      "
                    >
                      Low-stock threshold
                    </label>

                    <input
                      id="lowStockThreshold"
                      name="lowStockThreshold"
                      type="number"
                      min="0"
                      step="1"
                      defaultValue="5"
                      className="
                        h-[54px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        px-4
                        text-[14px]
                        text-black
                        outline-none
                        transition-all
                        duration-200
                        hover:border-black/20
                        focus:border-black
                        focus:bg-white
                        focus:ring-4
                        focus:ring-black/[0.045]

                        [.ocean-mode_&]:border-white/10
                        [.ocean-mode_&]:bg-[#041f26]/70
                        [.ocean-mode_&]:text-white
                        [.ocean-mode_&]:hover:border-cyan-300/25
                        [.ocean-mode_&]:focus:border-cyan-300/55
                        [.ocean-mode_&]:focus:bg-[#06242c]/85
                        [.ocean-mode_&]:focus:ring-cyan-300/10
                      "
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="weightGrams"
                      className="
                        mb-2.5
                        block
                        text-[13px]
                        font-semibold
                        text-black/80

                        [.ocean-mode_&]:text-white/80
                      "
                    >
                      Weight
                    </label>

                    <div className="relative">
                      <input
                        id="weightGrams"
                        name="weightGrams"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="250"
                        className="
                          h-[54px]
                          w-full
                          rounded-[12px]
                          border
                          border-black/[0.13]
                          bg-[#fafaf8]
                          px-4
                          pr-16
                          text-[14px]
                          text-black
                          outline-none
                          transition-all
                          duration-200
                          placeholder:text-black/25
                          hover:border-black/20
                          focus:border-black
                          focus:bg-white
                          focus:ring-4
                          focus:ring-black/[0.045]

                          [.ocean-mode_&]:border-white/10
                          [.ocean-mode_&]:bg-[#041f26]/70
                          [.ocean-mode_&]:text-white
                          [.ocean-mode_&]:placeholder:text-white/25
                          [.ocean-mode_&]:hover:border-cyan-300/25
                          [.ocean-mode_&]:focus:border-cyan-300/55
                          [.ocean-mode_&]:focus:bg-[#06242c]/85
                          [.ocean-mode_&]:focus:ring-cyan-300/10
                        "
                      />

                      <span
                        className="
                          pointer-events-none
                          absolute
                          right-4
                          top-1/2
                          -translate-y-1/2
                          text-[11px]
                          font-medium
                          uppercase
                          tracking-[0.08em]
                          text-black/35

                          [.ocean-mode_&]:text-white/35
                        "
                      >
                        grams
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="
                    mt-6
                    border-t
                    border-black/[0.07]
                    pt-6

                    [.ocean-mode_&]:border-white/[0.08]
                  "
                >
                  <label
                    className="
                      group
                      flex
                      cursor-pointer
                      items-center
                      justify-between
                      gap-5
                      rounded-[14px]
                      border
                      border-black/[0.08]
                      bg-[#fafaf8]
                      p-4
                      transition-colors
                      duration-200
                      hover:border-black/[0.14]
                      hover:bg-white

                      [.ocean-mode_&]:border-white/[0.09]
                      [.ocean-mode_&]:bg-[#041f26]/55
                      [.ocean-mode_&]:hover:border-cyan-300/20
                      [.ocean-mode_&]:hover:bg-[#062a32]/70
                    "
                  >
                    <div>
                      <p
                        className="
                          text-[13px]
                          font-semibold
                          text-black/80

                          [.ocean-mode_&]:text-white/80
                        "
                      >
                        Available for sale
                      </p>

                      <p
                        className="
                          mt-1
                          text-[11px]
                          leading-5
                          text-black/40

                          [.ocean-mode_&]:text-white/40
                        "
                      >
                        Customers can purchase this variant when
                        enabled.
                      </p>
                    </div>

                    <span className="relative shrink-0">
                      <input
                        type="checkbox"
                        name="isActive"
                        defaultChecked
                        className="peer sr-only"
                      />

                      <span
                        className="
                          flex
                          h-7
                          w-12
                          items-center
                          rounded-full
                          bg-black
                          p-1
                          transition-colors
                          duration-200
                          peer-focus-visible:ring-4
                          peer-focus-visible:ring-black/[0.08]

                          [.ocean-mode_&]:bg-white/15
                          [.ocean-mode_&]:peer-checked:bg-cyan-400
                          [.ocean-mode_&]:peer-focus-visible:ring-cyan-300/10
                        "
                      >
                        <span
                          className="
                            h-5
                            w-5
                            translate-x-5
                            rounded-full
                            bg-white
                            shadow-[0_2px_6px_rgba(0,0,0,0.18)]
                            transition-transform
                            duration-200
                            peer-checked:translate-x-5
                          "
                        />
                      </span>
                    </span>
                  </label>
                </div>
              </div>
            </section>
          </div>

          {/* =================================================
              SIDEBAR
          ================================================== */}

          <aside
            className="
              space-y-5
              lg:sticky
              lg:top-8
            "
          >
            {/* Product summary */}

            <section
              className="
                overflow-hidden
                rounded-[20px]
                border
                border-black/[0.07]
                bg-white
                shadow-[0_8px_30px_rgba(0,0,0,0.045)]

                [.ocean-mode_&]:border-white/[0.09]
                [.ocean-mode_&]:bg-[#082a32]/75
                [.ocean-mode_&]:shadow-[0_16px_45px_rgba(0,0,0,0.20)]
                [.ocean-mode_&]:backdrop-blur-md
              "
            >
              <div
                className="
                  border-b
                  border-black/[0.07]
                  bg-transparent
                  px-5
                  py-5

                  [.ocean-mode_&]:border-white/[0.08]
                  [.ocean-mode_&]:bg-transparent
                "
              >
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.18em]
                    text-black/35

                    [.ocean-mode_&]:text-cyan-300/55
                  "
                >
                  Creating for
                </p>

                <h2
                  className="
                    mt-2
                    text-[19px]
                    font-semibold
                    leading-6
                    tracking-[-0.025em]
                  "
                >
                  {product.name}
                </h2>
              </div>

              <div className="px-5 py-5">
                <div className="flex items-center justify-between gap-4">
                  <span
                    className="
                      text-[11px]
                      font-medium
                      text-black/40

                      [.ocean-mode_&]:text-white/40
                    "
                  >
                    Base price
                  </span>

                  <span className="text-[15px] font-semibold tracking-[-0.02em]">
                    ₹{defaultPrice}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-4">
                  <span
                    className="
                      text-[11px]
                      font-medium
                      text-black/40

                      [.ocean-mode_&]:text-white/40
                    "
                  >
                    Initial stock
                  </span>

                  <span className="text-[15px] font-semibold tracking-[-0.02em]">
                    0 units
                  </span>
                </div>
              </div>
            </section>

            {/* Guidance */}

            <section
              className="
                rounded-[20px]
                border
                border-black/[0.07]
                bg-[#ecece8]
                p-5

                [.ocean-mode_&]:border-cyan-300/10
                [.ocean-mode_&]:bg-[#073039]/55
              "
            >
              <p
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.18em]
                  text-black/35

                  [.ocean-mode_&]:text-cyan-300/50
                "
              >
                Before you create
              </p>

              <div className="mt-4 space-y-3">
                <div className="flex gap-3">
                  <span
                    className="
                      mt-1.5
                      h-1.5
                      w-1.5
                      shrink-0
                      rounded-full
                      bg-black/30

                      [.ocean-mode_&]:bg-cyan-300/55
                    "
                  />

                  <p
                    className="
                      text-[12px]
                      leading-5
                      text-black/55

                      [.ocean-mode_&]:text-white/50
                    "
                  >
                    Use a unique SKU for accurate inventory
                    management.
                  </p>
                </div>

                <div className="flex gap-3">
                  <span
                    className="
                      mt-1.5
                      h-1.5
                      w-1.5
                      shrink-0
                      rounded-full
                      bg-black/30

                      [.ocean-mode_&]:bg-cyan-300/55
                    "
                  />

                  <p
                    className="
                      text-[12px]
                      leading-5
                      text-black/55

                      [.ocean-mode_&]:text-white/50
                    "
                  >
                    Set stock to zero if this variant is not
                    currently available.
                  </p>
                </div>

                <div className="flex gap-3">
                  <span
                    className="
                      mt-1.5
                      h-1.5
                      w-1.5
                      shrink-0
                      rounded-full
                      bg-black/30

                      [.ocean-mode_&]:bg-cyan-300/55
                    "
                  />

                  <p
                    className="
                      text-[12px]
                      leading-5
                      text-black/55

                      [.ocean-mode_&]:text-white/50
                    "
                  >
                    Keep the variant active only when customers
                    should be able to purchase it.
                  </p>
                </div>
              </div>
            </section>

            {/* Actions */}

            <div
              className="
                flex
                flex-col
                gap-3
                rounded-[20px]
                border
                border-black/[0.07]
                bg-white
                p-4
                shadow-[0_8px_30px_rgba(0,0,0,0.04)]
                sm:p-5

                [.ocean-mode_&]:border-white/[0.09]
                [.ocean-mode_&]:bg-[#082a32]/65
                [.ocean-mode_&]:shadow-none
                [.ocean-mode_&]:backdrop-blur-md
              "
            >
              <button
                type="submit"
                className="
                  group
                  flex
                  h-[52px]
                  items-center
                  justify-center
                  gap-2
                  rounded-full
                  bg-black
                  px-7
                  text-[13px]
                  font-semibold
                  text-white
                  transition-all
                  duration-200
                  hover:bg-[#1c1c1c]
                  hover:shadow-[0_8px_22px_rgba(0,0,0,0.16)]
                  active:scale-[0.985]
                  focus:outline-none
                  focus:ring-4
                  focus:ring-black/15

                  [.ocean-mode_&]:bg-cyan-400
                  [.ocean-mode_&]:text-[#03232a]
                  [.ocean-mode_&]:shadow-[0_8px_24px_rgba(34,211,238,0.18)]
                  [.ocean-mode_&]:hover:bg-cyan-300
                  [.ocean-mode_&]:hover:shadow-[0_10px_28px_rgba(34,211,238,0.24)]
                  [.ocean-mode_&]:focus:ring-cyan-300/20
                "
              >
                <span>Create Variant</span>

                <span
                  aria-hidden="true"
                  className="
                    text-[15px]
                    transition-transform
                    duration-200
                    group-hover:translate-x-0.5

                    [.ocean-mode_&]:text-[#03232a]/50
                  "
                >
                  →
                </span>
              </button>

              <a
                href={`/admin/products/${product.id}`}
                className="
                  flex
                  h-[52px]
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-black/[0.13]
                  bg-transparent
                  px-7
                  text-[13px]
                  font-semibold
                  text-black/70
                  transition-all
                  duration-200
                  hover:border-black/25
                  hover:bg-black/[0.025]
                  hover:text-black
                  focus:outline-none
                  focus:ring-4
                  focus:ring-black/[0.06]

                  [.ocean-mode_&]:border-white/15
                  [.ocean-mode_&]:bg-transparent
                  [.ocean-mode_&]:text-white/75
                  [.ocean-mode_&]:hover:border-cyan-300/40
                  [.ocean-mode_&]:hover:bg-cyan-300/5
                  [.ocean-mode_&]:hover:text-white
                  [.ocean-mode_&]:focus:ring-cyan-300/10
                "
              >
                Cancel
              </a>
            </div>

            <p
              className="
                px-1
                text-[11px]
                leading-5
                text-black/35

                [.ocean-mode_&]:text-white/30
              "
            >
              Coastal Kits · Where every thread has a story.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}