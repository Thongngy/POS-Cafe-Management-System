"use client"

import * as React from "react"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react"

import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxInput,
  ComboboxList,
} from "@/components/ui/combobox"

interface DataTablePaginationProps {
  page: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export function DataTablePagination({
  page,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: DataTablePaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize)

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1
  const endItem = Math.min(page * pageSize, totalItems)

  return (
    <div className="flex w-full items-center justify-between mt-6">

      {/* Left */}
      <div className="flex items-center gap-3 text-sm text-zinc-500">
        <span>Show</span>

        <div className="w-[90px]">
          <Combobox
            items={[10, 20, 30, 50, 100]}
            value={pageSize}
            onChange={(value) => {
              if (value) {
                onPageSizeChange(value)
                onPageChange(1)
              }
            }}
            displayValue={(val) => String(val)}
          >
            <ComboboxInput readOnly className="!p-2 h-10 border-zinc-200 text-center cursor-pointer" />
            <ComboboxContent position="top">
              <ComboboxList>
                {(size: any) => (
                  <ComboboxItem key={size} value={size}>
                    {size}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <span>per page</span>

        <div className="mx-4 h-6 w-px bg-zinc-200" />

        <span>
          Showing{" "}
          <span className="font-medium text-zinc-900">
            {startItem}-{endItem}
          </span>{" "}
          of{" "}
          <span className="font-medium text-zinc-900">
            {totalItems}
          </span>{" "}
          items
        </span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">

        {/* First */}
        <button
          className="flex items-center justify-center h-10 w-10 rounded-xl bg-[#111111] text-white hover:bg-black disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors shadow-sm"
          disabled={page === 1}
          onClick={() => onPageChange(1)}
        >
          <ChevronsLeft className="size-5" />
          <span className="sr-only">First page</span>
        </button>

        {/* Previous */}
        <button
          className="flex items-center justify-center h-10 w-10 rounded-xl bg-[#111111] text-white hover:bg-black disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors shadow-sm"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-5" />
          <span className="sr-only">Previous page</span>
        </button>

        {/* Current page */}
        <div className="flex h-10 min-w-[78px] items-center justify-center rounded-xl bg-zinc-100 px-4 text-sm font-semibold text-zinc-900">
          {page} / {totalPages || 1}
        </div>

        {/* Next */}
        <button
          className="flex items-center justify-center h-10 w-10 rounded-xl bg-[#111111] text-white hover:bg-black disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors shadow-sm"
          disabled={page === totalPages || totalPages === 0}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="size-5" />
          <span className="sr-only">Next page</span>
        </button>

        {/* Last */}
        <button
          className="flex items-center justify-center h-10 w-10 rounded-xl bg-[#111111] text-white hover:bg-black disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors shadow-sm"
          disabled={page === totalPages || totalPages === 0}
          onClick={() => onPageChange(totalPages)}
        >
          <ChevronsRight className="size-5" />
          <span className="sr-only">Last page</span>
        </button>

      </div>
    </div>
  )
}
