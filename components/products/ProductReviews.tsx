import { createClient } from "@/lib/supabase/server";
import ReviewImagePicker from "@/components/products/ReviewImagePicker";
import {
  submitReview,
  deleteReview,
} from "@/app/products/[slug]/review-actions";
import DeleteReviewButton from "@/components/products/DeleteReviewButton";

type ProductReviewsProps = {
  productId: string;
  productSlug: string;
};

type ReviewImage = {
  id: string;
  image_url: string;
  sort_order: number;
};

type Review = {
  id: string;
  user_id: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  verified_purchase: boolean;
  helpful_count: number;
  created_at: string;
  review_images: ReviewImage[];
  reviewer_name: string | null;
  reviewer_avatar: string | null;
};

type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
};

const CATEGORIES = [
  {
    rating: 1,
    label: "Terrible",
    color: "#EF4444",
    dark: "#C62828",
    soft: "rgba(239,68,68,0.10)",
    gradient: "meterTerrible",
  },
  {
    rating: 2,
    label: "Mediocre",
    color: "#F97316",
    dark: "#C2410C",
    soft: "rgba(249,115,22,0.10)",
    gradient: "meterMediocre",
  },
  {
    rating: 3,
    label: "Average",
    color: "#EAB308",
    dark: "#927000",
    soft: "rgba(234,179,8,0.10)",
    gradient: "meterAverage",
  },
  {
    rating: 4,
    label: "Good",
    color: "#10B981",
    dark: "#047857",
    soft: "rgba(16,185,129,0.10)",
    gradient: "meterGood",
  },
  {
    rating: 5,
    label: "Excellent",
    color: "#7C3AED",
    dark: "#5B21B6",
    soft: "rgba(124,58,237,0.10)",
    gradient: "meterExcellent",
  },
];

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
      aria-label={`${rating} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={
            star <= rating
              ? "text-black"
              : "text-black/10"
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

function getCategory(rating: number) {
  return (
    CATEGORIES.find(
      (category) => category.rating === rating,
    ) ?? CATEGORIES[2]
  );
}

function createSegmentPath(
  startAngle: number,
  endAngle: number,
  outerRadius = 132,
  innerRadius = 103,
) {
  const cx = 180;
  const cy = 170;

  const toRadians = (angle: number) =>
    (angle * Math.PI) / 180;

  const start = toRadians(startAngle);
  const end = toRadians(endAngle);

  const x1 =
    cx + outerRadius * Math.cos(start);

  const y1 =
    cy + outerRadius * Math.sin(start);

  const x2 =
    cx + outerRadius * Math.cos(end);

  const y2 =
    cy + outerRadius * Math.sin(end);

  const x3 =
    cx + innerRadius * Math.cos(end);

  const y3 =
    cy + innerRadius * Math.sin(end);

  const x4 =
    cx + innerRadius * Math.cos(start);

  const y4 =
    cy + innerRadius * Math.sin(start);

  return `
    M ${x1.toFixed(2)} ${y1.toFixed(2)}
    A ${outerRadius} ${outerRadius}
      0 0 1
      ${x2.toFixed(2)} ${y2.toFixed(2)}
    L ${x3.toFixed(2)} ${y3.toFixed(2)}
    A ${innerRadius} ${innerRadius}
      0 0 0
      ${x4.toFixed(2)} ${y4.toFixed(2)}
    Z
  `;
}

function createGraphSegments(
  percentages: number[],
) {
  const totalArc = 176;
  const gap = 2;

  const activeIndexes = percentages
    .map((percentage, index) =>
      percentage > 0 ? index : -1,
    )
    .filter((index) => index >= 0);

  if (activeIndexes.length === 0) {
    return [];
  }

  const totalGap =
    gap * (activeIndexes.length - 1);

  const usableArc =
    totalArc - totalGap;

  let currentAngle = 182;

  return CATEGORIES.map(
    (category, index) => {
      const percentage =
        percentages[index] ?? 0;

      if (percentage <= 0) {
        return {
          category,
          start: currentAngle,
          end: currentAngle,
          percentage: 0,
        };
      }

      const segmentAngle =
        (percentage / 100) *
        usableArc;

      const start = currentAngle;

      const end =
        start + segmentAngle;

      currentAngle =
        end + gap;

      return {
        category,
        start,
        end,
        percentage,
      };
    },
  );
}

export default async function ProductReviews({
  productId,
  productSlug,
}: ProductReviewsProps) {
  const supabase = await createClient();

  /*
   * ============================================================
   * CURRENT USER
   * ============================================================
   */

  const {
    data: { user },
  } = await supabase.auth.getUser();

  /*
   * ============================================================
   * ADMIN CHECK
   * ============================================================
   */

  let isAdmin = false;

  if (user) {
    const { data: profile } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    isAdmin =
      profile?.role === "admin";
  }

  /*
   * ============================================================
   * LOAD REVIEWS
   * ============================================================
   */

  const { data: reviews, error } =
    await supabase
      .from("reviews")
      .select(
        `
        id,
        user_id,
        rating,
        title,
        body,
        verified_purchase,
        helpful_count,
        created_at,
        review_images (
          id,
          image_url,
          sort_order
        )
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

  /*
   * ============================================================
   * LOAD PROFILE IDs
   * ============================================================
   */

  const reviewUserIds =
    Array.from(
      new Set(
        (reviews ?? [])
          .map(
            (review) =>
              review.user_id as
                | string
                | null,
          )
          .filter(
            (
              id,
            ): id is string =>
              Boolean(id),
          ),
      ),
    );

  let profileMap =
    new Map<string, Profile>();

  if (
    reviewUserIds.length > 0
  ) {
    const {
      data: profiles,
      error: profilesError,
    } = await supabase
      .from("profiles")
      .select(
        "id, full_name, avatar_url",
      )
      .in(
        "id",
        reviewUserIds,
      );

    if (profilesError) {
      console.error(
        "Error loading reviewer profiles:",
        profilesError,
      );
    }

    profileMap = new Map(
      (profiles ?? []).map(
        (profile) => [
          profile.id,
          profile,
        ],
      ),
    );
  }

  /*
   * ============================================================
   * PREPARE REVIEWS
   * ============================================================
   */

  const reviewList: Review[] =
    (reviews ?? []).map(
      (review) => {
        const profile =
          review.user_id
            ? profileMap.get(
                review.user_id,
              )
            : null;

        return {
          id: review.id,
          user_id:
            review.user_id ?? null,
          rating: Number(
            review.rating,
          ),
          title:
            review.title ?? null,
          body:
            review.body ?? null,
          verified_purchase:
            Boolean(
              review.verified_purchase,
            ),
          helpful_count:
            Number(
              review.helpful_count ??
                0,
            ),
          created_at:
            review.created_at,
          reviewer_name:
            profile?.full_name?.trim() ||
            null,
          reviewer_avatar:
            profile?.avatar_url ||
            null,
          review_images: [
            ...(review.review_images ??
              []),
          ].sort(
            (a, b) =>
              a.sort_order -
              b.sort_order,
          ),
        };
      },
    );

  /*
   * ============================================================
   * STATISTICS
   * ============================================================
   */

  const reviewCount =
    reviewList.length;

  const ratingCounts = [
    1,
    2,
    3,
    4,
    5,
  ].map(
    (rating) =>
      reviewList.filter(
        (review) =>
          review.rating ===
          rating,
      ).length,
  );

  const categoryPercentages =
    reviewCount > 0
      ? ratingCounts.map(
          (count) =>
            Math.round(
              (count /
                reviewCount) *
                100,
            ),
        )
      : [0, 0, 0, 0, 0];

  /*
   * ============================================================
   * DOMINANT CATEGORY
   * ============================================================
   */

  const dominantIndex =
    reviewCount > 0
      ? ratingCounts.reduce(
          (
            best,
            count,
            index,
          ) =>
            count >
            ratingCounts[
              best
            ]
              ? index
              : best,
          0,
        )
      : -1;

  const dominantCategory =
    dominantIndex >= 0
      ? CATEGORIES[
          dominantIndex
        ]
      : null;

  const dominantPercentage =
    dominantIndex >= 0
      ? categoryPercentages[
          dominantIndex
        ]
      : 0;

  const dominantVotes =
    dominantIndex >= 0
      ? ratingCounts[
          dominantIndex
        ]
      : 0;

  /*
   * ============================================================
   * GRAPH SEGMENTS
   * ============================================================
   */

  const meterSegments =
    createGraphSegments(
      categoryPercentages,
    );

  /*
   * ============================================================
   * ADMIN DELETE
   * ============================================================
   */

  async function handleDeleteReview(
    reviewId: string,
  ) {
    "use server";

    await deleteReview(
      reviewId,
      productSlug,
    );
  }

  /*
   * ============================================================
   * CURRENT USER DISPLAY
   * ============================================================
   */

  const userEmail =
    user?.email ?? null;

  const userName = userEmail
    ? userEmail.split("@")[0]
    : "Guest";

  const userInitial =
    userName
      .charAt(0)
      .toUpperCase();

  return (
    <section
      id="reviews"
      className="product-reviews-section mt-20 border-t border-black/[0.07] pt-16 sm:mt-24 sm:pt-20 lg:mt-28 lg:pt-24"
    >
      {/* ======================================================
          MAIN REVIEW AREA
      ======================================================= */}

      <div className="product-reviews-main grid items-stretch overflow-hidden rounded-[28px] border border-black/[0.06] bg-white shadow-[0_24px_75px_rgba(0,0,0,0.04)] lg:grid-cols-2">

        {/* ====================================================
            COASTAL METER
        ===================================================== */}

        <div className="product-reviews-meter relative min-h-[560px] overflow-hidden bg-[#F8FEFE] px-6 py-8 sm:px-9 sm:py-9 lg:px-10">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-40 top-16 h-[390px] w-[390px] rounded-full bg-cyan-300/[0.07] blur-[110px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 right-[-70px] h-[330px] w-[330px] rounded-full bg-sky-300/[0.045] blur-[100px]"
          />

          <div className="relative flex min-h-[494px] flex-col">

            {/* HEADER */}

            <div className="product-reviews-heading flex items-start justify-between">

              <div>

                <p className="text-[9px] font-semibold uppercase tracking-[0.34em] text-black/25">
                  Coastal Kits
                </p>

                <h2 className="mt-2.5 text-[2rem] font-semibold tracking-[-0.055em]">
                  Coastal Meter
                </h2>

                <p className="mt-2 max-w-[390px] text-xs leading-5 text-black/35">
                  A collective measure of how
                  this jersey feels to the
                  people who wear it.
                </p>

              </div>

              <p className="pt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-black/25">
                {reviewCount}{" "}
                {reviewCount === 1
                  ? "Review"
                  : "Reviews"}
              </p>

            </div>

            {/* =================================================
                METER
            ================================================== */}

            <div className="relative mx-auto mt-6 h-[285px] w-full max-w-[510px]">

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300/[0.035] blur-[65px]"
              />

              <svg
                viewBox="0 0 360 220"
                className="absolute left-1/2 top-0 w-full -translate-x-1/2 overflow-visible"
                role="img"
                aria-label="Coastal Meter"
              >

                <defs>

                  <filter
                    id="coastalMeterShadow"
                    x="-30%"
                    y="-30%"
                    width="160%"
                    height="180%"
                  >
                    <feDropShadow
                      dx="0"
                      dy="4"
                      stdDeviation="3.5"
                      floodColor="#000000"
                      floodOpacity="0.10"
                    />
                  </filter>

                  <linearGradient
                    id="meterTerrible"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#FF7777"
                    />
                    <stop
                      offset="55%"
                      stopColor="#EF4444"
                    />
                    <stop
                      offset="100%"
                      stopColor="#C62828"
                    />
                  </linearGradient>

                  <linearGradient
                    id="meterMediocre"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#FFBD55"
                    />
                    <stop
                      offset="55%"
                      stopColor="#F97316"
                    />
                    <stop
                      offset="100%"
                      stopColor="#C2410C"
                    />
                  </linearGradient>

                  <linearGradient
                    id="meterAverage"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#FFE477"
                    />
                    <stop
                      offset="55%"
                      stopColor="#EAB308"
                    />
                    <stop
                      offset="100%"
                      stopColor="#A16207"
                    />
                  </linearGradient>

                  <linearGradient
                    id="meterGood"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#55E6B1"
                    />
                    <stop
                      offset="55%"
                      stopColor="#10B981"
                    />
                    <stop
                      offset="100%"
                      stopColor="#047857"
                    />
                  </linearGradient>

                  <linearGradient
                    id="meterExcellent"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#C4B5FD"
                    />
                    <stop
                      offset="50%"
                      stopColor="#8B5CF6"
                    />
                    <stop
                      offset="100%"
                      stopColor="#5B21B6"
                    />
                  </linearGradient>

                </defs>

                {reviewCount === 0 && (
                  <path
                    d={createSegmentPath(
                      182,
                      358,
                      132,
                      103,
                    )}
                    fill="#E7F0F0"
                    opacity="0.48"
                  />
                )}

                {meterSegments.map(
                  (segment) => {
                    if (
                      segment.percentage <=
                        0 ||
                      segment.end <=
                        segment.start
                    ) {
                      return null;
                    }

                    return (
                      <g
                        key={
                          segment.category
                            .rating
                        }
                        className="coastal-meter-segment"
                      >

                        <path
                          d={createSegmentPath(
                            segment.start,
                            segment.end,
                            132,
                            103,
                          )}
                          fill={`url(#${segment.category.gradient})`}
                          filter="url(#coastalMeterShadow)"
                          className="coastal-meter-piece"
                        />

                        <path
                          d={createSegmentPath(
                            segment.start,
                            segment.end,
                            127,
                            123,
                          )}
                          fill="rgba(255,255,255,0.17)"
                          pointerEvents="none"
                        />

                      </g>
                    );
                  },
                )}

              </svg>

              {/* =================================================
                  CENTER VERDICT
              ================================================== */}

              <div className="pointer-events-none absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 text-center">

                {reviewCount > 0 ? (
                  <>

                    <p className="coastal-meter-percentage text-[3rem] font-semibold leading-none tracking-[-0.085em]">
                      {dominantPercentage}%
                    </p>

                    <p
                      className="mt-2 text-[11px] font-semibold"
                      style={{
                        color:
                          dominantCategory?.dark,
                      }}
                    >
                      {dominantCategory?.label}
                    </p>

                    <p className="mt-1 text-[9px] font-medium text-black/35">
                      {dominantVotes}{" "}
                      {dominantVotes ===
                      1
                        ? "vote"
                        : "votes"}
                    </p>

                  </>
                ) : (
                  <>

                    <p className="text-[1.8rem] font-semibold leading-none tracking-[-0.05em] text-black/45">
                      —
                    </p>

                    <p className="mt-2 text-[11px] font-semibold text-black/35">
                      No reviews yet
                    </p>

                  </>
                )}

              </div>
            </div>

            {/* =================================================
                CATEGORY LEGEND
            ================================================== */}

            <div className="mt-auto border-t border-black/[0.065] pt-5">

              <div className="grid grid-cols-5">

                {CATEGORIES.map(
                  (
                    category,
                    index,
                  ) => (
                    <div
                      key={
                        category.rating
                      }
                      className="text-center"
                    >

                      <div className="flex items-center justify-center gap-1.5">

                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              category.color,
                            boxShadow: `0 0 0 3px ${category.soft}`,
                          }}
                        />

                        <span className="truncate text-[9px] font-medium text-black/55 sm:text-[10px]">
                          {
                            category.label
                          }
                        </span>

                      </div>

                      <p className="mt-1 text-[9px] font-semibold text-black/25">
                        {
                          categoryPercentages[
                            index
                          ]
                        }
                        %
                      </p>

                      <p className="mt-0.5 text-[8px] font-medium text-black/35">
                        {
                          ratingCounts[
                            index
                          ]
                        }{" "}
                        {ratingCounts[
                          index
                        ] === 1
                          ? "vote"
                          : "votes"}
                      </p>

                    </div>
                  ),
                )}

              </div>
            </div>

          </div>
        </div>

        {/* ====================================================
            WRITE REVIEW
        ===================================================== */}

        <div
          id="write-review"
          className="product-reviews-write relative overflow-hidden bg-white px-6 py-8 sm:px-9 sm:py-9 lg:px-10"
        >

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-32 h-[350px] w-[350px] rounded-full bg-cyan-300/[0.05] blur-[105px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 left-[-80px] h-[300px] w-[300px] rounded-full bg-sky-300/[0.03] blur-[95px]"
          />

          <div className="relative">

            {/* WRITE REVIEW HEADER */}

            <div className="product-reviews-write-heading">

              <p className="text-[9px] font-semibold uppercase tracking-[0.32em] text-black/25">
                Your experience
              </p>

              <h2 className="mt-2.5 text-[2rem] font-semibold tracking-[-0.055em]">
                Write a Review
              </h2>

              <p className="mt-2 text-sm leading-5 text-black/40">
                Tell the Coastal Kits
                community what you think
                about this product.
              </p>

            </div>

            {/* CURRENT USER */}

            <div className="mt-5 flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-500/[0.10] bg-cyan-50 text-xs font-semibold text-black/50">
                {userInitial}
              </div>

              <div>

                <p className="text-xs font-semibold text-black/75">
                  @{userName}
                </p>

                <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.18em] text-black/25">
                  Coastal Kits
                </p>

              </div>

            </div>

            {/* FORM */}

            <form
              action={submitReview.bind(
                null,
                productId,
                productSlug,
              )}
              className="mt-5"
            >

              {/* RATING */}

              <div>

                <div className="review-rating-selector flex w-full rounded-full border border-black/[0.09] bg-[#FAFAF9] p-1">

                  {CATEGORIES.map(
                    (category) => (
                      <label
                        key={
                          category.rating
                        }
                        className="relative min-w-0 flex-1 cursor-pointer"
                      >

                        <input
                          type="radio"
                          name="rating"
                          value={
                            category.rating
                          }
                          required
                          className="peer sr-only"
                        />

                        <span
                          className="flex h-9 w-full items-center justify-center rounded-full px-1 text-[9px] font-medium text-black/40 transition-all duration-200 peer-checked:font-semibold sm:text-[10px]"
                          style={{
                            color:
                              category.color,
                          }}
                        >
                          {category.label}
                        </span>

                        <style>{`
                          input[value="${category.rating}"]:checked + span {
                            color: ${category.dark} !important;
                            background-color: ${category.soft};
                            box-shadow: inset 0 0 0 1px ${category.color}38;
                          }

                          html.ocean-mode
                          .review-rating-selector
                          input[value="${category.rating}"]:checked + span {
                            color: ${category.color} !important;
                            background-color: ${category.soft};
                            box-shadow: inset 0 0 0 1px ${category.color}55;
                          }
                        `}</style>

                      </label>
                    ),
                  )}

                </div>

              </div>

              {/* TITLE */}

              <div className="mt-4">

                <label
                  htmlFor="review-title"
                  className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.28em] text-black/30"
                >
                  Review title
                </label>

                <input
                  id="review-title"
                  name="title"
                  type="text"
                  maxLength={150}
                  placeholder="Give your experience a title..."
                  className="review-input h-[46px] w-full rounded-[13px] border border-black/[0.09] bg-[#FCFCFB] px-4 text-sm text-black outline-none transition-all placeholder:text-black/25 focus:border-black/20 focus:bg-white focus:ring-4 focus:ring-cyan-500/[0.04]"
                />

              </div>

              {/* BODY */}

              <div className="mt-4">

                <label
                  htmlFor="review-body"
                  className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.28em] text-black/30"
                >
                  Your review
                </label>

                <div className="relative">

                  <textarea
                    id="review-body"
                    name="body"
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={5}
                    placeholder="Write your review here..."
                    className="review-input h-[145px] w-full resize-none rounded-[14px] border border-black/[0.09] bg-[#FCFCFB] px-4 pb-10 pt-3.5 text-sm leading-6 text-black outline-none transition-all placeholder:text-black/25 focus:border-black/20 focus:bg-white focus:ring-4 focus:ring-cyan-500/[0.04]"
                  />

                </div>

                <ReviewImagePicker />

                <p className="mt-1.5 text-[8px] leading-4 text-black/30">
                  Add up to 3 photos · JPG, PNG, WEBP or GIF · 5MB each
                </p>

              </div>

              {/* POST BUTTON */}

              <div className="mt-5 flex items-center justify-between gap-4">

                <p className="max-w-[220px] text-[8px] leading-4 text-black/30">
                  Your review will appear
                  immediately after
                  submission.
                </p>

                <button
                  type="submit"
                  className="review-submit-button relative z-10 inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#111111] px-8 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(0,0,0,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-black hover:shadow-[0_11px_26px_rgba(0,0,0,0.14)] active:translate-y-0"
                >
                  Post Review
                </button>

              </div>

            </form>

          </div>
        </div>
      </div>

      {/* ======================================================
          CUSTOMER REVIEWS
      ======================================================= */}

      <div className="customer-reviews mt-12">

        <div className="customer-reviews-header mb-5 flex items-end justify-between border-b border-black/[0.07] pb-4">

          <div>

            <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-black/25">
              Community
            </p>

            <h3 className="mt-1.5 text-lg font-semibold tracking-[-0.03em]">
              Customer Reviews
            </h3>

          </div>

          <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-black/25">
            {reviewCount}{" "}
            {reviewCount === 1
              ? "Review"
              : "Reviews"}
          </p>

        </div>

        {reviewList.length > 0 ? (
          <div className="divide-y divide-black/[0.07]">

            {reviewList.map(
              (review) => {
                const category =
                  getCategory(
                    review.rating,
                  );

                const displayName =
                  review.reviewer_name ??
                  "Unknown User";

                const displayInitial =
                  displayName
                    .charAt(0)
                    .toUpperCase();

                return (
                  <article
                    key={review.id}
                    className="py-6 first:pt-1"
                  >

                    {/* REVIEW HEADER */}

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                      <div className="min-w-0">

                        {/* REVIEWER */}

                        <div className="flex items-center gap-3">

                          {review.reviewer_avatar ? (
                            <img
                              src={
                                review.reviewer_avatar
                              }
                              alt={
                                displayName
                              }
                              className="h-9 w-9 shrink-0 rounded-full border border-black/[0.08] object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold"
                              style={{
                                backgroundColor:
                                  category.soft,
                                borderColor:
                                  `${category.color}25`,
                                color:
                                  category.dark,
                              }}
                            >
                              {review.reviewer_name ? (
                                displayInitial
                              ) : (
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.7"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <circle
                                    cx="12"
                                    cy="8"
                                    r="3.5"
                                  />

                                  <path d="M5 20c.8-3.2 3.2-5 7-5s6.2 1.8 7 5" />
                                </svg>
                              )}
                            </div>
                          )}

                          <div>

                            <p className="text-xs font-semibold text-black/75">
                              {review.reviewer_name
                                ? review.reviewer_name
                                : "Unknown User"}
                            </p>

                            <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.18em] text-black/25">
                              Coastal Kits
                            </p>

                          </div>

                        </div>

                        {/* RATING */}

                        <div className="mt-3 flex flex-wrap items-center gap-2.5">

                          <Stars
                            rating={
                              review.rating
                            }
                            size="small"
                          />

                          <span
                            className="rounded-full px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.12em]"
                            style={{
                              backgroundColor:
                                category.soft,
                              color:
                                category.dark,
                            }}
                          >
                            {
                              category.label
                            }
                          </span>

                          {review.verified_purchase && (
                            <span className="rounded-full bg-black px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-white">
                              Verified Purchase
                            </span>
                          )}

                        </div>

                        {/* TITLE */}

                        {review.title && (
                          <h4 className="mt-3 text-sm font-semibold tracking-[-0.015em]">
                            {
                              review.title
                            }
                          </h4>
                        )}

                      </div>

                      {/* DATE / DELETE */}

                      <div className="flex shrink-0 items-center gap-4">

                        <p className="text-[9px] text-black/30">
                          {formatDate(
                            review.created_at,
                          )}
                        </p>

                        {isAdmin && (
                          <DeleteReviewButton
                            reviewId={
                              review.id
                            }
                            action={
                              handleDeleteReview
                            }
                          />
                        )}

                      </div>

                    </div>

                    {/* BODY */}

                    {review.body && (
                      <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-6 text-black/50">
                        {review.body}
                      </p>
                    )}

                    {/* IMAGES */}

                    {review.review_images
                      .length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2.5">

                        {review.review_images.map(
                          (image) => (
                            <a
                              key={
                                image.id
                              }
                              href={
                                image.image_url
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="group relative h-20 w-20 overflow-hidden rounded-[10px] border border-black/[0.08] bg-[#F5F5F2] sm:h-24 sm:w-24"
                            >

                              <img
                                src={
                                  image.image_url
                                }
                                alt="Customer review"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />

                            </a>
                          ),
                        )}

                      </div>
                    )}

                    {/* HELPFUL */}

                    {review.helpful_count >
                      0 && (
                      <p className="mt-3 text-[9px] text-black/30">
                        {
                          review.helpful_count
                        }{" "}
                        {review.helpful_count ===
                        1
                          ? "person"
                          : "people"}{" "}
                        found this helpful
                      </p>
                    )}

                  </article>
                );
              },
            )}

          </div>
        ) : (
          <div className="rounded-[18px] border border-black/[0.07] bg-[#FBFBF8] px-6 py-10 text-center">

            <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/25">
              No reviews yet
            </p>

            <h3 className="mt-3 text-lg font-semibold tracking-[-0.03em]">
              Be the first to review
              this jersey.
            </h3>

            <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-black/40">
              Share your experience with
              other Coastal Kits
              customers.
            </p>

          </div>
        )}

      </div>

      {/* ======================================================
          METER + OCEAN MODE
      ======================================================= */}

      <style>{`
        .coastal-meter-segment {
          transform-box: fill-box;
          transform-origin: center;
          transition:
            transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
            filter 220ms ease;
          cursor: pointer;
        }

        .coastal-meter-segment:hover {
          transform: scale(1.018);
          filter: drop-shadow(
            0 5px 7px rgba(0,0,0,0.08)
          );
        }

        .coastal-meter-piece {
          transition:
            filter 220ms ease;
        }

        .coastal-meter-segment:hover
        .coastal-meter-piece {
          filter: brightness(1.04);
        }

        @media (max-width: 1023px) {
          .coastal-meter-segment:hover {
            transform: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .coastal-meter-segment,
          .coastal-meter-piece {
            transition: none !important;
          }

          .coastal-meter-segment:hover {
            transform: none;
            filter: none;
          }
        }

        /* =====================================================
           OCEAN MODE
           ===================================================== */

        html.ocean-mode .product-reviews-main {
          background: #062631;
          border-color: rgba(126, 231, 244, 0.12);
          box-shadow:
            0 24px 75px rgba(0, 0, 0, 0.28),
            0 0 45px rgba(45, 190, 214, 0.04);
        }

        /* COASTAL METER */

        html.ocean-mode .product-reviews-meter {
          background: #062631 !important;
          color: #e8fbff;
        }

        /* =====================================================
           DARK BLUE BOX BEHIND HEADER
           ===================================================== */

        html.ocean-mode .product-reviews-heading {
          margin: -32px -24px 0;
          padding: 22px 24px 20px;
          background: #092f3b;
          border-bottom: 1px solid rgba(126, 231, 244, 0.10);
          border-radius: 0 0 18px 18px;
        }

        @media (min-width: 640px) {
          html.ocean-mode .product-reviews-heading {
            margin: -36px -36px 0;
            padding: 24px 36px 22px;
          }
        }

        @media (min-width: 1024px) {
          html.ocean-mode .product-reviews-heading {
            margin: -36px -40px 0;
            padding: 24px 40px 22px;
          }
        }

        html.ocean-mode .product-reviews-heading h2 {
          color: #f2fdff;
        }

        html.ocean-mode .product-reviews-heading p {
          color: rgba(180, 239, 248, 0.45);
        }

        /* =====================================================
           WRITE REVIEW
           ===================================================== */

        html.ocean-mode .product-reviews-write {
          background: #05242e !important;
          color: #e8fbff;
        }

        html.ocean-mode .product-reviews-write-heading h2 {
          color: #f2fdff;
        }

        html.ocean-mode .product-reviews-write-heading p {
          color: rgba(180, 239, 248, 0.45);
        }

        /* =====================================================
           CURRENT USER
           ===================================================== */

        html.ocean-mode .product-reviews-write .bg-cyan-50 {
          background: #0a3541 !important;
          color: rgba(220, 249, 253, 0.70);
          border-color: rgba(126, 231, 244, 0.14);
        }

        /* =====================================================
           REVIEW FORM
           ===================================================== */

        html.ocean-mode .review-rating-selector {
          background: #062b36 !important;
          border-color: rgba(126, 231, 244, 0.14) !important;
        }

        html.ocean-mode .review-input {
          background: #082f3b !important;
          border-color: rgba(126, 231, 244, 0.14) !important;
          color: #ecfcff !important;
        }

        html.ocean-mode .review-input::placeholder {
          color: rgba(180, 239, 248, 0.30) !important;
        }

        html.ocean-mode .review-input:focus {
          border-color: rgba(126, 231, 244, 0.30) !important;
          background: #093542 !important;
          box-shadow:
            0 0 0 4px rgba(45, 190, 214, 0.06) !important;
        }

        /* =====================================================
           POST REVIEW BUTTON
           ===================================================== */

        html.ocean-mode .review-submit-button {
          background: #e8fbff !important;
          color: #062631 !important;
          box-shadow:
            0 8px 22px rgba(0,0,0,0.20);
        }

        html.ocean-mode .review-submit-button:hover {
          background: #ffffff !important;
          color: #062631 !important;
        }

        /* =====================================================
           OCEAN TEXT
           ===================================================== */

        html.ocean-mode .product-reviews-meter
        .text-black\/25 {
          color: rgba(200, 242, 248, 0.45);
        }

        html.ocean-mode .product-reviews-meter
        .text-black\/35 {
          color: rgba(200, 242, 248, 0.45);
        }

        html.ocean-mode .product-reviews-meter
        .text-black\/45 {
          color: rgba(200, 242, 248, 0.55);
        }

        html.ocean-mode .product-reviews-meter
        .text-black\/55 {
          color: rgba(200, 242, 248, 0.60);
        }

        html.ocean-mode .product-reviews-write
        .text-black\/25 {
          color: rgba(210, 244, 249, 0.45);
        }

        html.ocean-mode .product-reviews-write
        .text-black\/30 {
          color: rgba(210, 244, 249, 0.45);
        }

        html.ocean-mode .product-reviews-write
        .text-black\/40 {
          color: rgba(210, 244, 249, 0.60);
        }

        html.ocean-mode .product-reviews-write
        .text-black\/50 {
          color: rgba(210, 244, 249, 0.65);
        }

        html.ocean-mode .product-reviews-write
        .text-black\/75 {
          color: rgba(230, 250, 253, 0.88);
        }

        /* =====================================================
           OCEAN SECTION BORDERS
           ===================================================== */

        html.ocean-mode .product-reviews-meter
        .border-black\/\[0\.065\] {
          border-color: rgba(126, 231, 244, 0.12);
        }

        /* =====================================================
           CUSTOMER REVIEWS
           ===================================================== */

        html.ocean-mode .customer-reviews {
          color: #e8fbff;
        }

        html.ocean-mode .customer-reviews-header {
          border-color: rgba(126, 231, 244, 0.12);
        }

        html.ocean-mode .customer-reviews
        .text-black\/25 {
          color: rgba(200, 242, 248, 0.45);
        }

        html.ocean-mode .customer-reviews
        .text-black\/30 {
          color: rgba(200, 242, 248, 0.45);
        }

        html.ocean-mode .customer-reviews
        .text-black\/40 {
          color: rgba(200, 242, 248, 0.55);
        }

        html.ocean-mode .customer-reviews
        .text-black\/50 {
          color: rgba(210, 244, 249, 0.65);
        }

        html.ocean-mode .customer-reviews
        .text-black\/75 {
          color: rgba(235, 251, 254, 0.90);
        }

        html.ocean-mode .customer-reviews
        .divide-black\/\[0\.07\] {
          --tw-divide-opacity: 0.10;
          border-color: rgba(126, 231, 244, 0.10);
        }

        /* =====================================================
           NO REVIEWS
           ===================================================== */

        html.ocean-mode .customer-reviews
        .bg-\[\#FBFBF8\] {
          background: #082f3b !important;
          border-color: rgba(126, 231, 244, 0.12);
        }

        html.ocean-mode .customer-reviews
        .bg-\[\#FBFBF8\] h3 {
          color: #eafcff;
        }

        /* =====================================================
           VERIFIED PURCHASE
           ===================================================== */

        html.ocean-mode .customer-reviews
        .bg-black {
          background: #dff9ff !important;
          color: #062631 !important;
        }

        /* =====================================================
           METER CENTER
           ===================================================== */

        html.ocean-mode .coastal-meter-percentage {
          color: #ecfcff;
        }

        /* =====================================================
           OCEAN REVIEW IMAGES
           ===================================================== */

        html.ocean-mode .customer-reviews
        .bg-\[\#F5F5F2\] {
          background: #082f3b !important;
          border-color: rgba(126, 231, 244, 0.14);
        }
      `}</style>

    </section>
  );
}