"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getCart } from "@/lib/cart/cart-store";
import type { Cart } from "@/lib/cart/types";

declare global {
  interface Window {
    Razorpay: any;
  }
}

type OrderSummary = {
  orderId: string;
  orderNumber: string;

  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;

  couponId: string | null;
  couponCode: string | null;

  gstRate: number;
  pricesIncludeGst: boolean;
};

function responseMessage(
  data: unknown,
  fallback: string,
) {
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }

  return fallback;
}

function PaymentPageContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [cart, setCart] = useState<Cart>({
    items: [],
  });

  const [orderSummary, setOrderSummary] =
    useState<OrderSummary | null>(null);

  const [couponCode, setCouponCode] =
    useState<string | null>(null);

  const [shellBalancePaise, setShellBalancePaise] =
    useState(0);

  const [shellsToUsePaise, setShellsToUsePaise] =
    useState(0);

  const [useShells, setUseShells] =
    useState(false);

  const [loaded, setLoaded] =
    useState(false);

  const [paying, setPaying] =
    useState(false);

  const [error, setError] =
    useState("");

  /*
   * =========================================================
   * LOAD PAYMENT DATA
   * =========================================================
   */

  useEffect(() => {
    async function loadPaymentData() {
      setCart(getCart());

      try {
        const storedOrder =
          sessionStorage.getItem(
            "coastal-kits-order",
          );

        if (storedOrder) {
          const parsed =
            JSON.parse(storedOrder);

          if (
            parsed &&
            typeof parsed.orderId ===
              "string"
          ) {
            setOrderSummary({
              orderId:
                parsed.orderId,

              orderNumber:
                parsed.orderNumber || "",

              subtotalPaise:
                Number(
                  parsed.subtotalPaise,
                ) || 0,

              discountPaise:
                Number(
                  parsed.discountPaise,
                ) || 0,

              shippingPaise:
                Number(
                  parsed.shippingPaise,
                ) || 0,

              taxPaise:
                Number(
                  parsed.taxPaise,
                ) || 0,

              totalPaise:
                Number(
                  parsed.totalPaise,
                ) || 0,

              couponId:
                parsed.couponId ??
                null,

              couponCode:
                parsed.couponCode ??
                null,

              gstRate:
                Number(
                  parsed.gstRate ?? 0,
                ),

              pricesIncludeGst:
                parsed.pricesIncludeGst !==
                false,
            });
          }
        }

        const storedCoupon =
          sessionStorage.getItem(
            "coastal-kits-coupon",
          );

        if (storedCoupon) {
          setCouponCode(
            storedCoupon
              .trim()
              .toUpperCase(),
          );
        }

        const balanceResponse =
          await fetch(
            "/api/rewards/seashell-balance",
            {
              method: "GET",
              cache: "no-store",
            },
          );

        if (balanceResponse.ok) {
          const balanceData =
            await balanceResponse.json();

          const balance =
            Number(
              balanceData?.balancePaise ??
                0,
            );

          if (
            Number.isInteger(balance) &&
            balance > 0
          ) {
            setShellBalancePaise(
              balance,
            );
          }
        }
      } catch (loadError) {
        console.error(
          "Unable to restore payment information:",
          loadError,
        );
      } finally {
        setLoaded(true);
      }
    }

    void loadPaymentData();
  }, []);

  /*
   * =========================================================
   * CART SUBTOTAL
   * =========================================================
   */

  const cartSubtotal =
    cart.items.reduce(
      (total, item) =>
        total +
        item.pricePaise *
          item.quantity,
      0,
    );

  /*
   * =========================================================
   * SERVER VALUES
   * =========================================================
   */

  const subtotal =
    orderSummary?.subtotalPaise ??
    cartSubtotal;

  const discountPaise =
    Math.min(
      Math.max(
        0,
        orderSummary?.discountPaise ??
          0,
      ),
      subtotal,
    );

  const shippingPaise =
    Math.max(
      0,
      orderSummary?.shippingPaise ??
        0,
    );

  const taxPaise =
    Math.max(
      0,
      orderSummary?.taxPaise ??
        0,
    );

  const total =
    orderSummary?.totalPaise ??
    Math.max(
      0,
      subtotal -
        discountPaise +
        shippingPaise +
        taxPaise,
    );

  /*
   * =========================================================
   * C-SHELL CALCULATION
   * =========================================================
   */

  const maxShellDiscountPaise =
    Math.min(
      shellBalancePaise,
      Math.max(
        0,
        total - 100,
      ),
    );

  const safeShellsToUsePaise =
    Math.min(
      Math.max(
        0,
        shellsToUsePaise,
      ),
      maxShellDiscountPaise,
    );

  const requestedShellDiscountPaise =
    useShells
      ? safeShellsToUsePaise
      : 0;

  const finalTotal =
    Math.max(
      0,
      total -
        requestedShellDiscountPaise,
    );

  /*
   * =========================================================
   * PRICE FORMAT
   * =========================================================
   */

  const formatPrice = (
    paise: number,
  ) =>
    new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      },
    ).format(paise / 100);

  /*
   * =========================================================
   * C-SHELL TOGGLE
   * =========================================================
   */

  function toggleShells() {
    if (useShells) {
      setShellsToUsePaise(0);
      setUseShells(false);
      return;
    }

    setShellsToUsePaise(
      maxShellDiscountPaise,
    );

    setUseShells(
      maxShellDiscountPaise > 0,
    );
  }

  /*
   * =========================================================
   * C-SHELL AMOUNT
   * =========================================================
   */

  function handleShellAmountChange(
    value: string,
  ) {
    if (value === "") {
      setShellsToUsePaise(0);
      setUseShells(false);
      return;
    }

    const rupees =
      Number(value);

    if (!Number.isFinite(rupees)) {
      return;
    }

    const limited =
      Math.min(
        Math.max(
          0,
          Math.round(
            rupees * 100,
          ),
        ),
        maxShellDiscountPaise,
      );

    setShellsToUsePaise(
      limited,
    );

    setUseShells(
      limited > 0,
    );
  }

  /*
   * =========================================================
   * RAZORPAY
   * =========================================================
   */

  async function loadRazorpayScript() {
    if (window.Razorpay) {
      return true;
    }

    return new Promise<boolean>(
      (resolve) => {
        const existing =
          document.querySelector<HTMLScriptElement>(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
          );

        if (existing) {
          existing.addEventListener(
            "load",
            () => resolve(true),
            { once: true },
          );

          existing.addEventListener(
            "error",
            () => resolve(false),
            { once: true },
          );

          return;
        }

        const script =
          document.createElement(
            "script",
          );

        script.src =
          "https://checkout.razorpay.com/v1/checkout.js";

        script.async = true;

        script.onload = () =>
          resolve(true);

        script.onerror = () =>
          resolve(false);

        document.body.appendChild(
          script,
        );
      },
    );
  }

  /*
   * =========================================================
   * PAYMENT
   * =========================================================
   */

  async function handlePayment() {
    if (!orderId || paying) {
      return;
    }

    if (!orderSummary) {
      setError(
        "Order information is still loading. Please try again.",
      );

      return;
    }

    setError("");
    setPaying(true);

    try {
      if (
        !(await loadRazorpayScript())
      ) {
        throw new Error(
          "Unable to load Razorpay. Please check your internet connection and try again.",
        );
      }

      const createResponse =
        await fetch(
          "/api/payments/create-order",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              orderId,

              seashellDiscountPaise:
                requestedShellDiscountPaise,
            }),
          },
        );

      const createData =
        await createResponse
          .json()
          .catch(
            () => null,
          );

      if (!createResponse.ok) {
        throw new Error(
          responseMessage(
            createData,
            "Unable to start payment.",
          ),
        );
      }

      const razorpayOrder =
        createData?.razorpayOrder;

      const serverAmount =
        Number(
          razorpayOrder?.amount ??
            0,
        );

      if (
        !razorpayOrder?.id ||
        !Number.isInteger(
          serverAmount,
        ) ||
        serverAmount <= 0
      ) {
        throw new Error(
          "Razorpay order was not created correctly.",
        );
      }

      const razorpay =
        new window.Razorpay({
          key:
            createData.keyId,

          amount:
            serverAmount,

          currency:
            razorpayOrder.currency ||
            "INR",

          name:
            "Coastal Kits",

          description:
            `Order ${
              createData?.order
                ?.orderNumber ||
              orderSummary.orderNumber
            }`,

          order_id:
            razorpayOrder.id,

          prefill: {
            name: "",
            email: "",
            contact: "",
          },

          theme: {
            color: "#087083",
          },

          modal: {
            ondismiss: () =>
              setPaying(false),
          },

          handler:
            async (
              paymentResponse: any,
            ) => {
              try {
                const verifyResponse =
                  await fetch(
                    "/api/payments/verify",
                    {
                      method: "POST",

                      headers: {
                        "Content-Type":
                          "application/json",
                      },

                      body: JSON.stringify({
                        orderId,

                        razorpayOrderId:
                          paymentResponse.razorpay_order_id,

                        razorpayPaymentId:
                          paymentResponse.razorpay_payment_id,

                        razorpaySignature:
                          paymentResponse.razorpay_signature,
                      }),
                    },
                  );

                const verifyData =
                  await verifyResponse
                    .json()
                    .catch(
                      () => null,
                    );

                if (
                  !verifyResponse.ok ||
                  !verifyData?.success
                ) {
                  throw new Error(
                    responseMessage(
                      verifyData,
                      "Payment verification failed.",
                    ),
                  );
                }

                if (
                  requestedShellDiscountPaise >
                    0 &&
                  verifyData.shellsRedeemed ===
                    false
                ) {
                  console.error(
                    "Payment verified, but C-Shell redemption failed:",
                    verifyData,
                  );
                }

                window.location.assign(
                  `/checkout/success?orderId=${encodeURIComponent(
                    orderId,
                  )}`,
                );
              } catch (
                verifyError
              ) {
                console.error(
                  "PAYMENT VERIFICATION ERROR:",
                  verifyError,
                );

                setError(
                  verifyError instanceof
                    Error
                    ? verifyError.message
                    : "Payment verification failed. Please contact support.",
                );

                setPaying(false);
              }
            },
        });

      razorpay.on(
        "payment.failed",
        (response: any) => {
          const description =
            response?.error
              ?.description ||
            response?.error?.reason ||
            "Payment failed. Please try again.";

          setError(
            description,
          );

          setPaying(false);
        },
      );

      razorpay.open();
    } catch (
      paymentError
    ) {
      console.error(
        "PAYMENT ERROR:",
        paymentError,
      );

      setError(
        paymentError instanceof
          Error
          ? paymentError.message
          : "Unable to start payment.",
      );

      setPaying(false);
    }
  }

  /*
   * =========================================================
   * LOADING
   * =========================================================
   */

  if (!loaded) {
    return (
      <main className="payment-page min-h-screen bg-[#f7f7f5]">
        <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 lg:px-10 lg:py-16">
          <div className="payment-skeleton h-4 w-28 animate-pulse rounded bg-black/[0.06] motion-reduce:animate-none" />

          <div className="payment-skeleton mt-9 h-12 w-72 max-w-full animate-pulse rounded bg-black/[0.06] motion-reduce:animate-none" />

          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="payment-loading-card h-[520px] animate-pulse rounded-[22px] bg-white motion-reduce:animate-none" />

            <div className="payment-loading-card h-[420px] animate-pulse rounded-[22px] bg-white motion-reduce:animate-none" />
          </div>
        </div>

        <PaymentOceanStyles />
      </main>
    );
  }

  /*
   * =========================================================
   * NO ORDER
   * =========================================================
   */

  if (!orderId) {
    return (
      <main className="payment-page min-h-screen bg-[#f7f7f5] text-black">
        <div className="flex min-h-[72vh] flex-col items-center justify-center px-6 py-20 text-center">

          <div className="flex items-center gap-3">
            <span className="payment-line h-px w-7 bg-black/25" />

            <p className="payment-muted text-[10px] font-semibold uppercase tracking-[0.28em] text-black/40">
              Coastal Kits
            </p>

            <span className="payment-line h-px w-7 bg-black/25" />
          </div>

          <h1 className="payment-heading mt-6 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
            Payment session not found.
          </h1>

          <p className="payment-description mt-4 max-w-md text-sm leading-6 text-black/45">
            Your payment session could not be
            restored. Please return to checkout
            and continue again.
          </p>

          <Link
            href="/checkout"
            className="payment-primary-button group mt-8 inline-flex h-12 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_10px_30px_rgba(0,0,0,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            Back to Checkout

            <span
              aria-hidden="true"
              className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </div>

        <PaymentOceanStyles />
      </main>
    );
  }

  /*
   * =========================================================
   * MAIN PAYMENT PAGE
   * =========================================================
   */

  return (
    <main className="payment-page min-h-screen bg-[#f7f7f5] text-black">

      <div className="mx-auto max-w-[1240px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-14 xl:py-16">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="payment-header border-b border-black/[0.09] pb-8 sm:pb-10">

          <nav
            aria-label="Checkout progress"
            className="payment-nav flex items-center gap-2 text-[11px] font-medium text-black/35"
          >
            <Link
              href="/cart"
              className="transition-colors duration-200 hover:text-black focus:outline-none focus-visible:underline focus-visible:underline-offset-4"
            >
              Bag
            </Link>

            <span aria-hidden="true">/</span>

            <Link
              href="/checkout"
              className="transition-colors duration-200 hover:text-black focus:outline-none focus-visible:underline focus-visible:underline-offset-4"
            >
              Checkout
            </Link>

            <span aria-hidden="true">/</span>

            <span className="payment-nav-current text-black/70">
              Payment
            </span>
          </nav>

          <div className="mt-8 max-w-2xl">

            <div className="flex items-center gap-3">
              <span className="payment-line h-px w-7 bg-black/30" />

              <p className="payment-eyebrow text-[10px] font-semibold uppercase tracking-[0.28em] text-black/45">
                Coastal Kits
              </p>
            </div>

            <h1 className="payment-heading mt-4 bg-transparent text-[2.5rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-5xl lg:text-[3.5rem]">
              Complete your order.
            </h1>

            <p className="payment-description mt-4 max-w-xl text-sm leading-6 text-black/45 sm:text-[15px]">
              Your order has been prepared. Choose
              your payment method to complete your
              purchase.
            </p>

          </div>
        </header>


        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start xl:gap-12">

          {/* =================================================
              PAYMENT CARD
          ================================================= */}

          <section
            aria-labelledby="payment-heading"
            className="payment-card rounded-[22px] bg-white p-6 shadow-[0_8px_35px_rgba(0,0,0,0.035)] sm:p-8 lg:p-9"
          >

            <div className="flex items-start justify-between gap-6">

              <div>

                <p className="payment-card-eyebrow text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                  Step 3
                </p>

                <h2
                  id="payment-heading"
                  className="payment-card-title mt-2 text-xl font-semibold tracking-[-0.025em]"
                >
                  Payment method
                </h2>

                <p className="payment-card-description mt-1.5 max-w-md text-sm leading-5 text-black/45">
                  Secure online payment powered by
                  Razorpay.
                </p>

              </div>

              <div
                aria-hidden="true"
                className="payment-lock-icon hidden h-9 w-9 items-center justify-center rounded-full bg-black/[0.045] sm:flex"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                >
                  <path
                    d="M7 10V8a5 5 0 0 1 10 0v2M6 10h12v9H6v-9Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

            </div>


            {/* =================================================
                ONLINE PAYMENT
            ================================================= */}

            <div className="payment-method mt-7 rounded-[17px] border border-black bg-black/[0.018] p-5 sm:p-6">

              <div className="flex items-center justify-between gap-5">

                <div className="flex min-w-0 items-center gap-4">

                  <div className="payment-method-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black text-white">

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5"
                    >
                      <path
                        d="M5 12.5 9.5 17 19 7.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                  </div>

                  <div className="min-w-0">

                    <p className="payment-method-title text-sm font-semibold">
                      Online Payment
                    </p>

                    <p className="payment-method-description mt-1 text-xs leading-5 text-black/45">
                      UPI, cards, net banking and
                      other supported payment methods.
                    </p>

                  </div>

                </div>

                <div
                  aria-label="Online payment selected"
                  className="payment-radio flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-black"
                >
                  <div className="payment-radio-dot h-2.5 w-2.5 rounded-full bg-black" />
                </div>

              </div>
            </div>


            {/* =================================================
                C-SHELLS
            ================================================= */}

            {shellBalancePaise > 0 && (
              <div className="shell-card mt-5 rounded-[18px] border border-black/[0.09] bg-white p-5 sm:p-6">

                <div className="flex items-start justify-between gap-5">

                  <div className="flex min-w-0 items-start gap-3.5">

                    <div className="shell-icon flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f4f4f1] ring-1 ring-inset ring-black/[0.04]">
                      <img
                        src="/seashell.jpg"
                        alt="C-Shell"
                        className="h-7 w-7 object-contain"
                      />
                    </div>

                    <div className="min-w-0">

                      <p className="shell-title text-sm font-semibold">
                        Use C-Shells
                      </p>

                      <p className="shell-description mt-1 max-w-sm text-xs leading-5 text-black/45">
                        You have{" "}
                        <span className="shell-balance font-semibold text-black">
                          {formatPrice(
                            shellBalancePaise,
                          )}
                        </span>{" "}
                        C-Shells available to use
                        on this order.
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={toggleShells}
                    disabled={
                      maxShellDiscountPaise <=
                      0
                    }
                    className={`shell-toggle relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/25 focus-visible:ring-offset-2 ${
                      useShells
                        ? "bg-black"
                        : "bg-black/15"
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                    aria-label="Use C-Shells"
                    aria-pressed={useShells}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.18)] transition-[left] duration-200 motion-reduce:transition-none ${
                        useShells
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>

                </div>


                {useShells && (
                  <div className="shell-amount-box mt-5 rounded-[15px] bg-[#f7f7f5] p-4 sm:p-5">

                    <div className="flex items-center justify-between gap-4">

                      <p className="shell-label text-xs font-medium text-black/50">
                        C-Shell discount
                      </p>

                      <p className="shell-discount text-sm font-semibold">
                        -
                        {formatPrice(
                          safeShellsToUsePaise,
                        )}
                      </p>

                    </div>

                    <div className="mt-4 flex items-center gap-2.5 sm:gap-3">

                      <div className="relative flex-1">

                        <img
                          src="/seashell.jpg"
                          alt=""
                          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 object-contain"
                        />

                        <input
                          type="number"
                          min="0"
                          max={
                            maxShellDiscountPaise /
                            100
                          }
                          step="1"
                          value={
                            safeShellsToUsePaise /
                            100
                          }
                          onChange={(
                            event,
                          ) =>
                            handleShellAmountChange(
                              event.target
                                .value,
                            )
                          }
                          className="shell-input h-11 w-full rounded-xl border border-black/[0.1] bg-white pl-10 pr-3 text-sm outline-none transition-colors duration-200 placeholder:text-black/25 focus:border-black focus:ring-1 focus:ring-black"
                          aria-label="C-Shell amount to use"
                        />

                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setShellsToUsePaise(
                            maxShellDiscountPaise,
                          );

                          setUseShells(
                            maxShellDiscountPaise >
                              0,
                          );
                        }}
                        className="shell-all-button h-11 shrink-0 rounded-xl border border-black/[0.1] px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-200 hover:border-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/25 sm:px-4"
                      >
                        Use all
                      </button>

                    </div>

                    <div className="mt-3 flex items-center justify-between gap-4">

                      <p className="shell-help text-[11px] leading-5 text-black/35">
                        Maximum available for this
                        order
                      </p>

                      <p className="shell-help-value text-[11px] font-medium text-black/45">
                        {formatPrice(
                          maxShellDiscountPaise,
                        )}
                      </p>

                    </div>

                  </div>
                )}

              </div>
            )}


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (
              <div
                role="alert"
                className="payment-error mt-6 flex items-start gap-3 rounded-[14px] border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700"
              >

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="mt-0.5 h-4 w-4 shrink-0"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />

                  <path
                    d="M12 8v4M12 16h.01"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>

                <p className="leading-5">
                  {error}
                </p>

              </div>
            )}


            {/* =================================================
                PAY
            ================================================= */}

            <button
              type="button"
              onClick={
                handlePayment
              }
              disabled={
                paying ||
                !orderSummary
              }
              className="payment-button group mt-7 inline-flex h-14 w-full items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_12px_32px_rgba(0,0,0,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:hover:shadow-none motion-reduce:transition-none"
            >

              <span>
                {paying
                  ? "Processing…"
                  : `Pay ${formatPrice(
                      finalTotal,
                    )}`}
              </span>

              {!paying && (
                <span
                  aria-hidden="true"
                  className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                >
                  →
                </span>
              )}

            </button>


            <div className="secure-payment mt-5 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.14em] text-black/30">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-3.5 w-3.5"
              >
                <path
                  d="M7 10V8a5 5 0 0 1 10 0v2M6 10h12v9H6v-9Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              Secure payment

            </div>

          </section>


          {/* =================================================
              ORDER SUMMARY
          ================================================= */}

          <aside className="h-fit lg:sticky lg:top-6">

            <div className="order-summary rounded-[22px] bg-white p-6 shadow-[0_8px_35px_rgba(0,0,0,0.035)] sm:p-8">

              <div className="flex items-start justify-between gap-5">

                <div>

                  <p className="summary-eyebrow text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                    Review
                  </p>

                  <h2 className="summary-title mt-2 text-xl font-semibold tracking-[-0.025em]">
                    Order summary
                  </h2>

                </div>

                {orderSummary?.orderNumber && (
                  <span className="summary-order-number pt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-black/30">
                    #{orderSummary.orderNumber}
                  </span>
                )}

              </div>


              <div className="mt-7 space-y-4 text-sm">

                {/* Subtotal */}

                <div className="flex justify-between gap-4">

                  <span className="summary-muted text-black/45">
                    Subtotal
                  </span>

                  <span className="summary-value font-medium">
                    {formatPrice(
                      subtotal,
                    )}
                  </span>

                </div>


                {/* Coupon */}

                {discountPaise > 0 && (
                  <div className="flex justify-between gap-4">

                    <span className="summary-muted min-w-0 text-black/45">
                      Discount
                      {couponCode
                        ? ` (${couponCode})`
                        : ""}
                    </span>

                    <span className="shrink-0 font-medium text-green-700">
                      -
                      {formatPrice(
                        discountPaise,
                      )}
                    </span>

                  </div>
                )}


                {/* GST */}

                <div className="flex justify-between gap-4">

                  <div>

                    <span className="summary-muted text-black/45">
                      GST
                    </span>

                    {orderSummary &&
                      orderSummary.gstRate >
                        0 && (
                        <span className="summary-gst-rate ml-1 text-[11px] text-black/30">
                          (
                          {
                            orderSummary.gstRate
                          }
                          %)
                        </span>
                      )}

                  </div>

                  <span className="summary-value shrink-0">
                    {taxPaise > 0
                      ? formatPrice(
                          taxPaise,
                        )
                      : "₹0"}
                  </span>

                </div>


                {/* GST included */}

                {orderSummary
                  ?.pricesIncludeGst && (
                  <p className="summary-note -mt-2 text-[10px] leading-5 text-black/35">
                    GST is already included in
                    the product prices.
                  </p>
                )}


                {/* Shipping */}

                <div className="flex justify-between gap-4">

                  <span className="summary-muted text-black/45">
                    Standard delivery
                  </span>

                  <span className="summary-value shrink-0">
                    {shippingPaise > 0
                      ? formatPrice(
                          shippingPaise,
                        )
                      : "Free"}
                  </span>

                </div>


                {/* C-Shell */}

                {requestedShellDiscountPaise >
                  0 && (
                  <div className="flex justify-between gap-4">

                    <span className="summary-muted text-black/45">
                      C-Shells
                    </span>

                    <span className="shrink-0 font-medium text-green-700">
                      -
                      {formatPrice(
                        requestedShellDiscountPaise,
                      )}
                    </span>

                  </div>
                )}


                {/* Final total */}

                <div className="summary-total mt-2 border-t border-black/[0.09] pt-5">

                  <div className="flex items-end justify-between gap-5">

                    <div>

                      <p className="summary-total-label text-sm font-semibold">
                        Total
                      </p>

                      <p className="summary-inr mt-1 text-[10px] uppercase tracking-[0.12em] text-black/30">
                        INR
                      </p>

                    </div>

                    <span className="summary-total-value text-2xl font-semibold tracking-[-0.035em]">
                      {formatPrice(
                        finalTotal,
                      )}
                    </span>

                  </div>

                </div>

              </div>


              {/* =================================================
                  TRUST NOTE
              ================================================= */}

              <div className="summary-trust mt-7 border-t border-black/[0.08] pt-5">

                <div className="flex items-start gap-3">

                  <div className="summary-trust-icon mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.045]">

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-3.5 w-3.5"
                    >
                      <path
                        d="M7 10V8a5 5 0 0 1 10 0v2M6 10h12v9H6v-9Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                  </div>

                  <p className="summary-trust-text text-[11px] leading-5 text-black/40">
                    Your payment is securely processed
                    through Razorpay. Coastal Kits never
                    stores your card details.
                  </p>

                </div>

              </div>

            </div>


            <p className="payment-footer-note mt-5 px-2 text-center text-[10px] uppercase tracking-[0.14em] text-black/25">
              Where every thread has a story.
            </p>

          </aside>

        </div>
      </div>

      <PaymentOceanStyles />

    </main>
  );
}


/*
 * ===========================================================
 * OCEAN MODE
 * ===========================================================
 *
 * IMPORTANT:
 *
 * The heading/header area stays TRANSPARENT.
 *
 * We do not put a dark rectangular background behind:
 *
 * "Complete your order."
 *
 * The entire page sits directly on the ocean background.
 * ===========================================================
 */

function PaymentOceanStyles() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          /*
           * =================================================
           * MAIN PAGE
           * =================================================
           */

          .ocean-mode .payment-page {
            background:
              linear-gradient(
                180deg,
                #031a21 0%,
                #062832 48%,
                #031a21 100%
              ) !important;

            color: #ecfeff !important;
          }


          /*
           * =================================================
           * HEADER
           *
           * Completely transparent.
           * =================================================
           */

          .ocean-mode .payment-header {
            background: transparent !important;
            border-color:
              rgba(103, 232, 249, 0.10) !important;
            box-shadow: none !important;
          }

          .ocean-mode .payment-nav {
            color:
              rgba(165, 243, 252, 0.36) !important;
          }

          .ocean-mode .payment-nav a:hover {
            color:
              #a5f3fc !important;
          }

          .ocean-mode .payment-nav-current {
            color:
              rgba(207, 250, 254, 0.70) !important;
          }

          .ocean-mode .payment-line {
            background:
              rgba(34, 211, 238, 0.65) !important;

            box-shadow:
              0 0 12px
              rgba(34, 211, 238, 0.35);
          }

          .ocean-mode .payment-eyebrow {
            color:
              rgba(103, 232, 249, 0.52) !important;
          }

          .ocean-mode .payment-heading {
            background: transparent !important;
            color:
              #effcff !important;

            box-shadow: none !important;
          }

          .ocean-mode .payment-description {
            color:
              rgba(220, 247, 250, 0.44) !important;
          }


          /*
           * =================================================
           * PAYMENT CARD
           * =================================================
           */

          .ocean-mode .payment-card {
            background:
              linear-gradient(
                145deg,
                rgba(7, 44, 53, 0.98),
                rgba(4, 31, 39, 0.98)
              ) !important;

            border:
              1px solid
              rgba(103, 232, 249, 0.10) !important;

            box-shadow:
              0 20px 55px
              rgba(0, 0, 0, 0.20) !important;
          }

          .ocean-mode .payment-card-eyebrow {
            color:
              rgba(103, 232, 249, 0.45) !important;
          }

          .ocean-mode .payment-card-title {
            color:
              #effcff !important;
          }

          .ocean-mode .payment-card-description {
            color:
              rgba(220, 247, 250, 0.42) !important;
          }

          .ocean-mode .payment-lock-icon {
            background:
              rgba(103, 232, 249, 0.07) !important;

            color:
              rgba(165, 243, 252, 0.60) !important;
          }


          /*
           * =================================================
           * ONLINE PAYMENT METHOD
           * =================================================
           */

          .ocean-mode .payment-method {
            background:
              rgba(6, 42, 51, 0.70) !important;

            border-color:
              rgba(103, 232, 249, 0.30) !important;
          }

          .ocean-mode .payment-method-icon {
            background:
              linear-gradient(
                135deg,
                #087083,
                #075968
              ) !important;

            color:
              #ecfeff !important;

            box-shadow:
              0 0 18px
              rgba(34, 211, 238, 0.10);
          }

          .ocean-mode .payment-method-title {
            color:
              #effcff !important;
          }

          .ocean-mode .payment-method-description {
            color:
              rgba(220, 247, 250, 0.42) !important;
          }

          .ocean-mode .payment-radio {
            border-color:
              #67e8f9 !important;
          }

          .ocean-mode .payment-radio-dot {
            background:
              #22d3ee !important;

            box-shadow:
              0 0 10px
              rgba(34, 211, 238, 0.50);
          }


          /*
           * =================================================
           * C-SHELL CARD
           * =================================================
           */

          .ocean-mode .shell-card {
            background:
              rgba(5, 36, 44, 0.90) !important;

            border-color:
              rgba(103, 232, 249, 0.11) !important;
          }

          .ocean-mode .shell-icon {
            background:
              rgba(103, 232, 249, 0.07) !important;

            box-shadow:
              inset 0 0 0 1px
              rgba(103, 232, 249, 0.07);
          }

          .ocean-mode .shell-title {
            color:
              #effcff !important;
          }

          .ocean-mode .shell-description {
            color:
              rgba(220, 247, 250, 0.43) !important;
          }

          .ocean-mode .shell-balance {
            color:
              #a5f3fc !important;
          }


          /*
           * =================================================
           * C-SHELL TOGGLE
           * =================================================
           */

          .ocean-mode .shell-toggle {
            background:
              rgba(103, 232, 249, 0.14) !important;
          }

          .ocean-mode .shell-toggle[aria-pressed="true"] {
            background:
              #087083 !important;

            box-shadow:
              0 0 16px
              rgba(34, 211, 238, 0.15);
          }


          /*
           * =================================================
           * C-SHELL AMOUNT
           * =================================================
           */

          .ocean-mode .shell-amount-box {
            background:
              rgba(3, 26, 33, 0.72) !important;
          }

          .ocean-mode .shell-label {
            color:
              rgba(207, 250, 254, 0.48) !important;
          }

          .ocean-mode .shell-discount {
            color:
              #a5f3fc !important;
          }

          .ocean-mode .shell-input {
            background:
              rgba(7, 47, 56, 0.90) !important;

            border-color:
              rgba(103, 232, 249, 0.13) !important;

            color:
              #effcff !important;
          }

          .ocean-mode .shell-input:focus {
            border-color:
              rgba(103, 232, 249, 0.55) !important;

            box-shadow:
              0 0 0 1px
              rgba(34, 211, 238, 0.18) !important;
          }

          .ocean-mode .shell-all-button {
            color:
              rgba(207, 250, 254, 0.55) !important;

            border-color:
              rgba(103, 232, 249, 0.13) !important;
          }

          .ocean-mode .shell-all-button:hover {
            color:
              #a5f3fc !important;

            border-color:
              rgba(103, 232, 249, 0.40) !important;
          }

          .ocean-mode .shell-help {
            color:
              rgba(220, 247, 250, 0.30) !important;
          }

          .ocean-mode .shell-help-value {
            color:
              rgba(165, 243, 252, 0.48) !important;
          }


          /*
           * =================================================
           * ERROR
           * =================================================
           */

          .ocean-mode .payment-error {
            background:
              rgba(127, 29, 29, 0.18) !important;

            border-color:
              rgba(248, 113, 113, 0.25) !important;

            color:
              #fecaca !important;
          }


          /*
           * =================================================
           * PAY BUTTON
           * =================================================
           */

          .ocean-mode .payment-button,
          .ocean-mode .payment-primary-button {
            background:
              linear-gradient(
                135deg,
                #087083,
                #075968
              ) !important;

            color:
              #ecfeff !important;

            box-shadow:
              0 12px 32px
              rgba(0, 0, 0, 0.22),
              0 0 22px
              rgba(34, 211, 238, 0.06) !important;
          }

          .ocean-mode .payment-button:hover,
          .ocean-mode .payment-primary-button:hover {
            background:
              linear-gradient(
                135deg,
                #0a8195,
                #086778
              ) !important;

            box-shadow:
              0 16px 36px
              rgba(0, 0, 0, 0.28),
              0 0 28px
              rgba(34, 211, 238, 0.12) !important;
          }


          /*
           * =================================================
           * SECURE PAYMENT
           * =================================================
           */

          .ocean-mode .secure-payment {
            color:
              rgba(165, 243, 252, 0.32) !important;
          }


          /*
           * =================================================
           * ORDER SUMMARY
           * =================================================
           */

          .ocean-mode .order-summary {
            background:
              linear-gradient(
                145deg,
                rgba(7, 44, 53, 0.98),
                rgba(4, 31, 39, 0.98)
              ) !important;

            border:
              1px solid
              rgba(103, 232, 249, 0.10) !important;

            box-shadow:
              0 20px 55px
              rgba(0, 0, 0, 0.20) !important;
          }

          .ocean-mode .summary-eyebrow {
            color:
              rgba(103, 232, 249, 0.46) !important;
          }

          .ocean-mode .summary-title {
            color:
              #effcff !important;
          }

          .ocean-mode .summary-order-number {
            color:
              rgba(103, 232, 249, 0.34) !important;
          }

          .ocean-mode .summary-muted {
            color:
              rgba(220, 247, 250, 0.44) !important;
          }

          .ocean-mode .summary-value {
            color:
              #effcff !important;
          }

          .ocean-mode .summary-gst-rate {
            color:
              rgba(165, 243, 252, 0.30) !important;
          }

          .ocean-mode .summary-note {
            color:
              rgba(220, 247, 250, 0.30) !important;
          }


          /*
           * Green discounts remain visible but
           * become ocean-friendly.
           */

          .ocean-mode .summary-value.text-green-700 {
            color:
              #86efac !important;
          }


          /*
           * =================================================
           * TOTAL
           * =================================================
           */

          .ocean-mode .summary-total {
            border-color:
              rgba(103, 232, 249, 0.11) !important;
          }

          .ocean-mode .summary-total-label {
            color:
              #effcff !important;
          }

          .ocean-mode .summary-inr {
            color:
              rgba(165, 243, 252, 0.30) !important;
          }

          .ocean-mode .summary-total-value {
            color:
              #a5f3fc !important;

            text-shadow:
              0 0 18px
              rgba(34, 211, 238, 0.12);
          }


          /*
           * =================================================
           * TRUST NOTE
           * =================================================
           */

          .ocean-mode .summary-trust {
            border-color:
              rgba(103, 232, 249, 0.08) !important;
          }

          .ocean-mode .summary-trust-icon {
            background:
              rgba(103, 232, 249, 0.07) !important;

            color:
              rgba(165, 243, 252, 0.60) !important;
          }

          .ocean-mode .summary-trust-text {
            color:
              rgba(220, 247, 250, 0.35) !important;
          }

          .ocean-mode .payment-footer-note {
            color:
              rgba(103, 232, 249, 0.25) !important;
          }


          /*
           * =================================================
           * LOADING
           * =================================================
           */

          .ocean-mode .payment-skeleton {
            background:
              rgba(103, 232, 249, 0.07) !important;
          }

          .ocean-mode .payment-loading-card {
            background:
              linear-gradient(
                145deg,
                #082f39,
                #05252d
              ) !important;
          }


          /*
           * =================================================
           * FOCUS RINGS
           * =================================================
           */

          .ocean-mode .payment-page
            a:focus-visible,
          .ocean-mode .payment-page
            button:focus-visible,
          .ocean-mode .payment-page
            input:focus-visible {
            outline-color:
              rgba(103, 232, 249, 0.70) !important;
          }


          /*
           * =================================================
           * MOBILE
           * =================================================
           */

          @media (max-width: 1023px) {
            .ocean-mode .payment-card,
            .ocean-mode .order-summary {
              box-shadow:
                0 18px 45px
                rgba(0, 0, 0, 0.17) !important;
            }
          }


          /*
           * =================================================
           * REDUCED MOTION
           * =================================================
           */

          @media (prefers-reduced-motion: reduce) {
            .ocean-mode .payment-page *,
            .ocean-mode .payment-page *::before,
            .ocean-mode .payment-page *::after {
              transition-duration: 0.01ms !important;
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
            }
          }
        `,
      }}
    />
  );
}


/*
 * =========================================================
 * PAGE WRAPPER
 * =========================================================
 */

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <main className="payment-page min-h-screen bg-[#f7f7f5] text-black">

          <div className="flex min-h-screen items-center justify-center">

            <p className="payment-loading-text text-sm text-black/40">
              Loading payment...
            </p>

          </div>

          <PaymentOceanStyles />

        </main>
      }
    >
      <PaymentPageContent />
    </Suspense>
  );
}