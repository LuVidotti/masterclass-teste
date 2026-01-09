"use client"

import { useState } from "react"
import { ColorPicker } from "./ColorPicker"
import { ConfigPanel } from "./ConfigPanel"
import type { ContentData } from "@/lib/content"

interface EditMenuProps {
  isOpen: boolean
  onClose: () => void
  content: ContentData
  onContentChange: (content: ContentData) => void
  onSave: () => Promise<void>
  onReset: () => Promise<void>
  isSaving: boolean
}

type TabType = "colors" | "seo" | "scripts"

export function EditMenu({
  isOpen,
  onClose,
  content,
  onContentChange,
  onSave,
  onReset,
  isSaving,
}: EditMenuProps) {
  const [activeTab, setActiveTab] = useState<TabType>("colors")
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  if (!isOpen) return null

  const handleReset = async () => {
    await onReset()
    setShowResetConfirm(false)
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Menu Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-zinc-900 shadow-xl z-50 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-700 p-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            Configurações
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-700">
          {[
            { id: "colors" as const, label: "Cores" },
            { id: "seo" as const, label: "SEO" },
            { id: "scripts" as const, label: "Scripts" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-colors
                ${activeTab === tab.id
                  ? "text-purple-600 border-b-2 border-purple-600"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4">
          {activeTab === "colors" && (
            <ColorPicker
              colors={content.colors}
              onChange={(colors) => onContentChange({ ...content, colors })}
            />
          )}

          {activeTab === "seo" && (
            <ConfigPanel
              type="seo"
              seo={content.seo}
              onSeoChange={(seo) => onContentChange({ ...content, seo })}
            />
          )}

          {activeTab === "scripts" && (
            <ConfigPanel
              type="scripts"
              scripts={content.scripts}
              onScriptsChange={(scripts) => onContentChange({ ...content, scripts })}
            />
          )}
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-700 p-4 space-y-3">
          <button
            onClick={onSave}
            disabled={isSaving}
            className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400
              text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Salvando...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Salvar Alterações
              </>
            )}
          </button>

          {showResetConfirm ? (
            <div className="flex gap-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2 px-4 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800
                  dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleReset}
                className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-700
                  text-white font-medium rounded-lg transition-colors"
              >
                Confirmar Reset
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full py-2 px-4 border border-red-300 hover:bg-red-50 dark:border-red-700
                dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 font-medium rounded-lg transition-colors"
            >
              Resetar para Padrão
            </button>
          )}
        </div>
      </div>
    </>
  )
}
