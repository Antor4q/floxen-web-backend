import { DesignCategory } from "../modules/design/design.interface";

const PUBLIC_SORTS = new Map([
  ["popular", "-views -createdAt"], // -createdAt tie-breaker, na hole same views-er design page-e duplicate/miss hoy
  ["recent", "-createdAt"],
]);

// ?searchTerm[$ne]=x dile string na hoye object ashe, tai string check
const s = (v: unknown) => (typeof v === "string" ? v : "");

// sudhu allowed key gulo jabe, jate keu ?status=DRAFT ba ?fields=prompt na pathate pare
export const buildPublicDesignQuery = (query: Record<string, unknown>) => {
  const searchTerm = s(query.searchTerm);
  const category = s(query.category);
  const isFree = s(query.isFree);
  const sort = s(query.sort);

  const safe: Record<string, string> = {
    page: String(Math.max(Number(query.page) || 1, 1)),
    limit: String(Math.min(Math.max(Number(query.limit) || 12, 1), 24)),
  sort: PUBLIC_SORTS.get(sort) ?? "-createdAt",
  };

  if (searchTerm) safe.searchTerm = searchTerm;
  if (Object.values(DesignCategory).includes(category as DesignCategory)) {
    safe.category = category;
  }
  if (isFree === "true" || isFree === "false") safe.isFree = isFree;

  return safe;
};