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

export async function createFounder(formData: FormData) {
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

  const file = formData.get("image");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please select a founder photo.");
  }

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

  const { data: existingFounders, error: foundersError } =
    await supabase
      .from("founders")
      .select("sort_order")
      .order("sort_order", {
        ascending: false,
      })
      .limit(1);

  if (foundersError) {
    throw new Error(
      `Could not read founders: ${foundersError.message}`,
    );
  }

  const nextSortOrder =
    existingFounders && existingFounders.length > 0
      ? existingFounders[0].sort_order + 1
      : 0;

  if (nextSortOrder > 2) {
    throw new Error(
      "Coastal Kits already has three founders.",
    );
  }

  const filePath = `${crypto.randomUUID()}.${extension}`;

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

  const imageUrl = publicUrlData.publicUrl;

  const { error: insertError } = await supabase
    .from("founders")
    .insert({
      name,
      role,
      bio: bio || null,
      image_url: imageUrl,
      sort_order: nextSortOrder,
    });

  if (insertError) {
    await supabase.storage
      .from("founder-images")
      .remove([filePath]);

    throw new Error(
      `Could not save founder: ${insertError.message}`,
    );
  }

  redirect("/admin/founders");
}