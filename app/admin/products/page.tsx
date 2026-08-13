import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
      <div className="mx-auto max-w-[1480px] px-5 py-8 sm:px-7 sm:py-10 lg:px-10 lg:py-14 xl:px-12">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <header className="border-b border-black/[0.08] pb-8 sm:pb-10">

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            <div className="min-w-0">

              <a
                href="/admin"
                className="group inline-flex items-center gap-2 text-[13px] font-medium text-black/45 transition-colors duration-200 hover:text-black"
              >
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:-translate-x-0.5"
                >
                  ←
                </span>
                Admin Dashboard
              </a>

              <div className="mt-9">

                <div className="flex items-center gap-3">

                  <span className="h-1.5 w-1.5 rounded-full bg-black" />

                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/40">
                    Coastal Kits · Catalog
                  </p>

                </div>

                <h1 className="mt-4 text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-5xl lg:text-[3.75rem]">
                  Products
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-6 text-black/45 sm:text-[15px]">
                  Manage your product catalog, pricing, availability and
                  merchandising from one place.
                </p>

              </div>

            </div>


            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

              {productList.length > 0 && (
                <div className="flex items-center gap-5 border-l border-black/10 pl-4 sm:pl-5">

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                      Total
                    </p>

                    <p className="mt-1 text-lg font-semibold tracking-tight">
                      {productList.length}
                    </p>
                  </div>

                  <div className="h-8 w-px bg-black/10" />

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                      Live
                    </p>

                    <p className="mt-1 text-lg font-semibold tracking-tight">
                      {activeCount}
                    </p>
                  </div>

                </div>
              )}

              <a
                href="/admin/products/new"
                className="group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-[#111111] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-black hover:shadow-[0_12px_30px_rgba(0,0,0,0.16)] active:translate-y-0"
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

        </header>


        {/* =====================================================
            CATALOG SUMMARY
        ====================================================== */}

        {productList.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.06] py-5">

            <p className="text-xs text-black/40">
              Showing{" "}
              <span className="font-semibold text-black/65">
                {productList.length}
              </span>{" "}
              {productList.length === 1 ? "product" : "products"}
            </p>

            <div className="flex items-center gap-5 text-xs text-black/40">

              <span>
                <span className="font-semibold text-black/70">
                  {activeCount}
                </span>{" "}
                active
              </span>

              <span className="h-3.5 w-px bg-black/10" />

              <span>
                <span className="font-semibold text-black/70">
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

          <section className="mt-10 overflow-hidden rounded-[24px] border border-black/[0.06] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.035)]">

            <div className="relative px-6 py-20 text-center sm:px-10 sm:py-28">

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.035]"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.04]"
              />

              <div className="relative mx-auto max-w-lg">

                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/30">
                  Catalog empty
                </p>

                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                  Start building your catalog.
                </h2>

                <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-black/45">
                  Add your first Coastal Kits product and begin shaping the
                  collection your customers will see.
                </p>

                <a
                  href="/admin/products/new"
                  className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-[#111111] px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.14)]"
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

          <section className="mt-8 overflow-hidden rounded-[22px] border border-black/[0.07] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.035)]">

            {/* =================================================
                DESKTOP TABLE
            ================================================== */}

            <div className="hidden overflow-x-auto md:block">

              <table className="w-full min-w-[900px] text-left">

                <thead className="border-b border-black/[0.08] bg-[#fafaf8]">

                  <tr>

                    <th className="px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35">
                      Product
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35">
                      Type
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35">
                      Price
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35">
                      Status
                    </th>

                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-black/35">
                      Featured
                    </th>

                    <th className="w-24 px-7 py-4" />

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
                        className="group border-b border-black/[0.055] transition-colors duration-200 last:border-0 hover:bg-[#fafaf8]"
                      >

                        {/* Product */}

                        <td className="px-7 py-5">

                          <a
                            href={`/admin/products/${product.id}`}
                            className="flex w-fit items-center gap-4"
                          >

                            <div className="relative h-[76px] w-[62px] shrink-0 overflow-hidden rounded-[10px] bg-[#efefec]">

                              {firstImage ? (
                                <img
                                  src={firstImage}
                                  alt={product.name}
                                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-black/25">
                                    CK
                                  </span>
                                </div>
                              )}

                            </div>

                            <div className="min-w-0">

                              <p className="max-w-[360px] truncate text-[14px] font-semibold tracking-[-0.01em]">
                                {product.name}
                              </p>

                              <p className="mt-1.5 max-w-[360px] truncate text-[11px] text-black/35">
                                /{product.slug}
                              </p>

                            </div>

                          </a>

                        </td>


                        {/* Type */}

                        <td className="px-5 py-5">

                          <span className="text-[13px] capitalize text-black/55">
                            {product.product_type}
                          </span>

                        </td>


                        {/* Price */}

                        <td className="px-5 py-5">

                          <div className="flex items-baseline gap-2">

                            <span className="text-[14px] font-semibold tracking-tight">
                              {formatPrice(
                                product.base_price_paise,
                              )}
                            </span>

                            {product.compare_at_price_paise &&
                              product.compare_at_price_paise >
                                product.base_price_paise && (
                                <span className="text-[11px] text-black/30 line-through">
                                  {formatPrice(
                                    product.compare_at_price_paise,
                                  )}
                                </span>
                              )}

                          </div>

                        </td>


                        {/* Status */}

                        <td className="px-5 py-5">

                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                              product.status === "active"
                                ? "bg-[#111111] text-white"
                                : product.status === "draft"
                                  ? "bg-black/[0.055] text-black/50"
                                  : "bg-red-50 text-red-700"
                            }`}
                          >

                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                product.status === "active"
                                  ? "bg-white"
                                  : product.status === "draft"
                                    ? "bg-black/30"
                                    : "bg-red-500"
                              }`}
                            />

                            {product.status}

                          </span>

                        </td>


                        {/* Featured */}

                        <td className="px-5 py-5">

                          {product.is_featured ? (
                            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-black/70">

                              <span className="h-1.5 w-1.5 rounded-full bg-black" />

                              Featured

                            </span>
                          ) : (
                            <span className="text-[12px] text-black/30">
                              —
                            </span>
                          )}

                        </td>


                        {/* Action */}

                        <td className="px-7 py-5 text-right">

                          <a
                            href={`/admin/products/${product.id}`}
                            className="group/edit inline-flex items-center gap-2 text-[12px] font-semibold text-black/60 transition-colors duration-200 hover:text-black"
                          >
                            View
                            <span
                              aria-hidden="true"
                              className="transition-transform duration-200 group-hover/edit:translate-x-0.5"
                            >
                              →
                            </span>
                          </a>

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

            <div className="divide-y divide-black/[0.06] md:hidden">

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
                  <a
                    key={product.id}
                    href={`/admin/products/${product.id}`}
                    className="group flex gap-4 p-5 transition-colors duration-200 active:bg-[#fafaf8]"
                  >

                    {/* Image */}

                    <div className="h-[112px] w-[88px] shrink-0 overflow-hidden rounded-[12px] bg-[#efefec]">

                      {firstImage ? (
                        <img
                          src={firstImage}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-black/25">
                            CK
                          </span>
                        </div>
                      )}

                    </div>


                    {/* Details */}

                    <div className="min-w-0 flex-1">

                      <div className="flex items-start justify-between gap-3">

                        <h2 className="min-w-0 text-[14px] font-semibold leading-5 tracking-[-0.01em]">
                          {product.name}
                        </h2>

                        <span className="shrink-0 text-[13px] font-semibold tracking-tight">
                          {formatPrice(
                            product.base_price_paise,
                          )}
                        </span>

                      </div>


                      <p className="mt-1.5 truncate text-[11px] text-black/35">
                        /{product.slug}
                      </p>


                      <div className="mt-3 flex flex-wrap items-center gap-2">

                        <span className="text-[11px] capitalize text-black/40">
                          {product.product_type}
                        </span>

                        <span className="h-3 w-px bg-black/10" />

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] ${
                            product.status === "active"
                              ? "bg-[#111111] text-white"
                              : product.status === "draft"
                                ? "bg-black/[0.055] text-black/50"
                                : "bg-red-50 text-red-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              product.status === "active"
                                ? "bg-white"
                                : product.status === "draft"
                                  ? "bg-black/25"
                                  : "bg-red-500"
                            }`}
                          />

                          {product.status}
                        </span>

                      </div>


                      <div className="mt-4 flex items-center justify-between">

                        {product.is_featured ? (
                          <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-black/50">
                            Featured
                          </span>
                        ) : (
                          <span />
                        )}

                        <span
                          aria-hidden="true"
                          className="text-sm text-black/30 transition-transform duration-200 group-hover:translate-x-0.5"
                        >
                          →
                        </span>

                      </div>

                    </div>

                  </a>
                );
              })}

            </div>

          </section>

        )}


        {/* =====================================================
            FOOTER NOTE
        ====================================================== */}

        <div className="flex flex-col gap-2 pb-4 pt-8 sm:flex-row sm:items-center sm:justify-between sm:pt-10">

          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/25">
            Coastal Kits · Catalog
          </p>

          {productList.length > 0 && (
            <p className="text-xs text-black/30">
              {productList.length}{" "}
              {productList.length === 1 ? "product" : "products"} in catalog
            </p>
          )}

        </div>

      </div>
    </main>
  );
}