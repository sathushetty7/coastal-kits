import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { uploadProductImage } from "./actions";

type NewImagePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function NewImagePage({
  params,
}: NewImagePageProps) {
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
    .select("id, name")
    .eq("id", id)
    .single();

  if (!product) {
    notFound();
  }

  const uploadAction = uploadProductImage.bind(null, id);

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
      <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-7 sm:py-10 lg:px-10 lg:py-14">
        {/* Header */}
        <header className="border-b border-black/[0.08] pb-8 sm:pb-10">
          <a
            href={`/admin/products/${product.id}`}
            className="group inline-flex items-center gap-2 text-[13px] font-medium tracking-[-0.01em] text-black/50 transition-colors duration-200 hover:text-black"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>
            <span>{product.name}</span>
          </a>

          <div className="mt-8 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-black/40">
              Product Images
            </p>

            <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-[42px]">
              Add Image
            </h1>

            <p className="mt-4 max-w-xl text-[14px] leading-6 text-black/50 sm:text-[15px]">
              Add a high-quality product image that will be presented
              across the Coastal Kits storefront.
            </p>
          </div>
        </header>

        {/* Upload workspace */}
        <form
          action={uploadAction}
          className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] lg:items-start lg:gap-7"
        >
          {/* Upload section */}
          <section className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.045)]">
            <div className="border-b border-black/[0.07] px-5 py-5 sm:px-7 sm:py-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                Upload
              </p>

              <h2 className="mt-2 text-[20px] font-semibold tracking-[-0.025em]">
                Product image
              </h2>

              <p className="mt-2 max-w-lg text-[13px] leading-5 text-black/45">
                Use a clear, high-resolution image that presents the
                product accurately and consistently.
              </p>
            </div>

            <div className="p-5 sm:p-7">
              <label
                htmlFor="image"
                className="group relative block cursor-pointer overflow-hidden rounded-[16px] border border-dashed border-black/20 bg-[#fafaf8] transition-all duration-200 hover:border-black/35 hover:bg-[#f7f7f4] focus-within:border-black focus-within:ring-4 focus-within:ring-black/[0.045]"
              >
                <div className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center sm:min-h-[360px]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-black/[0.09] bg-white shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-6 w-6 text-black/65"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 16V4m0 0 4 4m-4-4L8 8"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 14v3.5A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5V14"
                      />
                    </svg>
                  </div>

                  <p className="mt-6 text-[15px] font-semibold tracking-[-0.01em]">
                    Choose an image
                  </p>

                  <p className="mt-2 max-w-sm text-[13px] leading-5 text-black/45">
                    Select a product photograph from your device to
                    upload it to this product.
                  </p>

                  <span className="mt-6 inline-flex h-10 items-center rounded-full border border-black/[0.12] bg-white px-5 text-[12px] font-semibold text-black/70 shadow-sm transition-all duration-200 group-hover:border-black/20 group-hover:text-black">
                    Browse files
                  </span>
                </div>

                <input
                  id="image"
                  name="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  required
                  className="sr-only"
                />
              </label>

              <div className="mt-5 flex flex-col gap-3 border-t border-black/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black/40">
                    Supported formats
                  </p>
                  <p className="mt-1 text-[12px] text-black/45">
                    JPG · PNG · WebP · AVIF
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black/40">
                    Maximum size
                  </p>
                  <p className="mt-1 text-[12px] text-black/45">
                    5 MB per image
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Details section */}
          <div className="space-y-5 lg:sticky lg:top-8">
            <section className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.045)]">
              <div className="border-b border-black/[0.07] px-5 py-5 sm:px-7 sm:py-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                  Details
                </p>

                <h2 className="mt-2 text-[20px] font-semibold tracking-[-0.025em]">
                  Image details
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-black/45">
                  Add descriptive information to make the image more
                  accessible and discoverable.
                </p>
              </div>

              <div className="px-5 py-6 sm:px-7 sm:py-7">
                <label
                  htmlFor="altText"
                  className="block text-[13px] font-semibold text-black/85"
                >
                  Alt text
                </label>

                <input
                  id="altText"
                  name="altText"
                  type="text"
                  placeholder={`${product.name} jersey`}
                  className="mt-2.5 h-[54px] w-full rounded-[12px] border border-black/[0.13] bg-[#fafaf8] px-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                />

                <p className="mt-2.5 text-[11px] leading-5 text-black/40">
                  Helps accessibility and search engines understand
                  what is visible in the image.
                </p>
              </div>
            </section>

            {/* Ordering information */}
            <section className="rounded-[20px] border border-black/[0.07] bg-[#ecece8] p-5 sm:p-6">
              <div className="flex gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black text-white">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 7v5l3 2"
                    />
                    <circle cx="12" cy="12" r="8.5" />
                  </svg>
                </div>

                <div>
                  <p className="text-[13px] font-semibold">
                    Image ordering
                  </p>

                  <p className="mt-1.5 text-[12px] leading-5 text-black/45">
                    This image will automatically be placed after your
                    existing product images.
                  </p>
                </div>
              </div>
            </section>

            {/* Actions */}
            <div className="rounded-[20px] border border-black/[0.07] bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)] sm:p-5">
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <a
                  href={`/admin/products/${product.id}`}
                  className="flex h-[52px] items-center justify-center rounded-full border border-black/[0.13] px-7 text-[13px] font-semibold text-black/70 transition-all duration-200 hover:border-black/25 hover:bg-black/[0.025] hover:text-black focus:outline-none focus:ring-4 focus:ring-black/[0.06]"
                >
                  Cancel
                </a>

                <button
                  type="submit"
                  className="group flex h-[52px] items-center justify-center gap-2 rounded-full bg-black px-7 text-[13px] font-semibold text-white transition-all duration-200 hover:bg-[#1c1c1c] hover:shadow-[0_8px_22px_rgba(0,0,0,0.16)] active:scale-[0.985] focus:outline-none focus:ring-4 focus:ring-black/15"
                >
                  <span>Upload Image</span>

                  <span
                    aria-hidden="true"
                    className="text-[15px] transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </button>
              </div>
            </div>

            <p className="px-1 text-[11px] leading-5 text-black/35">
              Coastal Kits · Where every thread has a story.
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}