"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { State } from "@/lib/actions";
import type { MeetingFormValues } from "@/lib/meeting-form";

const inputClass =
  "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const MEETING_TYPE_OPTIONS = [
  { value: "regular", label: "Regular" },
  { value: "testimony", label: "Fast and testimony" },
  { value: "special", label: "Special" },
  { value: "stake", label: "Stake (non-sacrament)" },
  { value: "general", label: "General (non-sacrament)" },
];

interface FieldProps {
  name: string;
  label: string;
  type?: "text" | "date" | "number" | "textarea" | "select";
  hint?: string;
  rows?: number;
  options?: { value: string; label: string }[];
  values: MeetingFormValues | undefined;
  errors: string[] | undefined;
}

// One labeled field. The error container is always rendered so screen readers
// announce changes (aria-live), and it is linked with aria-describedby.
function Field({
  name,
  label,
  type = "text",
  hint,
  rows = 3,
  options = [],
  values,
  errors,
}: FieldProps) {
  const hintId = `${name}-hint`;
  const errorId = `${name}-error`;
  const describedBy = [hint ? hintId : null, errorId].filter(Boolean).join(" ");
  const common = {
    id: name,
    name,
    "aria-describedby": describedBy,
    "aria-invalid": Boolean(errors?.length),
    className: inputClass,
  };

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}

      {type === "textarea" ? (
        <textarea {...common} rows={rows} defaultValue={values?.[name]} />
      ) : type === "select" ? (
        <select
          key={values?.[name] ?? ""}
          {...common}
          defaultValue={values?.[name] ?? ""}
        >
          <option value="" disabled>
            Choose a type
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...common}
          type={type}
          min={type === "number" ? 0 : undefined}
          defaultValue={values?.[name]}
        />
      )}

      <div id={errorId} aria-live="polite">
        {errors?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-700">
            {error}
          </p>
        ))}
      </div>
    </div>
  );
}

interface MeetingFormProps {
  action: (state: State, formData: FormData) => Promise<State>;
  initialValues?: MeetingFormValues;
  submitLabel: string;
}

export default function MeetingForm({
  action,
  initialValues,
  submitLabel,
}: MeetingFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    message: null,
    errors: {},
    values: initialValues,
  });
  const { errors, values } = state;

  const fieldsetClass = "space-y-4 rounded-card border border-border p-4";
  const legendClass = "px-1 text-sm font-semibold text-primary";

  return (
    <form action={formAction} noValidate className="space-y-6">
      <p
        id="form-message"
        role="status"
        aria-live="polite"
        className="text-sm font-medium text-red-700"
      >
        {state.message}
      </p>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Meeting details</legend>
        <Field
          name="date"
          label="Date"
          type="date"
          values={values}
          errors={errors?.date}
        />
        <Field
          name="meetingType"
          label="Meeting type"
          type="select"
          options={MEETING_TYPE_OPTIONS}
          values={values}
          errors={errors?.meetingType}
        />
        <Field
          name="presiding"
          label="Presiding"
          values={values}
          errors={errors?.presiding}
        />
        <Field
          name="conducting"
          label="Conducting"
          hint="Not needed for stake or general meetings."
          values={values}
          errors={errors?.conducting}
        />
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Announcements and business</legend>
        <Field
          name="announcements"
          label="Announcements"
          type="textarea"
          hint="One announcement per line."
          values={values}
          errors={errors?.announcements}
        />
        <Field
          name="wardBusiness"
          label="Ward business"
          type="textarea"
          hint="One item per line."
          values={values}
          errors={errors?.wardBusiness}
        />
        <div className="flex items-center gap-2">
          <input
            id="stakeBusiness"
            name="stakeBusiness"
            type="checkbox"
            defaultChecked={values?.stakeBusiness === "on"}
            className="h-4 w-4"
          />
          <label htmlFor="stakeBusiness" className="text-sm font-medium">
            Includes stake business
          </label>
        </div>
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Opening</legend>
        <Field
          name="openingHymnNumber"
          label="Opening hymn number"
          type="number"
          values={values}
          errors={errors?.openingHymnNumber}
        />
        <Field
          name="openingHymnTitle"
          label="Opening hymn title"
          values={values}
          errors={errors?.openingHymnTitle}
        />
        <Field
          name="openingPrayer"
          label="Opening prayer"
          values={values}
          errors={errors?.openingPrayer}
        />
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Sacrament</legend>
        <Field
          name="sacramentHymnNumber"
          label="Sacrament hymn number"
          type="number"
          values={values}
          errors={errors?.sacramentHymnNumber}
        />
        <Field
          name="sacramentHymnTitle"
          label="Sacrament hymn title"
          values={values}
          errors={errors?.sacramentHymnTitle}
        />
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Speakers and musical numbers</legend>
        <Field
          name="speakers"
          label="Program"
          type="textarea"
          rows={4}
          hint='One per line as "Name | Topic". Add "| musical-number" for a musical number.'
          values={values}
          errors={errors?.speakers}
        />
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Closing</legend>
        <Field
          name="closingHymnNumber"
          label="Closing hymn number"
          type="number"
          values={values}
          errors={errors?.closingHymnNumber}
        />
        <Field
          name="closingHymnTitle"
          label="Closing hymn title"
          values={values}
          errors={errors?.closingHymnTitle}
        />
        <Field
          name="closingPrayer"
          label="Closing prayer"
          values={values}
          errors={errors?.closingPrayer}
        />
      </fieldset>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? "Saving..." : submitLabel}
        </button>
        <Link
          href="/meetings"
          className="rounded-full border border-primary px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
