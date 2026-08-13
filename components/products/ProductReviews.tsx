import { createClient } from "@/lib/supabase/server";
import { submitReview, deleteReview } from "@/app/products/[slug]/review-actions";
import DeleteReviewButton from "@/components/products/DeleteReviewButton";

type ProductReviewsProps = {
  productId: string;
  productSlug: string;
};

type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  verified_purchase: boolean;
  helpful_count: number;
  created_at: string;
};

function Stars({
  rating,
  size = "normal",
}: {
  rating: number;
  size?: "small" | "normal" | "large";
}) {
  const textSize =
    size === "small"
      ? "text-sm"
      : size === "large"
        ? "text-2xl"
        : "text-lg";

  return (
    <div
      className={`flex items-center gap-0.5 ${textSize}`}
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={
            star <= rating
              ? "text-black"
              : "text-black/15"
          }
        >
          ★
        </span>
      ))}
    </div>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default async function ProductReviews({
  productId,
  productSlug,
}: ProductReviewsProps) {
  const supabase = await createClient();

  /*
   * Get current user.
   */
  const {
    data: { user },
  } = await supabase.auth.getUser();

  /*
   * Check whether current user is an admin.
   * This controls whether the Delete button is displayed.
   */
  let isAdmin = false;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    isAdmin = profile?.role === "admin";
  }

  /*
   * Load all approved/public reviews.
   *
   * New reviews are created as "approved", so they
   * appear immediately.
   */
  const { data: reviews, error } = await supabase
    .from("reviews")
    .select(
      `
      id,
      rating,
      title,
      body,
      verified_purchase,
      helpful_count,
      created_at
      `,
    )
    .eq("product_id", productId)
    .eq("status", "approved")
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Error loading product reviews:",
      error,
    );
  }

  const reviewList: Review[] = reviews ?? [];

  const reviewCount = reviewList.length;

  const averageRating =
    reviewCount > 0
      ? reviewList.reduce(
          (total, review) =>
            total + Number(review.rating),
          0,
        ) / reviewCount
      : 0;

  const roundedAverage =
    Math.round(averageRating * 10) / 10;

  /*
   * Server action for admin deletion.
   *
   * The action itself checks admin permissions,
   * so hiding the button is NOT the security mechanism.
   */
  async function handleDeleteReview(reviewId: string) {
    "use server";

    await deleteReview(reviewId, productSlug);
  }

  return (
    <section
      id="reviews"
      className="mt-20 border-t border-black/10 pt-16 lg:mt-24 lg:pt-20"
    >
      <div className="grid gap-12 lg:grid-cols-[320px_minmax(0,1fr)]">

        {/* Review summary */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-black/35">
            Customer reviews
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            What customers say.
          </h2>

          <div className="mt-7 rounded-2xl bg-[#f7f7f5] p-6">

            <div className="flex items-center gap-4">
              <p className="text-4xl font-semibold tracking-tight">
                {reviewCount > 0
                  ? roundedAverage.toFixed(1)
                  : "—"}
              </p>

              {reviewCount > 0 && (
                <div>
                  <Stars
                    rating={Math.round(
                      averageRating,
                    )}
                  />

                  <p className="mt-1 text-xs text-black/40">
                    Based on {reviewCount}{" "}
                    {reviewCount === 1
                      ? "review"
                      : "reviews"}
                  </p>
                </div>
              )}

              {reviewCount === 0 && (
                <p className="text-sm text-black/40">
                  No reviews yet
                </p>
              )}
            </div>

            <a
              href="#write-review"
              className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-black px-5 text-xs font-semibold text-white transition hover:bg-black/80"
            >
              Write a review
            </a>
          </div>
        </div>

        {/* Reviews + form */}
        <div>

          {/* Existing reviews */}
          {reviewList.length > 0 ? (
            <div className="divide-y divide-black/10">

              {reviewList.map((review) => (
                <article
                  key={review.id}
                  className="py-7 first:pt-0"
                >

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                    <div>
                      <Stars
                        rating={review.rating}
                        size="small"
                      />

                      {review.title && (
                        <h3 className="mt-3 text-base font-semibold">
                          {review.title}
                        </h3>
                      )}
                    </div>

                    <div className="flex items-center gap-4">

                      <p className="text-xs text-black/35">
                        {formatDate(
                          review.created_at,
                        )}
                      </p>

                      {/* Admin-only delete */}
                      {isAdmin && (
                        <DeleteReviewButton
                          reviewId={review.id}
                          action={handleDeleteReview}
                        />
                      )}

                    </div>
                  </div>

                  {review.body && (
                    <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-7 text-black/60">
                      {review.body}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-3">

                    {review.verified_purchase && (
                      <span className="rounded-full bg-black px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                        Verified Purchase
                      </span>
                    )}

                    {review.helpful_count > 0 && (
                      <span className="text-xs text-black/35">
                        {review.helpful_count}{" "}
                        {review.helpful_count === 1
                          ? "person"
                          : "people"}{" "}
                        found this helpful
                      </span>
                    )}

                  </div>
                </article>
              ))}

            </div>
          ) : (
            <div className="rounded-2xl border border-black/10 bg-[#f7f7f5] px-6 py-14 text-center">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/30">
                No reviews yet
              </p>

              <h3 className="mt-4 text-xl font-semibold">
                Be the first to review this jersey.
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-black/45">
                Share your experience with other Coastal
                Kits customers.
              </p>

            </div>
          )}

          {/* Write review */}
          <div
            id="write-review"
            className="mt-12 rounded-2xl bg-[#f7f7f5] p-6 sm:p-8"
          >

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/35">
                Your experience
              </p>

              <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                Write a review
              </h3>

              <p className="mt-2 text-sm leading-6 text-black/45">
                Share your experience with this product.
              </p>
            </div>

            <form
              action={submitReview.bind(
                null,
                productId,
                productSlug,
              )}
              className="mt-7 space-y-5"
            >

              {/* Rating */}
              <div>
                <label
                  htmlFor="rating"
                  className="mb-2 block text-sm font-medium"
                >
                  Rating *
                </label>

                <select
                  id="rating"
                  name="rating"
                  required
                  defaultValue=""
                  className="h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-sm outline-none focus:border-black sm:max-w-xs"
                >
                  <option value="" disabled>
                    Select rating
                  </option>

                  <option value="5">
                    ★★★★★ — Excellent
                  </option>

                  <option value="4">
                    ★★★★☆ — Very good
                  </option>

                  <option value="3">
                    ★★★☆☆ — Good
                  </option>

                  <option value="2">
                    ★★☆☆☆ — Fair
                  </option>

                  <option value="1">
                    ★☆☆☆☆ — Poor
                  </option>
                </select>
              </div>

              {/* Title */}
              <div>
                <label
                  htmlFor="review-title"
                  className="mb-2 block text-sm font-medium"
                >
                  Review title
                </label>

                <input
                  id="review-title"
                  name="title"
                  type="text"
                  maxLength={150}
                  placeholder="Example: Great quality jersey"
                  className="h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-sm outline-none focus:border-black"
                />
              </div>

              {/* Body */}
              <div>
                <label
                  htmlFor="review-body"
                  className="mb-2 block text-sm font-medium"
                >
                  Your review *
                </label>

                <textarea
                  id="review-body"
                  name="body"
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={6}
                  placeholder="Tell us what you think about the jersey..."
                  className="w-full resize-y rounded-xl border border-black/15 bg-white px-4 py-4 text-sm leading-6 outline-none focus:border-black"
                />
              </div>

              <button
                type="submit"
                className="h-12 w-full rounded-full bg-black px-6 text-sm font-semibold text-white transition hover:bg-black/80 sm:w-auto sm:px-8"
              >
                Submit Review
              </button>

              <p className="text-xs leading-5 text-black/35">
                Your review will appear immediately after submission.
              </p>

            </form>
          </div>

        </div>
      </div>
    </section>
  );
}