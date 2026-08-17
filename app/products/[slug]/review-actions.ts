"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const REVIEW_IMAGE_BUCKET =
  "review-images";

const MAX_IMAGES = 3;
const MAX_IMAGE_SIZE =
  5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export async function submitReview(
  productId: string,
  productSlug: string,
  formData: FormData,
) {
  const supabase = await createClient();

  /*
   * =========================================================
   * AUTHENTICATION
   * =========================================================
   */

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/account/login?redirect=/products/${productSlug}#write-review`,
    );
  }

  /*
   * =========================================================
   * FORM DATA
   * =========================================================
   */

  const rating = Number(
    formData.get("rating") ?? 0,
  );

  const title = String(
    formData.get("title") ?? "",
  ).trim();

  const body = String(
    formData.get("body") ?? "",
  ).trim();

  /*
   * =========================================================
   * VALIDATION
   * =========================================================
   */

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    throw new Error(
      "Please select a rating from 1 to 5.",
    );
  }

  if (!body || body.length < 5) {
    throw new Error(
      "Please write a review.",
    );
  }

  if (body.length > 2000) {
    throw new Error(
      "Review is too long.",
    );
  }

  if (title.length > 150) {
    throw new Error(
      "Review title is too long.",
    );
  }

  /*
   * =========================================================
   * GET PHOTOS
   * =========================================================
   */

  const imageFiles = formData
    .getAll("images")
    .filter(
      (value): value is File =>
        value instanceof File &&
        value.size > 0,
    );

  if (imageFiles.length > MAX_IMAGES) {
    throw new Error(
      "You can upload a maximum of 3 photos.",
    );
  }

  for (const file of imageFiles) {
    if (
      !ALLOWED_IMAGE_TYPES.includes(
        file.type,
      )
    ) {
      throw new Error(
        "Only JPG, PNG, WEBP or GIF images are allowed.",
      );
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error(
        "Each image must be 5MB or smaller.",
      );
    }
  }

  /*
   * =========================================================
   * CREATE REVIEW
   * =========================================================
   */

  const { data: review, error } =
    await supabase
      .from("reviews")
      .insert({
        product_id: productId,
        user_id: user.id,
        rating,
        title: title || null,
        body,
        status: "approved",
        verified_purchase: false,
        helpful_count: 0,
      })
      .select("id")
      .single();

  if (error || !review) {
    console.error(
      "Review creation error:",
      error,
    );

    /*
     * Unique constraint protection.
     */

    if (
      error?.code === "23505"
    ) {
      throw new Error(
        "You have already reviewed this product.",
      );
    }

    throw new Error(
      "Unable to submit your review.",
    );
  }

  /*
   * =========================================================
   * UPLOAD REVIEW PHOTOS
   * =========================================================
   */

  try {
    for (
      let index = 0;
      index < imageFiles.length;
      index++
    ) {
      const file = imageFiles[index];

      const extension =
        file.name
          .split(".")
          .pop()
          ?.toLowerCase() || "jpg";

      const filePath =
        `${user.id}/${review.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } =
        await supabase.storage
          .from(
            REVIEW_IMAGE_BUCKET,
          )
          .upload(
            filePath,
            file,
            {
              cacheControl:
                "31536000",
              contentType:
                file.type,
              upsert: false,
            },
          );

      if (uploadError) {
        console.error(
          "Review image upload error:",
          uploadError,
        );

        throw new Error(
          "Unable to upload review photos.",
        );
      }

      const {
        data: publicUrlData,
      } = supabase.storage
        .from(
          REVIEW_IMAGE_BUCKET,
        )
        .getPublicUrl(filePath);

      const imageUrl =
        publicUrlData.publicUrl;

      const {
        error: imageInsertError,
      } = await supabase
        .from("review_images")
        .insert({
          review_id: review.id,
          image_url: imageUrl,
          sort_order: index,
        });

      if (imageInsertError) {
        console.error(
          "Review image database error:",
          imageInsertError,
        );

        throw new Error(
          "Unable to save review photos.",
        );
      }
    }
  } catch (imageError) {
    /*
     * If photo processing fails, remove the review
     * so the user doesn't end up with a broken review.
     */

    await supabase
      .from("reviews")
      .delete()
      .eq("id", review.id);

    throw imageError;
  }

  /*
   * =========================================================
   * COMPLETE
   * =========================================================
   */

  redirect(
    `/products/${productSlug}#reviews`,
  );
}

/*
 * ===========================================================
 * DELETE REVIEW
 *
 * EXISTING ADMIN FUNCTIONALITY — PRESERVED.
 * ===========================================================
 */

export async function deleteReview(
  reviewId: string,
  productSlug: string,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "You must be logged in.",
    );
  }

  /*
   * Only administrators can delete reviews.
   */

  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    profile.role !== "admin"
  ) {
    throw new Error(
      "Only administrators can delete reviews.",
    );
  }

  /*
   * review_images are automatically removed
   * by ON DELETE CASCADE.
   */

  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("id", reviewId);

  if (error) {
    console.error(
      "Review deletion error:",
      error,
    );

    throw new Error(
      "Unable to delete review.",
    );
  }

  redirect(
    `/products/${productSlug}#reviews`,
  );
}