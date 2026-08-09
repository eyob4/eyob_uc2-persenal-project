"use client";

import { useCallback, useState } from "react";

/**
 * Form state for the plain controlled inputs used across the dashboard pages.
 * `set(field)` returns the onChange handler for that field.
 */
export function useFormFields(initialValues) {
  const [values, setValues] = useState(initialValues);

  const set = useCallback((field) => (e) => {
    const { value } = e.target;
    setValues((current) => ({ ...current, [field]: value }));
  }, []);

  const reset = useCallback((next = initialValues) => setValues(next), [initialValues]);

  return { values, set, setValues, reset };
}
