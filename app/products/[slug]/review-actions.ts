"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitReview(
  productId: string,
  productSlug: string,
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/account/login?redirect=/products/${productSlug}#write-review`,
    );
  }

  const rating = Number(formData.get("rating") ?? 0);
  const title = String(
    formData.get("title") ?? "",
  ).trim();
  const body = String(
    formData.get("body") ?? "",
  ).trim();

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
    throw new Error("Please write a review.");
  }

  if (body.length > 2000) {
    throw new Error("Review is too long.");
  }

  if (title.length > 150) {
    throw new Error("Review title is too long.");
  }

  const { error } = await supabase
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
    });

  if (error) {
    console.error(
      "Review creation error:",
      error,
    );

    throw new Error(
      "Unable to submit your review.",
    );
  }

  redirect(
    `/products/${productSlug}#reviews`,
  );
}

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
  const { data: profile, error: profileError } =
    await supabase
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