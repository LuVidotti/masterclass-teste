"use client"

import { useState, useRef, useEffect } from "react"

interface EditableLinkProps {
  href: string
  onHrefChange: (value: string) => void
  isEditing: boolean
  className?: string
  children: React.ReactNode
  trackingPath?: string
  onClick?: () => void
}

export function EditableLink({
  href,
  onHrefChange,
  isEditing,
  className = "",
  children,
  trackingPath,
  onClick,
}: EditableLinkProps) {
  const [isEditingUrl, setIsEditingUrl] = useState(false)
  const [editValue, setEditValue] = useState(href)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setEditValue(href)
  }, [href])

  useEffect(() => {
    if (isEditingUrl && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditingUrl])

  const handleSave = () => {
    onHrefChange(editValue)
    setIsEditingUrl(false)

    // Registrar edição
    if (trackingPath) {
      fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "link-edit",
          path: trackingPath,
          oldValue: href,
          newValue: editValue,
        }),
      }).catch(() => {})
    }
  }

  // Modo visualização
  if (!isEditing) {
    return (
      <a href={href} className={className} onClick={onClick}>
        {children}
      </a>
    )
  }

  // Modo edição - mostra URL ao lado
  return (
    <div className="inline-flex items-center gap-2 group">
      <a
        href={href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>

      {isEditingUrl ? (
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSave()
            if (e.key === "Escape") {
              setEditValue(href)
              setIsEditingUrl(false)
            }
          }}
          className="bg-yellow-50 border border-yellow-400 rounded px-2 py-1 text-sm
            focus:outline-none focus:ring-2 focus:ring-yellow-500 min-w-[200px] text-zinc-900"
          placeholder="https://"
        />
      ) : (
        <button
          onClick={() => setIsEditingUrl(true)}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-yellow-100
            rounded hover:bg-yellow-200 text-yellow-700"
          title="Editar URL"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        </button>
      )}
    </div>
  )
}
