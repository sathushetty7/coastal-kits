"use client";

import { useEffect, useRef, useState } from "react";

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
  const [oceanMode, setOceanMode] = useState(false);

  const mobileGalleryRef =
    useRef<HTMLDivElement>(null);

  /*
   * =========================================================
   * OCEAN MODE
   * =========================================================
   */

  useEffect(() => {
    function readOceanMode() {
      setOceanMode(
        document.documentElement.classList.contains(
          "ocean-mode",
        ),
      );
    }

    readOceanMode();

    const observer = new MutationObserver(() => {
      readOceanMode();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  /*
   * =========================================================
   * EMPTY GALLERY
   * =========================================================
   */

  if (sortedImages.length === 0) {
    return (
      <div
        className={`
          flex
          aspect-[4/5]
          items-center
          justify-center
          overflow-hidden
          rounded-2xl
          transition-all
          duration-500
          ${
            oceanMode
              ? "border border-cyan-200/10 bg-[#062631]"
              : "bg-[#f3f3f0]"
          }
        `}
      >
        <span
          className={`
            text-xs
            uppercase
            tracking-[0.25em]
            transition-colors
            duration-500
            ${
              oceanMode
                ? "text-cyan-100/35"
                : "text-black/25"
            }
          `}
        >
          Coastal Kits
        </span>
      </div>
    );
  }

  /*
   * =========================================================
   * NAVIGATION
   * =========================================================
   */

  function scrollToImage(index: number) {
    setActiveIndex(index);

    const container =
      mobileGalleryRef.current;

    if (!container) {
      return;
    }

    const image =
      container.children[
        index
      ] as HTMLElement | undefined;

    image?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function previousImage() {
    setActiveIndex((current) =>
      current === 0
        ? sortedImages.length - 1
        : current - 1,
    );
  }

  function nextImage() {
    setActiveIndex((current) =>
      current === sortedImages.length - 1
        ? 0
        : current + 1,
    );
  }

  /*
   * =========================================================
   * GALLERY
   * =========================================================
   */

  return (
    <div>
      {/* =====================================================
          DESKTOP GALLERY
      ====================================================== */}

      <div className="hidden gap-4 lg:flex">
        {/* =================================================
            THUMBNAILS
        ================================================== */}

        {sortedImages.length > 1 && (
          <div className="flex w-[82px] shrink-0 flex-col gap-3">
            {sortedImages.map(
              (image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() =>
                    setActiveIndex(index)
                  }
                  aria-label={`View image ${
                    index + 1
                  }`}
                  className={`
                    relative
                    h-[82px]
                    w-[82px]
                    shrink-0
                    overflow-hidden
                    rounded-xl
                    border
                    transition-all
                    duration-300
                    ${
                      oceanMode
                        ? activeIndex === index
                          ? "border-cyan-200/70 bg-[#092f3b] shadow-[0_0_18px_rgba(91,220,239,0.10)]"
                          : "border-cyan-100/10 bg-[#062631] hover:border-cyan-200/30"
                        : activeIndex === index
                          ? "border-black bg-[#f3f3f0]"
                          : "border-black/10 bg-[#f3f3f0] hover:border-black/30"
                    }
                  `}
                >
                  <img
                    src={image.image_url}
                    alt={
                      image.alt_text ||
                      productName
                    }
                    draggable={false}
                    className="
                      h-full
                      w-full
                      object-contain
                      p-1
                    "
                  />
                </button>
              ),
            )}
          </div>
        )}

        {/* =================================================
            MAIN IMAGE
        ================================================== */}

        <div className="min-w-0 flex-1">
          <div
            className={`
              relative
              aspect-[4/5]
              overflow-hidden
              rounded-2xl
              border
              transition-all
              duration-500
              ${
                oceanMode
                  ? "border-cyan-200/10 bg-[#062631]"
                  : "border-transparent bg-[#f3f3f0]"
              }
            `}
          >
            <img
              src={
                sortedImages[activeIndex]
                  .image_url
              }
              alt={
                sortedImages[activeIndex]
                  .alt_text ||
                productName
              }
              draggable={false}
              className="
                h-full
                w-full
                object-contain
                p-4
                transition-opacity
                duration-300
                sm:p-8
              "
            />

            {sortedImages.length > 1 && (
              <>
                {/* =========================================
                    PREVIOUS
                ========================================== */}

                <button
                  type="button"
                  onClick={previousImage}
                  aria-label="Previous image"
                  className={`
                    absolute
                    left-4
                    top-1/2
                    flex
                    h-10
                    w-10
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    border
                    text-lg
                    backdrop-blur-md
                    transition-all
                    duration-300
                    hover:scale-105
                    ${
                      oceanMode
                        ? "border-cyan-200/20 bg-[#062d38]/90 text-cyan-50 shadow-[0_8px_24px_rgba(0,0,0,0.28)] hover:border-cyan-200/45 hover:bg-[#083945]"
                        : "border-transparent bg-white/90 text-black shadow-sm hover:bg-white"
                    }
                  `}
                >
                  ←
                </button>

                {/* =========================================
                    NEXT
                ========================================== */}

                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Next image"
                  className={`
                    absolute
                    right-4
                    top-1/2
                    flex
                    h-10
                    w-10
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    border
                    text-lg
                    backdrop-blur-md
                    transition-all
                    duration-300
                    hover:scale-105
                    ${
                      oceanMode
                        ? "border-cyan-200/20 bg-[#062d38]/90 text-cyan-50 shadow-[0_8px_24px_rgba(0,0,0,0.28)] hover:border-cyan-200/45 hover:bg-[#083945]"
                        : "border-transparent bg-white/90 text-black shadow-sm hover:bg-white"
                    }
                  `}
                >
                  →
                </button>

                {/* =========================================
                    COUNTER
                ========================================== */}

                <div
                  className={`
                    absolute
                    bottom-4
                    right-4
                    rounded-full
                    border
                    px-3
                    py-1.5
                    text-xs
                    font-medium
                    backdrop-blur-md
                    transition-all
                    duration-500
                    ${
                      oceanMode
                        ? "border-cyan-200/20 bg-[#042731]/90 text-cyan-50 shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
                        : "border-transparent bg-black/70 text-white"
                    }
                  `}
                >
                  {activeIndex + 1} /{" "}
                  {sortedImages.length}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================
          MOBILE GALLERY
      ====================================================== */}

      <div className="lg:hidden">
        <div
          ref={mobileGalleryRef}
          onScroll={(event) => {
            const container =
              event.currentTarget;

            const index = Math.round(
              container.scrollLeft /
                container.clientWidth,
            );

            setActiveIndex(
              Math.min(
                Math.max(index, 0),
                sortedImages.length - 1,
              ),
            );
          }}
          className="
            flex
            snap-x
            snap-mandatory
            overflow-x-auto
            scrollbar-none
          "
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {sortedImages.map(
            (image, index) => (
              <div
                key={image.id}
                className="
                  w-full
                  shrink-0
                  snap-center
                "
              >
                <div
                  className={`
                    relative
                    aspect-[4/5]
                    overflow-hidden
                    rounded-2xl
                    border
                    transition-all
                    duration-500
                    ${
                      oceanMode
                        ? "border-cyan-200/10 bg-[#062631]"
                        : "border-transparent bg-[#f3f3f0]"
                    }
                  `}
                >
                  <img
                    src={image.image_url}
                    alt={
                      image.alt_text ||
                      productName
                    }
                    draggable={false}
                    className="
                      h-full
                      w-full
                      object-contain
                      p-3
                    "
                  />

                  <div
                    className={`
                      absolute
                      bottom-4
                      right-4
                      rounded-full
                      border
                      px-3
                      py-1.5
                      text-xs
                      font-medium
                      backdrop-blur-md
                      transition-all
                      duration-500
                      ${
                        oceanMode
                          ? "border-cyan-200/20 bg-[#042731]/90 text-cyan-50 shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
                          : "border-transparent bg-black/70 text-white"
                      }
                    `}
                  >
                    {index + 1} /{" "}
                    {sortedImages.length}
                  </div>
                </div>
              </div>
            ),
          )}
        </div>

        {/* =================================================
            MOBILE DOTS
        ================================================== */}

        {sortedImages.length > 1 && (
          <div className="mt-4 flex justify-center gap-1.5">
            {sortedImages.map(
              (image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() =>
                    scrollToImage(index)
                  }
                  aria-label={`View image ${
                    index + 1
                  }`}
                  className={`
                    h-1.5
                    rounded-full
                    transition-all
                    duration-300
                    ${
                      activeIndex === index
                        ? oceanMode
                          ? "w-6 bg-cyan-200"
                          : "w-6 bg-black"
                        : oceanMode
                          ? "w-1.5 bg-cyan-100/20 hover:bg-cyan-100/40"
                          : "w-1.5 bg-black/20 hover:bg-black/35"
                    }
                  `}
                />
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}