export interface QueryParams {
  sort: "popular" | "newest";
  page: number | "all";
  variants?: boolean;
}
