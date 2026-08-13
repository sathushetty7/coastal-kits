"use client";

import { useActionState } from "react";

export type ProbabilityFormState = {
  success: boolean;
  message: string;
};

type ProbabilityAction = (
  prevState: ProbabilityFormState,
  formData: FormData,
) => Promise<ProbabilityFormState>;

type Props = {
  action: ProbabilityAction;

  range0To10: number;
  range10To20: number;
  range20To40: number;
  range40To60: number;
  range60To100: number;
};

const initialState: ProbabilityFormState = {
  success: false,
  message: "",
};

export default function ProbabilitySettingsForm({
  action,
  range0To10,
  range10To20,
  range20To40,
  range40To60,
  range60To100,
}: Props) {
  const [state, formAction, pending] = useActionState(
    action,
    initialState,
  );

  const total =
    range0To10 +
    range10To20 +
    range20To40 +
    range40To60 +
    range60To100;

  /*
   * IMPORTANT:
   *
   * We calculate the total from the CURRENT INPUTS
   * before submitting.
   */

  function validateBeforeSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    const form = event.currentTarget;

    const values = [
      Number(
        (
          form.elements.namedItem(
            "range_0_10",
          ) as HTMLInputElement
        )?.value ?? 0,
      ),

      Number(
        (
          form.elements.namedItem(
            "range_10_20",
          ) as HTMLInputElement
        )?.value ?? 0,
      ),

      Number(
        (
          form.elements.namedItem(
            "range_20_40",
          ) as HTMLInputElement
        )?.value ?? 0,
      ),

      Number(
        (
          form.elements.namedItem(
            "range_40_60",
          ) as HTMLInputElement
        )?.value ?? 0,
      ),

      Number(
        (
          form.elements.namedItem(
            "range_60_100",
          ) as HTMLInputElement
        )?.value ?? 0,
      ),
    ];

    const currentTotal = values.reduce(
      (sum, value) => sum + value,
      0,
    );

    if (currentTotal !== 100) {
      event.preventDefault();

      window.alert(
        `Invalid probabilities\n\nThe total probability must be exactly 100%.\n\nCurrent total: ${currentTotal}%\n\nPlease adjust the values before saving.`,
      );

      return;
    }

    for (const value of values) {
      if (
        !Number.isInteger(value) ||
        value < 0 ||
        value > 100
      ) {
        event.preventDefault();

        window.alert(
          "Each probability must be a whole number between 0 and 100.",
        );

        return;
      }
    }
  }

  return (
    <form
      action={formAction}
      onSubmit={validateBeforeSubmit}
      className="mt-8"
    >
      {/* FORM HEADER */}

      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/30">
            Reward Allocation
          </p>

          <p className="mt-1.5 text-xs leading-5 text-black/40">
            Set the probability for each reward band.
          </p>
        </div>

        <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-black/25 sm:block">
          0–100%
        </span>
      </div>

      {/* PROBABILITY ROWS */}

      <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#fafaf8]">
        <ProbabilityRow
          label="0–10 C-Shells"
          name="range_0_10"
          value={range0To10}
        />

        <ProbabilityRow
          label="10–20 C-Shells"
          name="range_10_20"
          value={range10To20}
        />

        <ProbabilityRow
          label="20–40 C-Shells"
          name="range_20_40"
          value={range20To40}
        />

        <ProbabilityRow
          label="40–60 C-Shells"
          name="range_40_60"
          value={range40To60}
        />

        <ProbabilityRow
          label="60–100 C-Shells"
          name="range_60_100"
          value={range60To100}
        />
      </div>

      {/* TOTAL */}

      <div
        className={`mt-6 overflow-hidden rounded-2xl transition-colors duration-200 ${
          total === 100
            ? "bg-[#111111] text-white"
            : "border border-red-200 bg-red-50 text-red-700"
        }`}
      >
        <div className="flex items-center justify-between gap-5 px-5 py-4 sm:px-6">
          <div>
            <p
              className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${
                total === 100
                  ? "text-white/35"
                  : "text-red-600/55"
              }`}
            >
              Configuration Total
            </p>

            <p className="mt-1 text-sm font-medium">
              {total === 100
                ? "Ready to save"
                : "Adjustment required"}
            </p>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-semibold tracking-[-0.04em]">
              {total}
            </span>

            <span
              className={`text-sm ${
                total === 100
                  ? "text-white/40"
                  : "text-red-500/60"
              }`}
            >
              %
            </span>
          </div>
        </div>

        <div
          className={`h-1 ${
            total === 100
              ? "bg-white/[0.08]"
              : "bg-red-100"
          }`}
        >
          <div
            className={`h-full transition-all duration-500 ${
              total === 100
                ? "bg-white"
                : "bg-red-500"
            }`}
            style={{
              width: `${Math.min(Math.max(total, 0), 100)}%`,
            }}
          />
        </div>
      </div>

      {/* SERVER MESSAGE */}

      {state.message && (
        <div
          role={state.success ? "status" : "alert"}
          className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-4 sm:px-5 ${
            state.success
              ? "border-black/[0.08] bg-[#f5f5f2] text-black"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <span
            aria-hidden="true"
            className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
              state.success
                ? "bg-black text-white"
                : "bg-red-100 text-red-700"
            }`}
          >
            {state.success ? "✓" : "!"}
          </span>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-45">
              {state.success
                ? "Saved successfully"
                : "Unable to save"}
            </p>

            <p className="mt-1 text-sm font-medium leading-5">
              {state.message}
            </p>
          </div>
        </div>
      )}

      {/* SAVE */}

      <button
        type="submit"
        disabled={pending}
        className="group relative mt-6 flex h-14 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#111111] px-6 text-sm font-semibold text-white shadow-[0_12px_30px_-18px_rgba(0,0,0,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-black hover:shadow-[0_16px_35px_-18px_rgba(0,0,0,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none"
      >
        <span className="relative z-10 flex items-center gap-2">
          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white motion-reduce:animate-none"
              />

              <span>Saving settings...</span>
            </>
          ) : (
            <>
              <span>Save Probability Settings</span>

              <span
                aria-hidden="true"
                className="text-white/45 transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </>
          )}
        </span>
      </button>

      <p className="mt-3 text-center text-[10px] leading-5 text-black/25">
        The five reward ranges must always total exactly 100%.
      </p>

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          form > div {
            animation: probabilityFadeUp 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }

          form > div:nth-of-type(2) {
            animation-delay: 40ms;
          }

          form > div:nth-of-type(3) {
            animation-delay: 80ms;
          }

          form > div:nth-of-type(4) {
            animation-delay: 120ms;
          }
        }

        @keyframes probabilityFadeUp {
          from {
            opacity: 0;
            transform: translateY(6px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </form>
  );
}

function ProbabilityRow({
  label,
  name,
  value,
}: {
  label: string;
  name: string;
  value: number;
}) {
  return (
    <div className="group flex flex-col gap-4 border-b border-black/[0.07] px-5 py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-6">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <p className="text-sm font-semibold tracking-[-0.01em] text-black/80">
            {label}
          </p>

          <span className="hidden h-1 w-1 shrink-0 rounded-full bg-black/15 sm:block" />

          <span className="hidden text-[10px] font-medium uppercase tracking-[0.14em] text-black/25 sm:block">
            Probability
          </span>
        </div>

        <p className="mt-1 text-xs leading-5 text-black/35">
          Probability of this reward range
        </p>

        <div className="mt-3 h-1 max-w-[340px] overflow-hidden rounded-full bg-black/[0.05]">
          <div
            className="h-full rounded-full bg-black/70 transition-all duration-500"
            style={{
              width: `${Math.min(Math.max(value, 0), 100)}%`,
            }}
          />
        </div>
      </div>

      <div className="relative w-full shrink-0 sm:w-[116px]">
        <label htmlFor={name} className="sr-only">
          Probability for {label}
        </label>

        <input
          id={name}
          name={name}
          type="number"
          min={0}
          max={100}
          step={1}
          defaultValue={value}
          required
          aria-label={`Probability for ${label}`}
          className="h-12 w-full appearance-none rounded-xl border border-black/[0.10] bg-white px-4 pr-10 text-right text-sm font-semibold tracking-[-0.01em] text-black outline-none transition-all duration-200 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.05] focus-visible:outline-none"
        />

        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-black/30">
          %
        </span>
      </div>
    </div>
  );
}