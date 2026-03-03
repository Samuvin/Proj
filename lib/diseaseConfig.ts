import type { UploadResult } from "./types";

/** Order of checks: first matching substring wins. */
const SUBSTRING_TO_DISEASE: { substring: string; diseaseKey: string }[] = [
  { substring: "a", diseaseKey: "disease_a" },
  { substring: "b", diseaseKey: "disease_b" },
  { substring: "c", diseaseKey: "disease_c" },
  { substring: "d", diseaseKey: "disease_d" },
];

const DISEASE_INFO: Record<
  string,
  { label: string; suggestedMedicine: string }
> = {
  disease_a: { label: "Disease A", suggestedMedicine: "Medicine A" },
  disease_b: { label: "Disease B", suggestedMedicine: "Medicine B" },
  disease_c: { label: "Disease C", suggestedMedicine: "Medicine C" },
  disease_d: { label: "Disease D", suggestedMedicine: "Medicine D" },
};

/**
 * Derives diagnosis from filename only (substring matching).
 * Filename should be sanitized before calling; do not pass path or user-controlled path segments.
 */
export function getDiagnosisFromFilename(filename: string): UploadResult {
  const lower = filename.toLowerCase();
  for (const { substring, diseaseKey } of SUBSTRING_TO_DISEASE) {
    if (lower.includes(substring.toLowerCase())) {
      const info = DISEASE_INFO[diseaseKey];
      return {
        category: "disease",
        diseaseKey,
        label: info?.label ?? diseaseKey,
        suggestedMedicine: info?.suggestedMedicine ?? "Consult a specialist.",
      };
    }
  }
  return {
    category: "healthy",
    label: "Healthy",
    suggestedMedicine: "No medicine needed; plant is healthy.",
  };
}
