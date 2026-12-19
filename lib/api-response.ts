import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status = 400, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function apiSuccess<T>(data: T, status = 200, meta: ApiMeta | null = null) {
  return NextResponse.json(
    {
      data,
      error: null,
      meta,
    },
    { status }
  );
}

export function apiError(
  message: string,
  status = 400,
  details?: unknown,
  headers?: HeadersInit
) {
  return NextResponse.json(
    {
      data: null,
      error: {
        message,
        ...(details ? { details } : {}),
      },
      meta: null,
    },
    { status, headers }
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof ApiError) {
    return apiError(err.message, err.status, err.details);
  }
  if (err instanceof ZodError) {
    return apiError("Validation failed", 400, err.flatten().fieldErrors);
  }
  if (err instanceof Error) {
    console.error("[API Error]", err);
    return apiError(
      process.env.NODE_ENV === "development" ? err.message : "Internal server error",
      500
    );
  }
  console.error("[API Unknown Error]", err);
  return apiError("Internal server error", 500);
}
