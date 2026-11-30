"use client";

export interface KycValidationItem {
    field: string;
    label: string;
    message: string;
}

/**
 * Extracts a clean ordered list of missing/invalid fields from React Hook Form errors
 * using human-readable localized field labels.
 */
export function extractValidationItems(
    errors: Record<string, any>,
    fieldLabels: Record<string, string>,
    orderedFields?: string[]
): KycValidationItem[] {
    const rawKeys = Object.keys(errors || {});
    const sortedKeys = orderedFields
        ? [
              ...orderedFields.filter((k) => rawKeys.includes(k)),
              ...rawKeys.filter((k) => !orderedFields.includes(k)),
          ]
        : rawKeys;

    const items: KycValidationItem[] = [];
    for (const key of sortedKeys) {
        const err = errors[key];
        if (!err) continue;
        const msg =
            typeof err.message === "string" && err.message.trim()
                ? err.message.trim()
                : "Campo obligatorio";
        const cleanLabel = (fieldLabels[key] || key).replace(/\s*\*\s*$/, "").trim();
        items.push({ field: key, label: cleanLabel, message: msg });
    }
    return items;
}

/**
 * Smoothly scrolls to a form field (works for Inputs, Radix Selects, RadioGroups,
 * DatePickers, Checkboxes, and SignaturePad via `data-field-name`), briefly highlights it
 * with a visible red ring, and focuses the inner focusable element.
 */
export function scrollToAndHighlightField(fieldName: string) {
    if (typeof document === "undefined" || !fieldName) return;
    const container =
        (document.querySelector(`[data-field-name="${fieldName}"]`) as HTMLElement | null) ||
        (document.querySelector(`[name="${fieldName}"]`) as HTMLElement | null) ||
        (document.getElementById(fieldName) as HTMLElement | null);

    if (!container) return;

    container.scrollIntoView({ behavior: "smooth", block: "center" });

    // Brief visual highlight so mobile & desktop clients spot the exact field instantly
    container.classList.add("ring-2", "ring-red-500", "rounded-lg", "p-2", "bg-red-950/30");
    window.setTimeout(() => {
        container.classList.remove("ring-2", "ring-red-500", "rounded-lg", "p-2", "bg-red-950/30");
    }, 3200);

    const focusable =
        container.matches("input,select,textarea,button,[tabindex]")
            ? container
            : (container.querySelector(
                  'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'
              ) as HTMLElement | null);
    if (focusable && typeof focusable.focus === "function") {
        window.setTimeout(() => {
            try {
                focusable.focus({ preventScroll: true });
            } catch {
                focusable.focus();
            }
        }, 350);
    }
}
