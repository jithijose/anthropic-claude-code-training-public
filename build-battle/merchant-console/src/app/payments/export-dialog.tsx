"use client"

import { Button } from "@/components/Button"
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/Drawer"
import { Download } from "lucide-react"
import { useState } from "react"

type Column = { id: string; label: string }

/** Mirrors EXPORT_COLUMNS in src/lib/csv.ts; the server re-validates every name. */
const COLUMNS: Column[] = [
  { id: "id", label: "Payment ID" },
  { id: "created_at", label: "Created at" },
  { id: "merchant", label: "Merchant" },
  { id: "description", label: "Description" },
  { id: "status", label: "Status" },
  { id: "method", label: "Method" },
  { id: "card_brand", label: "Card brand" },
  { id: "last4", label: "Card last four" },
  { id: "amount", label: "Amount" },
  { id: "currency", label: "Currency" },
]

const DEFAULT_SELECTED = COLUMNS.filter((c) => c.id !== "last4").map((c) => c.id)

type Scope = "filtered" | "all"

export function ExportDialog({
  filterQuery,
  filteredCount,
  allCount,
}: {
  /** Active filter params (no page), already URL-encoded. */
  filterQuery: string
  filteredCount: number
  allCount: number
}) {
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTED)
  const [scope, setScope] = useState<Scope>("filtered")

  const count = scope === "all" ? allCount : filteredCount
  const noColumns = selected.length === 0

  // Keep the file's columns in table order, whatever order they were ticked in.
  const ordered = COLUMNS.filter((c) => selected.includes(c.id)).map((c) => c.id)
  const params = new URLSearchParams(filterQuery)
  params.set("scope", scope)
  params.set("columns", ordered.join(","))
  const href = `/api/payments/export?${params.toString()}`

  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((c) => c !== id) : [...current, id],
    )

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="secondary" className="w-full gap-2 py-1.5 sm:w-fit">
          <Download
            className="-ml-0.5 size-4 shrink-0 text-gray-400 dark:text-gray-600"
            aria-hidden="true"
          />
          Export
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Export payments</DrawerTitle>
          <DrawerDescription className="mt-1 text-sm">
            Choose what goes in the CSV. Card last four is off by default.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="space-y-6">
          <fieldset>
            <legend className="text-sm font-medium text-gray-900 dark:text-gray-50">
              Rows
            </legend>
            <div className="mt-2 space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="scope"
                  value="filtered"
                  checked={scope === "filtered"}
                  onChange={() => setScope("filtered")}
                />
                Current filter ({filteredCount.toLocaleString("en-US")} payments)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="scope"
                  value="all"
                  checked={scope === "all"}
                  onChange={() => setScope("all")}
                />
                All payments ({allCount.toLocaleString("en-US")} payments)
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-medium text-gray-900 dark:text-gray-50">
              Columns
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {COLUMNS.map((column) => (
                <label key={column.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.includes(column.id)}
                    onChange={() => toggle(column.id)}
                  />
                  {column.label}
                </label>
              ))}
            </div>
            {noColumns && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                Choose at least one column to download.
              </p>
            )}
          </fieldset>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="secondary" className="mt-2 w-full sm:mt-0 sm:w-fit">
              Cancel
            </Button>
          </DrawerClose>
          {noColumns ? (
            <Button disabled className="w-full sm:w-fit">
              Download {count.toLocaleString("en-US")} rows
            </Button>
          ) : (
            <Button className="w-full sm:w-fit" asChild>
              <a href={href} download>
                Download {count.toLocaleString("en-US")} rows
              </a>
            </Button>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
