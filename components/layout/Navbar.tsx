"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getCartItemCount } from "@/lib/cart/cart-store";
import { createClient } from "@/lib/supabase/client";
import OceanModeToggle from "@/components/layout/OceanModeToggle";

const navItems = [
  { label: "Shop", href: "/shop" },
  { label: "Our Story", href: "/story" },
];

type SearchProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string | null;
  alt: string;
};

function SearchIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="11"
        cy="11"
        r="6.5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M16 16L21 21"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UserIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="12"
        cy="8"
        r="3.35"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M5.25 19.75C6.1 16.55 8.35 15 12 15C15.65 15 17.9 16.55 18.75 19.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BagIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5.25 8.75H18.75L17.75 20H6.25L5.25 8.75Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path
        d="M9 9V7.25C9 5.455 10.343 4 12 4C13.657 4 15 5.455 15 7.25V9"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArrowIcon({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3.5 9H14.25M9.75 4.5L14.25 9L9.75 13.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M6 6L18 18M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MenuIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 7.5H20M4 12H20M4 16.5H14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ShellIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <img
      src="/seashell.png"
      alt=""
      aria-hidden="true"
      className={`${className} object-contain`}
    />
  );
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [seaShells, setSeaShells] = useState(0);

  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [searchQuery, setSearchQuery] =
    useState("");

  const [searchResults, setSearchResults] =
    useState<SearchProduct[]>([]);

  const [searchLoading, setSearchLoading] =
    useState(false);

  const [searchOpen, setSearchOpen] =
    useState(false);

  const desktopSearchRef =
    useRef<HTMLDivElement>(null);

  const mobileSearchRef =
    useRef<HTMLDivElement>(null);

  const isAuthPage =
    pathname === "/account/login" ||
    pathname === "/account/signup" ||
    pathname === "/account/forgot-password" ||
    pathname === "/account/reset-password" ||
    pathname === "/account/confirm";

  /*
   * ============================================================
   * CART
   * ============================================================
   */

  useEffect(() => {
    const updateCartCount = () => {
      setCartCount(getCartItemCount());
    };

    updateCartCount();

    window.addEventListener(
      "coastal-cart-updated",
      updateCartCount,
    );

    window.addEventListener(
      "storage",
      updateCartCount,
    );

    return () => {
      window.removeEventListener(
        "coastal-cart-updated",
        updateCartCount,
      );

      window.removeEventListener(
        "storage",
        updateCartCount,
      );
    };
  }, []);

  /*
   * ============================================================
   * C-SHELL BALANCE
   * ============================================================
   */

  useEffect(() => {
    let cancelled = false;

    if (isAuthPage) {
      setSeaShells(0);
      return;
    }

    async function loadSeaShells() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          console.error(
            "Unable to get auth session:",
            sessionError,
          );

          if (!cancelled) {
            setSeaShells(0);
          }

          return;
        }

        const user = session?.user;

        if (!user) {
          if (!cancelled) {
            setSeaShells(0);
          }

          return;
        }

        const {
          data: referralAccount,
          error,
        } = await supabase
          .from("referral_accounts")
          .select("balance_paise")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) {
          console.error(
            "Unable to load C-Shell balance:",
            error,
          );

          if (!cancelled) {
            setSeaShells(0);
          }

          return;
        }

        const balancePaise = Number(
          referralAccount?.balance_paise ?? 0,
        );

        const balanceShells =
          Number.isFinite(balancePaise) &&
          balancePaise > 0
            ? Math.floor(balancePaise / 100)
            : 0;

        if (!cancelled) {
          setSeaShells(balanceShells);
        }
      } catch (error) {
        console.error(
          "C-Shell balance error:",
          error,
        );

        if (!cancelled) {
          setSeaShells(0);
        }
      }
    }

    loadSeaShells();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log(
          "NAVBAR AUTH CHANGE:",
          event,
          session?.user?.id ?? null,
        );

        if (event === "SIGNED_OUT") {
          if (!cancelled) {
            setSeaShells(0);
          }

          return;
        }

        if (
          event === "SIGNED_IN" ||
          event === "USER_UPDATED" ||
          event === "TOKEN_REFRESHED"
        ) {
          window.setTimeout(() => {
            if (!cancelled) {
              loadSeaShells();
            }
          }, 0);
        }
      },
    );

    const handleSeaShellUpdate = () => {
      loadSeaShells();
    };

    window.addEventListener(
      "coastal-seashells-updated",
      handleSeaShellUpdate,
    );

    return () => {
      cancelled = true;

      subscription.unsubscribe();

      window.removeEventListener(
        "coastal-seashells-updated",
        handleSeaShellUpdate,
      );
    };
  }, [
    isAuthPage,
    pathname,
    supabase,
  ]);

  /*
   * ============================================================
   * SEARCH
   * ============================================================
   */

  useEffect(() => {
    const query = searchQuery.trim();

    if (!query) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    setSearchOpen(true);
    setSearchLoading(true);

    const controller =
      new AbortController();

    const timer = window.setTimeout(
      async () => {
        try {
          const response = await fetch(
            `/api/search?q=${encodeURIComponent(
              query,
            )}`,
            {
              method: "GET",
              signal: controller.signal,
              cache: "no-store",
            },
          );

          if (!response.ok) {
            throw new Error(
              "Search request failed.",
            );
          }

          const data =
            await response.json();

          setSearchResults(
            Array.isArray(data.products)
              ? data.products
              : [],
          );
        } catch (error) {
          if (
            error instanceof DOMException &&
            error.name === "AbortError"
          ) {
            return;
          }

          console.error(
            "Search error:",
            error,
          );

          setSearchResults([]);
        } finally {
          setSearchLoading(false);
        }
      },
      250,
    );

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  function handleSearchSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      return;
    }

    setSearchOpen(false);
    setMenuOpen(false);

    router.push(
      `/search?q=${encodeURIComponent(
        query,
      )}`,
    );
  }

  function openSearch() {
    setSearchOpen(true);
  }

  function clearSearch() {
    setSearchQuery("");
    setSearchResults([]);
    setSearchOpen(false);
  }

  /*
   * ============================================================
   * CLICK OUTSIDE
   * ============================================================
   */

  useEffect(() => {
    function handleClickOutside(
      event: MouseEvent,
    ) {
      const target =
        event.target as Node;

      const insideDesktop =
        desktopSearchRef.current?.contains(
          target,
        );

      const insideMobile =
        mobileSearchRef.current?.contains(
          target,
        );

      if (
        !insideDesktop &&
        !insideMobile
      ) {
        setSearchOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
    };
  }, []);

  /*
   * ============================================================
   * ESCAPE
   * ============================================================
   */

  useEffect(() => {
    function handleEscape(
      event: KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    }

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleProductClick() {
    setSearchOpen(false);
    setMenuOpen(false);
  }

  if (isAuthPage) {
    return null;
  }

  return (
    <>
      {/* ======================================================
          ANNOUNCEMENT
      ======================================================= */}

      <div
        className="
          relative
          z-[60]
          overflow-hidden
          bg-black
          px-4
          py-1.5
          text-center
          font-sans
          text-[7px]
          font-medium
          uppercase
          tracking-[0.18em]
          text-white
          sm:text-[8px]
        "
      >
        <div className="flex items-center justify-center gap-2">
          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-white/70"
          />

          <span>
            Premium sportswear. Built for those
            who belong to the game.
          </span>

          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-white/70"
          />
        </div>
      </div>

      {/* ======================================================
          NAVBAR
      ======================================================= */}

      <header
        className="
          sticky
          top-0
          z-50
          border-b
          border-black/[0.07]
          bg-white/90
          backdrop-blur-2xl
        "
      >
        <div
          className="
            mx-auto
            flex
            h-[70px]
            max-w-[1500px]
            items-center
            gap-4
            px-4
            sm:h-[76px]
            sm:px-6
            lg:h-[82px]
            lg:gap-7
            lg:px-8
            xl:px-10
          "
        >
          {/* MOBILE MENU */}

          <button
            type="button"
            aria-label={
              menuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            onClick={() =>
              setMenuOpen(!menuOpen)
            }
            className="
              group
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-full
              border
              border-transparent
              transition-all
              duration-300
              hover:border-black/10
              hover:bg-black/[0.035]
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-black/30
              md:hidden
            "
          >
            {menuOpen ? (
              <CloseIcon className="h-[19px] w-[19px]" />
            ) : (
              <MenuIcon className="h-[20px] w-[20px]" />
            )}
          </button>

          {/* BRAND */}

          <Link
            href="/"
            aria-label="Coastal Kits home"
            className="
              group
              flex
              shrink-0
              items-center
              gap-2.5
              sm:gap-3
            "
          >
            <div className="relative flex h-9 w-9 items-center justify-center sm:h-10 sm:w-10">
              <img
                src="/logo.png"
                alt="Coastal Kits logo"
                className="
                  h-full
                  w-full
                  object-contain
                  transition-transform
                  duration-500
                  ease-out
                  group-hover:scale-105
                "
              />
            </div>

            <span
              aria-hidden="true"
              className="
                hidden
                h-6
                w-px
                bg-black/20
                sm:block
              "
            />

            <div className="hidden items-center lg:flex">
              <span
                className="
                  text-[15px]
                  font-bold
                  tracking-[0.17em]
                  text-black
                  xl:text-[17px]
                "
              >
                COASTAL KITS
              </span>
            </div>
          </Link>

          {/* DESKTOP NAV */}

          <nav
            aria-label="Main navigation"
            className="
              hidden
              items-center
              gap-1
              lg:flex
            "
          >
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                pathname.startsWith(
                  `${item.href}/`,
                );

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`
                    group
                    relative
                    flex
                    h-10
                    items-center
                    rounded-full
                    px-3.5
                    text-[11px]
                    font-semibold
                    uppercase
                    tracking-[0.12em]
                    transition-all
                    duration-300
                    xl:px-4
                    ${
                      isActive
                        ? "text-black"
                        : "text-black/55 hover:bg-black/[0.035] hover:text-black"
                    }
                  `}
                >
                  <span>{item.label}</span>

                  <span
                    aria-hidden="true"
                    className={`
                      absolute
                      bottom-[4px]
                      left-1/2
                      h-px
                      -translate-x-1/2
                      bg-black
                      transition-all
                      duration-300
                      ${
                        isActive
                          ? "w-4"
                          : "w-0 group-hover:w-4"
                      }
                    `}
                  />
                </Link>
              );
            })}
          </nav>

          {/* DESKTOP SEARCH */}

          <div
            ref={desktopSearchRef}
            className="
              relative
              hidden
              min-w-0
              flex-1
              justify-center
              md:flex
            "
          >
            <form
              onSubmit={
                handleSearchSubmit
              }
              className="
                w-full
                max-w-[500px]
                xl:max-w-[560px]
              "
            >
              <div
                className={`
                  group
                  flex
                  h-11
                  w-full
                  items-center
                  gap-3
                  rounded-full
                  border
                  bg-[#fafaf8]
                  px-4
                  transition-all
                  duration-300
                  xl:h-12
                  xl:px-5
                  ${
                    searchOpen
                      ? "border-black/30 bg-white shadow-[0_6px_24px_rgba(0,0,0,0.06)]"
                      : "border-black/[0.09] hover:border-black/20 hover:bg-white"
                  }
                `}
              >
                <SearchIcon className="h-[18px] w-[18px] shrink-0 text-black/40 transition-colors duration-300 group-focus-within:text-black" />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(
                      event.target.value,
                    )
                  }
                  onFocus={() => {
                    if (
                      searchQuery.trim()
                    ) {
                      setSearchOpen(true);
                    }
                  }}
                  placeholder="Search jerseys, teams or collections..."
                  className="
                    min-w-0
                    flex-1
                    bg-transparent
                    text-[13px]
                    text-black
                    outline-none
                    placeholder:text-black/35
                  "
                  aria-label="Search products"
                  autoComplete="off"
                />

                {searchLoading && (
                  <div
                    className="
                      h-4
                      w-4
                      shrink-0
                      animate-spin
                      rounded-full
                      border-[1.5px]
                      border-black/10
                      border-t-black
                    "
                  />
                )}

                {!searchLoading &&
                  searchQuery && (
                    <button
                      type="button"
                      onClick={
                        clearSearch
                      }
                      aria-label="Clear search"
                      className="
                        flex
                        h-6
                        w-6
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        text-black/35
                        transition-all
                        duration-200
                        hover:bg-black/5
                        hover:text-black
                      "
                    >
                      <CloseIcon className="h-4 w-4" />
                    </button>
                  )}
              </div>
            </form>

            {/* DESKTOP SEARCH RESULTS */}

            {searchOpen &&
              searchQuery.trim() && (
                <div
                  className="
                    absolute
                    left-0
                    right-0
                    top-[58px]
                    z-[100]
                    overflow-hidden
                    rounded-2xl
                    border
                    border-black/[0.08]
                    bg-white
                    shadow-[0_24px_70px_rgba(0,0,0,0.13)]
                  "
                >
                  {searchLoading ? (
                    <div className="px-5 py-10 text-center">
                      <div
                        className="
                          mx-auto
                          h-5
                          w-5
                          animate-spin
                          rounded-full
                          border-[1.5px]
                          border-black/10
                          border-t-black
                        "
                      />

                      <p
                        className="
                          mt-3
                          text-[10px]
                          font-medium
                          uppercase
                          tracking-[0.16em]
                          text-black/35
                        "
                      >
                        Searching
                      </p>
                    </div>
                  ) : searchResults.length >
                    0 ? (
                    <>
                      <div className="flex items-center justify-between px-5 pb-2 pt-5">
                        <p
                          className="
                            text-[9px]
                            font-semibold
                            uppercase
                            tracking-[0.24em]
                            text-black/35
                          "
                        >
                          Products
                        </p>

                        <span className="text-[9px] text-black/30">
                          {
                            searchResults.length
                          }{" "}
                          result
                          {searchResults.length ===
                          1
                            ? ""
                            : "s"}
                        </span>
                      </div>

                      <div className="px-2 pb-2">
                        {searchResults.map(
                          (product) => (
                            <Link
                              key={
                                product.id
                              }
                              href={`/products/${encodeURIComponent(
                                product.slug,
                              )}`}
                              onClick={
                                handleProductClick
                              }
                              className="
                                group
                                flex
                                items-center
                                gap-4
                                rounded-xl
                                px-3
                                py-3
                                transition-all
                                duration-200
                                hover:bg-black/[0.035]
                              "
                            >
                              <div
                                className="
                                  h-14
                                  w-14
                                  shrink-0
                                  overflow-hidden
                                  rounded-xl
                                  bg-[#f4f4f1]
                                "
                              >
                                {product.image ? (
                                  <img
                                    src={
                                      product.image
                                    }
                                    alt={
                                      product.alt ||
                                      product.name
                                    }
                                    className="
                                      h-full
                                      w-full
                                      object-cover
                                      transition-transform
                                      duration-500
                                      group-hover:scale-105
                                    "
                                  />
                                ) : (
                                  <div
                                    className="
                                      flex
                                      h-full
                                      w-full
                                      items-center
                                      justify-center
                                      text-[8px]
                                      font-medium
                                      uppercase
                                      tracking-wider
                                      text-black/25
                                    "
                                  >
                                    No image
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-semibold text-black">
                                  {
                                    product.name
                                  }
                                </p>

                                <p className="mt-1 text-[11px] text-black/45">
                                  ₹
                                  {product.price.toLocaleString(
                                    "en-IN",
                                  )}
                                </p>
                              </div>

                              <span
                                className="
                                  flex
                                  h-8
                                  w-8
                                  shrink-0
                                  items-center
                                  justify-center
                                  rounded-full
                                  border
                                  border-black/[0.07]
                                  text-black/35
                                  transition-all
                                  duration-300
                                  group-hover:translate-x-0.5
                                  group-hover:border-black/15
                                  group-hover:text-black
                                "
                              >
                                <ArrowIcon className="h-3.5 w-3.5" />
                              </span>
                            </Link>
                          ),
                        )}
                      </div>

                      <Link
                        href={`/search?q=${encodeURIComponent(
                          searchQuery.trim(),
                        )}`}
                        onClick={() =>
                          setSearchOpen(false)
                        }
                        className="
                          group
                          flex
                          items-center
                          justify-between
                          border-t
                          border-black/[0.07]
                          px-5
                          py-4
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-[0.12em]
                          transition-colors
                          hover:bg-black/[0.025]
                        "
                      >
                        <span>
                          View all results
                        </span>

                        <ArrowIcon
                          className="
                            h-4
                            w-4
                            transition-transform
                            duration-300
                            group-hover:translate-x-1
                          "
                        />
                      </Link>
                    </>
                  ) : (
                    <div className="px-5 py-10 text-center">
                      <div
                        className="
                          mx-auto
                          flex
                          h-10
                          w-10
                          items-center
                          justify-center
                          rounded-full
                          bg-black/[0.035]
                          text-black/35
                        "
                      >
                        <SearchIcon className="h-4 w-4" />
                      </div>

                      <p className="mt-4 text-sm font-semibold">
                        No products found
                      </p>

                      <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-black/40">
                        Try searching for a
                        team, jersey or
                        collection.
                      </p>
                    </div>
                  )}
                </div>
              )}
          </div>

          {/* DESKTOP ACTIONS */}

          <div
            className="
              ml-auto
              hidden
              shrink-0
              items-center
              gap-1.5
              md:flex
            "
          >
            {/* OCEAN / COAST MODE */}

            <OceanModeToggle />

            {/* C-SHELLS */}

            <Link
              href="/account/referrals"
              aria-label={`${seaShells} C-Shells`}
              title="C-Shells"
              className="
                group
                flex
                h-11
                items-center
                gap-2
                rounded-full
                border
                border-black/[0.09]
                bg-[#fafaf8]
                px-3.5
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:border-black/20
                hover:bg-white
                hover:shadow-[0_7px_20px_rgba(0,0,0,0.06)]
              "
            >
              <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full">
                <ShellIcon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110" />
              </span>

              <span className="text-[12px] font-semibold tabular-nums">
                {seaShells}
              </span>
            </Link>

            {/* BAG */}

            <Link
              href="/cart"
              aria-label={`Bag (${cartCount})`}
              className="
                group
                flex
                h-11
                items-center
                gap-2
                rounded-full
                px-3.5
                text-[11px]
                font-semibold
                uppercase
                tracking-[0.12em]
                text-black/65
                transition-all
                duration-300
                hover:bg-black/[0.035]
                hover:text-black
              "
            >
              <BagIcon className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-y-0.5" />

              <span>Bag</span>

              <span className="flex min-w-[20px] items-center justify-center rounded-full bg-black px-1.5 py-0.5 text-[9px] font-bold tabular-nums text-white">
                {cartCount}
              </span>
            </Link>

            {/* ACCOUNT */}

            <Link
              href="/account"
              aria-label="Account"
              title="Account"
              className="
                group
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-full
                border
                border-transparent
                transition-all
                duration-300
                hover:border-black/[0.08]
                hover:bg-black/[0.035]
              "
            >
              <UserIcon className="h-[21px] w-[21px] transition-transform duration-300 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* MOBILE SEARCH BUTTON */}

          <button
            type="button"
            aria-label="Search"
            onClick={openSearch}
            className="
              ml-auto
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              border
              border-transparent
              transition-all
              duration-300
              hover:border-black/10
              hover:bg-black/[0.035]
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-black/30
              md:hidden
            "
          >
            <SearchIcon className="h-[20px] w-[20px]" />
          </button>

          {/* MOBILE ACTIONS */}

          <div className="flex items-center gap-0.5 md:hidden">
            <Link
              href="/account/referrals"
              aria-label={`${seaShells} C-Shells`}
              className="
                group
                flex
                h-10
                items-center
                gap-1
                rounded-full
                border
                border-black/[0.09]
                bg-[#fafaf8]
                px-2.5
                transition-colors
                duration-300
                hover:border-black/20
              "
            >
              <ShellIcon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6" />

              <span className="text-[11px] font-semibold tabular-nums">
                {seaShells}
              </span>
            </Link>

            <Link
              href="/cart"
              aria-label={`Bag (${cartCount})`}
              className="
                group
                relative
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-full
                transition-colors
                duration-300
                hover:bg-black/[0.035]
              "
            >
              <BagIcon className="h-[19px] w-[19px] transition-transform duration-300 group-hover:-translate-y-0.5" />

              {cartCount > 0 && (
                <span
                  className="
                    absolute
                    right-0.5
                    top-0.5
                    flex
                    h-[15px]
                    min-w-[15px]
                    items-center
                    justify-center
                    rounded-full
                    bg-black
                    px-1
                    text-[8px]
                    font-bold
                    leading-none
                    text-white
                  "
                >
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              aria-label="Account"
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-full
                transition-colors
                duration-300
                hover:bg-black/[0.035]
              "
            >
              <UserIcon className="h-[20px] w-[20px]" />
            </Link>
          </div>
        </div>

        {/* ====================================================
            MOBILE SEARCH
        ===================================================== */}

        {searchOpen && (
          <div
            ref={mobileSearchRef}
            className="
              border-t
              border-black/[0.07]
              bg-white
              px-4
              py-4
              sm:px-6
              md:hidden
            "
          >
            <form
              onSubmit={
                handleSearchSubmit
              }
            >
              <div
                className="
                  flex
                  h-12
                  items-center
                  gap-3
                  rounded-full
                  border
                  border-black/[0.10]
                  bg-[#fafaf8]
                  px-4
                  transition-all
                  duration-300
                  focus-within:border-black/30
                  focus-within:bg-white
                  focus-within:shadow-[0_6px_24px_rgba(0,0,0,0.06)]
                "
              >
                <SearchIcon className="h-[18px] w-[18px] shrink-0 text-black/40" />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(
                      event.target.value,
                    )
                  }
                  autoFocus
                  placeholder="Search jerseys, teams..."
                  className="
                    min-w-0
                    flex-1
                    bg-transparent
                    text-sm
                    outline-none
                    placeholder:text-black/40
                  "
                  autoComplete="off"
                  aria-label="Search products"
                />

                {searchLoading && (
                  <div
                    className="
                      h-4
                      w-4
                      shrink-0
                      animate-spin
                      rounded-full
                      border-[1.5px]
                      border-black/10
                      border-t-black
                    "
                  />
                )}

                {!searchLoading &&
                  searchQuery && (
                    <button
                      type="button"
                      onClick={
                        clearSearch
                      }
                      className="
                        flex
                        h-7
                        w-7
                        items-center
                        justify-center
                        rounded-full
                        text-black/40
                        transition-colors
                        hover:bg-black/5
                        hover:text-black
                      "
                      aria-label="Clear search"
                    >
                      <CloseIcon className="h-4 w-4" />
                    </button>
                  )}
              </div>

              {searchQuery.trim() && (
                <div
                  className="
                    mt-3
                    overflow-hidden
                    rounded-2xl
                    border
                    border-black/[0.08]
                    bg-white
                    shadow-[0_18px_50px_rgba(0,0,0,0.09)]
                  "
                >
                  {searchLoading ? (
                    <div className="px-5 py-9 text-center">
                      <div
                        className="
                          mx-auto
                          h-5
                          w-5
                          animate-spin
                          rounded-full
                          border-[1.5px]
                          border-black/10
                          border-t-black
                        "
                      />

                      <p
                        className="
                          mt-3
                          text-[9px]
                          font-semibold
                          uppercase
                          tracking-[0.2em]
                          text-black/35
                        "
                      >
                        Searching
                      </p>
                    </div>
                  ) : searchResults.length >
                    0 ? (
                    <>
                      <div className="flex items-center justify-between px-4 pb-2 pt-4">
                        <p
                          className="
                            text-[9px]
                            font-semibold
                            uppercase
                            tracking-[0.22em]
                            text-black/35
                          "
                        >
                          Products
                        </p>

                        <span className="text-[9px] text-black/30">
                          {
                            searchResults.length
                          }
                        </span>
                      </div>

                      <div className="px-2 pb-2">
                        {searchResults.map(
                          (product) => (
                            <Link
                              key={
                                product.id
                              }
                              href={`/products/${encodeURIComponent(
                                product.slug,
                              )}`}
                              onClick={
                                handleProductClick
                              }
                              className="
                                group
                                flex
                                items-center
                                gap-3
                                rounded-xl
                                px-2
                                py-3
                                transition-colors
                                duration-200
                                hover:bg-black/[0.035]
                              "
                            >
                              <div
                                className="
                                  h-14
                                  w-14
                                  shrink-0
                                  overflow-hidden
                                  rounded-xl
                                  bg-[#f5f5f2]
                                "
                              >
                                {product.image ? (
                                  <img
                                    src={
                                      product.image
                                    }
                                    alt={
                                      product.alt ||
                                      product.name
                                    }
                                    className="
                                      h-full
                                      w-full
                                      object-cover
                                      transition-transform
                                      duration-500
                                      group-hover:scale-105
                                    "
                                  />
                                ) : (
                                  <div
                                    className="
                                      flex
                                      h-full
                                      w-full
                                      items-center
                                      justify-center
                                      text-[8px]
                                      font-medium
                                      uppercase
                                      tracking-wider
                                      text-black/25
                                    "
                                  >
                                    No image
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-semibold">
                                  {
                                    product.name
                                  }
                                </p>

                                <p className="mt-1 text-[11px] text-black/45">
                                  ₹
                                  {product.price.toLocaleString(
                                    "en-IN",
                                  )}
                                </p>
                              </div>

                              <span
                                className="
                                  flex
                                  h-8
                                  w-8
                                  shrink-0
                                  items-center
                                  justify-center
                                  rounded-full
                                  border
                                  border-black/[0.07]
                                  text-black/30
                                  transition-all
                                  duration-300
                                  group-hover:translate-x-0.5
                                  group-hover:border-black/15
                                  group-hover:text-black
                                "
                              >
                                <ArrowIcon className="h-3.5 w-3.5" />
                              </span>
                            </Link>
                          ),
                        )}
                      </div>

                      <Link
                        href={`/search?q=${encodeURIComponent(
                          searchQuery.trim(),
                        )}`}
                        onClick={() =>
                          setSearchOpen(false)
                        }
                        className="
                          group
                          flex
                          items-center
                          justify-between
                          border-t
                          border-black/[0.07]
                          px-4
                          py-4
                          text-[10px]
                          font-semibold
                          uppercase
                          tracking-[0.14em]
                          transition-colors
                          hover:bg-black/[0.025]
                        "
                      >
                        <span>
                          View all results
                        </span>

                        <ArrowIcon
                          className="
                            h-4
                            w-4
                            transition-transform
                            duration-300
                            group-hover:translate-x-1
                          "
                        />
                      </Link>
                    </>
                  ) : (
                    <div className="px-5 py-9 text-center">
                      <div
                        className="
                          mx-auto
                          flex
                          h-9
                          w-9
                          items-center
                          justify-center
                          rounded-full
                          bg-black/[0.035]
                          text-black/35
                        "
                      >
                        <SearchIcon className="h-4 w-4" />
                      </div>

                      <p className="mt-4 text-sm font-semibold">
                        No products found
                      </p>

                      <p className="mt-2 text-xs text-black/40">
                        Try another search.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>
        )}

        {/* ====================================================
            MOBILE MENU
        ===================================================== */}

        <div
          className={`
            grid
            overflow-hidden
            border-t
            border-black/[0.07]
            bg-white
            transition-[grid-template-rows,opacity]
            duration-300
            ease-out
            md:hidden
            ${
              menuOpen
                ? "grid-rows-[1fr] opacity-100"
                : "pointer-events-none grid-rows-[0fr] opacity-0"
            }
          `}
        >
          <div className="min-h-0 overflow-hidden">
            <nav
              aria-label="Mobile navigation"
              className="
                mx-auto
                max-w-[1400px]
                px-4
                pb-5
                pt-2
                sm:px-6
              "
            >
              <div className="flex flex-col">
                {navItems.map(
                  (item, index) => {
                    const isActive =
                      pathname ===
                        item.href ||
                      pathname.startsWith(
                        `${item.href}/`,
                      );

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={
                          closeMenu
                        }
                        className={`
                          group
                          flex
                          items-center
                          justify-between
                          border-b
                          border-black/[0.07]
                          py-[17px]
                          transition-colors
                          duration-300
                          ${
                            isActive
                              ? "text-black"
                              : "text-black/70 hover:text-black"
                          }
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-5 text-[9px] font-medium tabular-nums text-black/25">
                            0{index + 1}
                          </span>

                          <span className="text-[17px] font-medium tracking-[-0.02em]">
                            {item.label}
                          </span>
                        </div>

                        <span
                          className={`
                            flex
                            h-8
                            w-8
                            items-center
                            justify-center
                            rounded-full
                            border
                            transition-all
                            duration-300
                            ${
                              isActive
                                ? "border-black bg-black text-white"
                                : "border-black/[0.08] text-black/35 group-hover:border-black/20 group-hover:text-black"
                            }
                          `}
                        >
                          <ArrowIcon className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    );
                  },
                )}

                {/* SEARCH */}

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="
                    group
                    flex
                    items-center
                    justify-between
                    border-b
                    border-black/[0.07]
                    py-[17px]
                    text-left
                  "
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-[9px] font-medium text-black/25">
                      03
                    </span>

                    <span className="text-[17px] font-medium tracking-[-0.02em]">
                      Search
                    </span>
                  </div>

                  <span
                    className="
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-full
                      border
                      border-black/[0.08]
                      text-black/35
                      transition-all
                      duration-300
                      group-hover:border-black/20
                      group-hover:text-black
                    "
                  >
                    <SearchIcon className="h-3.5 w-3.5" />
                  </span>
                </button>

                {/* ACCOUNT */}

                <Link
                  href="/account"
                  onClick={closeMenu}
                  className="
                    group
                    flex
                    items-center
                    justify-between
                    border-b
                    border-black/[0.07]
                    py-[17px]
                  "
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-[9px] font-medium text-black/25">
                      04
                    </span>

                    <span className="text-[17px] font-medium tracking-[-0.02em]">
                      Account
                    </span>
                  </div>

                  <span
                    className="
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-full
                      border
                      border-black/[0.08]
                      text-black/35
                      transition-all
                      duration-300
                      group-hover:border-black/20
                      group-hover:text-black
                    "
                  >
                    <UserIcon className="h-3.5 w-3.5" />
                  </span>
                </Link>

                {/* C-SHELLS */}

                <Link
                  href="/account/referrals"
                  onClick={closeMenu}
                  className="
                    group
                    flex
                    items-center
                    justify-between
                    border-b
                    border-black/[0.07]
                    py-[17px]
                  "
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-[9px] font-medium text-black/25">
                      05
                    </span>

                    <span className="text-[17px] font-medium tracking-[-0.02em]">
                      C-Shells
                    </span>
                  </div>

                  <span
                    className="
                      flex
                      items-center
                      gap-2
                      rounded-full
                      border
                      border-black/[0.09]
                      bg-[#fafaf8]
                      px-3
                      py-1.5
                      text-[12px]
                      font-semibold
                    "
                  >
                    <ShellIcon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6" />

                    <span className="tabular-nums">
                      {seaShells}
                    </span>
                  </span>
                </Link>

                {/* BAG */}

                <Link
                  href="/cart"
                  onClick={closeMenu}
                  className="
                    group
                    flex
                    items-center
                    justify-between
                    border-b
                    border-black/[0.07]
                    py-[17px]
                  "
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-[9px] font-medium text-black/25">
                      06
                    </span>

                    <span className="text-[17px] font-medium tracking-[-0.02em]">
                      Bag
                    </span>
                  </div>

                  <span className="flex items-center gap-2">
                    <span className="text-[11px] text-black/40">
                      {cartCount}{" "}
                      {cartCount === 1
                        ? "item"
                        : "items"}
                    </span>

                    <span
                      className="
                        flex
                        h-8
                        w-8
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-black/[0.08]
                        text-black/35
                        transition-all
                        duration-300
                        group-hover:border-black/20
                        group-hover:text-black
                      "
                    >
                      <BagIcon className="h-3.5 w-3.5" />
                    </span>
                  </span>
                </Link>
              </div>

              {/* =================================================
                  MOBILE MODE CONTROL
                  ================================================= */}

              <div
                className="
                  mt-5
                  flex
                  items-center
                  justify-between
                  rounded-2xl
                  border
                  border-black/[0.07]
                  bg-[#fafaf8]
                  px-4
                  py-3
                "
              >
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-black/30">
                    Environment
                  </p>

                  <p className="mt-1 text-[13px] font-medium tracking-[-0.01em] text-black/70">
                    Switch between Coast & Ocean
                  </p>
                </div>

                <div className="shrink-0">
                  <OceanModeToggle />
                </div>
              </div>

              {/* MOBILE FOOTER */}

              <div className="mt-5 flex items-center justify-between px-1">
                <p
                  className="
                    text-[9px]
                    font-semibold
                    uppercase
                    tracking-[0.22em]
                    text-black/25
                  "
                >
                  COASTAL KITS
                </p>

                <p
                  className="
                    text-[9px]
                    italic
                    tracking-[0.04em]
                    text-black/30
                  "
                >
                  Where every thread has a story.
                </p>
              </div>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}