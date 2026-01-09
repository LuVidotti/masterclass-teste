"use client"

import { useState, useRef } from "react"

interface EditableImageProps {
  value: string
  onChange: (value: string) => void
  isEditing: boolean
  alt?: string
  className?: string
  containerClassName?: string
  placeholder?: string
  trackingPath?: string
  maxSize?: number // em KB, default 500KB
}

export function EditableImage({
  value,
  onChange,
  isEditing,
  alt = "Imagem",
  className = "",
  containerClassName = "",
  placeholder = "Adicionar imagem",
  trackingPath,
  maxSize = 500,
}: EditableImageProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (file: File | null) => {
    if (!file) return
    setError("")

    // Verificar tipo
    if (!file.type.startsWith("image/")) {
      setError("Apenas imagens são permitidas")
      return
    }

    // Verificar tamanho
    if (file.size > maxSize * 1024) {
      setError(`Tamanho máximo: ${maxSize}KB`)
      return
    }

    // Converter para base64
    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = e.target?.result as string
      onChange(base64)

      // Registrar edição
      if (trackingPath) {
        fetch("/api/tracking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "image-upload",
            path: trackingPath,
            oldValue: value ? "(imagem anterior)" : "(vazio)",
            newValue: `(nova imagem: ${file.name})`,
          }),
        }).catch(() => {})
      }
    }
    reader.onerror = () => {
      setError("Erro ao ler arquivo")
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFileChange(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleClear = () => {
    onChange("")
    if (trackingPath) {
      fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "image-remove",
          path: trackingPath,
          oldValue: "(imagem)",
          newValue: "(removido)",
        }),
      }).catch(() => {})
    }
  }

  // Modo visualização
  if (!isEditing) {
    if (!value) return null
    return (
      <div className={containerClassName}>
        <img src={value} alt={alt} className={className} />
      </div>
    )
  }

  // Modo edição
  return (
    <div className={`relative ${containerClassName}`}>
      {value ? (
        <div className="relative group">
          <img src={value} alt={alt} className={className} />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 bg-white rounded-full hover:bg-zinc-100 transition-colors"
              title="Trocar imagem"
            >
              <svg className="w-4 h-4 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </button>
            <button
              onClick={handleClear}
              className="p-2 bg-white rounded-full hover:bg-red-100 transition-colors"
              title="Remover imagem"
            >
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            cursor-pointer border-2 border-dashed rounded-xl p-6 text-center transition-colors
            ${isDragging
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
              : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600"
            }
            ${className}
          `}
        >
          <svg className="w-8 h-8 mx-auto mb-2 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-sm text-zinc-500">{placeholder}</p>
          <p className="text-xs text-zinc-400 mt-1">
            Arraste ou clique (máx {maxSize}KB)
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
        className="hidden"
      />

      {error && (
        <p className="absolute -bottom-6 left-0 text-xs text-red-500">{error}</p>
      )}
    </div>
  )
}
