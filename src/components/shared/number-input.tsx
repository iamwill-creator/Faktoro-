"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  allowDecimal?: boolean;
  min?: number;
  max?: number;
  placeholder?: string;
  required?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * Champ numérique propre sans zéro parasite (corrige "02", "050" à la saisie).
 * Permet d'effacer complètement le champ pendant l'édition et normalise au blur.
 */
export function NumberInput({
  value,
  onChange,
  allowDecimal = false,
  min = 0,
  max,
  placeholder = "0",
  required,
  className,
  ariaLabel,
}: NumberInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState<string>("");

  const displayValue = isFocused
    ? draft
    : Number.isFinite(value)
      ? String(value)
      : "";

  function handleFocus(e: React.FocusEvent<HTMLInputElement>) {
    setIsFocused(true);
    // Si la valeur vaut 0, on vide le champ pour saisir directement "50" au lieu de "050"
    if (value === 0) {
      setDraft("");
    } else {
      setDraft(String(value));
      e.currentTarget.select();
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    let raw = e.target.value.replace(",", ".");

    // Filtre uniquement les caractères numériques autorisés
    raw = allowDecimal
      ? raw.replace(/[^0-9.]/g, "")
      : raw.replace(/[^0-9]/g, "");

    // Un seul point décimal maximum
    if (allowDecimal) {
      const firstDot = raw.indexOf(".");
      if (firstDot !== -1) {
        raw =
          raw.slice(0, firstDot + 1) +
          raw.slice(firstDot + 1).replace(/\./g, "");
      }
    }

    // Supprime les zéros non significatifs en tête (ex: "050" -> "50", mais garde "0" et "0.5")
    if (raw.length > 1 && raw.startsWith("0") && !raw.startsWith("0.")) {
      raw = raw.replace(/^0+/, "") || "0";
    }

    setDraft(raw);

    if (raw === "" || raw === ".") {
      onChange(0);
      return;
    }

    const parsed = allowDecimal ? parseFloat(raw) : parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      let next = allowDecimal ? parsed : Math.round(parsed);
      if (typeof max === "number" && next > max) next = max;
      onChange(next);
    }
  }

  function handleBlur() {
    setIsFocused(false);
    if (draft === "" || draft === ".") {
      onChange(min > 0 ? min : 0);
      return;
    }
    const parsed = allowDecimal ? parseFloat(draft) : parseInt(draft, 10);
    if (Number.isNaN(parsed)) {
      onChange(min > 0 ? min : 0);
      return;
    }
    let next = allowDecimal ? parsed : Math.round(parsed);
    if (next < min) next = min;
    if (typeof max === "number" && next > max) next = max;
    onChange(next);
  }

  return (
    <input
      type="text"
      inputMode={allowDecimal ? "decimal" : "numeric"}
      required={required}
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={displayValue}
      onFocus={handleFocus}
      onChange={handleChange}
      onBlur={handleBlur}
      className={cn(
        "w-full bg-transparent tabular-nums focus:outline-none",
        className
      )}
    />
  );
}
