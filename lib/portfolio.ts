// Todo o conteúdo do perfil mora aqui. Edite à vontade.
export const currentRole = {
  company: "Hightech",
  title: "Desenvolvedor de Software",
  startDate: "2026-09-01",
  period: "Set 2026 — atual",
  technologies: ["NestJS", "React", "Node.js", "TypeScript"],
  description:
    "Desenvolvimento full stack de projetos internos, atuando nas interfaces, nas regras de negócio e na integração entre front-end e back-end.",
};

export const socialLinks = {
  email: "higorwilvert16@gmail.com",
  github: "https://github.com/higorwilvert",
  linkedin: "https://www.linkedin.com/in/higor-wilvert-a3b382257/",
  phone: "tel:+5549998361882",
  phoneLabel: "+55 (49) 99836-1882",
};

export const navigation = [
  { name: "perfil", href: "#perfil" },
  { name: "projetos", href: "#projetos" },
  { name: "trajetória", href: "#trajetoria" },
  { name: "amigos", href: "#amigos" },
  { name: "recados", href: "#recados" },
];

// Abas do "sobre mim", no formato chave: valor do perfil antigo.
export const profileTabs = {
  social: [
    { label: "relacionamento", value: "sério com o back-end" },
    { label: "estilo", value: "Full Stack, com foco em back-end" },
    { label: "interesses", value: "APIs, bancos de dados, interfaces bem-feitas e aprender coisa nova" },
    { label: "estou aqui para", value: "projetos legais, boas conversas e networking" },
    { label: "humor", value: "ótimo quando o build passa de primeira" },
    { label: "país", value: "Brasil (SC)" },
  ],
  profissional: [
    { label: "profissão", value: "Desenvolvedor de software" },
    { label: "empresa", value: `${currentRole.company}, desde set/2026` },
    { label: "área", value: "Full stack com foco em back-end" },
    { label: "no dia a dia", value: "NestJS, React, Node.js, TypeScript e SQL" },
    { label: "da regra ao dado", value: "APIs, integrações e bancos de dados pensados para o mundo real" },
    { label: "do desktop à web", value: "experiência em várias plataformas para escolher o que faz sentido" },
  ],
  pessoal: [
    { label: "aparência", value: "óculos e moletom (vide foto)" },
    { label: "primeiro código", value: "aplicações desktop em C++ com Qt" },
    { label: "trilha sonora", value: "a que estiver tocando no player aí do lado" },
    { label: "me irrita", value: "bug que só acontece em produção" },
    { label: "lema", value: "aprender, testar e refinar, sempre" },
  ],
};

export type Project = {
  title: string;
  category: string;
  description: string;
  technologies: string[];
  features: string[];
  image: string;
  website?: string;
  tint: string;
};

export const featuredProject: Project & { screenshot: string; domain: string } = {
  title: "Kiwi Play",
  category: "Projeto de TCC",
  description:
    "Uma plataforma para conectar jogadores de padel, beach tennis, tênis e pickleball. Encontre parceiros, organize partidas e acompanhe sua evolução no esporte.",
  technologies: ["React", "NestJS", "PostgreSQL", "React Native"],
  features: ["Parceiros e partidas", "Rating e recomendações", "Aplicações web e mobile"],
  image: "/projects/kiwi-logo.svg",
  screenshot: "/projects/kiwi.webp",
  website: "https://kiwisports.com.br",
  domain: "kiwisports.com.br",
  tint: "#d8f36a",
};

// Landing page e marca. O vídeo é o próprio site sendo percorrido.
export const brandProject = {
  id: "projeto-blu",
  title: "Blu Wilvert",
  category: "Landing page e marca",
  description:
    "Site e identidade visual de Jean (Blu) Wilvert, corretor de imóveis em Chapecó. Conforme a página rola, o sol se põe no prédio e a câmera entra no apartamento até a vista da cidade.",
  technologies: ["Next.js", "React", "TypeScript", "Supabase", "Blender"],
  features: [
    "Filme 3D guiado pela rolagem",
    "Catálogo com painel para cadastrar imóveis",
    "Posição do sol calculada para Chapecó",
    "Logo, cores e tipografia da marca",
  ],
  tab: "Blu Wilvert | Imóveis em Chapecó",
  video: "/projects/blu.mp4",
  poster: "/projects/blu.webp",
  logo: "/projects/blu-logo.svg",
  palette: ["#0d1736", "#14224f", "#ffcf9e", "#e6ecf6"],
};

export const projects: Project[] = [
  {
    title: "Talk Language",
    category: "Aprendizado de idiomas",
    description:
      "Uma plataforma gamificada para tornar o aprendizado de idiomas mais leve e envolvente.",
    technologies: ["React", "Node.js"],
    features: ["Exercícios de vocabulário", "Progresso e gamificação"],
    image: "/talklanguage.png",
    tint: "#ffffff",
  },
  {
    title: "Loopin",
    category: "Em desenvolvimento",
    description:
      "Um lugar para organizar assinaturas e gastos fixos, entender suas despesas e planejar os próximos passos.",
    technologies: ["Gestão de assinaturas"],
    features: ["Dashboard de gastos", "Filtros e exportação"],
    image: "/loopin.webp",
    tint: "#faf8f3",
  },
  {
    title: "Mãozinha",
    category: "Tecnologia para ONGs",
    description:
      "Aplicativo para facilitar a gestão de ONGs, com notificações e automações para o dia a dia.",
    technologies: ["Swift", "Node-RED"],
    features: ["Gestão de organizações", "Notificações e automações"],
    image: "/Maozinha.png",
    tint: "#8cae6b",
  },
];

export const experiences = [
  {
    title: currentRole.title,
    company: currentRole.company,
    period: currentRole.period,
    current: true,
    color: "#13a3ec",
    technologies: currentRole.technologies,
    achievements: [currentRole.description],
  },
  {
    title: "Desenvolvedor Full Stack Júnior",
    company: "Epicora",
    period: "Jul 2025 — jul 2026",
    color: "#4cbf2f",
    technologies: ["NestJS", "React", "Node.js", "MongoDB"],
    achievements: [
      "Desenvolvimento de APIs REST, interfaces responsivas e integrações entre front-end e back-end.",
      "Autenticação com JWT e testes unitários e de integração.",
    ],
  },
  {
    title: "Desenvolvedor de Software Júnior",
    company: "Gamatec",
    period: "Nov 2024 — jul 2025",
    color: "#ff9a1f",
    technologies: ["C++", "Qt", "React", "SQL Server"],
    achievements: [
      "Aplicações de força de vendas multiplataforma e evolução de sistemas web.",
      "Otimização de consultas SQL e colaboração com QA e analistas.",
    ],
  },
  {
    title: "Assistente de Programação",
    company: "Gamatec",
    period: "Ago 2023 — nov 2024",
    color: "#ff9a1f",
    technologies: ["C++", "Qt", "SQL Server"],
    achievements: [
      "Aplicações desktop para automação comercial, relatórios e scripts SQL.",
      "Apoio à documentação técnica e aos testes de funcionalidades.",
    ],
  },
  {
    title: "Assistente Administrativo",
    company: "Vértice",
    period: "Jun 2022 — fev 2023",
    color: "#9b5cf0",
    technologies: [] as string[],
    achievements: [
      "Rotinas financeiras, relatórios e organização documental, com apoio de planilhas e sistemas de gestão.",
    ],
  },
];

// Comunidades do perfil: piadas internas de dev. Troque pelas suas.
export const communities = [
  { name: "Eu ❤ TypeScript", color: "#3178c6", glyph: "TS" },
  { name: "Odeio bug de sexta-feira", color: "#e5484d", glyph: "🐛" },
  { name: "Sobrevivi ao C++", color: "#00599c", glyph: "++" },
  { name: "Commit pequeno, alegria grande", color: "#f05032", glyph: "⎇" },
  { name: "Back-end também é design", color: "#4cbf2f", glyph: "{ }" },
  { name: "Café é dependência de produção", color: "#8a5a3c", glyph: "☕" },
];
