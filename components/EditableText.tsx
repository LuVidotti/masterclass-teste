"use client"

import { useState, useRef, useEffect } from "react"

interface EditableTextProps {
  value: string
  onChange: (value: string) => void
  isEditing: boolean
  multiline?: boolean
  className?: string
  trackingPath?: string
}

export function EditableText({
  value,
  onChange,
  isEditing,
  multiline = false,
  className = "",
  trackingPath,
}: EditableTextProps) {
  const [isActive, setIsActive] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    setEditValue(value)
  }, [value])

  useEffect(() => {
    if (isActive && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isActive])

  const handleSave = () => {
    onChange(editValue)
    setIsActive(false)

    // Registrar edição
    if (trackingPath) {
      fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "edit",
          path: trackingPath,
          oldValue: value,
          newValue: editValue,
        }),
      }).catch(() => {})
    }
  }

  // IMPORTANTE: text-inherit para herdar cor do pai
  if (!isEditing) {
    return <span className={`text-inherit ${className}`}>{value}</span>
  }

  if (!isActive) {
    return (
      <span
        onClick={() => setIsActive(true)}
        className={`cursor-pointer hover:bg-yellow-100 dark:hover:bg-yellow-900/30
          px-1 -mx-1 rounded border border-dashed border-transparent
          hover:border-yellow-400 transition-colors text-inherit ${className}`}
        title="Clique para editar"
      >
        {value || "(clique para editar)"}
      </span>
    )
  }

  const commonProps = {
    ref: inputRef as React.RefObject<HTMLInputElement & HTMLTextAreaElement>,
    value: editValue,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setEditValue(e.target.value),
    onBlur: handleSave,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !multiline) handleSave()
      if (e.key === "Escape") {
        setEditValue(value)
        setIsActive(false)
      }
    },
    className: `bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-400
      rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-yellow-500
      w-full text-zinc-900 dark:text-zinc-100 ${className}`,
  }

  return multiline ? (
    <textarea {...commonProps} rows={3} />
  ) : (
    <input type="text" {...commonProps} />
  )
}
