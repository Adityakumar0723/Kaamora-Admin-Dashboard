"use client";

import * as React from "react";
import { toggleCityActive } from "@/app/(dashboard)/locations/actions";

export function CityActiveToggle({ cityId, initialValue }: { cityId: string; initialValue: boolean }) {
  const [value, setValue] = React.useState(initialValue);
  const [pending, startTransition] = React.useTransition();

  function handleToggle() {
    const next = !value;
    setValue(next);
    startTransition(async () => {
      await toggleCityActive(cityId, next);
    });
  }

  return (
    <button
      onClick={handleToggle}
      disabled={pending}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
        value ? "bg-[var(--brand)]" : "bg-[var(--line)]"
      } disabled:opacity-60`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
          value ? "translate-x-4" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}
