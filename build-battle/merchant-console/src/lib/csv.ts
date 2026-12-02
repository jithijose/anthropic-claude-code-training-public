import { merchantById } from "@/data/merchants"
import { Payment } from "@/data/types"
import { formatMoney } from "./money"

/**
 * CSV export for the payments table.
 *
 * Callers choose the columns (NWP-101). The card last four is excluded by
 * default, because a file is as likely to go to a merchant as to stay in-house.
 * Column names arrive from the client, so they are checked against
 * EXPORT_COLUMNS before anything is written.
 */

export const EXPORT_COLUMNS = [
  "id",
  "created_at",
  "merchant",
  "description",
  "status",
  "method",
  "card_brand",
  "last4",
  "amount",
  "currency",
] as const

export type ExportColumn = (typeof EXPORT_COLUMNS)[number]

/** Every column except the card last four. */
export const DEFAULT_EXPORT_COLUMNS: readonly ExportColumn[] =
  EXPORT_COLUMNS.filter((column) => column !== "last4")

export type ExportScope = "filtered" | "all"

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string }

/**
 * Parse a comma-separated column list from the client. Missing means the
 * default set; anything unknown, repeated, or empty is rejected.
 */
export function parseExportColumns(
  raw: string | null | undefined,
): Parsed<ExportColumn[]> {
  if (raw === null || raw === undefined) {
    return { ok: true, value: [...DEFAULT_EXPORT_COLUMNS] }
  }
  const names = raw.split(",").map((name) => name.trim()).filter(Boolean)
  if (names.length === 0) {
    return { ok: false, error: "Choose at least one column to export." }
  }
  const allowed: readonly string[] = EXPORT_COLUMNS
  const unknown = names.find((name) => !allowed.includes(name))
  if (unknown !== undefined) {
    return { ok: false, error: "One or more selected columns are not available." }
  }
  if (new Set(names).size !== names.length) {
    return { ok: false, error: "Each column can only be selected once." }
  }
  return { ok: true, value: names as ExportColumn[] }
}

/** Parse the scope param. Missing means the current filter. */
export function parseExportScope(
  raw: string | null | undefined,
): Parsed<ExportScope> {
  if (raw === null || raw === undefined || raw === "") {
    return { ok: true, value: "filtered" }
  }
  if (raw === "filtered" || raw === "all") return { ok: true, value: raw }
  return { ok: false, error: "Scope must be the current filter or all payments." }
}

function escapeCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

function cell(payment: Payment, column: ExportColumn): string {
  switch (column) {
    case "id":
      return payment.id
    case "created_at":
      return payment.createdAt
    case "merchant":
      return merchantById(payment.merchantId)?.name ?? payment.merchantId
    case "description":
      return payment.description
    case "status":
      return payment.status
    case "method":
      return payment.method
    case "card_brand":
      return payment.cardBrand ?? ""
    case "last4":
      return payment.last4 ?? ""
    case "amount":
      return formatMoney(payment.amount, payment.currency)
    case "currency":
      return payment.currency
  }
}

export function toCsv(
  payments: Payment[],
  columns: readonly ExportColumn[] = EXPORT_COLUMNS,
): string {
  const header = columns.join(",")
  const rows = payments.map((payment) =>
    columns.map((column) => escapeCell(cell(payment, column))).join(","),
  )
  return [header, ...rows].join("\n")
}

/**
 * `payments-<label>-<UTC date>.csv`, e.g. `payments-disputed-2026-08-13.csv`.
 * The label describes the scope; anything outside [a-z0-9_] is dropped so a
 * value can never reach the Content-Disposition header unescaped.
 */
export function exportFilename(date = new Date(), label?: string): string {
  const day = date.toISOString().slice(0, 10)
  const safe = label?.toLowerCase().replace(/[^a-z0-9_]/g, "")
  return safe ? `payments-${safe}-${day}.csv` : `payments-${day}.csv`
}
