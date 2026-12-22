"use client";

import * as React from "react";
import { toggleFeature } from "@/app/(dashboard)/features/actions";

export function FeatureToggle({
  settingKey,
  label,
  description,
  initialValue,
}: {
  settingKey: string;
  label: string;
  description: string;
  initialValue: boolean;
}) {
  const [value, setValue] = React.useState(initialValue);
  const [pending, startTransition] = React.useTransition();

  function handleToggle() {
    const next = !value;
    setValue(next);
    startTransition(async () => {
      await toggleFeature(settingKey, next);
    });
  }

  return (
    <div className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white p-4">
      <div>
        <p className="text-sm font-bold text-[var(--ink)]">{label}</p>
        <p className="text-xs text-[var(--ink-500)] mt-0.5">{description}</p>
      </div>
      <button
        onClick={handleToggle}
        disabled={pending}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          value ? "bg-[var(--brand)]" : "bg-[var(--line)]"
        } disabled:opacity-60`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            value ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
