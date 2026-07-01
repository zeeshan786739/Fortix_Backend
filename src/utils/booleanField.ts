import { z } from "zod";

/** FormData sends booleans as strings; z.coerce.boolean treats any non-empty string as true. */
export function booleanField() {
  return z.preprocess((val) => {
    if (val === undefined || val === null || val === "") return undefined;
    if (typeof val === "boolean") return val;
    if (typeof val === "string") {
      const lower = val.toLowerCase().trim();
      if (lower === "true" || lower === "1") return true;
      if (lower === "false" || lower === "0") return false;
    }
    return Boolean(val);
  }, z.boolean().optional());
}

export function requiredBooleanField(defaultValue = false) {
  return z.preprocess((val) => {
    if (val === undefined || val === null || val === "") return defaultValue;
    if (typeof val === "boolean") return val;
    if (typeof val === "string") {
      const lower = val.toLowerCase().trim();
      if (lower === "true" || lower === "1") return true;
      if (lower === "false" || lower === "0") return false;
    }
    return Boolean(val);
  }, z.boolean());
}
