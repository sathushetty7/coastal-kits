import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateProductImage } from "../../new/actions";

type EditImagePageProps = {
  params: Promise<{
    id: string;
    imageId: string;
  }>;
};

export default async function EditImagePage({
  params,
}: EditImagePageProps) {
  const { id, imageId } = await params;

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

  const { data: image } = await supabase
    .from("product_images")
    .select(`
      id,
      image_url,
      alt_text,
      sort_order,
      product_id,
      products (
        id,
        name
      )
    `)
    .eq("id", imageId)
    .eq("product_id", id)
    .single();

  if (!image) {
    notFound();
  }

  const product = Array.isArray(image.products)
    ? image.products[0]
    : image.products;

  if (!product) {
    notFound();
  }

  const updateAction = updateProductImage.bind(
    null,
    id,
    imageId,
  );

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
      <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-7 sm:py-10 lg:px-10 lg:py-14">
        {/* Header */}
        <header className="border-b border-black/[0.08] pb-8 sm:pb-10">
          <a
            href={`/admin/products/${id}`}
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
              Edit Image
            </h1>

            <p className="mt-4 max-w-xl text-[14px] leading-6 text-black/50 sm:text-[15px]">
              Refine the image details and accessibility information
              for this product.
            </p>
          </div>
        </header>

        {/* Main workspace */}
        <section className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] lg:items-start lg:gap-7">
          {/* Image preview */}
          <div className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.045)]">
            <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                  Preview
                </p>
                <p className="mt-1 text-[13px] font-medium text-black/70">
                  Product image
                </p>
              </div>

              <div className="rounded-full border border-black/[0.08] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-black/40">
                Image
              </div>
            </div>

            <div className="bg-[#ecece8] p-3 sm:p-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-[#e4e4df]">
                <img
                  src={image.image_url}
                  alt={image.alt_text || product.name}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.015]"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/10 to-transparent" />
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-black/[0.07] border-t border-black/[0.07]">
              <div className="px-5 py-4 sm:px-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/35">
                  Product
                </p>
                <p className="mt-1 truncate text-[13px] font-medium text-black/75">
                  {product.name}
                </p>
              </div>

              <div className="px-5 py-4 sm:px-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/35">
                  Position
                </p>
                <p className="mt-1 text-[13px] font-medium text-black/75">
                  {image.sort_order}
                </p>
              </div>
            </div>
          </div>

          {/* Editing panel */}
          <div className="lg:sticky lg:top-8">
            <form
              action={updateAction}
              className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.045)]"
            >
              <div className="border-b border-black/[0.07] px-5 py-5 sm:px-7 sm:py-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                  Image Details
                </p>

                <h2 className="mt-2 text-[19px] font-semibold tracking-[-0.025em]">
                  Accessibility & discovery
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-black/45">
                  Keep the description concise, descriptive, and useful
                  for customers using assistive technology.
                </p>
              </div>

              <div className="px-5 py-6 sm:px-7 sm:py-7">
                <label
                  htmlFor="altText"
                  className="block text-[13px] font-semibold text-black/85"
                >
                  Alt text
                </label>

                <div className="relative mt-2.5">
                  <input
                    id="altText"
                    name="altText"
                    type="text"
                    defaultValue={image.alt_text ?? ""}
                    placeholder={`${product.name} jersey`}
                    className="h-[54px] w-full rounded-[12px] border border-black/[0.13] bg-[#fafaf8] px-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                  />
                </div>

                <p className="mt-2.5 text-[11px] leading-5 text-black/40">
                  Describe what is visible in the image for accessibility
                  and search engines.
                </p>
              </div>

              <div className="border-t border-black/[0.07] bg-[#fcfcfa] px-5 py-5 sm:px-7">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <a
                    href={`/admin/products/${id}`}
                    className="flex h-[52px] items-center justify-center rounded-full border border-black/[0.13] px-7 text-[13px] font-semibold text-black/70 transition-all duration-200 hover:border-black/25 hover:bg-black/[0.025] hover:text-black focus:outline-none focus:ring-4 focus:ring-black/[0.06]"
                  >
                    Cancel
                  </a>

                  <button
                    type="submit"
                    className="group flex h-[52px] items-center justify-center gap-2 rounded-full bg-black px-7 text-[13px] font-semibold text-white transition-all duration-200 hover:bg-[#1c1c1c] hover:shadow-[0_8px_22px_rgba(0,0,0,0.16)] active:scale-[0.985] focus:outline-none focus:ring-4 focus:ring-black/15"
                  >
                    <span>Save Changes</span>
                    <span
                      aria-hidden="true"
                      className="text-[15px] transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-4 px-1">
              <p className="text-[11px] leading-5 text-black/35">
                Coastal Kits · Where every thread has a story.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}