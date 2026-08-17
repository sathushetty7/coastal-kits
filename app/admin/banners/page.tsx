import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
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

  return supabase;
}

async function uploadBanner(formData: FormData) {
  "use server";

  const supabase = await requireAdmin();

  const file = formData.get("image");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please select an image.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files are allowed.");
  }

  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Image must be smaller than 8MB.");
  }

  const title = String(
    formData.get("title") || "",
  ).trim();

  const linkUrl = String(
    formData.get("linkUrl") || "",
  ).trim();

  const extension =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase() || "jpg";

  const fileName = `${crypto.randomUUID()}.${extension}`;
  const filePath = `banners/${fileName}`;

  const { error: uploadError } =
    await supabase.storage
      .from("home-banners")
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

  if (uploadError) {
    throw new Error(
      uploadError.message,
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage
    .from("home-banners")
    .getPublicUrl(filePath);

  const { data: lastBanner } =
    await supabase
      .from("home_banners")
      .select("sort_order")
      .order("sort_order", {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

  const sortOrder =
    (lastBanner?.sort_order ?? -1) + 1;

  const { error: insertError } =
    await supabase
      .from("home_banners")
      .insert({
        title: title || null,
        image_url: publicUrl,
        link_url: linkUrl || null,
        is_active: true,
        sort_order: sortOrder,
      });

  if (insertError) {
    await supabase.storage
      .from("home-banners")
      .remove([filePath]);

    throw new Error(
      insertError.message,
    );
  }

  revalidatePath("/");
  revalidatePath("/admin/banners");
}

async function updateBanner(
  formData: FormData,
) {
  "use server";

  const supabase = await requireAdmin();

  const id = String(
    formData.get("id") || "",
  );

  const title = String(
    formData.get("title") || "",
  ).trim();

  const linkUrl = String(
    formData.get("linkUrl") || "",
  ).trim();

  const sortOrder = Number(
    formData.get("sortOrder") || 0,
  );

  const isActive =
    formData.get("isActive") === "on";

  if (!id) {
    return;
  }

  await supabase
    .from("home_banners")
    .update({
      title: title || null,
      link_url: linkUrl || null,
      sort_order: Number.isFinite(
        sortOrder,
      )
        ? sortOrder
        : 0,
      is_active: isActive,
    })
    .eq("id", id);

  revalidatePath("/");
  revalidatePath("/admin/banners");
}

async function deleteBanner(
  formData: FormData,
) {
  "use server";

  const supabase = await requireAdmin();

  const id = String(
    formData.get("id") || "",
  );

  if (!id) {
    return;
  }

  const { data: banner } =
    await supabase
      .from("home_banners")
      .select("image_url")
      .eq("id", id)
      .single();

  if (banner?.image_url) {
    const marker =
      "/storage/v1/object/public/home-banners/";

    const index =
      banner.image_url.indexOf(marker);

    if (index !== -1) {
      const filePath =
        banner.image_url.slice(
          index + marker.length,
        );

      await supabase.storage
        .from("home-banners")
        .remove([filePath]);
    }
  }

  await supabase
    .from("home_banners")
    .delete()
    .eq("id", id);

  revalidatePath("/");
  revalidatePath("/admin/banners");
}

export default async function BannersAdminPage() {
  const supabase =
    await requireAdmin();

  const { data: banners } =
    await supabase
      .from("home_banners")
      .select("*")
      .order("sort_order", {
        ascending: true,
      })
      .order("created_at", {
        ascending: false,
      });

  return (
    <main className="banners-admin-page min-h-screen">

      {/* =====================================================
          OCEAN ATMOSPHERE

          Hidden in regular mode.
          Only visible when .ocean-mode is active.
          ===================================================== */}

      <div
        aria-hidden="true"
        className="banners-ocean-atmosphere pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-52 top-[18%] h-[560px] w-[560px] rounded-full border border-[#65d7e2]/[0.035]" />

        <div className="absolute -right-64 top-[8%] h-[680px] w-[680px] rounded-full border border-[#65d7e2]/[0.035]" />

        <div className="absolute right-[12%] top-[56%] h-[330px] w-[330px] rounded-full border border-[#65d7e2]/[0.025]" />
      </div>

      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14 xl:px-16">

        {/* =================================================
            HEADER
            ================================================= */}

        <header className="banners-header border-b border-black/[0.08] pb-8">

          <a
            href="/admin"
            className="banners-back-link inline-flex bg-transparent text-xs font-semibold uppercase tracking-[0.18em] text-black/40 transition-colors duration-200 hover:text-black"
          >
            ← Admin Dashboard
          </a>

          <div className="banners-heading-wrapper mt-8 bg-transparent">

            <p className="banners-eyebrow bg-transparent text-[10px] font-semibold uppercase tracking-[0.28em] text-black/40">
              Marketing / Homepage
            </p>

            {/* IMPORTANT:
                Explicitly transparent to prevent the
                unwanted dark-blue rectangle behind heading. */}

            <h1 className="banners-heading mt-4 bg-transparent !bg-transparent text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
              Floating Banners
            </h1>

            <p className="banners-description mt-4 max-w-xl bg-transparent text-sm leading-6 text-black/45">
              Upload promotional banners that appear
              as a premium floating slideshow on the
              homepage.
            </p>

          </div>
        </header>

        {/* =================================================
            UPLOAD
            ================================================= */}

        <section className="banners-card mt-8 rounded-[22px] border border-black/[0.07] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] sm:p-8">

          <div>

            <p className="banners-card-eyebrow bg-transparent text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
              Add banner
            </p>

            <h2 className="banners-card-heading mt-2 bg-transparent text-xl font-semibold tracking-[-0.025em]">
              Upload a new banner
            </h2>

          </div>

          <form
            action={uploadBanner}
            className="mt-7 grid gap-5 lg:grid-cols-[1.2fr_1fr_1fr_auto]"
          >

            <div>
              <label className="banners-label mb-2 block bg-transparent text-xs font-semibold">
                Banner image
              </label>

              <input
                name="image"
                type="file"
                accept="image/*"
                required
                className="banners-input block h-[52px] w-full rounded-[12px] border border-black/[0.12] bg-[#fafafa] px-3 py-3 text-sm outline-none transition-colors duration-200"
              />
            </div>

            <div>
              <label className="banners-label mb-2 block bg-transparent text-xs font-semibold">
                Title
              </label>

              <input
                name="title"
                type="text"
                placeholder="Summer Collection"
                className="banners-input h-[52px] w-full rounded-[12px] border border-black/[0.12] bg-[#fafafa] px-4 text-sm outline-none transition-colors duration-200"
              />
            </div>

            <div>
              <label className="banners-label mb-2 block bg-transparent text-xs font-semibold">
                Click URL
              </label>

              <input
                name="linkUrl"
                type="text"
                placeholder="/shop"
                className="banners-input h-[52px] w-full rounded-[12px] border border-black/[0.12] bg-[#fafafa] px-4 text-sm outline-none transition-colors duration-200"
              />
            </div>

            <button
              type="submit"
              className="banners-primary-button h-[52px] self-end rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#222] active:scale-[0.98]"
            >
              Upload Banner
            </button>

          </form>

          <p className="banners-helper mt-4 bg-transparent text-[11px] text-black/35">
            Recommended: wide promotional artwork.
            Maximum file size: 8MB.
          </p>

        </section>

        {/* =================================================
            EXISTING BANNERS
            ================================================= */}

        <section className="banners-library mt-10">

          <div className="flex items-end justify-between gap-5">

            <div>

              <p className="banners-library-eyebrow bg-transparent text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                Library
              </p>

              <h2 className="banners-library-heading mt-2 bg-transparent text-xl font-semibold">
                Current banners
              </h2>

            </div>

            <p className="banners-count bg-transparent text-xs text-black/35">
              {banners?.length || 0} banner
              {(banners?.length || 0) === 1
                ? ""
                : "s"}
            </p>

          </div>

          <div className="mt-6 space-y-5">

            {!banners?.length ? (

              <div className="banners-empty rounded-[22px] border border-dashed border-black/15 bg-white px-6 py-16 text-center">

                <p className="banners-empty-title bg-transparent text-sm font-medium">
                  No banners yet.
                </p>

                <p className="banners-empty-description mt-2 bg-transparent text-xs text-black/40">
                  Upload your first homepage banner
                  above.
                </p>

              </div>

            ) : (

              banners.map((banner) => (

                <div
                  key={banner.id}
                  className="banners-item overflow-hidden rounded-[22px] border border-black/[0.07] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.035)]"
                >

                  <div className="grid lg:grid-cols-[360px_1fr]">

                    {/* =====================================
                        PREVIEW
                        ===================================== */}

                    <div className="banners-preview relative aspect-[16/8] overflow-hidden bg-black lg:aspect-auto">

                      <img
                        src={banner.image_url}
                        alt={
                          banner.title ||
                          "Banner"
                        }
                        className="h-full w-full object-cover"
                      />

                      <div
                        className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md ${
                          banner.is_active
                            ? "bg-[#62dce7]/90 text-[#03252d]"
                            : "bg-black/50 text-white"
                        }`}
                      >
                        {banner.is_active
                          ? "Active"
                          : "Hidden"}
                      </div>

                    </div>

                    {/* =====================================
                        CONTROLS
                        ===================================== */}

                    <div className="banners-controls p-6 sm:p-7">

                      <form action={updateBanner}>

                        <input
                          type="hidden"
                          name="id"
                          value={banner.id}
                        />

                        <div className="grid gap-5 sm:grid-cols-2">

                          <div>
                            <label className="banners-label mb-2 block bg-transparent text-xs font-semibold">
                              Title
                            </label>

                            <input
                              name="title"
                              defaultValue={
                                banner.title ||
                                ""
                              }
                              className="banners-input h-11 w-full rounded-[10px] border border-black/[0.12] bg-white px-3 text-sm outline-none transition-colors duration-200 focus:border-black"
                            />
                          </div>

                          <div>
                            <label className="banners-label mb-2 block bg-transparent text-xs font-semibold">
                              Click URL
                            </label>

                            <input
                              name="linkUrl"
                              defaultValue={
                                banner.link_url ||
                                ""
                              }
                              placeholder="/shop"
                              className="banners-input h-11 w-full rounded-[10px] border border-black/[0.12] bg-white px-3 text-sm outline-none transition-colors duration-200 focus:border-black"
                            />
                          </div>

                          <div>
                            <label className="banners-label mb-2 block bg-transparent text-xs font-semibold">
                              Slideshow order
                            </label>

                            <input
                              name="sortOrder"
                              type="number"
                              defaultValue={
                                banner.sort_order
                              }
                              className="banners-input h-11 w-full rounded-[10px] border border-black/[0.12] bg-white px-3 text-sm outline-none transition-colors duration-200 focus:border-black"
                            />
                          </div>

                          <label className="banners-checkbox-row flex h-11 items-center gap-3 rounded-[10px] border border-black/[0.08] bg-transparent px-3 text-sm">

                            <input
                              name="isActive"
                              type="checkbox"
                              defaultChecked={
                                banner.is_active
                              }
                              className="h-4 w-4 accent-black"
                            />

                            <span className="banners-checkbox-label bg-transparent font-medium">
                              Show on homepage
                            </span>

                          </label>

                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-3">

                          <button
                            type="submit"
                            className="banners-save-button rounded-full bg-black px-6 py-3 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#222]"
                          >
                            Save Changes
                          </button>

                        </div>

                      </form>

                      <form
                        action={deleteBanner}
                        className="mt-3"
                      >

                        <input
                          type="hidden"
                          name="id"
                          value={banner.id}
                        />

                        <button
                          type="submit"
                          className="banners-delete-button bg-transparent text-xs font-semibold text-red-500 transition-colors duration-200 hover:text-red-700"
                        >
                          Delete banner
                        </button>

                      </form>

                    </div>
                  </div>
                </div>
              ))
            )}

          </div>
        </section>
      </div>

      {/* =====================================================
          MODE STYLES
          ===================================================== */}

      <style
        dangerouslySetInnerHTML={{
          __html: `

            /* =================================================
               REGULAR MODE
               ================================================= */

            .banners-admin-page {
              background: #f5f5f2;
              color: #111111;
            }

            .banners-ocean-atmosphere {
              display: none;
            }

            /*
             * IMPORTANT HEADING FIX
             *
             * Every heading and heading wrapper is explicitly
             * transparent. This prevents a global Ocean Mode
             * background rule from producing the dark-blue box
             * behind "Floating Banners".
             */

            .banners-admin-page h1,
            .banners-admin-page h2,
            .banners-admin-page h3,
            .banners-admin-page p,
            .banners-admin-page span,
            .banners-admin-page header,
            .banners-admin-page header > div,
            .banners-heading-wrapper,
            .banners-heading,
            .banners-description,
            .banners-eyebrow {
              background-image: none !important;
            }

            .banners-heading,
            .banners-heading-wrapper,
            .banners-description,
            .banners-eyebrow,
            .banners-card-heading,
            .banners-card-eyebrow,
            .banners-library-heading,
            .banners-library-eyebrow,
            .banners-library,
            .banners-count,
            .banners-helper,
            .banners-label,
            .banners-checkbox-label,
            .banners-delete-button {
              background-color: transparent !important;
            }

            .banners-heading {
              color: #111111;
            }

            .banners-eyebrow {
              color: rgba(0,0,0,0.40);
            }

            .banners-description {
              color: rgba(0,0,0,0.45);
            }

            .banners-back-link {
              color: rgba(0,0,0,0.40);
            }

            .banners-back-link:hover {
              color: #111111;
            }

            .banners-card {
              background: #ffffff;
              border-color: rgba(0,0,0,0.07);
            }

            .banners-card-eyebrow,
            .banners-library-eyebrow {
              color: rgba(0,0,0,0.35);
            }

            .banners-card-heading,
            .banners-library-heading {
              color: #111111;
            }

            .banners-helper,
            .banners-count {
              color: rgba(0,0,0,0.35);
            }

            .banners-input {
              color: #111111;
              border-color: rgba(0,0,0,0.12);
            }

            .banners-input::placeholder {
              color: rgba(0,0,0,0.30);
            }

            .banners-primary-button,
            .banners-save-button {
              background: #000000;
              color: #ffffff;
            }

            .banners-empty {
              background: #ffffff;
              border-color: rgba(0,0,0,0.15);
            }

            .banners-empty-title {
              color: #111111;
            }

            .banners-empty-description {
              color: rgba(0,0,0,0.40);
            }

            .banners-controls {
              background: #ffffff;
            }

            .banners-checkbox-row {
              border-color: rgba(0,0,0,0.08);
              color: #111111;
            }

            .banners-checkbox-label {
              color: #111111;
            }


            /* =================================================
               OCEAN MODE
               =================================================

               Activated ONLY when the global .ocean-mode
               class exists.
               ================================================= */

            .ocean-mode .banners-admin-page,
            .banners-admin-page.ocean-mode {
              background:
                radial-gradient(
                  circle at 12% 18%,
                  rgba(52,164,176,0.035),
                  transparent 28%
                ),
                #041d25;
              color: #edfafd;
            }

            .ocean-mode .banners-ocean-atmosphere,
            .banners-admin-page.ocean-mode
              .banners-ocean-atmosphere {
              display: block;
            }


            /* =================================================
               OCEAN HEADER
               ================================================= */

            .ocean-mode .banners-admin-page .banners-header,
            .banners-admin-page.ocean-mode .banners-header {
              border-color: rgba(103,213,223,0.10);
              background: transparent !important;
              background-color: transparent !important;
            }

            .ocean-mode .banners-admin-page
              .banners-heading-wrapper,
            .banners-admin-page.ocean-mode
              .banners-heading-wrapper {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }

            /*
             * CRITICAL:
             *
             * The heading itself can NEVER receive a blue
             * rectangular background.
             */

            .ocean-mode .banners-admin-page .banners-heading,
            .banners-admin-page.ocean-mode .banners-heading {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
              color: #edfafd !important;
              box-shadow: none !important;
            }

            .ocean-mode .banners-admin-page
              .banners-eyebrow,
            .banners-admin-page.ocean-mode
              .banners-eyebrow {
              background: transparent !important;
              background-color: transparent !important;
              color: rgba(103,201,212,0.50);
            }

            .ocean-mode .banners-admin-page
              .banners-description,
            .banners-admin-page.ocean-mode
              .banners-description {
              background: transparent !important;
              background-color: transparent !important;
              color: rgba(146,197,205,0.55);
            }

            .ocean-mode .banners-admin-page
              .banners-back-link,
            .banners-admin-page.ocean-mode
              .banners-back-link {
              background: transparent !important;
              color: rgba(143,203,211,0.50);
            }

            .ocean-mode .banners-admin-page
              .banners-back-link:hover,
            .banners-admin-page.ocean-mode
              .banners-back-link:hover {
              color: #72dce6;
            }


            /* =================================================
               OCEAN UPLOAD CARD
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-card,
            .banners-admin-page.ocean-mode
              .banners-card {
              background:
                linear-gradient(
                  145deg,
                  rgba(7,51,61,0.94),
                  rgba(6,40,50,0.94)
                );
              border-color: rgba(103,213,223,0.10);
              box-shadow:
                0 20px 60px
                rgba(0,0,0,0.16);
            }

            .ocean-mode .banners-admin-page
              .banners-card-heading,
            .banners-admin-page.ocean-mode
              .banners-card-heading {
              background: transparent !important;
              color: #edfafd;
            }

            .ocean-mode .banners-admin-page
              .banners-card-eyebrow,
            .banners-admin-page.ocean-mode
              .banners-card-eyebrow {
              background: transparent !important;
              color: rgba(103,201,212,0.48);
            }

            .ocean-mode .banners-admin-page
              .banners-label,
            .banners-admin-page.ocean-mode
              .banners-label {
              background: transparent !important;
              color: rgba(222,246,249,0.80);
            }

            .ocean-mode .banners-admin-page
              .banners-helper,
            .banners-admin-page.ocean-mode
              .banners-helper {
              background: transparent !important;
              color: rgba(118,184,192,0.42);
            }


            /* =================================================
               OCEAN INPUTS
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-input,
            .banners-admin-page.ocean-mode
              .banners-input {
              background: #062832 !important;
              border-color: rgba(103,213,223,0.12);
              color: #e8f9fb;
            }

            .ocean-mode .banners-admin-page
              .banners-input::placeholder,
            .banners-admin-page.ocean-mode
              .banners-input::placeholder {
              color: rgba(143,195,203,0.35);
            }

            .ocean-mode .banners-admin-page
              .banners-input:focus,
            .banners-admin-page.ocean-mode
              .banners-input:focus {
              border-color: rgba(98,220,231,0.48);
              box-shadow:
                0 0 0 3px
                rgba(98,220,231,0.06);
            }


            /* =================================================
               OCEAN PRIMARY BUTTONS
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-primary-button,
            .ocean-mode .banners-admin-page
              .banners-save-button,
            .banners-admin-page.ocean-mode
              .banners-primary-button,
            .banners-admin-page.ocean-mode
              .banners-save-button {
              background: #62dce7;
              color: #03252d;
              box-shadow:
                0 10px 30px
                rgba(55,205,222,0.10);
            }

            .ocean-mode .banners-admin-page
              .banners-primary-button:hover,
            .ocean-mode .banners-admin-page
              .banners-save-button:hover,
            .banners-admin-page.ocean-mode
              .banners-primary-button:hover,
            .banners-admin-page.ocean-mode
              .banners-save-button:hover {
              background: #76e5ee;
              box-shadow:
                0 14px 35px
                rgba(55,205,222,0.18);
            }


            /* =================================================
               OCEAN LIBRARY
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-library-eyebrow,
            .banners-admin-page.ocean-mode
              .banners-library-eyebrow {
              background: transparent !important;
              color: rgba(103,201,212,0.45);
            }

            .ocean-mode .banners-admin-page
              .banners-library-heading,
            .banners-admin-page.ocean-mode
              .banners-library-heading {
              background: transparent !important;
              color: #edfafd;
            }

            .ocean-mode .banners-admin-page
              .banners-count,
            .banners-admin-page.ocean-mode
              .banners-count {
              background: transparent !important;
              color: rgba(126,174,182,0.42);
            }


            /* =================================================
               OCEAN BANNER CARDS
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-item,
            .banners-admin-page.ocean-mode
              .banners-item {
              background: #062832;
              border-color: rgba(103,213,223,0.10);
              box-shadow:
                0 20px 60px
                rgba(0,0,0,0.14);
            }

            .ocean-mode .banners-admin-page
              .banners-controls,
            .banners-admin-page.ocean-mode
              .banners-controls {
              background:
                linear-gradient(
                  145deg,
                  #062832,
                  #05242d
                );
            }


            /* =================================================
               OCEAN CHECKBOX
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-checkbox-row,
            .banners-admin-page.ocean-mode
              .banners-checkbox-row {
              background: rgba(4,29,37,0.45);
              border-color: rgba(103,213,223,0.10);
              color: #dff6f8;
            }

            .ocean-mode .banners-admin-page
              .banners-checkbox-label,
            .banners-admin-page.ocean-mode
              .banners-checkbox-label {
              background: transparent !important;
              color: rgba(222,246,249,0.78);
            }

            .ocean-mode .banners-admin-page
              input[type="checkbox"],
            .banners-admin-page.ocean-mode
              input[type="checkbox"] {
              accent-color: #62dce7;
            }


            /* =================================================
               OCEAN DELETE
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-delete-button,
            .banners-admin-page.ocean-mode
              .banners-delete-button {
              background: transparent !important;
              color: #e98b91;
            }

            .ocean-mode .banners-admin-page
              .banners-delete-button:hover,
            .banners-admin-page.ocean-mode
              .banners-delete-button:hover {
              color: #ff9da3;
            }


            /* =================================================
               OCEAN EMPTY STATE
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-empty,
            .banners-admin-page.ocean-mode
              .banners-empty {
              background: #062832;
              border-color: rgba(103,213,223,0.15);
            }

            .ocean-mode .banners-admin-page
              .banners-empty-title,
            .banners-admin-page.ocean-mode
              .banners-empty-title {
              background: transparent !important;
              color: #edfafd;
            }

            .ocean-mode .banners-admin-page
              .banners-empty-description,
            .banners-admin-page.ocean-mode
              .banners-empty-description {
              background: transparent !important;
              color: rgba(143,195,203,0.45);
            }


            /* =================================================
               OCEAN PREVIEW
               ================================================= */

            .ocean-mode .banners-admin-page
              .banners-preview {
              background: #041d25;
            }


            /* =================================================
               FINAL HEADING SAFETY NET
               =================================================
               
               This intentionally targets ALL headings on this
               page so a global theme class cannot introduce
               a detached blue rectangle.
               ================================================= */

            .ocean-mode .banners-admin-page h1,
            .ocean-mode .banners-admin-page h2,
            .ocean-mode .banners-admin-page h3,
            .banners-admin-page.ocean-mode h1,
            .banners-admin-page.ocean-mode h2,
            .banners-admin-page.ocean-mode h3 {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
              box-shadow: none !important;
            }

            .ocean-mode .banners-admin-page
              .banners-header > div,
            .ocean-mode .banners-admin-page
              .banners-heading-wrapper,
            .banners-admin-page.ocean-mode
              .banners-header > div,
            .banners-admin-page.ocean-mode
              .banners-heading-wrapper {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }


            /* =================================================
               REDUCED MOTION
               ================================================= */

            @media (prefers-reduced-motion: reduce) {
              *,
              *::before,
              *::after {
                scroll-behavior: auto !important;
                transition-duration: 0.01ms !important;
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
              }
            }
          `,
        }}
      />
    </main>
  );
}