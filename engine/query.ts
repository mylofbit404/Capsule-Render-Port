import type { Query, QueryValue } from "./types.js";

export function queryValue(value: QueryValue): string | undefined {
  if (Array.isArray(value)) return value.join(",");
  return value;
}

export function queryText(value: QueryValue, fallback = ""): string {
  return queryValue(value) ?? fallback;
}

export function numberOr(value: QueryValue, fallback: number): number {
  const raw = queryValue(value);
  if (raw === undefined) return fallback;

  const parsed = Number(raw);
  return parsed ? parsed : fallback;
}

export function numberList(value: QueryValue): number[] {
  const raw = queryValue(value);
  if (raw === undefined || raw === "") return [50];

  const numbers = raw
    .split(",")
    .filter((item) => !Number.isNaN(Number(item)))
    .map(Number);

  return numbers.length ? numbers : [50];
}

export function isTrue(value: QueryValue): boolean {
  return queryValue(value) === "true";
}

export function normalizeType(value: QueryValue): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

export function readQuery(search: string): Query {
  const query: Query = {};
  const params = new URLSearchParams(search);

  for (const key of new Set(params.keys())) {
    const values = params.getAll(key);
    query[key] = values.length > 1 ? values : values[0];
  }

  return query;
}
