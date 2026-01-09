import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

// Conteúdo padrão para reset
const DEFAULT_CONTENT = {
  "eventName": "Masterclass de Transformação Digital",
  "companyName": "Masterclass Exclusiva",
  "companyLogo": "",
  "hero": {
    "tag": "EVENTO EXCLUSIVO",
    "title": "Masterclass de Transformação Digital",
    "subtitle": "Aprenda estratégias avançadas com os maiores especialistas do mercado",
    "date": "15 de Março de 2026",
    "time": "19h00 - 22h00",
    "format": "100% Online e Ao Vivo",
    "image": "/hero-bg.jpg",
    "cta": "Garantir Minha Vaga Agora"
  },
  "about": {
    "title": "Uma Experiência de Aprendizado Exclusiva",
    "description": "Esta masterclass foi desenvolvida para profissionais que desejam estar à frente das transformações do mercado. Através de casos reais, estratégias comprovadas e insights valiosos, você terá acesso a conhecimentos que normalmente só estão disponíveis em consultorias de alto nível.",
    "image": "/about-image.jpg",
    "imageAlt": "Participantes em masterclass exclusiva"
  },
  "learning": {
    "title": "O Que Você Vai Dominar",
    "items": [
      "Estratégias avançadas de transformação digital aplicadas em empresas líderes de mercado",
      "Framework exclusivo para implementação de inovação com resultados mensuráveis em 90 dias",
      "Técnicas de liderança digital utilizadas por executivos C-Level das maiores corporações",
      "Metodologias ágeis personalizadas para escalar seu negócio de forma sustentável",
      "Análise profunda de cases reais de sucesso e fracasso no processo de digitalização"
    ]
  },
  "speakers": {
    "badge": "Especialistas de Renome",
    "title": "Seus Mentores",
    "linkedinLabel": "Ver LinkedIn",
    "items": [
      {
        "name": "Dr. Ricardo Mendes",
        "title": "CEO da TechInnovate",
        "description": "PhD em Transformação Digital pela Harvard Business School. Mais de 20 anos liderando projetos de inovação em Fortune 500.",
        "image": "/speaker-1.jpg",
        "linkedin": "https://linkedin.com"
      },
      {
        "name": "Marina Silva",
        "title": "Chief Digital Officer",
        "description": "Reconhecida como uma das 10 executivas mais influentes em tecnologia. Responsável pela transformação digital de empresas bilionárias.",
        "image": "/speaker-2.jpg",
        "linkedin": "https://linkedin.com"
      },
      {
        "name": "Prof. Carlos Andrade",
        "title": "Especialista em Inovação",
        "description": "Professor convidado no MIT e Stanford. Autor de 5 best-sellers sobre inovação e estratégia digital.",
        "image": "/speaker-3.jpg",
        "linkedin": "https://linkedin.com"
      }
    ]
  },
  "agenda": {
    "title": "Agenda Exclusiva",
    "items": [
      {
        "time": "19h00 - 19h15",
        "title": "Abertura e Boas-Vindas",
        "description": "Apresentação da metodologia e objetivos da masterclass"
      },
      {
        "time": "19h15 - 20h00",
        "title": "Módulo 1: Fundamentos da Transformação",
        "description": "Estratégias e frameworks essenciais para começar sua jornada digital"
      },
      {
        "time": "20h00 - 20h45",
        "title": "Módulo 2: Implementação Prática",
        "description": "Cases reais e metodologias aplicadas em empresas líderes"
      },
      {
        "time": "20h45 - 21h00",
        "title": "Intervalo e Networking",
        "description": "Momento para conexões e troca de experiências"
      },
      {
        "time": "21h00 - 21h45",
        "title": "Módulo 3: Aceleração e Resultados",
        "description": "Técnicas avançadas para escalar e mensurar resultados"
      },
      {
        "time": "21h45 - 22h00",
        "title": "Encerramento e Q&A Exclusivo",
        "description": "Sessão de perguntas e respostas com os palestrantes"
      }
    ]
  },
  "benefits": {
    "title": "Investimento em Sua Carreira",
    "items": [
      "Certificado digital de participação reconhecido",
      "Material exclusivo em PDF com frameworks e templates",
      "Acesso vitalício à gravação da masterclass",
      "Comunidade privada com outros participantes",
      "Sessão bônus: Consultoria em grupo (60 minutos)"
    ]
  },
  "cta": {
    "title": "Vagas Limitadas",
    "subtitle": "Esta é uma oportunidade exclusiva para profissionais que desejam se destacar no mercado",
    "urgency": "Apenas 100 vagas disponíveis",
    "button": "Garantir Minha Vaga Agora",
    "link": "https://inscricao.exemplo.com",
    "image": "/cta-bg.jpg"
  },
  "footer": {
    "text": "© 2026 Masterclass Exclusiva. Todos os direitos reservados.",
    "privacyText": "Política de Privacidade",
    "privacyLink": "/privacidade",
    "termsText": "Termos de Uso",
    "termsLink": "/termos"
  },
  "colors": {
    "primary": "#7c3aed",
    "primaryHover": "#6d28d9",
    "secondary": "#8b5cf6",
    "accent": "#f59e0b",
    "accentHover": "#d97706",
    "accentLight": "rgba(245, 158, 11, 0.2)",
    "background": "#ffffff",
    "backgroundDark": "#581c87",
    "text": "#1f2937",
    "textLight": "#6b7280",
    "textOnDark": "#ffffff",
    "textOnDarkMuted": "#e9d5ff"
  },
  "seo": {
    "title": "Masterclass Exclusiva de Transformação Digital",
    "description": "Participe da masterclass mais aguardada do ano e aprenda estratégias avançadas com os maiores especialistas do mercado",
    "keywords": "masterclass, transformação digital, inovação, liderança digital, estratégia",
    "ogImage": "/og-image.jpg",
    "url": "https://masterclass.exemplo.com",
    "canonical": ""
  },
  "scripts": {
    "metaPixelId": "",
    "googleTagManagerId": "",
    "googleAnalyticsId": "",
    "headScripts": "",
    "bodyStartScripts": "",
    "bodyEndScripts": ""
  }
}

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()

    const editPassword = process.env.EDIT_PASSWORD
    const adminPassword = process.env.ADMIN_PASSWORD

    if (password !== editPassword && password !== adminPassword) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const contentPath = path.join(process.cwd(), "data", "content.json")

    // Criar backup
    const backupPath = path.join(process.cwd(), "data", `content-backup-${Date.now()}.json`)
    if (fs.existsSync(contentPath)) {
      fs.copyFileSync(contentPath, backupPath)
    }

    // Resetar
    fs.writeFileSync(contentPath, JSON.stringify(DEFAULT_CONTENT, null, 2))

    return NextResponse.json({ success: true, content: DEFAULT_CONTENT })
  } catch {
    return NextResponse.json({ error: "Failed to reset" }, { status: 500 })
  }
}
