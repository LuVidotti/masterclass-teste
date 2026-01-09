"use client"

import { useEffect } from "react"
import type { ContentData } from "@/lib/content"

interface DynamicHeadProps {
  content: ContentData
}

export function DynamicHead({ content }: DynamicHeadProps) {
  useEffect(() => {
    // Atualizar title
    document.title = content.seo?.title || content.eventName || "Masterclass"

    // Atualizar meta description
    const descMeta = document.querySelector('meta[name="description"]')
    if (descMeta) {
      descMeta.setAttribute("content", content.seo?.description || "Evento exclusivo")
    } else {
      const meta = document.createElement("meta")
      meta.name = "description"
      meta.content = content.seo?.description || "Evento exclusivo"
      document.head.appendChild(meta)
    }

    // Atualizar og:title
    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) {
      ogTitle.setAttribute("content", content.seo?.title || content.eventName || "Masterclass")
    } else {
      const meta = document.createElement("meta")
      meta.setAttribute("property", "og:title")
      meta.content = content.seo?.title || content.eventName || "Masterclass"
      document.head.appendChild(meta)
    }

    // Atualizar og:description
    const ogDesc = document.querySelector('meta[property="og:description"]')
    if (ogDesc) {
      ogDesc.setAttribute("content", content.seo?.description || "Evento exclusivo")
    } else {
      const meta = document.createElement("meta")
      meta.setAttribute("property", "og:description")
      meta.content = content.seo?.description || "Evento exclusivo"
      document.head.appendChild(meta)
    }

    // Atualizar og:image
    if (content.seo?.ogImage) {
      const ogImage = document.querySelector('meta[property="og:image"]')
      if (ogImage) {
        ogImage.setAttribute("content", content.seo.ogImage)
      } else {
        const meta = document.createElement("meta")
        meta.setAttribute("property", "og:image")
        meta.content = content.seo.ogImage
        document.head.appendChild(meta)
      }
    }

    // Atualizar Twitter card
    const twitterTitle = document.querySelector('meta[name="twitter:title"]')
    if (twitterTitle) {
      twitterTitle.setAttribute("content", content.seo?.title || content.eventName || "Masterclass")
    } else {
      const meta = document.createElement("meta")
      meta.name = "twitter:title"
      meta.content = content.seo?.title || content.eventName || "Masterclass"
      document.head.appendChild(meta)
    }

    const twitterDesc = document.querySelector('meta[name="twitter:description"]')
    if (twitterDesc) {
      twitterDesc.setAttribute("content", content.seo?.description || "Evento exclusivo")
    } else {
      const meta = document.createElement("meta")
      meta.name = "twitter:description"
      meta.content = content.seo?.description || "Evento exclusivo"
      document.head.appendChild(meta)
    }

    // Atualizar canonical
    if (content.seo?.canonical) {
      const canonical = document.querySelector('link[rel="canonical"]')
      if (canonical) {
        canonical.setAttribute("href", content.seo.canonical)
      } else {
        const link = document.createElement("link")
        link.rel = "canonical"
        link.href = content.seo.canonical
        document.head.appendChild(link)
      }
    }
  }, [content])

  return null
}
