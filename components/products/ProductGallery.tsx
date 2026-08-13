"use client";

import { useRef, useState } from "react";

type ProductImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
};

type ProductGalleryProps = {
  images: ProductImage[];
  productName: string;
};

export default function ProductGallery({
  images,
  productName,
}: ProductGalleryProps) {
  const sortedImages = [...images].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  const [activeIndex, setActiveIndex] = useState(0);

  const mobileGalleryRef = useRef<HTMLDivElement>(null);

  if (sortedImages.length === 0) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-2xl bg-[#f3f3f0]">
        <span className="text-xs uppercase tracking-[0.25em] text-black/25">
          Coastal Kits
        </span>
      </div>
    );
  }

  function scrollToImage(index: number) {
    setActiveIndex(index);

    const container = mobileGalleryRef.current;

    if (!container) return;

    const image = container.children[index] as HTMLElement | undefined;

    image?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function previousImage() {
    setActiveIndex((current) =>
      current === 0 ? sortedImages.length - 1 : current - 1,
    );
  }

  function nextImage() {
    setActiveIndex((current) =>
      current === sortedImages.length - 1 ? 0 : current + 1,
    );
  }

  return (
    <div>
      {/* Desktop gallery */}
      <div className="hidden gap-4 lg:flex">
        {/* Thumbnails */}
        {sortedImages.length > 1 && (
          <div className="flex w-[82px] shrink-0 flex-col gap-3">
            {sortedImages.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`View image ${index + 1}`}
                className={`relative h-[82px] w-[82px] shrink-0 overflow-hidden rounded-xl border bg-[#f3f3f0] transition ${
                  activeIndex === index
                    ? "border-black"
                    : "border-black/10 hover:border-black/30"
                }`}
              >
                <img
                  src={image.image_url}
                  alt={image.alt_text || productName}
                  className="h-full w-full object-contain p-1"
                />
              </button>
            ))}
          </div>
        )}

        {/* Main image */}
        <div className="min-w-0 flex-1">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3f3f0]">
            <img
              src={sortedImages[activeIndex].image_url}
              alt={
                sortedImages[activeIndex].alt_text || productName
              }
              className="h-full w-full object-contain p-4 transition-opacity duration-300 sm:p-8"
            />

            {sortedImages.length > 1 && (
              <>
                {/* Previous */}
                <button
                  type="button"
                  onClick={previousImage}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm backdrop-blur transition hover:scale-105"
                >
                  ←
                </button>

                {/* Next */}
                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm backdrop-blur transition hover:scale-105"
                >
                  →
                </button>

                {/* Counter */}
                <div className="absolute bottom-4 right-4 rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                  {activeIndex + 1} / {sortedImages.length}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile gallery */}
      <div className="lg:hidden">
        <div
          ref={mobileGalleryRef}
          onScroll={(event) => {
            const container = event.currentTarget;

            const index = Math.round(
              container.scrollLeft / container.clientWidth,
            );

            setActiveIndex(
              Math.min(
                Math.max(index, 0),
                sortedImages.length - 1,
              ),
            );
          }}
          className="flex snap-x snap-mandatory overflow-x-auto scrollbar-none"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {sortedImages.map((image, index) => (
            <div
              key={image.id}
              className="w-full shrink-0 snap-center"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3f3f0]">
                <img
                  src={image.image_url}
                  alt={image.alt_text || productName}
                  className="h-full w-full object-contain p-3"
                />

                <div className="absolute bottom-4 right-4 rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                  {index + 1} / {sortedImages.length}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile dots */}
        {sortedImages.length > 1 && (
          <div className="mt-4 flex justify-center gap-1.5">
            {sortedImages.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => scrollToImage(index)}
                aria-label={`View image ${index + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  activeIndex === index
                    ? "w-6 bg-black"
                    : "w-1.5 bg-black/20"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}