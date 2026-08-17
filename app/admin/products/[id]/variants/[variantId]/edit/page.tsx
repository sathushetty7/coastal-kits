import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type EditVariantPageProps = {
  params: Promise<{
    id: string;
    variantId: string;
  }>;
};

export default async function EditVariantPage({
  params,
}: EditVariantPageProps) {
  const { id, variantId } = await params;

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

  const { data: variant } = await supabase
    .from("product_variants")
    .select(`
      id,
      product_id,
      sku,
      size,
      color,
      variant_name,
      price_paise,
      stock_quantity,
      reserved_quantity,
      low_stock_threshold,
      weight_grams,
      is_active
    `)
    .eq("id", variantId)
    .eq("product_id", id)
    .single();

  if (!variant) {
    notFound();
  }

  async function updateVariant(formData: FormData) {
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

    const { data: duplicateSku } = await supabase
      .from("product_variants")
      .select("id")
      .eq("sku", sku)
      .neq("id", variantId)
      .maybeSingle();

    if (duplicateSku) {
      throw new Error(
        "That SKU already exists. SKU must be unique.",
      );
    }

    const { error } = await supabase
      .from("product_variants")
      .update({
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
      })
      .eq("id", variantId)
      .eq("product_id", id);

    if (error) {
      throw new Error(error.message);
    }

    redirect(`/admin/products/${id}`);
  }

  async function deleteVariant() {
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

    const { error } = await supabase
      .from("product_variants")
      .delete()
      .eq("id", variantId)
      .eq("product_id", id);

    if (error) {
      throw new Error(error.message);
    }

    redirect(`/admin/products/${id}`);
  }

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
        "
      >
        {/* =====================================================
            HEADER
            Intentionally uses DIV instead of HEADER so that
            global header styles cannot create a dark rectangle.
        ====================================================== */}

        <div
          className="
            bg-transparent
            pb-8
            sm:pb-10
          "
          style={{
            background: "transparent",
            backgroundColor: "transparent",
          }}
        >
          <a
            href={`/admin/products/${product.id}`}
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

              [.ocean-mode_&]:text-white/45
              [.ocean-mode_&]:hover:text-cyan-300
            "
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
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
            "
            style={{
              background: "transparent",
              backgroundColor: "transparent",
            }}
          >
            <div
              className="max-w-2xl bg-transparent"
              style={{
                background: "transparent",
                backgroundColor: "transparent",
              }}
            >
              <p
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.24em]
                  text-black/40

                  [.ocean-mode_&]:text-cyan-300/60
                "
              >
                Inventory
              </p>

              <h1
                className="
                  mt-3
                  text-[34px]
                  font-semibold
                  leading-[1.05]
                  tracking-[-0.045em]
                  sm:text-[42px]

                  [.ocean-mode_&]:text-white
                "
                style={{
                  background: "transparent",
                  backgroundColor: "transparent",
                  backgroundImage: "none",
                  boxShadow: "none",
                }}
              >
                Edit Variant
              </h1>

              <p
                className="
                  mt-4
                  max-w-xl
                  text-[14px]
                  leading-6
                  text-black/50
                  sm:text-[15px]

                  [.ocean-mode_&]:text-white/50
                "
              >
                Manage pricing, stock, product identifiers, and
                storefront availability for this variant.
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

                [.ocean-mode_&]:border-white/[0.10]
                [.ocean-mode_&]:bg-[#082a32]/70
                [.ocean-mode_&]:shadow-[0_4px_16px_rgba(0,0,0,0.16)]
              "
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  variant.is_active
                    ? "bg-black [.ocean-mode_&]:bg-cyan-400"
                    : "bg-black/20 [.ocean-mode_&]:bg-white/20"
                }`}
              />

              <span
                className="
                  text-[11px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-black/55

                  [.ocean-mode_&]:text-white/60
                "
              >
                {variant.is_active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>

        {/* =====================================================
            FORM
        ====================================================== */}

        <form
          action={updateVariant}
          className="
            mt-8
            grid
            gap-5
            bg-transparent
            lg:grid-cols-[minmax(0,1fr)_340px]
            lg:items-start
            lg:gap-7
          "
        >
          {/* =================================================
              MAIN FORM
          ================================================== */}

          <div className="space-y-5">
            {/* Variant identity */}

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
                  Define how this specific product variation is
                  identified and presented.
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
                      defaultValue={variant.size ?? ""}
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
                      defaultValue={variant.color ?? ""}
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
                  <label
                    htmlFor="variantName"
                    className="
                      mb-2.5
                      block
                      text-[13px]
                      font-semibold
                      text-black/80

                      [.ocean-mode_&]:text-white/80
                    "
                  >
                    Variant name
                  </label>

                  <input
                    id="variantName"
                    name="variantName"
                    type="text"
                    defaultValue={variant.variant_name ?? ""}
                    placeholder="Black / Large"
                    className="
                      h-[54px]
                      w-full
                      rounded-[12px]
                      border
                      border-black/[0.13]
                      bg-[#fafaf8]
                      px-4
                      text-[14px]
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
                      <span className="text-black/35 [.ocean-mode_&]:text-white/30">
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
                    defaultValue={variant.sku}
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
            </section>

            {/* Pricing */}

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
                  Set a variant-specific selling price or leave it
                  empty to use the product's base pricing.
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
                      defaultValue={
                        variant.price_paise !== null
                          ? variant.price_paise / 100
                          : ""
                      }
                      placeholder={String(
                        product.base_price_paise / 100,
                      )}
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

                  <p
                    className="
                      mt-2.5
                      text-[11px]
                      leading-5
                      text-black/40

                      [.ocean-mode_&]:text-white/40
                    "
                  >
                    Product base price: ₹
                    {product.base_price_paise / 100}
                  </p>
                </div>
              </div>
            </section>

            {/* Inventory */}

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
                  Control available stock, reservations, alerts, and
                  fulfilment weight.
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
                      Stock quantity
                    </label>

                    <input
                      id="stockQuantity"
                      name="stockQuantity"
                      type="number"
                      min="0"
                      step="1"
                      required
                      defaultValue={variant.stock_quantity}
                      className="
                        h-[54px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        px-4
                        text-[14px]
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
                      defaultValue={variant.reserved_quantity}
                      className="
                        h-[54px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        px-4
                        text-[14px]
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
                      defaultValue={variant.low_stock_threshold}
                      className="
                        h-[54px]
                        w-full
                        rounded-[12px]
                        border
                        border-black/[0.13]
                        bg-[#fafaf8]
                        px-4
                        text-[14px]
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
                        defaultValue={
                          variant.weight_grams ?? ""
                        }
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
                        defaultChecked={variant.is_active}
                        className="peer sr-only"
                      />

                      <span
                        className="
                          flex
                          h-7
                          w-12
                          items-center
                          rounded-full
                          bg-black/15
                          p-1
                          transition-colors
                          duration-200
                          peer-checked:bg-black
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
              SIDE SUMMARY AND ACTIONS
          ================================================== */}

          <aside className="space-y-5 lg:sticky lg:top-8">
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
                    tracking-[0.2em]
                    text-black/35

                    [.ocean-mode_&]:text-cyan-300/55
                  "
                >
                  Variant overview
                </p>

                <h2 className="mt-2 truncate text-[18px] font-semibold tracking-[-0.025em]">
                  {variant.variant_name ||
                    [variant.color, variant.size]
                      .filter(Boolean)
                      .join(" / ") ||
                    "Unnamed variant"}
                </h2>
              </div>

              <div
                className="
                  divide-y
                  divide-black/[0.07]

                  [.ocean-mode_&]:divide-white/[0.08]
                "
              >
                <div className="px-5 py-4">
                  <p
                    className="
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-[0.15em]
                      text-black/30

                      [.ocean-mode_&]:text-cyan-300/45
                    "
                  >
                    SKU
                  </p>

                  <p
                    className="
                      mt-1.5
                      break-all
                      text-[13px]
                      font-semibold
                      tracking-[0.03em]
                      text-black/75

                      [.ocean-mode_&]:text-white/75
                    "
                  >
                    {variant.sku}
                  </p>
                </div>

                <div
                  className="
                    grid
                    grid-cols-2
                    divide-x
                    divide-black/[0.07]

                    [.ocean-mode_&]:divide-white/[0.08]
                  "
                >
                  <div className="px-5 py-4">
                    <p
                      className="
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-[0.15em]
                        text-black/30

                        [.ocean-mode_&]:text-cyan-300/45
                      "
                    >
                      Stock
                    </p>

                    <p className="mt-1.5 text-[18px] font-semibold tracking-[-0.025em]">
                      {variant.stock_quantity}
                    </p>
                  </div>

                  <div className="px-5 py-4">
                    <p
                      className="
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-[0.15em]
                        text-black/30

                        [.ocean-mode_&]:text-cyan-300/45
                      "
                    >
                      Reserved
                    </p>

                    <p className="mt-1.5 text-[18px] font-semibold tracking-[-0.025em]">
                      {variant.reserved_quantity}
                    </p>
                  </div>
                </div>
              </div>
            </section>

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
                Inventory note
              </p>

              <p
                className="
                  mt-3
                  text-[13px]
                  leading-5
                  text-black/55

                  [.ocean-mode_&]:text-white/50
                "
              >
                Reserved quantity cannot exceed available stock.
                Low-stock thresholds help identify variants that
                need attention.
              </p>
            </section>

            <div
              className="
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
                formAction={deleteVariant}
                type="submit"
                className="
                  group
                  flex
                  h-[48px]
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-full
                  border
                  border-red-500/15
                  bg-red-50/60
                  px-5
                  text-[12px]
                  font-semibold
                  text-red-600
                  transition-all
                  duration-200
                  hover:border-red-500/25
                  hover:bg-red-50
                  hover:text-red-700
                  hover:shadow-[0_6px_18px_rgba(220,38,38,0.07)]
                  active:scale-[0.985]
                  focus:outline-none
                  focus:ring-4
                  focus:ring-red-500/10

                  [.ocean-mode_&]:border-red-400/20
                  [.ocean-mode_&]:bg-red-950/25
                  [.ocean-mode_&]:text-red-300
                  [.ocean-mode_&]:hover:border-red-400/35
                  [.ocean-mode_&]:hover:bg-red-950/40
                  [.ocean-mode_&]:hover:text-red-200
                  [.ocean-mode_&]:hover:shadow-[0_6px_20px_rgba(248,113,113,0.10)]
                  [.ocean-mode_&]:focus:ring-red-400/10
                "
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4 transition-transform duration-200 group-hover:scale-95"
                >
                  <path
                    d="M5 7h14"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />

                  <path
                    d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />

                  <path
                    d="M7.5 7l.65 11.1A2 2 0 0 0 10.15 20h3.7a2 2 0 0 0 2-1.9L16.5 7"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <path
                    d="M10.5 10.5v5.5M13.5 10.5v5.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>

                Delete Variant
              </button>

              <p
                className="
                  mt-3
                  px-2
                  text-center
                  text-[10px]
                  leading-4
                  text-black/30

                  [.ocean-mode_&]:text-white/30
                "
              >
                This action permanently removes the variant.
              </p>
            </div>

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
                <span>Save Changes</span>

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