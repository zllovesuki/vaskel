import { z } from "zod";

// A DM title can include both display names. Even a single grapheme can
// contain arbitrarily many combining marks. Bound only the stored copy.
const limit = 8 * 1024;
const encoder = new TextEncoder();
function fits(value: string) {
  return value.length * 3 <= limit || encoder.encode(value).byteLength <= limit;
}

export const StoredLabelSchema = z.string().refine(fits);
export function storedLabel(value: string) {
  return fits(value) ? value : "…";
}
