"use client"

interface SEO {
  title: string
  description: string
  keywords: string
  ogImage: string
  url: string
  canonical: string
}

interface Scripts {
  metaPixelId: string
  googleTagManagerId: string
  googleAnalyticsId: string
  headScripts: string
  bodyStartScripts: string
  bodyEndScripts: string
}

interface ConfigPanelProps {
  type: "seo" | "scripts"
  seo?: SEO
  scripts?: Scripts
  onSeoChange?: (seo: SEO) => void
  onScriptsChange?: (scripts: Scripts) => void
}

export function ConfigPanel({
  type,
  seo,
  scripts,
  onSeoChange,
  onScriptsChange,
}: ConfigPanelProps) {
  if (type === "seo" && seo && onSeoChange) {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Título da Página
          </label>
          <input
            type="text"
            value={seo.title}
            onChange={(e) => onSeoChange({ ...seo, title: e.target.value })}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Descrição (Meta Description)
          </label>
          <textarea
            value={seo.description}
            onChange={(e) => onSeoChange({ ...seo, description: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <p className="text-xs text-zinc-500 mt-1">
            {seo.description.length}/160 caracteres
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Palavras-chave
          </label>
          <input
            type="text"
            value={seo.keywords}
            onChange={(e) => onSeoChange({ ...seo, keywords: e.target.value })}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="palavra1, palavra2, palavra3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            URL do Site
          </label>
          <input
            type="text"
            value={seo.url}
            onChange={(e) => onSeoChange({ ...seo, url: e.target.value })}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="https://seusite.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Imagem OG (Open Graph)
          </label>
          <input
            type="text"
            value={seo.ogImage}
            onChange={(e) => onSeoChange({ ...seo, ogImage: e.target.value })}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="/og-image.jpg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            URL Canônica (opcional)
          </label>
          <input
            type="text"
            value={seo.canonical}
            onChange={(e) => onSeoChange({ ...seo, canonical: e.target.value })}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="https://seusite.com/pagina"
          />
        </div>
      </div>
    )
  }

  if (type === "scripts" && scripts && onScriptsChange) {
    return (
      <div className="space-y-4">
        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            Atenção: Scripts são injetados diretamente no HTML. Use com cuidado.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Meta Pixel ID (Facebook)
          </label>
          <input
            type="text"
            value={scripts.metaPixelId}
            onChange={(e) => onScriptsChange({ ...scripts, metaPixelId: e.target.value })}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="123456789012345"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Google Tag Manager ID
          </label>
          <input
            type="text"
            value={scripts.googleTagManagerId}
            onChange={(e) => onScriptsChange({ ...scripts, googleTagManagerId: e.target.value })}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="GTM-XXXXXXX"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Google Analytics ID
          </label>
          <input
            type="text"
            value={scripts.googleAnalyticsId}
            onChange={(e) => onScriptsChange({ ...scripts, googleAnalyticsId: e.target.value })}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="G-XXXXXXXXXX"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Scripts no Head (opcional)
          </label>
          <textarea
            value={scripts.headScripts}
            onChange={(e) => onScriptsChange({ ...scripts, headScripts: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-mono text-sm
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="<script>...</script>"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Scripts no Início do Body (opcional)
          </label>
          <textarea
            value={scripts.bodyStartScripts}
            onChange={(e) => onScriptsChange({ ...scripts, bodyStartScripts: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-mono text-sm
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="<noscript>...</noscript>"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Scripts no Final do Body (opcional)
          </label>
          <textarea
            value={scripts.bodyEndScripts}
            onChange={(e) => onScriptsChange({ ...scripts, bodyEndScripts: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg
              bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-mono text-sm
              focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="<script>...</script>"
          />
        </div>
      </div>
    )
  }

  return null
}
