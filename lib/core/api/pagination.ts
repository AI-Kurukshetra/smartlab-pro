import { ApiError } from "@/lib/core/api/errors";

export type PaginationParams = {
  page: number;
  pageSize: number;
};

const MAX_PAGE_SIZE = 100;

export function parsePagination(searchParams: URLSearchParams): PaginationParams {
  const rawPage = searchParams.get("page") ?? "1";
  const rawPageSize = searchParams.get("pageSize") ?? "20";

  const page = Number.parseInt(rawPage, 10);
  const pageSize = Number.parseInt(rawPageSize, 10);

  if (!Number.isFinite(page) || page < 1) {
    throw new ApiError(400, "VALIDATION_ERROR", "Query param 'page' must be an integer >= 1");
  }

  if (!Number.isFinite(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      `Query param 'pageSize' must be an integer between 1 and ${MAX_PAGE_SIZE}`,
    );
  }

  return { page, pageSize };
}
