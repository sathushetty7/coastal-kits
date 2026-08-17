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
            PAGE HEADING
            Deliberately NOT using <header>.
            This prevents global header styles from creating
            a dark rectangular background in Ocean Mode.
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
            backgroundImage: "none",
            boxShadow: "none",
          }}
        >
          <a
            href={`/admin/products/${id}`}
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
              max-w-2xl
              bg-transparent
            "
            style={{
              background: "transparent",
              backgroundColor: "transparent",
              backgroundImage: "none",
              boxShadow: "none",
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
              Product Images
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
              Edit Image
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
              Refine the image details and accessibility information
              for this product.
            </p>
          </div>
        </div>

        {/* =====================================================
            MAIN WORKSPACE
        ====================================================== */}

        <section className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] lg:items-start lg:gap-7">
          {/* =================================================
              IMAGE PREVIEW
          ================================================== */}

          <div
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
                flex
                items-center
                justify-between
                border-b
                border-black/[0.07]
                bg-transparent
                px-5
                py-4
                sm:px-6

                [.ocean-mode_&]:border-white/[0.08]
                [.ocean-mode_&]:bg-transparent
              "
            >
              <div>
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
                  Preview
                </p>

                <p
                  className="
                    mt-1
                    text-[13px]
                    font-medium
                    text-black/70

                    [.ocean-mode_&]:text-white/70
                  "
                >
                  Product image
                </p>
              </div>

              <div
                className="
                  rounded-full
                  border
                  border-black/[0.08]
                  bg-transparent
                  px-3
                  py-1.5
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-black/40

                  [.ocean-mode_&]:border-cyan-300/20
                  [.ocean-mode_&]:bg-cyan-950/20
                  [.ocean-mode_&]:text-cyan-200/60
                "
              >
                Image
              </div>
            </div>

            <div
              className="
                bg-[#ecece8]
                p-3
                sm:p-5

                [.ocean-mode_&]:bg-[#041f26]/45
              "
            >
              <div
                className="
                  relative
                  aspect-[4/5]
                  overflow-hidden
                  rounded-[14px]
                  bg-[#e4e4df]

                  [.ocean-mode_&]:bg-[#061f26]
                "
              >
                <img
                  src={image.image_url}
                  alt={image.alt_text || product.name}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.015]"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/10 to-transparent [.ocean-mode_&]:from-black/25" />
              </div>
            </div>

            <div
              className="
                grid
                grid-cols-2
                divide-x
                divide-black/[0.07]
                border-t
                border-black/[0.07]

                [.ocean-mode_&]:divide-white/[0.08]
                [.ocean-mode_&]:border-white/[0.08]
              "
            >
              <div className="px-5 py-4 sm:px-6">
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
                  Product
                </p>

                <p
                  className="
                    mt-1
                    truncate
                    text-[13px]
                    font-medium
                    text-black/75

                    [.ocean-mode_&]:text-white/75
                  "
                >
                  {product.name}
                </p>
              </div>

              <div className="px-5 py-4 sm:px-6">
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
                  Position
                </p>

                <p
                  className="
                    mt-1
                    text-[13px]
                    font-medium
                    text-black/75

                    [.ocean-mode_&]:text-white/75
                  "
                >
                  {image.sort_order}
                </p>
              </div>
            </div>
          </div>

          {/* =================================================
              EDITING PANEL
          ================================================== */}

          <div className="lg:sticky lg:top-8">
            <form
              action={updateAction}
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
                  Image Details
                </p>

                <h2 className="mt-2 text-[19px] font-semibold tracking-[-0.025em]">
                  Accessibility & discovery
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
                  Keep the description concise, descriptive, and useful
                  for customers using assistive technology.
                </p>
              </div>

              <div className="px-5 py-6 sm:px-7 sm:py-7">
                <label
                  htmlFor="altText"
                  className="
                    block
                    text-[13px]
                    font-semibold
                    text-black/85

                    [.ocean-mode_&]:text-white/85
                  "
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

                <p
                  className="
                    mt-2.5
                    text-[11px]
                    leading-5
                    text-black/40

                    [.ocean-mode_&]:text-white/40
                  "
                >
                  Describe what is visible in the image for accessibility
                  and search engines.
                </p>
              </div>

              <div
                className="
                  border-t
                  border-black/[0.07]
                  bg-[#fcfcfa]
                  px-5
                  py-5
                  sm:px-7

                  [.ocean-mode_&]:border-white/[0.08]
                  [.ocean-mode_&]:bg-[#061f26]/45
                "
              >
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <a
                    href={`/admin/products/${id}`}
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
                </div>
              </div>
            </form>

            <div className="mt-4 px-1">
              <p
                className="
                  text-[11px]
                  leading-5
                  text-black/35

                  [.ocean-mode_&]:text-white/30
                "
              >
                Coastal Kits · Where every thread has a story.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}