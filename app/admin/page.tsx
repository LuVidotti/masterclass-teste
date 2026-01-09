"use client"

import { useState, useEffect } from "react"

interface Lead {
  id: string
  name: string
  email: string
  phone?: string
  message?: string
  source?: string
  timestamp: string
  ip?: string
}

interface Conversion {
  id: string
  ip: string
  city?: string
  region?: string
  country?: string
  timestamp: string
  element?: string
  page?: string
}

interface LeadsStats {
  total: number
  last24h: number
  last7d: number
  last30d: number
}

interface ConversionsStats {
  total: number
  uniqueIPs: number
  last24h: number
  last7d: number
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"leads" | "conversions" | "edits">("leads")

  // Leads state
  const [leads, setLeads] = useState<Lead[]>([])
  const [leadsStats, setLeadsStats] = useState<LeadsStats | null>(null)
  const [leadsLoading, setLeadsLoading] = useState(false)

  // Conversions state
  const [conversions, setConversions] = useState<Conversion[]>([])
  const [conversionsStats, setConversionsStats] = useState<ConversionsStats | null>(null)
  const [conversionsLoading, setConversionsLoading] = useState(false)

  // Edits state
  const [edits, setEdits] = useState<{ type: string; path: string; oldValue: string; newValue: string; timestamp: string }[]>([])
  const [editsLoading, setEditsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })

      if (res.ok) {
        setIsAuthenticated(true)
        sessionStorage.setItem("admin_auth", "true")
      } else {
        setError("Senha incorreta")
      }
    } catch {
      setError("Erro ao autenticar")
    } finally {
      setLoading(false)
    }
  }

  const fetchLeads = async () => {
    setLeadsLoading(true)
    try {
      const res = await fetch(`/api/leads?password=${password}`)
      if (res.ok) {
        const data = await res.json()
        setLeads(data.leads || [])
        setLeadsStats(data.stats || null)
      }
    } catch (err) {
      console.error("Error fetching leads:", err)
    } finally {
      setLeadsLoading(false)
    }
  }

  const fetchConversions = async () => {
    setConversionsLoading(true)
    try {
      const res = await fetch(`/api/conversions?password=${password}`)
      if (res.ok) {
        const data = await res.json()
        setConversions(data.conversions || [])
        setConversionsStats(data.stats || null)
      }
    } catch (err) {
      console.error("Error fetching conversions:", err)
    } finally {
      setConversionsLoading(false)
    }
  }

  const fetchEdits = async () => {
    setEditsLoading(true)
    try {
      const res = await fetch(`/api/tracking?password=${password}`)
      if (res.ok) {
        const data = await res.json()
        setEdits(data.edits || [])
      }
    } catch (err) {
      console.error("Error fetching edits:", err)
    } finally {
      setEditsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchLeads()
      fetchConversions()
      fetchEdits()
    }
  }, [isAuthenticated])

  const clearLeads = async () => {
    if (!confirm("Tem certeza que deseja limpar todos os leads? Esta ação não pode ser desfeita.")) {
      return
    }

    try {
      const res = await fetch(`/api/leads?password=${password}`, { method: "DELETE" })
      if (res.ok) {
        setLeads([])
        setLeadsStats({ total: 0, last24h: 0, last7d: 0, last30d: 0 })
      }
    } catch (err) {
      console.error("Error clearing leads:", err)
    }
  }

  const clearConversions = async () => {
    if (!confirm("Tem certeza que deseja limpar todas as conversões? Esta ação não pode ser desfeita.")) {
      return
    }

    try {
      const res = await fetch(`/api/conversions?password=${password}`, { method: "DELETE" })
      if (res.ok) {
        setConversions([])
        setConversionsStats({ total: 0, uniqueIPs: 0, last24h: 0, last7d: 0 })
      }
    } catch (err) {
      console.error("Error clearing conversions:", err)
    }
  }

  const exportLeadsCSV = () => {
    if (leads.length === 0) return

    const headers = ["ID", "Nome", "Email", "Telefone", "Mensagem", "Fonte", "Data", "IP"]
    const rows = leads.map((lead) => [
      lead.id,
      lead.name,
      lead.email,
      lead.phone || "",
      lead.message || "",
      lead.source || "",
      new Date(lead.timestamp).toLocaleString("pt-BR"),
      lead.ip || "",
    ])

    const csv = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportConversionsCSV = () => {
    if (conversions.length === 0) return

    const headers = ["ID", "IP", "Cidade", "Estado", "País", "Elemento", "Página", "Data"]
    const rows = conversions.map((conv) => [
      conv.id,
      conv.ip,
      conv.city || "",
      conv.region || "",
      conv.country || "",
      conv.element || "",
      conv.page || "",
      new Date(conv.timestamp).toLocaleString("pt-BR"),
    ])

    const csv = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `conversions_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-xl p-8 w-full max-w-md">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6 text-center">
            Painel Administrativo
          </h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Senha de Administrador
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600
                  bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white
                  focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Digite a senha..."
                autoFocus
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg
                font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-900">
      {/* Header */}
      <header className="bg-white dark:bg-zinc-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
            Painel Administrativo
          </h1>
          <button
            onClick={() => {
              setIsAuthenticated(false)
              sessionStorage.removeItem("admin_auth")
            }}
            className="px-4 py-2 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900
              dark:hover:text-white transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("leads")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "leads"
                ? "bg-purple-600 text-white"
                : "bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700"
            }`}
          >
            Leads
          </button>
          <button
            onClick={() => setActiveTab("conversions")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "conversions"
                ? "bg-purple-600 text-white"
                : "bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700"
            }`}
          >
            Conversões
          </button>
          <button
            onClick={() => setActiveTab("edits")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "edits"
                ? "bg-purple-600 text-white"
                : "bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700"
            }`}
          >
            Histórico de Edições
          </button>
        </div>

        {/* Leads Tab */}
        {activeTab === "leads" && (
          <div className="space-y-6">
            {/* Stats */}
            {leadsStats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Total</p>
                  <p className="text-2xl font-bold text-zinc-900 dark:text-white">{leadsStats.total}</p>
                </div>
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Últimas 24h</p>
                  <p className="text-2xl font-bold text-green-600">{leadsStats.last24h}</p>
                </div>
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Últimos 7 dias</p>
                  <p className="text-2xl font-bold text-blue-600">{leadsStats.last7d}</p>
                </div>
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Últimos 30 dias</p>
                  <p className="text-2xl font-bold text-purple-600">{leadsStats.last30d}</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={fetchLeads}
                disabled={leadsLoading}
                className="px-4 py-2 bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300
                  rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors disabled:opacity-50"
              >
                {leadsLoading ? "Carregando..." : "Atualizar"}
              </button>
              <button
                onClick={exportLeadsCSV}
                disabled={leads.length === 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700
                  transition-colors disabled:opacity-50"
              >
                Exportar CSV
              </button>
              <button
                onClick={clearLeads}
                disabled={leads.length === 0}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700
                  transition-colors disabled:opacity-50"
              >
                Limpar Todos
              </button>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-zinc-50 dark:bg-zinc-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        Nome
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        Telefone
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        Fonte
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        Data
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-700">
                    {leads.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                          Nenhum lead registrado ainda
                        </td>
                      </tr>
                    ) : (
                      leads.slice().reverse().map((lead) => (
                        <tr key={lead.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-700/50">
                          <td className="px-4 py-3 text-sm text-zinc-900 dark:text-white font-medium">
                            {lead.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                            {lead.email}
                          </td>
                          <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                            {lead.phone || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                            {lead.source || "website"}
                          </td>
                          <td className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                            {formatDate(lead.timestamp)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Conversions Tab */}
        {activeTab === "conversions" && (
          <div className="space-y-6">
            {/* Stats */}
            {conversionsStats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Total</p>
                  <p className="text-2xl font-bold text-zinc-900 dark:text-white">{conversionsStats.total}</p>
                </div>
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">IPs Únicos</p>
                  <p className="text-2xl font-bold text-blue-600">{conversionsStats.uniqueIPs}</p>
                </div>
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Últimas 24h</p>
                  <p className="text-2xl font-bold text-green-600">{conversionsStats.last24h}</p>
                </div>
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Últimos 7 dias</p>
                  <p className="text-2xl font-bold text-purple-600">{conversionsStats.last7d}</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={fetchConversions}
                disabled={conversionsLoading}
                className="px-4 py-2 bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300
                  rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors disabled:opacity-50"
              >
                {conversionsLoading ? "Carregando..." : "Atualizar"}
              </button>
              <button
                onClick={exportConversionsCSV}
                disabled={conversions.length === 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700
                  transition-colors disabled:opacity-50"
              >
                Exportar CSV
              </button>
              <button
                onClick={clearConversions}
                disabled={conversions.length === 0}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700
                  transition-colors disabled:opacity-50"
              >
                Limpar Todos
              </button>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-zinc-50 dark:bg-zinc-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        IP
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        Localização
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        Elemento
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
                        Data
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-700">
                    {conversions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                          Nenhuma conversão registrada ainda
                        </td>
                      </tr>
                    ) : (
                      conversions.slice().reverse().map((conv) => (
                        <tr key={conv.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-700/50">
                          <td className="px-4 py-3 text-sm text-zinc-900 dark:text-white font-mono">
                            {conv.ip}
                          </td>
                          <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                            {[conv.city, conv.region, conv.country].filter(Boolean).join(", ") || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                            {conv.element || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                            {formatDate(conv.timestamp)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Edits Tab */}
        {activeTab === "edits" && (
          <div className="space-y-6">
            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={fetchEdits}
                disabled={editsLoading}
                className="px-4 py-2 bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300
                  rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors disabled:opacity-50"
              >
                {editsLoading ? "Carregando..." : "Atualizar"}
              </button>
            </div>

            {/* List */}
            <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm overflow-hidden">
              {edits.length === 0 ? (
                <div className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                  Nenhuma edição registrada ainda
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-700">
                  {edits.slice().reverse().map((edit, index) => (
                    <div key={index} className="p-4 hover:bg-zinc-50 dark:hover:bg-zinc-700/50">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 text-xs rounded-full ${
                              edit.type === "edit" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300" :
                              edit.type === "image-upload" ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300" :
                              "bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300"
                            }`}>
                              {edit.type}
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono truncate">
                              {edit.path}
                            </span>
                          </div>
                          {edit.type === "edit" && (
                            <div className="text-sm space-y-1">
                              <p className="text-red-600 dark:text-red-400 line-through truncate">
                                {edit.oldValue}
                              </p>
                              <p className="text-green-600 dark:text-green-400 truncate">
                                {edit.newValue}
                              </p>
                            </div>
                          )}
                          {edit.type === "image-upload" && (
                            <p className="text-sm text-green-600 dark:text-green-400">
                              {edit.newValue}
                            </p>
                          )}
                        </div>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                          {formatDate(edit.timestamp)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
