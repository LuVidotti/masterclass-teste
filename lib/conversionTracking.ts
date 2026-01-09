export interface ConversionEvent {
  id: string
  action: string
  label: string
  timestamp: string
  ip?: string
  location?: {
    city?: string
    region?: string
    country?: string
    latitude?: number
    longitude?: number
  }
  userAgent?: string
  referrer?: string
  page?: string
}

export const ACTION_LABELS: Record<string, string> = {
  "hero.cta": "Hero - Botão Principal",
  "cta.button": "CTA Final - Botão",
  "speaker.linkedin": "Palestrante - LinkedIn",
  "footer.privacy": "Footer - Privacidade",
  "footer.terms": "Footer - Termos",
}

async function getLocationInfo() {
  try {
    const response = await fetch("https://ipapi.co/json/", {
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) throw new Error()
    const data = await response.json()
    return {
      ip: data.ip,
      location: {
        city: data.city,
        region: data.region,
        country: data.country_name,
        latitude: data.latitude,
        longitude: data.longitude,
      },
    }
  } catch {
    return {}
  }
}

export async function trackConversion(action: string, label?: string): Promise<void> {
  if (typeof window === "undefined") return

  try {
    const locationInfo = await getLocationInfo()

    const event: ConversionEvent = {
      id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      action,
      label: label || ACTION_LABELS[action] || action,
      timestamp: new Date().toISOString(),
      ip: locationInfo.ip,
      location: locationInfo.location,
      userAgent: navigator.userAgent,
      referrer: document.referrer || undefined,
      page: window.location.pathname,
    }

    // Salvar localmente como backup
    try {
      const existing = localStorage.getItem("conversion_tracking_data")
      const data = existing ? JSON.parse(existing) : { events: [] }
      data.events.push(event)
      if (data.events.length > 100) data.events = data.events.slice(-100)
      localStorage.setItem("conversion_tracking_data", JSON.stringify(data))
    } catch {
      // Ignora erro de localStorage
    }

    // Enviar para servidor
    await fetch("/api/conversions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    })
  } catch (error) {
    console.error("Erro ao rastrear:", error)
  }
}

export function exportConversionsCSV(conversions: ConversionEvent[]): string {
  if (!conversions.length) return ""

  const headers = ["ID", "Ação", "Label", "Data/Hora", "IP", "Cidade", "País"]
  const rows = conversions.map((c) => [
    c.id,
    c.action,
    c.label,
    new Date(c.timestamp).toLocaleString("pt-BR"),
    c.ip || "",
    c.location?.city || "",
    c.location?.country || "",
  ])

  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n")
}
