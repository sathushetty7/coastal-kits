"use client";

import { useEffect, useState } from "react";

const MAX_IMAGES = 3;

export default function ReviewImagePicker() {
  const [previews, setPreviews] = useState<
    { url: string; name: string }[]
  >([]);

  useEffect(() => {
    return () => {
      previews.forEach((preview) =>
        URL.revokeObjectURL(preview.url),
      );
    };
  }, [previews]);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(
      event.target.files ?? [],
    ).slice(0, MAX_IMAGES);

    previews.forEach((preview) =>
      URL.revokeObjectURL(preview.url),
    );

    const nextPreviews = files.map((file) => ({
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setPreviews(nextPreviews);
  }

  return (
    <>
      <div className="review-image-picker mt-3">
        <div className="flex items-center gap-3">
          <label
            htmlFor="review-images"
            title="Add photos"
            className="review-image-picker-button flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/[0.09] bg-white text-black/40 shadow-[0_3px_12px_rgba(0,0,0,0.04)] transition-all hover:border-black/20 hover:text-black"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 7h3l1.5-2h7L17 7h3v12H4z" />

              <circle
                cx="12"
                cy="13"
                r="3.5"
              />
            </svg>

            <input
              id="review-images"
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              onChange={handleChange}
              className="sr-only"
            />
          </label>

          <span className="review-image-picker-label text-[8px] font-medium text-black/25">
            Photos optional
          </span>
        </div>

        {previews.length > 0 && (
          <div className="mt-3 flex gap-2.5">
            {previews.map(
              (preview, index) => (
                <div
                  key={`${preview.name}-${index}`}
                  className="review-image-preview relative h-[72px] w-[72px] overflow-hidden rounded-[10px] border border-black/[0.09] bg-[#F5F5F2]"
                >
                  <img
                    src={preview.url}
                    alt={`Selected photo ${
                      index + 1
                    }`}
                    className="h-full w-full object-cover"
                  />

                  <div className="review-image-number absolute bottom-1 right-1 rounded-full bg-black/70 px-1.5 py-0.5 text-[7px] font-medium text-white">
                    {index + 1}
                  </div>
                </div>
              ),
            )}
          </div>
        )}
      </div>

      <style jsx global>{`
        /*
         * ============================================================
         * COAST MODE
         * ============================================================
         *
         * Existing appearance remains unchanged.
         */

        .review-image-picker-button {
          color: rgba(0, 0, 0, 0.40);
          background: white;
          border-color: rgba(0, 0, 0, 0.09);
        }

        .review-image-picker-button:hover {
          border-color: rgba(0, 0, 0, 0.20);
          color: black;
        }

        /*
         * ============================================================
         * OCEAN MODE
         * ============================================================
         */

        html.ocean-mode
          .review-image-picker-button {
          background: #082f3b;
          border-color: rgba(
            126,
            231,
            244,
            0.14
          );
          color: rgba(
            210,
            244,
            249,
            0.65
          );
          box-shadow:
            0 3px 12px
            rgba(0, 0, 0, 0.18);
        }

        html.ocean-mode
          .review-image-picker-button:hover {
          background: #0a3541;
          border-color: rgba(
            126,
            231,
            244,
            0.30
          );
          color: #e8fbff;
        }

        html.ocean-mode
          .review-image-picker-label {
          color: rgba(
            200,
            242,
            248,
            0.45
          );
        }

        html.ocean-mode
          .review-image-preview {
          background: #082f3b;
          border-color: rgba(
            126,
            231,
            244,
            0.14
          );
        }

        html.ocean-mode
          .review-image-number {
          background: rgba(
            220,
            249,
            253,
            0.90
          );
          color: #062631;
        }

        /*
         * ============================================================
         * REDUCED MOTION
         * ============================================================
         */

        @media (prefers-reduced-motion: reduce) {
          .review-image-picker-button {
            transition: none !important;
          }
        }
      `}</style>
    </>
  );
}