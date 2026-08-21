import { useCallback, useEffect, useState } from "react";
import type { NavPage } from "../components/Sidebar";

const VALID_PAGES: NavPage[] = [
  "overview",
  "digital_twin",
  "monitoring",
  "control",
  "stock",
  "facilities",
];

function parseHash(): NavPage {
  const h = window.location.hash.replace(/^#\/?/, "").split("?")[0].toLowerCase();
  return (VALID_PAGES as string[]).includes(h) ? (h as NavPage) : "overview";
}

/**
 * Hash-based routing: the URL hash is the single source of truth for the
 * active page. Setting the hash creates real browser history entries, so
 * Back/Forward and page reloads restore the user's position.
 */
export function useHashRoute(): [NavPage, (page: NavPage) => void] {
  const [page, setPage] = useState<NavPage>(parseHash);

  useEffect(() => {
    const onHashChange = () => setPage(parseHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((next: NavPage) => {
    if (parseHash() === next) return;
    window.location.hash = `/${next}`;
  }, []);

  return [page, navigate];
}
