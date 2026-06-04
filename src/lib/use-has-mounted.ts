"use client";

import { useEffect, useState } from "react";

/** Avoid RTK Query firing during SSR (no token / wrong environment). */
export function useHasMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
