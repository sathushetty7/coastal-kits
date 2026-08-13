"use server";

import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function uploadProductImage(
  productId: string,
  formData: FormData,
) {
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
    .eq("id", productId)
    .single();

  if (!product) {
    notFound();
  }

  const file = formData.get("image");

  const altText = String(
    formData.get("altText") ?? "",
  ).trim();

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please select an image.");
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

  const safeProductId = productId.replace(
    /[^a-zA-Z0-9-]/g,
    "",
  );

  const filePath = `${safeProductId}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `Image upload failed: ${uploadError.message}`,
    );
  }

  const {
    data: publicUrlData,
  } = supabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  const imageUrl = publicUrlData.publicUrl;

  const {
    data: existingImages,
    error: imagesError,
  } = await supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", {
      ascending: false,
    })
    .limit(1);

  if (imagesError) {
    await supabase.storage
      .from("product-images")
      .remove([filePath]);

    throw new Error(
      `Could not read existing images: ${imagesError.message}`,
    );
  }

  const nextSortOrder =
    existingImages && existingImages.length > 0
      ? existingImages[0].sort_order + 1
      : 0;

  const { error: insertError } = await supabase
    .from("product_images")
    .insert({
      product_id: productId,
      image_url: imageUrl,
      alt_text: altText || product.name,
      sort_order: nextSortOrder,
    });

  if (insertError) {
    await supabase.storage
      .from("product-images")
      .remove([filePath]);

    throw new Error(
      `Could not save image: ${insertError.message}`,
    );
  }

  redirect(`/admin/products/${productId}`);
}
export async function deleteProductImage(
  productId: string,
  imageId: string,
) {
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

  const { data: image, error: imageError } = await supabase
    .from("product_images")
    .select("id, image_url, product_id")
    .eq("id", imageId)
    .eq("product_id", productId)
    .single();

  if (imageError || !image) {
    throw new Error("Image not found.");
  }

  /*
   * Extract the Storage path from the public URL.
   *
   * Example:
   * .../storage/v1/object/public/product-images/product-id/file.jpg
   *
   * becomes:
   * product-id/file.jpg
   */
  const marker = "/storage/v1/object/public/product-images/";

  const markerIndex = image.image_url.indexOf(marker);

  if (markerIndex !== -1) {
    const filePath = decodeURIComponent(
      image.image_url.substring(
        markerIndex + marker.length,
      ),
    );

    const { error: storageError } = await supabase.storage
      .from("product-images")
      .remove([filePath]);

    if (storageError) {
      throw new Error(
        `Could not delete image file: ${storageError.message}`,
      );
    }
  }

  const { error: deleteError } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", productId);

  if (deleteError) {
    throw new Error(
      `Could not delete image record: ${deleteError.message}`,
    );
  }

  redirect(`/admin/products/${productId}`);
}
export async function updateProductImage(
  productId: string,
  imageId: string,
  formData: FormData,
) {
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

  const altText = String(
    formData.get("altText") ?? "",
  ).trim();

  const { error } = await supabase
    .from("product_images")
    .update({
      alt_text: altText || null,
    })
    .eq("id", imageId)
    .eq("product_id", productId);

  if (error) {
    throw new Error(
      `Could not update image: ${error.message}`,
    );
  }

  redirect(`/admin/products/${productId}`);
}
export async function moveProductImage(
  productId: string,
  imageId: string,
  direction: "left" | "right",
) {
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

  const { data: currentImage, error: currentError } =
    await supabase
      .from("product_images")
      .select("id, sort_order")
      .eq("id", imageId)
      .eq("product_id", productId)
      .single();

  if (currentError || !currentImage) {
    throw new Error("Image not found.");
  }

  const targetOrder =
    direction === "left"
      ? currentImage.sort_order - 1
      : currentImage.sort_order + 1;

  const { data: targetImage, error: targetError } =
    await supabase
      .from("product_images")
      .select("id, sort_order")
      .eq("product_id", productId)
      .eq("sort_order", targetOrder)
      .maybeSingle();

  if (targetError) {
    throw new Error(
      `Could not find target image: ${targetError.message}`,
    );
  }

  // Already at the beginning/end.
  if (!targetImage) {
    redirect(`/admin/products/${productId}`);
  }

  /*
   * Temporarily use a negative value so the two rows
   * never have the same sort_order during the swap.
   */
  const temporaryOrder = -Date.now();

  const { error: firstUpdateError } = await supabase
    .from("product_images")
    .update({
      sort_order: temporaryOrder,
    })
    .eq("id", currentImage.id)
    .eq("product_id", productId);

  if (firstUpdateError) {
    throw new Error(
      `Could not move image: ${firstUpdateError.message}`,
    );
  }

  const { error: secondUpdateError } = await supabase
    .from("product_images")
    .update({
      sort_order: currentImage.sort_order,
    })
    .eq("id", targetImage.id)
    .eq("product_id", productId);

  if (secondUpdateError) {
    // Attempt to restore the original image order.
    await supabase
      .from("product_images")
      .update({
        sort_order: currentImage.sort_order,
      })
      .eq("id", currentImage.id)
      .eq("product_id", productId);

    throw new Error(
      `Could not reorder images: ${secondUpdateError.message}`,
    );
  }

  const { error: finalUpdateError } = await supabase
    .from("product_images")
    .update({
      sort_order: targetImage.sort_order,
    })
    .eq("id", currentImage.id)
    .eq("product_id", productId);

  if (finalUpdateError) {
    throw new Error(
      `Could not finish image reorder: ${finalUpdateError.message}`,
    );
  }

  redirect(`/admin/products/${productId}`);
}