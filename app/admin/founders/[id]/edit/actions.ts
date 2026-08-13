"use server";

import { notFound, redirect } from "next/navigation";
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

export async function updateFounder(
  founderId: string,
  formData: FormData,
) {
  const supabase = await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();

  if (!name) {
    throw new Error("Founder name is required.");
  }

  if (!role) {
    throw new Error("Founder role is required.");
  }

  const { data: founder, error: founderError } =
    await supabase
      .from("founders")
      .select("id, image_url")
      .eq("id", founderId)
      .single();

  if (founderError || !founder) {
    notFound();
  }

  const file = formData.get("image");

  let imageUrl = founder.image_url;

  if (file instanceof File && file.size > 0) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error(
        "Only JPG, PNG, WebP and AVIF images are allowed.",
      );
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      throw new Error(
        "Image must be smaller than 5 MB.",
      );
    }

    const extensionMap: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/avif": "avif",
    };

    const extension = extensionMap[file.type];

    const filePath = `${founderId}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("founder-images")
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(
        `Photo upload failed: ${uploadError.message}`,
      );
    }

    const {
      data: publicUrlData,
    } = supabase.storage
      .from("founder-images")
      .getPublicUrl(filePath);

    imageUrl = publicUrlData.publicUrl;
  }

  const { error: updateError } = await supabase
    .from("founders")
    .update({
      name,
      role,
      bio: bio || null,
      image_url: imageUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", founderId);

  if (updateError) {
    throw new Error(
      `Could not update founder: ${updateError.message}`,
    );
  }

  redirect("/admin/founders");
}