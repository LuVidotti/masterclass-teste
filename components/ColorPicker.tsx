"use client"

import { useState } from "react"

interface Colors {
  primary: string
  primaryHover: string
  secondary: string
  accent: string
  accentHover: string
  accentLight: string
  background: string
  backgroundDark: string
  text: string
  textLight: string
  textOnDark: string
  textOnDarkMuted: string
}

interface ColorPickerProps {
  colors: Colors
  onChange: (colors: Colors) => void
}

const colorLabels: Record<keyof Colors, string> = {
  primary: "Primária",
  primaryHover: "Primária (Hover)",
  secondary: "Secundária",
  accent: "Destaque",
  accentHover: "Destaque (Hover)",
  accentLight: "Destaque (Claro)",
  background: "Fundo",
  backgroundDark: "Fundo Escuro",
  text: "Texto",
  textLight: "Texto Claro",
  textOnDark: "Texto em Fundo Escuro",
  textOnDarkMuted: "Texto Suave em Fundo Escuro",
}

const colorGroups = [
  {
    title: "Cores Principais",
    colors: ["primary", "primaryHover", "secondary"] as (keyof Colors)[],
  },
  {
    title: "Cores de Destaque",
    colors: ["accent", "accentHover", "accentLight"] as (keyof Colors)[],
  },
  {
    title: "Fundos",
    colors: ["background", "backgroundDark"] as (keyof Colors)[],
  },
  {
    title: "Textos",
    colors: ["text", "textLight", "textOnDark", "textOnDarkMuted"] as (keyof Colors)[],
  },
]

export function ColorPicker({ colors, onChange }: ColorPickerProps) {
  const [expandedGroup, setExpandedGroup] = useState<string | null>("Cores Principais")

  const handleColorChange = (key: keyof Colors, value: string) => {
    onChange({ ...colors, [key]: value })
  }

  return (
    <div className="space-y-4">
      {colorGroups.map((group) => (
        <div key={group.title} className="border border-zinc-200 dark:border-zinc-700 rounded-lg overflow-hidden">
          <button
            onClick={() => setExpandedGroup(expandedGroup === group.title ? null : group.title)}
            className="w-full px-4 py-3 flex items-center justify-between bg-zinc-50 dark:bg-zinc-800
              hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
          >
            <span className="font-medium text-zinc-700 dark:text-zinc-300">{group.title}</span>
            <svg
              className={`w-5 h-5 text-zinc-500 transition-transform ${
                expandedGroup === group.title ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {expandedGroup === group.title && (
            <div className="p-4 space-y-3 bg-white dark:bg-zinc-900">
              {group.colors.map((colorKey) => (
                <div key={colorKey} className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-sm text-zinc-600 dark:text-zinc-400 mb-1">
                      {colorLabels[colorKey]}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={colors[colorKey].startsWith("rgba") ? "#000000" : colors[colorKey]}
                        onChange={(e) => handleColorChange(colorKey, e.target.value)}
                        className="w-10 h-10 rounded border border-zinc-300 dark:border-zinc-600 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={colors[colorKey]}
                        onChange={(e) => handleColorChange(colorKey, e.target.value)}
                        className="flex-1 px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-600
                          rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
                          focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="#000000 ou rgba(...)"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Preview */}
      <div className="mt-6 p-4 rounded-lg border border-zinc-200 dark:border-zinc-700">
        <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Preview</h4>
        <div className="space-y-2">
          <div
            className="p-3 rounded"
            style={{ backgroundColor: colors.primary, color: colors.textOnDark }}
          >
            Botão Primário
          </div>
          <div
            className="p-3 rounded"
            style={{ backgroundColor: colors.accent, color: colors.textOnDark }}
          >
            Botão Destaque
          </div>
          <div
            className="p-3 rounded"
            style={{ backgroundColor: colors.backgroundDark, color: colors.textOnDark }}
          >
            Fundo Escuro com Texto
          </div>
        </div>
      </div>
    </div>
  )
}
