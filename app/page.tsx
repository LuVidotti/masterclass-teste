"use client"

import { useState, useEffect, Suspense } from "react"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import {
  Calendar,
  Clock,
  Monitor,
  CheckCircle2,
  Sparkles,
  Users,
  ChevronRight,
  Settings,
  LogOut,
} from "lucide-react"

import { EditableText } from "@/components/EditableText"
import { EditableImage } from "@/components/EditableImage"
import { EditableLink } from "@/components/EditableLink"
import { EditMenu } from "@/components/EditMenu"
import { DynamicHead } from "@/components/DynamicHead"
import { type ContentData, setNestedValue } from "@/lib/content"
import { trackConversion } from "@/lib/conversionTracking"

function HomeContent() {
  const searchParams = useSearchParams()
  const [content, setContent] = useState<ContentData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showEditMenu, setShowEditMenu] = useState(false)
  const [password, setPassword] = useState("")
  const [loginError, setLoginError] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [savedPassword, setSavedPassword] = useState("")

  // Carregar conteúdo
  useEffect(() => {
    async function loadContent() {
      try {
        const response = await fetch("/api/content")
        if (response.ok) {
          const data = await response.json()
          setContent(data)
        }
      } catch (error) {
        console.error("Erro ao carregar conteúdo:", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadContent()
  }, [])

  // Verificar modo de edição na URL
  useEffect(() => {
    const editKey = searchParams.get("edit")
    if (editKey === "true") {
      setShowLoginModal(true)
    }
  }, [searchParams])

  // Autenticação
  const handleAuthenticate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError("")

    try {
      const response = await fetch("/api/edit/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })

      if (response.ok) {
        setIsAuthenticated(true)
        setIsEditing(true)
        setShowLoginModal(false)
        setSavedPassword(password)
        setPassword("")
      } else {
        setLoginError("Senha incorreta")
      }
    } catch {
      setLoginError("Erro ao autenticar")
    }
  }

  // Logout
  const handleLogout = () => {
    setIsAuthenticated(false)
    setIsEditing(false)
    setSavedPassword("")
  }

  // Atualizar conteúdo
  const updateContent = (path: string, value: unknown) => {
    if (!content) return
    const updated = setNestedValue(content as unknown as Record<string, unknown>, path, value)
    setContent(updated as unknown as ContentData)
  }

  // Salvar conteúdo
  const handleSave = async () => {
    if (!content) return
    setIsSaving(true)

    try {
      const response = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: savedPassword, content }),
      })

      if (!response.ok) {
        throw new Error("Erro ao salvar")
      }
    } catch (error) {
      console.error("Erro ao salvar:", error)
      alert("Erro ao salvar alterações")
    } finally {
      setIsSaving(false)
    }
  }

  // Reset conteúdo
  const handleReset = async () => {
    try {
      const response = await fetch("/api/content/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: savedPassword }),
      })

      if (response.ok) {
        const data = await response.json()
        setContent(data.content)
      }
    } catch (error) {
      console.error("Erro ao resetar:", error)
      alert("Erro ao resetar conteúdo")
    }
  }

  // Loading state
  if (isLoading || !content) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  const colors = content.colors

  return (
    <>
      <DynamicHead content={content} />
      <div className="min-h-screen bg-white">
      {/* Login Modal */}
      {showLoginModal && !isAuthenticated && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Modo de Edição</h2>
            <p className="text-gray-600 mb-6">Digite a senha para editar o conteúdo da página.</p>
            <form onSubmit={handleAuthenticate}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Senha de edição"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent mb-4"
                autoFocus
              />
              {loginError && (
                <p className="text-red-500 text-sm mb-4">{loginError}</p>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="flex-1 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
                >
                  Entrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Toolbar */}
      {isEditing && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
          <button
            onClick={() => setShowEditMenu(true)}
            className="p-3 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-700 transition-colors"
            title="Configurações"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-3 bg-green-600 text-white rounded-full shadow-lg hover:bg-green-700 transition-colors flex items-center gap-2 font-medium"
          >
            {isSaving ? "Salvando..." : "Salvar"}
          </button>
          <button
            onClick={handleLogout}
            className="p-3 bg-gray-600 text-white rounded-full shadow-lg hover:bg-gray-700 transition-colors"
            title="Sair do modo de edição"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Edit Menu */}
      <EditMenu
        isOpen={showEditMenu}
        onClose={() => setShowEditMenu(false)}
        content={content}
        onContentChange={setContent}
        onSave={handleSave}
        onReset={handleReset}
        isSaving={isSaving}
      />

      {/* Hero Section */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 50%, ${colors.backgroundDark} 100%)`,
          backgroundImage: content.hero.image ? `url(${content.hero.image})` : undefined,
          backgroundSize: content.hero.image ? "cover" : undefined,
          backgroundPosition: content.hero.image ? "center" : undefined,
        }}
      >
        {/* Background Overlay */}
        <div className="absolute inset-0 z-0">
          <div
            className="absolute inset-0 z-10"
            style={{
              background: `linear-gradient(135deg, ${colors.primary}f2 0%, ${colors.primaryHover}e6 50%, ${colors.backgroundDark}f2 100%)`,
            }}
          />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00ek0yMCA0NmMtMi4yMSAwLTQtMS43OS00LTRzMS43OS00IDQtNCA0IDEuNzkgNCA0LTEuNzkgNC00IDR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-6 py-24 text-center">
          {/* Tag */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm mb-8"
            style={{
              backgroundColor: colors.accentLight,
              borderColor: `${colors.accent}50`,
            }}
          >
            <Sparkles className="w-4 h-4" style={{ color: colors.accent }} />
            <span
              className="text-sm font-semibold tracking-wider uppercase"
              style={{ color: colors.accent }}
            >
              <EditableText
                value={content.hero.tag}
                onChange={(v) => updateContent("hero.tag", v)}
                isEditing={isEditing}
                trackingPath="hero.tag"
              />
            </span>
          </div>

          {/* Título */}
          <h1
            className="font-playfair text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight"
            style={{ color: colors.textOnDark }}
          >
            <EditableText
              value={content.hero.title}
              onChange={(v) => updateContent("hero.title", v)}
              isEditing={isEditing}
              trackingPath="hero.title"
            />
          </h1>

          {/* Subtítulo */}
          <p
            className="font-inter text-xl md:text-2xl max-w-4xl mx-auto mb-12 leading-relaxed"
            style={{ color: colors.textOnDarkMuted }}
          >
            <EditableText
              value={content.hero.subtitle}
              onChange={(v) => updateContent("hero.subtitle", v)}
              isEditing={isEditing}
              multiline
              trackingPath="hero.subtitle"
            />
          </p>

          {/* Informações do Evento */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-12">
            <div className="flex items-center gap-3" style={{ color: colors.textOnDark }}>
              <div
                className="p-3 rounded-full backdrop-blur-sm"
                style={{ backgroundColor: colors.accentLight }}
              >
                <Calendar className="w-6 h-6" style={{ color: colors.accent }} />
              </div>
              <span className="font-inter text-lg font-medium">
                <EditableText
                  value={content.hero.date}
                  onChange={(v) => updateContent("hero.date", v)}
                  isEditing={isEditing}
                  trackingPath="hero.date"
                />
              </span>
            </div>

            <div
              className="hidden md:block w-px h-8"
              style={{ backgroundColor: `${colors.textOnDarkMuted}30` }}
            />

            <div className="flex items-center gap-3" style={{ color: colors.textOnDark }}>
              <div
                className="p-3 rounded-full backdrop-blur-sm"
                style={{ backgroundColor: colors.accentLight }}
              >
                <Clock className="w-6 h-6" style={{ color: colors.accent }} />
              </div>
              <span className="font-inter text-lg font-medium">
                <EditableText
                  value={content.hero.time}
                  onChange={(v) => updateContent("hero.time", v)}
                  isEditing={isEditing}
                  trackingPath="hero.time"
                />
              </span>
            </div>

            <div
              className="hidden md:block w-px h-8"
              style={{ backgroundColor: `${colors.textOnDarkMuted}30` }}
            />

            <div className="flex items-center gap-3" style={{ color: colors.textOnDark }}>
              <div
                className="p-3 rounded-full backdrop-blur-sm"
                style={{ backgroundColor: colors.accentLight }}
              >
                <Monitor className="w-6 h-6" style={{ color: colors.accent }} />
              </div>
              <span className="font-inter text-lg font-medium">
                <EditableText
                  value={content.hero.format}
                  onChange={(v) => updateContent("hero.format", v)}
                  isEditing={isEditing}
                  trackingPath="hero.format"
                />
              </span>
            </div>
          </div>

          {/* CTA Button */}
          <EditableLink
            href={content.cta.link}
            onHrefChange={(v) => updateContent("cta.link", v)}
            isEditing={isEditing}
            trackingPath="cta.link"
            onClick={() => trackConversion("hero.cta")}
            className="inline-flex items-center gap-3 px-10 py-5 text-white font-inter font-bold text-lg rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            <span
              style={{
                background: `linear-gradient(to right, ${colors.accent}, ${colors.accentHover})`,
                boxShadow: `0 25px 50px -12px ${colors.accent}80`,
              }}
              className="inline-flex items-center gap-3 px-10 py-5 rounded-full"
            >
              <EditableText
                value={content.hero.cta}
                onChange={(v) => updateContent("hero.cta", v)}
                isEditing={isEditing}
                trackingPath="hero.cta"
              />
              <ChevronRight className="w-5 h-5" />
            </span>
          </EditableLink>
        </div>

        {/* Decoração */}
        <div
          className="absolute top-20 left-20 w-72 h-72 rounded-full blur-3xl"
          style={{ backgroundColor: `${colors.accent}33` }}
        />
        <div
          className="absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl"
          style={{ backgroundColor: `${colors.secondary}33` }}
        />
      </section>

      {/* About Section */}
      <section className="py-24 px-6" style={{ backgroundColor: colors.background }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2
              className="font-playfair text-4xl md:text-5xl font-bold mb-6"
              style={{ color: colors.text }}
            >
              <EditableText
                value={content.about.title}
                onChange={(v) => updateContent("about.title", v)}
                isEditing={isEditing}
                trackingPath="about.title"
              />
            </h2>
            <div
              className="w-24 h-1 mx-auto"
              style={{ background: `linear-gradient(to right, ${colors.accent}, ${colors.primary})` }}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <p
                className="font-inter text-lg leading-relaxed"
                style={{ color: colors.textLight }}
              >
                <EditableText
                  value={content.about.description}
                  onChange={(v) => updateContent("about.description", v)}
                  isEditing={isEditing}
                  multiline
                  trackingPath="about.description"
                />
              </p>
            </div>

            {content.about.image && (
              <div className="relative">
                <div className="aspect-square rounded-2xl overflow-hidden">
                  {isEditing ? (
                    <EditableImage
                      value={content.about.image}
                      onChange={(v) => updateContent("about.image", v)}
                      isEditing={isEditing}
                      alt={content.about.imageAlt}
                      className="w-full h-full object-cover"
                      trackingPath="about.image"
                      maxSize={1024}
                    />
                  ) : (
                    <Image
                      src={content.about.image}
                      alt={content.about.imageAlt}
                      width={800}
                      height={800}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div
                  className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full blur-2xl -z-10"
                  style={{ backgroundColor: `${colors.accent}33` }}
                />
                <div
                  className="absolute -top-6 -left-6 w-32 h-32 rounded-full blur-2xl -z-10"
                  style={{ backgroundColor: `${colors.primary}33` }}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Learning Section */}
      <section
        className="py-24 px-6"
        style={{
          background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.background} 50%, ${colors.accent}10 100%)`,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2
              className="font-playfair text-4xl md:text-5xl font-bold mb-6"
              style={{ color: colors.text }}
            >
              <EditableText
                value={content.learning.title}
                onChange={(v) => updateContent("learning.title", v)}
                isEditing={isEditing}
                trackingPath="learning.title"
              />
            </h2>
            <div
              className="w-24 h-1 mx-auto"
              style={{ background: `linear-gradient(to right, ${colors.primary}, ${colors.accent})` }}
            />
          </div>

          <div className="space-y-6">
            {content.learning.items.map((item, index) => (
              <div
                key={index}
                className="group flex gap-6 p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-transparent"
                style={{
                  borderColor: `${colors.primary}10`,
                }}
              >
                <div className="flex-shrink-0">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.accent})` }}
                  >
                    {index + 1}
                  </div>
                </div>
                <div className="flex-1">
                  <p className="font-inter text-lg leading-relaxed" style={{ color: colors.textLight }}>
                    <EditableText
                      value={item}
                      onChange={(v) => {
                        const items = [...content.learning.items]
                        items[index] = v
                        updateContent("learning.items", items)
                      }}
                      isEditing={isEditing}
                      trackingPath={`learning.items[${index}]`}
                    />
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <CheckCircle2
                    className="w-6 h-6 group-hover:scale-110 transition-transform duration-300"
                    style={{ color: colors.accent }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Speakers Section */}
      <section
        className="py-24 px-6 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 50%, ${colors.backgroundDark} 100%)`,
        }}
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00ek0yMCA0NmMtMi4yMSAwLTQtMS43OS00LTRzMS43OS00IDQtNCA0IDEuNzkgNCA0LTEuNzkgNC00IDR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm mb-6"
              style={{
                backgroundColor: colors.accentLight,
                borderColor: `${colors.accent}50`,
              }}
            >
              <Users className="w-4 h-4" style={{ color: colors.accent }} />
              <span
                className="text-sm font-semibold tracking-wider uppercase"
                style={{ color: colors.accent }}
              >
                <EditableText
                  value={content.speakers.badge}
                  onChange={(v) => updateContent("speakers.badge", v)}
                  isEditing={isEditing}
                  trackingPath="speakers.badge"
                />
              </span>
            </div>
            <h2
              className="font-playfair text-4xl md:text-5xl font-bold mb-6"
              style={{ color: colors.textOnDark }}
            >
              <EditableText
                value={content.speakers.title}
                onChange={(v) => updateContent("speakers.title", v)}
                isEditing={isEditing}
                trackingPath="speakers.title"
              />
            </h2>
            <div
              className="w-24 h-1 mx-auto"
              style={{ background: `linear-gradient(to right, ${colors.accent}, ${colors.textOnDarkMuted})` }}
            />
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {content.speakers.items.map((speaker, index) => (
              <div
                key={index}
                className="group bg-white/5 backdrop-blur-sm rounded-2xl p-8 border transition-all duration-300 hover:transform hover:scale-105"
                style={{ borderColor: `${colors.textOnDarkMuted}30` }}
              >
                {speaker.image && (
                  <div className="relative mb-6">
                    <div className="aspect-square rounded-xl overflow-hidden">
                      {isEditing ? (
                        <EditableImage
                          value={speaker.image}
                          onChange={(v) => {
                            const items = [...content.speakers.items]
                            items[index] = { ...items[index], image: v }
                            updateContent("speakers.items", items)
                          }}
                          isEditing={isEditing}
                          alt={speaker.name}
                          className="w-full h-full object-cover"
                          trackingPath={`speakers.items[${index}].image`}
                          maxSize={512}
                        />
                      ) : (
                        <Image
                          src={speaker.image}
                          alt={speaker.name}
                          width={600}
                          height={600}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                )}

                <h3
                  className="font-playfair text-2xl font-bold mb-2"
                  style={{ color: colors.textOnDark }}
                >
                  <EditableText
                    value={speaker.name}
                    onChange={(v) => {
                      const items = [...content.speakers.items]
                      items[index] = { ...items[index], name: v }
                      updateContent("speakers.items", items)
                    }}
                    isEditing={isEditing}
                    trackingPath={`speakers.items[${index}].name`}
                  />
                </h3>
                <p className="font-inter font-semibold mb-4" style={{ color: colors.accent }}>
                  <EditableText
                    value={speaker.title}
                    onChange={(v) => {
                      const items = [...content.speakers.items]
                      items[index] = { ...items[index], title: v }
                      updateContent("speakers.items", items)
                    }}
                    isEditing={isEditing}
                    trackingPath={`speakers.items[${index}].title`}
                  />
                </p>
                <p
                  className="font-inter leading-relaxed mb-6"
                  style={{ color: colors.textOnDarkMuted }}
                >
                  <EditableText
                    value={speaker.description}
                    onChange={(v) => {
                      const items = [...content.speakers.items]
                      items[index] = { ...items[index], description: v }
                      updateContent("speakers.items", items)
                    }}
                    isEditing={isEditing}
                    multiline
                    trackingPath={`speakers.items[${index}].description`}
                  />
                </p>

                {speaker.linkedin && (
                  <EditableLink
                    href={speaker.linkedin}
                    onHrefChange={(v) => {
                      const items = [...content.speakers.items]
                      items[index] = { ...items[index], linkedin: v }
                      updateContent("speakers.items", items)
                    }}
                    isEditing={isEditing}
                    trackingPath={`speakers.items[${index}].linkedin`}
                    onClick={() => trackConversion("speaker.linkedin")}
                    className="inline-flex items-center gap-2 font-inter font-medium transition-colors duration-300"
                  >
                    <span style={{ color: colors.accent }}>
                      <EditableText
                        value={content.speakers.linkedinLabel}
                        onChange={(v) => updateContent("speakers.linkedinLabel", v)}
                        isEditing={isEditing}
                        trackingPath="speakers.linkedinLabel"
                      />
                    </span>
                    <ChevronRight className="w-4 h-4" style={{ color: colors.accent }} />
                  </EditableLink>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Agenda Section */}
      <section className="py-24 px-6" style={{ backgroundColor: colors.background }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2
              className="font-playfair text-4xl md:text-5xl font-bold mb-6"
              style={{ color: colors.text }}
            >
              <EditableText
                value={content.agenda.title}
                onChange={(v) => updateContent("agenda.title", v)}
                isEditing={isEditing}
                trackingPath="agenda.title"
              />
            </h2>
            <div
              className="w-24 h-1 mx-auto"
              style={{ background: `linear-gradient(to right, ${colors.primary}, ${colors.accent})` }}
            />
          </div>

          <div className="space-y-4">
            {content.agenda.items.map((item, index) => (
              <div
                key={index}
                className="group flex flex-col md:flex-row gap-6 p-6 rounded-xl hover:shadow-lg transition-all duration-300 border border-transparent"
                style={{
                  background: `linear-gradient(to right, ${colors.primary}10, ${colors.accent}10)`,
                }}
              >
                <div className="flex-shrink-0">
                  <div
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full shadow-md"
                    style={{ background: `linear-gradient(to right, ${colors.primary}, ${colors.primaryHover})` }}
                  >
                    <Clock className="w-4 h-4 text-white" />
                    <span className="font-inter font-bold text-white text-sm">
                      <EditableText
                        value={item.time}
                        onChange={(v) => {
                          const items = [...content.agenda.items]
                          items[index] = { ...items[index], time: v }
                          updateContent("agenda.items", items)
                        }}
                        isEditing={isEditing}
                        trackingPath={`agenda.items[${index}].time`}
                      />
                    </span>
                  </div>
                </div>

                <div className="flex-1">
                  <h3
                    className="font-playfair text-xl font-bold mb-2"
                    style={{ color: colors.text }}
                  >
                    <EditableText
                      value={item.title}
                      onChange={(v) => {
                        const items = [...content.agenda.items]
                        items[index] = { ...items[index], title: v }
                        updateContent("agenda.items", items)
                      }}
                      isEditing={isEditing}
                      trackingPath={`agenda.items[${index}].title`}
                    />
                  </h3>
                  <p className="font-inter leading-relaxed" style={{ color: colors.textLight }}>
                    <EditableText
                      value={item.description}
                      onChange={(v) => {
                        const items = [...content.agenda.items]
                        items[index] = { ...items[index], description: v }
                        updateContent("agenda.items", items)
                      }}
                      isEditing={isEditing}
                      trackingPath={`agenda.items[${index}].description`}
                    />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section
        className="py-24 px-6"
        style={{
          background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.background} 50%, ${colors.accent}10 100%)`,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2
              className="font-playfair text-4xl md:text-5xl font-bold mb-6"
              style={{ color: colors.text }}
            >
              <EditableText
                value={content.benefits.title}
                onChange={(v) => updateContent("benefits.title", v)}
                isEditing={isEditing}
                trackingPath="benefits.title"
              />
            </h2>
            <div
              className="w-24 h-1 mx-auto"
              style={{ background: `linear-gradient(to right, ${colors.accent}, ${colors.primary})` }}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {content.benefits.items.map((item, index) => (
              <div
                key={index}
                className="flex items-start gap-4 p-6 bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border"
                style={{ borderColor: `${colors.primary}10` }}
              >
                <div className="flex-shrink-0">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shadow-md"
                    style={{ background: `linear-gradient(135deg, ${colors.accent}, ${colors.accentHover})` }}
                  >
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p
                  className="font-inter leading-relaxed flex-1"
                  style={{ color: colors.textLight }}
                >
                  <EditableText
                    value={item}
                    onChange={(v) => {
                      const items = [...content.benefits.items]
                      items[index] = v
                      updateContent("benefits.items", items)
                    }}
                    isEditing={isEditing}
                    trackingPath={`benefits.items[${index}]`}
                  />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section
        className="relative py-32 px-6 overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryHover} 50%, ${colors.backgroundDark} 100%)`,
          backgroundImage: content.cta.image ? `url(${content.cta.image})` : undefined,
          backgroundSize: content.cta.image ? "cover" : undefined,
          backgroundPosition: content.cta.image ? "center" : undefined,
        }}
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00ek0yMCA0NmMtMi4yMSAwLTQtMS43OS00LTRzMS43OS00IDQtNCA0IDEuNzkgNCA0LTEuNzkgNC00IDR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm mb-8"
            style={{
              backgroundColor: colors.accentLight,
              borderColor: `${colors.accent}50`,
            }}
          >
            <Sparkles className="w-4 h-4" style={{ color: colors.accent }} />
            <span
              className="text-sm font-semibold tracking-wider uppercase"
              style={{ color: colors.accent }}
            >
              <EditableText
                value={content.cta.urgency}
                onChange={(v) => updateContent("cta.urgency", v)}
                isEditing={isEditing}
                trackingPath="cta.urgency"
              />
            </span>
          </div>

          <h2
            className="font-playfair text-4xl md:text-6xl font-bold mb-6 leading-tight"
            style={{ color: colors.textOnDark }}
          >
            <EditableText
              value={content.cta.title}
              onChange={(v) => updateContent("cta.title", v)}
              isEditing={isEditing}
              trackingPath="cta.title"
            />
          </h2>

          <p
            className="font-inter text-xl mb-12 max-w-3xl mx-auto leading-relaxed"
            style={{ color: colors.textOnDarkMuted }}
          >
            <EditableText
              value={content.cta.subtitle}
              onChange={(v) => updateContent("cta.subtitle", v)}
              isEditing={isEditing}
              multiline
              trackingPath="cta.subtitle"
            />
          </p>

          <EditableLink
            href={content.cta.link}
            onHrefChange={(v) => updateContent("cta.link", v)}
            isEditing={isEditing}
            trackingPath="cta.link"
            onClick={() => trackConversion("cta.button")}
            className="inline-flex items-center gap-3 px-12 py-6 text-white font-inter font-bold text-xl rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            <span
              style={{
                background: `linear-gradient(to right, ${colors.accent}, ${colors.accentHover})`,
                boxShadow: `0 25px 50px -12px ${colors.accent}80`,
              }}
              className="inline-flex items-center gap-3 px-12 py-6 rounded-full"
            >
              <EditableText
                value={content.cta.button}
                onChange={(v) => updateContent("cta.button", v)}
                isEditing={isEditing}
                trackingPath="cta.button"
              />
              <ChevronRight className="w-6 h-6" />
            </span>
          </EditableLink>
        </div>

        <div
          className="absolute top-20 left-20 w-72 h-72 rounded-full blur-3xl"
          style={{ backgroundColor: `${colors.accent}33` }}
        />
        <div
          className="absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl"
          style={{ backgroundColor: `${colors.secondary}33` }}
        />
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4">
            <p className="font-inter text-gray-400">
              <EditableText
                value={content.footer.text}
                onChange={(v) => updateContent("footer.text", v)}
                isEditing={isEditing}
                trackingPath="footer.text"
              />
            </p>
            <div className="flex items-center justify-center gap-6">
              <EditableLink
                href={content.footer.privacyLink}
                onHrefChange={(v) => updateContent("footer.privacyLink", v)}
                isEditing={isEditing}
                trackingPath="footer.privacyLink"
                onClick={() => trackConversion("footer.privacy")}
                className="font-inter text-gray-400 hover:text-amber-400 transition-colors duration-300"
              >
                <EditableText
                  value={content.footer.privacyText}
                  onChange={(v) => updateContent("footer.privacyText", v)}
                  isEditing={isEditing}
                  trackingPath="footer.privacyText"
                />
              </EditableLink>
              <span className="text-gray-600">•</span>
              <EditableLink
                href={content.footer.termsLink}
                onHrefChange={(v) => updateContent("footer.termsLink", v)}
                isEditing={isEditing}
                trackingPath="footer.termsLink"
                onClick={() => trackConversion("footer.terms")}
                className="font-inter text-gray-400 hover:text-amber-400 transition-colors duration-300"
              >
                <EditableText
                  value={content.footer.termsText}
                  onChange={(v) => updateContent("footer.termsText", v)}
                  isEditing={isEditing}
                  trackingPath="footer.termsText"
                />
              </EditableLink>
            </div>
          </div>
        </div>
      </footer>
      </div>
    </>
  )
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  )
}
