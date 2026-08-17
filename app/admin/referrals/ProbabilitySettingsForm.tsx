"use client";

import { useActionState, useEffect, useState } from "react";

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

  /*
   * =========================================================
   * LIVE INPUT VALUES
   * =========================================================
   */

  const [values, setValues] = useState({
    range_0_10: range0To10,
    range_10_20: range10To20,
    range_20_40: range20To40,
    range_40_60: range40To60,
    range_60_100: range60To100,
  });

  /*
   * Keep server-provided values synchronized after save /
   * page refresh.
   */

  useEffect(() => {
    setValues({
      range_0_10: range0To10,
      range_10_20: range10To20,
      range_20_40: range20To40,
      range_40_60: range40To60,
      range_60_100: range60To100,
    });
  }, [
    range0To10,
    range10To20,
    range20To40,
    range40To60,
    range60To100,
  ]);

  /*
   * =========================================================
   * LIVE TOTAL
   * =========================================================
   */

  const total =
    Number(values.range_0_10) +
    Number(values.range_10_20) +
    Number(values.range_20_40) +
    Number(values.range_40_60) +
    Number(values.range_60_100);

  /*
   * =========================================================
   * INPUT CHANGE
   * =========================================================
   */

  function handleValueChange(
    name: keyof typeof values,
    value: string,
  ) {
    const parsed =
      value === ""
        ? 0
        : Number(value);

    setValues((current) => ({
      ...current,
      [name]: Number.isFinite(parsed)
        ? parsed
        : 0,
    }));
  }

  /*
   * =========================================================
   * CLIENT VALIDATION
   * =========================================================
   */

  function validateBeforeSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    const form = event.currentTarget;

    const fieldNames = [
      "range_0_10",
      "range_10_20",
      "range_20_40",
      "range_40_60",
      "range_60_100",
    ] as const;

    const currentValues = fieldNames.map(
      (fieldName) =>
        Number(
          (
            form.elements.namedItem(
              fieldName,
            ) as HTMLInputElement
          )?.value ?? 0,
        ),
    );

    /*
     * -------------------------------------------------------
     * Validate individual values FIRST
     * -------------------------------------------------------
     */

    for (const value of currentValues) {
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

    /*
     * -------------------------------------------------------
     * Validate total
     * -------------------------------------------------------
     */

    const currentTotal =
      currentValues.reduce(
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
  }

  /*
   * =========================================================
   * RENDER
   * =========================================================
   */

  return (
    <form
      action={formAction}
      onSubmit={validateBeforeSubmit}
      className="
        mt-8
        !bg-transparent
      "
    >

      {/* =====================================================
          FORM HEADER
      ====================================================== */}

      <div
        className="
          mb-5
          flex
          items-end
          justify-between
          gap-4
          !bg-transparent
        "
      >

        <div className="!bg-transparent">

          <p
            className="
              !bg-transparent
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.22em]
              text-black/30

              [.ocean-mode_&]:text-cyan-300/55
            "
          >
            Reward Allocation
          </p>


          <p
            className="
              mt-1.5
              !bg-transparent
              text-xs
              leading-5
              text-black/40

              [.ocean-mode_&]:text-white/40
            "
          >
            Set the probability for each reward band.
          </p>

        </div>


        <span
          className="
            hidden
            !bg-transparent
            text-[10px]
            font-semibold
            uppercase
            tracking-[0.18em]
            text-black/25
            sm:block

            [.ocean-mode_&]:text-cyan-300/35
          "
        >
          0–100%
        </span>

      </div>


      {/* =====================================================
          PROBABILITY ROWS
      ====================================================== */}

      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-black/[0.07]
          bg-[#fafaf8]

          [.ocean-mode_&]:border-cyan-300/[0.10]
          [.ocean-mode_&]:bg-[#051f29]
        "
      >

        <ProbabilityRow
          label="0–10 C-Shells"
          name="range_0_10"
          value={values.range_0_10}
          onChange={handleValueChange}
        />


        <ProbabilityRow
          label="10–20 C-Shells"
          name="range_10_20"
          value={values.range_10_20}
          onChange={handleValueChange}
        />


        <ProbabilityRow
          label="20–40 C-Shells"
          name="range_20_40"
          value={values.range_20_40}
          onChange={handleValueChange}
        />


        <ProbabilityRow
          label="40–60 C-Shells"
          name="range_40_60"
          value={values.range_40_60}
          onChange={handleValueChange}
        />


        <ProbabilityRow
          label="60–100 C-Shells"
          name="range_60_100"
          value={values.range_60_100}
          onChange={handleValueChange}
        />

      </div>


      {/* =====================================================
          TOTAL
      ====================================================== */}

      <div
        className={`
          mt-6
          overflow-hidden
          rounded-2xl
          transition-colors
          duration-200

          ${
            total === 100
              ? `
                bg-[#111111]
                text-white

                [.ocean-mode_&]:border
                [.ocean-mode_&]:border-cyan-300/[0.10]
                [.ocean-mode_&]:bg-[#041f28]
              `
              : `
                border
                border-red-200
                bg-red-50
                text-red-700

                [.ocean-mode_&]:border-red-300/20
                [.ocean-mode_&]:bg-red-950/30
                [.ocean-mode_&]:text-red-200
              `
          }
        `}
      >

        <div
          className="
            flex
            items-center
            justify-between
            gap-5
            px-5
            py-4
            sm:px-6
          "
        >

          <div className="!bg-transparent">

            <p
              className={`
                !bg-transparent
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.2em]

                ${
                  total === 100
                    ? "text-white/35 [.ocean-mode_&]:text-cyan-300/50"
                    : "text-red-600/55 [.ocean-mode_&]:text-red-300/60"
                }
              `}
            >
              Configuration Total
            </p>


            <p className="mt-1 !bg-transparent text-sm font-medium">
              {total === 100
                ? "Ready to save"
                : "Adjustment required"}
            </p>

          </div>


          <div className="flex items-baseline gap-1 !bg-transparent">

            <span className="!bg-transparent text-2xl font-semibold tracking-[-0.04em]">
              {total}
            </span>


            <span
              className={`
                !bg-transparent
                text-sm

                ${
                  total === 100
                    ? "text-white/40 [.ocean-mode_&]:text-cyan-200/45"
                    : "text-red-500/60 [.ocean-mode_&]:text-red-300/60"
                }
              `}
            >
              %
            </span>

          </div>

        </div>


        <div
          className={`
            h-1

            ${
              total === 100
                ? `
                  bg-white/[0.08]

                  [.ocean-mode_&]:bg-cyan-300/[0.08]
                `
                : `
                  bg-red-100

                  [.ocean-mode_&]:bg-red-300/[0.08]
                `
            }
          `}
        >

          <div
            className={`
              h-full
              transition-all
              duration-500

              ${
                total === 100
                  ? `
                    bg-white

                    [.ocean-mode_&]:bg-cyan-300
                  `
                  : "bg-red-500"
              }
            `}
            style={{
              width: `${Math.min(
                Math.max(total, 0),
                100,
              )}%`,
            }}
          />

        </div>

      </div>


      {/* =====================================================
          SERVER MESSAGE
      ====================================================== */}

      {state.message && (
        <div
          role={
            state.success
              ? "status"
              : "alert"
          }
          className={`
            mt-5
            flex
            items-start
            gap-3
            rounded-2xl
            border
            px-4
            py-4
            sm:px-5

            ${
              state.success
                ? `
                  border-black/[0.08]
                  bg-[#f5f5f2]
                  text-black

                  [.ocean-mode_&]:border-cyan-300/[0.10]
                  [.ocean-mode_&]:bg-[#051f29]
                  [.ocean-mode_&]:text-white
                `
                : `
                  border-red-200
                  bg-red-50
                  text-red-800

                  [.ocean-mode_&]:border-red-300/20
                  [.ocean-mode_&]:bg-red-950/30
                  [.ocean-mode_&]:text-red-200
                `
            }
          `}
        >

          <span
            aria-hidden="true"
            className={`
              mt-1
              flex
              h-5
              w-5
              shrink-0
              items-center
              justify-center
              rounded-full
              text-[10px]
              font-bold

              ${
                state.success
                  ? `
                    bg-black
                    text-white

                    [.ocean-mode_&]:bg-cyan-300
                    [.ocean-mode_&]:text-[#041f28]
                  `
                  : `
                    bg-red-100
                    text-red-700

                    [.ocean-mode_&]:bg-red-300/15
                    [.ocean-mode_&]:text-red-200
                  `
              }
            `}
          >
            {state.success
              ? "✓"
              : "!"}
          </span>


          <div className="!bg-transparent">

            <p
              className={`
                !bg-transparent
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.18em]

                ${
                  state.success
                    ? "text-black/45 [.ocean-mode_&]:text-cyan-300/55"
                    : "text-red-600/60 [.ocean-mode_&]:text-red-300/60"
                }
              `}
            >
              {state.success
                ? "Saved successfully"
                : "Unable to save"}
            </p>


            <p className="mt-1 !bg-transparent text-sm font-medium leading-5">
              {state.message}
            </p>

          </div>

        </div>
      )}


      {/* =====================================================
          SAVE BUTTON
      ====================================================== */}

      <button
        type="submit"
        disabled={pending}
        className="
          group
          relative
          mt-6
          flex
          h-14
          w-full
          items-center
          justify-center
          overflow-hidden
          rounded-2xl
          bg-[#111111]
          px-6
          text-sm
          font-semibold
          text-white
          shadow-[0_12px_30px_-18px_rgba(0,0,0,0.65)]
          transition-all
          duration-200
          hover:-translate-y-0.5
          hover:bg-black
          hover:shadow-[0_16px_35px_-18px_rgba(0,0,0,0.75)]
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-black
          focus-visible:ring-offset-2
          disabled:cursor-not-allowed
          disabled:translate-y-0
          disabled:opacity-50
          disabled:shadow-none

          [.ocean-mode_&]:border
          [.ocean-mode_&]:border-cyan-300/[0.12]
          [.ocean-mode_&]:bg-[#087083]
          [.ocean-mode_&]:text-white
          [.ocean-mode_&]:shadow-[0_12px_35px_-18px_rgba(0,220,255,0.45)]
          [.ocean-mode_&]:hover:bg-[#0a8095]
          [.ocean-mode_&]:hover:shadow-[0_16px_40px_-18px_rgba(0,220,255,0.55)]
          [.ocean-mode_&]:focus-visible:ring-cyan-300
        "
      >

        <span
          className="
            relative
            z-10
            flex
            items-center
            gap-2
            !bg-transparent
          "
        >

          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="
                  h-4
                  w-4
                  animate-spin
                  rounded-full
                  border-2
                  border-white/25
                  border-t-white
                  motion-reduce:animate-none
                "
              />

              <span className="!bg-transparent">
                Saving settings...
              </span>
            </>
          ) : (
            <>
              <span className="!bg-transparent">
                Save Probability Settings
              </span>

              <span
                aria-hidden="true"
                className="
                  !bg-transparent
                  text-white/45
                  transition-transform
                  duration-200
                  group-hover:translate-x-0.5

                  [.ocean-mode_&]:text-cyan-100/65
                "
              >
                →
              </span>
            </>
          )}

        </span>

      </button>


      {/* =====================================================
          FOOTNOTE
      ====================================================== */}

      <p
        className="
          mt-3
          !bg-transparent
          text-center
          text-[10px]
          leading-5
          text-black/25

          [.ocean-mode_&]:text-white/25
        "
      >
        The five reward ranges must always total exactly 100%.
      </p>


      {/* =====================================================
          ANIMATION
      ====================================================== */}

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          form > div {
            animation: probabilityFadeUp 420ms
              cubic-bezier(0.22, 1, 0.36, 1)
              both;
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


/*
 * =========================================================
 * PROBABILITY ROW
 * =========================================================
 */

function ProbabilityRow({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: keyof {
    range_0_10: number;
    range_10_20: number;
    range_20_40: number;
    range_40_60: number;
    range_60_100: number;
  };
  value: number;
  onChange: (
    name: keyof {
      range_0_10: number;
      range_10_20: number;
      range_20_40: number;
      range_40_60: number;
      range_60_100: number;
    },
    value: string,
  ) => void;
}) {
  return (
    <div
      className="
        group
        flex
        flex-col
        gap-4
        border-b
        border-black/[0.07]
        px-5
        py-5
        last:border-b-0
        sm:flex-row
        sm:items-center
        sm:justify-between
        sm:gap-8
        sm:px-6

        [.ocean-mode_&]:border-cyan-300/[0.08]
        [.ocean-mode_&]:hover:bg-cyan-300/[0.025]
      "
    >

      <div className="min-w-0 flex-1 !bg-transparent">

        <div className="flex items-center gap-3 !bg-transparent">

          <p
            className="
              !bg-transparent
              text-sm
              font-semibold
              tracking-[-0.01em]
              text-black/80

              [.ocean-mode_&]:text-white/80
            "
          >
            {label}
          </p>


          <span
            className="
              hidden
              h-1
              w-1
              shrink-0
              rounded-full
              bg-black/15
              sm:block

              [.ocean-mode_&]:bg-cyan-300/35
            "
          />


          <span
            className="
              hidden
              !bg-transparent
              text-[10px]
              font-medium
              uppercase
              tracking-[0.14em]
              text-black/25
              sm:block

              [.ocean-mode_&]:text-cyan-300/35
            "
          >
            Probability
          </span>

        </div>


        <p
          className="
            mt-1
            !bg-transparent
            text-xs
            leading-5
            text-black/35

            [.ocean-mode_&]:text-white/35
          "
        >
          Probability of this reward range
        </p>


        <div
          className="
            mt-3
            h-1
            max-w-[340px]
            overflow-hidden
            rounded-full
            bg-black/[0.05]

            [.ocean-mode_&]:bg-white/[0.08]
          "
        >

          <div
            className="
              h-full
              rounded-full
              bg-black/70
              transition-all
              duration-500

              [.ocean-mode_&]:bg-cyan-300
            "
            style={{
              width: `${Math.min(
                Math.max(value, 0),
                100,
              )}%`,
            }}
          />

        </div>

      </div>


      <div
        className="
          relative
          w-full
          shrink-0
          sm:w-[116px]
        "
      >

        <label
          htmlFor={name}
          className="sr-only"
        >
          Probability for {label}
        </label>


        <input
          id={name}
          name={name}
          type="number"
          min={0}
          max={100}
          step={1}
          value={value}
          required
          aria-label={`Probability for ${label}`}
          onChange={(event) =>
            onChange(
              name,
              event.target.value,
            )
          }
          className="
            h-12
            w-full
            appearance-none
            rounded-xl
            border
            border-black/[0.10]
            bg-white
            px-4
            pr-10
            text-right
            text-sm
            font-semibold
            tracking-[-0.01em]
            text-black
            outline-none
            transition-all
            duration-200
            placeholder:text-black/20
            hover:border-black/20
            focus:border-black
            focus:bg-white
            focus:ring-4
            focus:ring-black/[0.05]
            focus-visible:outline-none

            [.ocean-mode_&]:border-cyan-300/[0.12]
            [.ocean-mode_&]:bg-[#082f3a]
            [.ocean-mode_&]:text-white
            [.ocean-mode_&]:caret-cyan-300
            [.ocean-mode_&]:hover:border-cyan-300/25
            [.ocean-mode_&]:focus:border-cyan-300/50
            [.ocean-mode_&]:focus:bg-[#083640]
            [.ocean-mode_&]:focus:ring-cyan-300/[0.10]
          "
        />


        <span
          className="
            pointer-events-none
            absolute
            right-4
            top-1/2
            -translate-y-1/2
            !bg-transparent
            text-sm
            font-medium
            text-black/30

            [.ocean-mode_&]:text-cyan-200/45
          "
        >
          %
        </span>

      </div>

    </div>
  );
}