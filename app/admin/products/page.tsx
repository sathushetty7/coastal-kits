import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DeleteProductButton from "./DeleteProductButton";

export default async function AdminProductsPage() {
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

  const { data: products, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      product_type,
      base_price_paise,
      compare_at_price_paise,
      status,
      is_featured,
      created_at,
      product_images (
        image_url,
        sort_order
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading products:", error);
  }

  const productList = products ?? [];

  const formatPrice = (paise: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(paise / 100);

  const activeCount = productList.filter(
    (product) => product.status === "active",
  ).length;

  const featuredCount = productList.filter(
    (product) => product.is_featured,
  ).length;

  return (
    <main
      className="
        min-h-screen
        bg-[#f5f5f2]
        text-[#111111]
        selection:bg-black
        selection:text-white

        [.ocean-mode_&]:bg-transparent
        [.ocean-mode_&]:text-white
        [.ocean-mode_&]:selection:bg-cyan-400
        [.ocean-mode_&]:selection:text-[#03232a]
      "
    >
      <div
        className="
          mx-auto
          w-full
          max-w-[1480px]
          px-5
          py-8
          sm:px-7
          sm:py-10
          lg:px-10
          lg:py-14
          xl:px-12
          bg-transparent
          !bg-transparent
          !shadow-none
        "
      >
        {/* =====================================================
            HEADER
        ====================================================== */}

        <header
          className="
            relative
            w-full
            border-b
            border-black/[0.08]
            bg-transparent
            !bg-transparent
            !bg-none
            shadow-none
            backdrop-blur-none
            overflow-visible
            pb-8
            sm:pb-10

            before:!bg-transparent
            after:!bg-transparent
            before:!bg-none
            after:!bg-none
            before:!shadow-none
            after:!shadow-none

            [.ocean-mode_&]:border-white/[0.09]
            [.ocean-mode_&]:!bg-transparent
            [.ocean-mode_&]:!bg-none
            [.ocean-mode_&]:!shadow-none
            [.ocean-mode_&]:!backdrop-blur-none
          "
        >
          <div className="flex flex-col gap-8 bg-transparent lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 bg-transparent">
              <a
                href="/admin"
                className="
                  group
                  inline-flex
                  items-center
                  gap-2
                  bg-transparent
                  text-[13px]
                  font-medium
                  text-black/45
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
                  className="transition-transform duration-200 group-hover:-translate-x-0.5"
                >
                  ←
                </span>

                Admin Dashboard
              </a>

              <div className="mt-9 bg-transparent">
                <div className="flex items-center gap-3 bg-transparent">
                  <span
                    className="
                      h-1.5
                      w-1.5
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
                      font-semibold
                      uppercase
                      tracking-[0.22em]
                      text-black/40

                      [.ocean-mode_&]:text-cyan-300/65
                    "
                  >
                    Coastal Kits · Catalog
                  </p>
                </div>

                <h1
                  className="
                    mt-4
                    bg-transparent
                    bg-none
                    text-[2.75rem]
                    font-semibold
                    leading-[0.98]
                    tracking-[-0.045em]
                    sm:text-5xl
                    lg:text-[3.75rem]

                    !bg-transparent
                    !bg-none
                    !shadow-none
                    !backdrop-blur-none

                    before:!bg-transparent
                    after:!bg-transparent
                    before:!bg-none
                    after:!bg-none

                    [.ocean-mode_&]:!bg-transparent
                    [.ocean-mode_&]:!bg-none
                    [.ocean-mode_&]:!shadow-none
                    [.ocean-mode_&]:!backdrop-blur-none
                    [.ocean-mode_&]:text-white
                  "
                >
                  Products
                </h1>

                <p
                  className="
                    mt-4
                    max-w-xl
                    bg-transparent
                    text-sm
                    leading-6
                    text-black/45
                    sm:text-[15px]

                    [.ocean-mode_&]:bg-transparent
                    [.ocean-mode_&]:text-white/50
                  "
                >
                  Manage your product catalog, pricing, availability and
                  merchandising from one place.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 bg-transparent sm:flex-row sm:items-center">
              {productList.length > 0 && (
                <div
                  className="
                    flex
                    items-center
                    gap-5
                    border-l
                    border-black/10
                    bg-transparent
                    pl-4
                    sm:pl-5

                    [.ocean-mode_&]:border-white/10
                    [.ocean-mode_&]:bg-transparent
                  "
                >
                  <div className="bg-transparent">
                    <p className="bg-transparent text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35 [.ocean-mode_&]:text-white/35">
                      Total
                    </p>

                    <p className="mt-1 bg-transparent text-lg font-semibold tracking-tight [.ocean-mode_&]:text-white">
                      {productList.length}
                    </p>
                  </div>

                  <div className="h-8 w-px bg-black/10 [.ocean-mode_&]:bg-white/10" />

                  <div className="bg-transparent">
                    <p className="bg-transparent text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35 [.ocean-mode_&]:text-white/35">
                      Live
                    </p>

                    <p className="mt-1 bg-transparent text-lg font-semibold tracking-tight [.ocean-mode_&]:text-white">
                      {activeCount}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 bg-transparent sm:flex-row">
                {/* Wishlist Ranking */}

                <a
                  href="/admin/products/wishlist-ranking"
                  className="
                    group
                    inline-flex
                    h-12
                    items-center
                    justify-center
                    gap-3
                    rounded-full
                    border
                    border-black/10
                    bg-white
                    px-6
                    text-sm
                    font-semibold
                    text-black
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:border-black/20
                    hover:bg-[#fafaf8]
                    hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]
                    active:translate-y-0

                    [.ocean-mode_&]:border-cyan-300/15
                    [.ocean-mode_&]:bg-[#082a32]/70
                    [.ocean-mode_&]:text-white
                    [.ocean-mode_&]:shadow-none
                    [.ocean-mode_&]:backdrop-blur-md
                    [.ocean-mode_&]:hover:border-cyan-300/30
                    [.ocean-mode_&]:hover:bg-[#0a343d]/80
                    [.ocean-mode_&]:hover:shadow-[0_8px_25px_rgba(0,0,0,0.2)]
                  "
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  >
                    <path
                      d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  Wishlist Ranking

                  <span
                    aria-hidden="true"
                    className="text-base font-normal transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </a>

                {/* Add Product */}

                <a
                  href="/admin/products/new"
                  className="
                    group
                    inline-flex
                    h-12
                    items-center
                    justify-center
                    gap-3
                    rounded-full
                    bg-[#111111]
                    px-6
                    text-sm
                    font-semibold
                    text-white
                    shadow-[0_8px_24px_rgba(0,0,0,0.12)]
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:bg-black
                    hover:shadow-[0_12px_30px_rgba(0,0,0,0.16)]
                    active:translate-y-0

                    [.ocean-mode_&]:bg-cyan-400
                    [.ocean-mode_&]:text-[#03232a]
                    [.ocean-mode_&]:shadow-[0_8px_25px_rgba(34,211,238,0.16)]
                    [.ocean-mode_&]:hover:bg-cyan-300
                    [.ocean-mode_&]:hover:shadow-[0_12px_30px_rgba(34,211,238,0.23)]
                  "
                >
                  Add Product

                  <span
                    aria-hidden="true"
                    className="text-base font-normal transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    +
                  </span>
                </a>
              </div>
            </div>
          </div>
        </header>

        {/* =====================================================
            CATALOG SUMMARY
        ====================================================== */}

        {productList.length > 0 && (
          <div
            className="
              flex
              flex-wrap
              items-center
              justify-between
              gap-4
              border-b
              border-black/[0.06]
              bg-transparent
              py-5

              [.ocean-mode_&]:border-white/[0.07]
              [.ocean-mode_&]:bg-transparent
            "
          >
            <p className="bg-transparent text-xs text-black/40 [.ocean-mode_&]:text-white/40">
              Showing{" "}
              <span className="font-semibold text-black/65 [.ocean-mode_&]:text-white/70">
                {productList.length}
              </span>{" "}
              {productList.length === 1 ? "product" : "products"}
            </p>

            <div className="flex items-center gap-5 bg-transparent text-xs text-black/40 [.ocean-mode_&]:text-white/40">
              <span>
                <span className="font-semibold text-black/70 [.ocean-mode_&]:text-white/70">
                  {activeCount}
                </span>{" "}
                active
              </span>

              <span className="h-3.5 w-px bg-black/10 [.ocean-mode_&]:bg-white/10" />

              <span>
                <span className="font-semibold text-black/70 [.ocean-mode_&]:text-white/70">
                  {featuredCount}
                </span>{" "}
                featured
              </span>
            </div>
          </div>
        )}

        {/* =====================================================
            EMPTY STATE
        ====================================================== */}

        {productList.length === 0 ? (
          <section
            className="
              mt-10
              overflow-hidden
              rounded-[24px]
              border
              border-black/[0.06]
              bg-white
              shadow-[0_10px_40px_rgba(0,0,0,0.035)]

              [.ocean-mode_&]:border-white/[0.09]
              [.ocean-mode_&]:bg-[#082a32]/70
              [.ocean-mode_&]:shadow-[0_16px_45px_rgba(0,0,0,0.2)]
              [.ocean-mode_&]:backdrop-blur-md
            "
          >
            <div className="relative px-6 py-20 text-center sm:px-10 sm:py-28">
              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  left-1/2
                  top-1/2
                  h-64
                  w-64
                  -translate-x-1/2
                  -translate-y-1/2
                  rounded-full
                  border
                  border-black/[0.035]

                  [.ocean-mode_&]:border-cyan-300/[0.08]
                "
              />

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  left-1/2
                  top-1/2
                  h-40
                  w-40
                  -translate-x-1/2
                  -translate-y-1/2
                  rounded-full
                  border
                  border-black/[0.04]

                  [.ocean-mode_&]:border-cyan-300/[0.07]
                "
              />

              <div className="relative mx-auto max-w-lg bg-transparent">
                <p className="bg-transparent text-[10px] font-semibold uppercase tracking-[0.22em] text-black/30 [.ocean-mode_&]:text-cyan-300/55">
                  Catalog empty
                </p>

                <h2 className="mt-4 bg-transparent text-3xl font-semibold tracking-[-0.035em] sm:text-4xl [.ocean-mode_&]:text-white">
                  Start building your catalog.
                </h2>

                <p className="mx-auto mt-4 max-w-md bg-transparent text-sm leading-6 text-black/45 [.ocean-mode_&]:text-white/45">
                  Add your first Coastal Kits product and begin shaping the
                  collection your customers will see.
                </p>

                <a
                  href="/admin/products/new"
                  className="
                    mt-8
                    inline-flex
                    h-12
                    items-center
                    justify-center
                    rounded-full
                    bg-[#111111]
                    px-7
                    text-sm
                    font-semibold
                    text-white
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:shadow-[0_10px_28px_rgba(0,0,0,0.14)]

                    [.ocean-mode_&]:bg-cyan-400
                    [.ocean-mode_&]:text-[#03232a]
                    [.ocean-mode_&]:shadow-[0_8px_25px_rgba(34,211,238,0.16)]
                    [.ocean-mode_&]:hover:bg-cyan-300
                  "
                >
                  Add First Product
                </a>
              </div>
            </div>
          </section>
        ) : (
          /* =====================================================
             PRODUCTS
          ====================================================== */

          <section
            className="
              mt-8
              overflow-hidden
              rounded-[22px]
              border
              border-black/[0.07]
              bg-white
              shadow-[0_10px_40px_rgba(0,0,0,0.035)]

              [.ocean-mode_&]:border-white/[0.09]
              [.ocean-mode_&]:bg-[#082a32]/75
              [.ocean-mode_&]:shadow-[0_16px_45px_rgba(0,0,0,0.2)]
              [.ocean-mode_&]:backdrop-blur-md
            "
          >
            {/* =================================================
                DESKTOP TABLE
            ================================================== */}

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1000px] text-left">
                <thead
                  className="
                    border-b
                    border-black/[0.08]
                    bg-[#fafaf8]

                    [.ocean-mode_&]:border-white/[0.08]
                    [.ocean-mode_&]:bg-[#06252d]/80
                  "
                >
                  <tr>
                    <th className="px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35 [.ocean-mode_&]:text-cyan-200/45">
                      Product
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35 [.ocean-mode_&]:text-cyan-200/45">
                      Type
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35 [.ocean-mode_&]:text-cyan-200/45">
                      Price
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35 [.ocean-mode_&]:text-cyan-200/45">
                      Status
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35 [.ocean-mode_&]:text-cyan-200/45">
                      Featured
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35 [.ocean-mode_&]:text-cyan-200/45">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {productList.map((product) => {
                    const images = [
                      ...(product.product_images ?? []),
                    ].sort(
                      (a, b) =>
                        a.sort_order - b.sort_order,
                    );

                    const firstImage =
                      images[0]?.image_url;

                    return (
                      <tr
                        key={product.id}
                        className="
                          group
                          border-b
                          border-black/[0.055]
                          transition-colors
                          duration-200
                          last:border-0
                          hover:bg-[#fafaf8]

                          [.ocean-mode_&]:border-white/[0.065]
                          [.ocean-mode_&]:hover:bg-white/[0.025]
                        "
                      >
                        <td className="px-7 py-5">
                          <a
                            href={`/admin/products/${product.id}`}
                            className="flex w-fit items-center gap-4"
                          >
                            <div
                              className="
                                relative
                                h-[76px]
                                w-[62px]
                                shrink-0
                                overflow-hidden
                                rounded-[10px]
                                bg-[#efefec]

                                [.ocean-mode_&]:bg-[#041f26]
                              "
                            >
                              {firstImage ? (
                                <img
                                  src={firstImage}
                                  alt={product.name}
                                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-black/25 [.ocean-mode_&]:text-cyan-300/30">
                                    CK
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 bg-transparent">
                              <p className="max-w-[360px] truncate bg-transparent text-[14px] font-semibold tracking-[-0.01em] [.ocean-mode_&]:text-white">
                                {product.name}
                              </p>

                              <p className="mt-1.5 max-w-[360px] truncate bg-transparent text-[11px] text-black/35 [.ocean-mode_&]:text-white/35">
                                /{product.slug}
                              </p>
                            </div>
                          </a>
                        </td>

                        <td className="px-5 py-5">
                          <span className="text-[13px] capitalize text-black/55 [.ocean-mode_&]:text-white/55">
                            {product.product_type}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-baseline gap-2">
                            <span className="text-[14px] font-semibold tracking-tight [.ocean-mode_&]:text-white">
                              {formatPrice(
                                product.base_price_paise,
                              )}
                            </span>

                            {product.compare_at_price_paise &&
                              product.compare_at_price_paise >
                                product.base_price_paise && (
                                <span className="text-[11px] text-black/30 line-through [.ocean-mode_&]:text-white/25">
                                  {formatPrice(
                                    product.compare_at_price_paise,
                                  )}
                                </span>
                              )}
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                              product.status === "active"
                                ? "bg-[#111111] text-white [.ocean-mode_&]:bg-cyan-400 [.ocean-mode_&]:text-[#03232a]"
                                : product.status === "draft"
                                  ? "bg-black/[0.055] text-black/50 [.ocean-mode_&]:bg-white/[0.06] [.ocean-mode_&]:text-white/55"
                                  : "bg-red-50 text-red-700 [.ocean-mode_&]:bg-red-950/35 [.ocean-mode_&]:text-red-300"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                product.status === "active"
                                  ? "bg-white [.ocean-mode_&]:bg-[#03232a]"
                                  : product.status === "draft"
                                    ? "bg-black/30 [.ocean-mode_&]:bg-white/30"
                                    : "bg-red-500"
                              }`}
                            />

                            {product.status}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          {product.is_featured ? (
                            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-black/70 [.ocean-mode_&]:text-white/70">
                              <span className="h-1.5 w-1.5 rounded-full bg-black [.ocean-mode_&]:bg-cyan-400" />
                              Featured
                            </span>
                          ) : (
                            <span className="text-[12px] text-black/30 [.ocean-mode_&]:text-white/25">
                              —
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center justify-end gap-5">
                            <a
                              href={`/admin/products/${product.id}`}
                              className="
                                group/edit
                                inline-flex
                                items-center
                                gap-2
                                text-[12px]
                                font-semibold
                                text-black/60
                                transition-colors
                                duration-200
                                hover:text-black

                                [.ocean-mode_&]:text-white/60
                                [.ocean-mode_&]:hover:text-cyan-300
                              "
                            >
                              View

                              <span
                                aria-hidden="true"
                                className="transition-transform duration-200 group-hover/edit:translate-x-0.5"
                              >
                                →
                              </span>
                            </a>

                            <DeleteProductButton
                              productId={product.id}
                              productName={product.name}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* =================================================
                MOBILE PRODUCT CARDS
            ================================================== */}

            <div
              className="
                divide-y
                divide-black/[0.06]
                md:hidden

                [.ocean-mode_&]:divide-white/[0.07]
              "
            >
              {productList.map((product) => {
                const images = [
                  ...(product.product_images ?? []),
                ].sort(
                  (a, b) =>
                    a.sort_order - b.sort_order,
                );

                const firstImage =
                  images[0]?.image_url;

                return (
                  <div
                    key={product.id}
                    className="
                      group
                      flex
                      gap-4
                      bg-transparent
                      p-5
                      transition-colors
                      duration-200
                      hover:bg-[#fafaf8]

                      [.ocean-mode_&]:hover:bg-white/[0.025]
                    "
                  >
                    <a
                      href={`/admin/products/${product.id}`}
                      className="
                        h-[112px]
                        w-[88px]
                        shrink-0
                        overflow-hidden
                        rounded-[12px]
                        bg-[#efefec]

                        [.ocean-mode_&]:bg-[#041f26]
                      "
                    >
                      {firstImage ? (
                        <img
                          src={firstImage}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-black/25 [.ocean-mode_&]:text-cyan-300/30">
                            CK
                          </span>
                        </div>
                      )}
                    </a>

                    <div className="min-w-0 flex-1 bg-transparent">
                      <div className="flex items-start justify-between gap-3 bg-transparent">
                        <a
                          href={`/admin/products/${product.id}`}
                          className="min-w-0 bg-transparent"
                        >
                          <h2 className="min-w-0 bg-transparent text-[14px] font-semibold leading-5 tracking-[-0.01em] [.ocean-mode_&]:text-white">
                            {product.name}
                          </h2>

                          <p className="mt-1.5 truncate bg-transparent text-[11px] text-black/35 [.ocean-mode_&]:text-white/35">
                            /{product.slug}
                          </p>
                        </a>

                        <span className="shrink-0 bg-transparent text-[13px] font-semibold tracking-tight [.ocean-mode_&]:text-white">
                          {formatPrice(
                            product.base_price_paise,
                          )}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2 bg-transparent">
                        <span className="text-[11px] capitalize text-black/40 [.ocean-mode_&]:text-white/40">
                          {product.product_type}
                        </span>

                        <span className="h-3 w-px bg-black/10 [.ocean-mode_&]:bg-white/10" />

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] ${
                            product.status === "active"
                              ? "bg-[#111111] text-white [.ocean-mode_&]:bg-cyan-400 [.ocean-mode_&]:text-[#03232a]"
                              : product.status === "draft"
                                ? "bg-black/[0.055] text-black/50 [.ocean-mode_&]:bg-white/[0.06] [.ocean-mode_&]:text-white/55"
                                : "bg-red-50 text-red-700 [.ocean-mode_&]:bg-red-950/35 [.ocean-mode_&]:text-red-300"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              product.status === "active"
                                ? "bg-white [.ocean-mode_&]:bg-[#03232a]"
                                : product.status === "draft"
                                  ? "bg-black/25 [.ocean-mode_&]:bg-white/30"
                                  : "bg-red-500"
                            }`}
                          />

                          {product.status}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between bg-transparent">
                        {product.is_featured ? (
                          <span className="bg-transparent text-[10px] font-medium uppercase tracking-[0.1em] text-black/50 [.ocean-mode_&]:text-cyan-300/60">
                            Featured
                          </span>
                        ) : (
                          <span />
                        )}

                        <div className="flex items-center gap-4 bg-transparent">
                          <a
                            href={`/admin/products/${product.id}`}
                            className="text-[11px] font-semibold text-black/55 [.ocean-mode_&]:text-white/60 [.ocean-mode_&]:hover:text-cyan-300"
                          >
                            View
                          </a>

                          <DeleteProductButton
                            productId={product.id}
                            productName={product.name}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* =====================================================
            FOOTER NOTE
        ====================================================== */}

        <div
          className="
            flex
            flex-col
            gap-2
            bg-transparent
            pb-4
            pt-8
            sm:flex-row
            sm:items-center
            sm:justify-between
            sm:pt-10
          "
        >
          <p className="bg-transparent text-[10px] font-semibold uppercase tracking-[0.18em] text-black/25 [.ocean-mode_&]:text-white/25">
            Coastal Kits · Catalog
          </p>

          {productList.length > 0 && (
            <p className="bg-transparent text-xs text-black/30 [.ocean-mode_&]:text-white/30">
              {productList.length}{" "}
              {productList.length === 1
                ? "product"
                : "products"}{" "}
              in catalog
            </p>
          )}
        </div>
      </div>
    </main>
  );
}