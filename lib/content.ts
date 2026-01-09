// Tipos do conteúdo JSON para Masterclass/Eventos

export interface Speaker {
  name: string
  title: string
  description: string
  image: string
  linkedin: string
}

export interface AgendaItem {
  time: string
  title: string
  description: string
}

export interface ContentData {
  eventName: string
  companyName: string
  companyLogo: string
  hero: {
    tag: string
    title: string
    subtitle: string
    date: string
    time: string
    format: string
    image: string
    cta: string
  }
  about: {
    title: string
    description: string
    image: string
    imageAlt: string
  }
  learning: {
    title: string
    items: string[]
  }
  speakers: {
    badge: string
    title: string
    linkedinLabel: string
    items: Speaker[]
  }
  agenda: {
    title: string
    items: AgendaItem[]
  }
  benefits: {
    title: string
    items: string[]
  }
  cta: {
    title: string
    subtitle: string
    urgency: string
    button: string
    link: string
    image: string
  }
  footer: {
    text: string
    privacyText: string
    privacyLink: string
    termsText: string
    termsLink: string
  }
  colors: {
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
  seo: {
    title: string
    description: string
    keywords: string
    ogImage: string
    url: string
    canonical: string
  }
  scripts: {
    metaPixelId: string
    googleTagManagerId: string
    googleAnalyticsId: string
    headScripts: string
    bodyStartScripts: string
    bodyEndScripts: string
  }
}

// Função para atualizar valor aninhado em objeto
export function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  value: unknown
): Record<string, unknown> {
  const result = JSON.parse(JSON.stringify(obj))
  const keys = path.split(".")
  let current = result

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    // Verificar se é índice de array
    const arrayMatch = key.match(/^(\w+)\[(\d+)\]$/)
    if (arrayMatch) {
      const [, arrayName, indexStr] = arrayMatch
      const index = parseInt(indexStr)
      if (!(arrayName in current)) {
        current[arrayName] = []
      }
      if (!current[arrayName][index]) {
        current[arrayName][index] = {}
      }
      current = current[arrayName][index] as Record<string, unknown>
    } else {
      if (!(key in current)) {
        current[key] = {}
      }
      current = current[key] as Record<string, unknown>
    }
  }

  const lastKey = keys[keys.length - 1]
  // Verificar se último é índice de array
  const arrayMatch = lastKey.match(/^(\w+)\[(\d+)\]$/)
  if (arrayMatch) {
    const [, arrayName, indexStr] = arrayMatch
    const index = parseInt(indexStr)
    if (!current[arrayName]) {
      current[arrayName] = []
    }
    (current[arrayName] as unknown[])[index] = value
  } else {
    current[lastKey] = value
  }

  return result
}

// Função para obter valor aninhado de objeto
export function getNestedValue(
  obj: Record<string, unknown>,
  path: string
): unknown {
  const keys = path.split(".")
  let current: unknown = obj

  for (const key of keys) {
    if (current === null || current === undefined) return undefined

    const arrayMatch = key.match(/^(\w+)\[(\d+)\]$/)
    if (arrayMatch) {
      const [, arrayName, indexStr] = arrayMatch
      const index = parseInt(indexStr)
      current = (current as Record<string, unknown[]>)[arrayName]?.[index]
    } else {
      current = (current as Record<string, unknown>)[key]
    }
  }

  return current
}

// Função utilitária para clonar conteúdo
export function cloneContent(content: ContentData): ContentData {
  return JSON.parse(JSON.stringify(content))
}
