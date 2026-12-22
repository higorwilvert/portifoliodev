import { Briefcase, Check, FolderHeart, Github, Heart, Linkedin, Mail, MessageSquareText, Phone, Smile, Snowflake, Users } from "lucide-react";
import Image from "next/image";
import type { ComponentType, CSSProperties, ReactNode } from "react";
import { DiMsqlServer } from "react-icons/di";
import {
  SiCplusplus, SiFigma, SiGit, SiGithub, SiJavascript, SiLinux, SiMongodb, SiNestjs, SiNextdotjs,
  SiNodedotjs, SiPostgresql, SiPrisma, SiQt, SiReact, SiSwift, SiTailwindcss, SiTypescript,
} from "react-icons/si";
import { brandProject, communities, currentRole, experiences, featuredProject, navigation, profileTabs, projects, socialLinks } from "@/lib/portfolio";
import { RoomButton } from "./room";
import Guestbook from "./guestbook";
import { Aquarium, PostIt } from "./toys";
import { Film, NowPlaying, NudgeButton, OnlineButton, ProfileTabs, SoundToggle, VisitCounter } from "./widgets";

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean; color?: string }>;

const friends: { name: string; icon: Icon; color: string }[] = [
  { name: "Node.js", icon: SiNodedotjs, color: "#5fa04e" },
  { name: "NestJS", icon: SiNestjs, color: "#e0234e" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178c6" },
  { name: "React", icon: SiReact, color: "#149eca" },
  { name: "Next.js", icon: SiNextdotjs, color: "#111111" },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#4169e1" },
  { name: "SQL Server", icon: DiMsqlServer, color: "#cc2927" },
  { name: "MongoDB", icon: SiMongodb, color: "#47a248" },
  { name: "Prisma", icon: SiPrisma, color: "#2d3748" },
  { name: "JavaScript", icon: SiJavascript, color: "#c9a800" },
  { name: "Tailwind", icon: SiTailwindcss, color: "#06b6d4" },
  { name: "C++", icon: SiCplusplus, color: "#00599c" },
  { name: "Qt", icon: SiQt, color: "#2fa83f" },
  { name: "Swift", icon: SiSwift, color: "#f05138" },
  { name: "Git", icon: SiGit, color: "#f05032" },
  { name: "GitHub", icon: SiGithub, color: "#181717" },
  { name: "Linux", icon: SiLinux, color: "#333333" },
  { name: "Figma", icon: SiFigma, color: "#f24e1e" },
];

function Panel({ id, title, count, children, className = "" }: { id?: string; title: string; count?: number; children: ReactNode; className?: string }) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} className={`panel ${className}`} aria-labelledby={headingId}>
      <h2 id={headingId} className="panel-title">
        {title}
        {count !== undefined && <span className="panel-count"> ({count})</span>}
      </h2>
      <div className="panel-body">{children}</div>
    </section>
  );
}

function Facts({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="facts">
      {rows.map((row) => (
        <div key={row.label}>
          <dt>{row.label}:</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="tags" aria-label="Tecnologias">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a href="#perfil" className="logo" aria-label="Higor Wilvert, início do perfil">
          <span className="logo-orb">
            <Image src="/LogoHWBranco.png" alt="" width={36} height={36} />
          </span>
          <span className="logo-word">higor</span>
        </a>
        <nav className="topnav" aria-label="Navegação principal">
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.name}
            </a>
          ))}
        </nav>
        <div className="topbar-right">
          <RoomButton />
          <OnlineButton />
          <SoundToggle />
        </div>
      </div>
    </header>
  );
}

export function ProfileHero() {
  return (
    <section id="perfil" className="hero-card" aria-labelledby="hero-title">
      <div className="hero-photo">
        <Image src="/euu.webp" alt="Foto de Higor Wilvert, de óculos e moletom azul-marinho" width={220} height={260} fetchPriority="low" />
        <span className="status-badge">
          <span className="dot" aria-hidden="true" /> disponível para conversar
        </span>
      </div>
      <div className="hero-copy">
        <h1 id="hero-title" className="wordmark">
          <span className="wordmark-text">
            <span>higor</span> <span>wilvert</span>
          </span>
          <span className="beta" aria-hidden="true">
            beta
          </span>
        </h1>
        <p className="hero-role">
          Desenvolvedor full stack com foco em back-end. Atualmente na <strong>{currentRole.company}</strong>, conectando boas ideias a
          soluções que funcionam, das APIs às interfaces.
        </p>
        <NowPlaying />
        <div className="hero-actions">
          <a href="#projetos" className="btn btn-aqua">
            <FolderHeart size={17} aria-hidden="true" />
            ver projetos
          </a>
          <a href="#recados" className="btn">
            <MessageSquareText size={17} aria-hidden="true" />
            deixar um recado
          </a>
          <NudgeButton />
        </div>
        <ul className="karma" aria-label="Avaliação dos amigos">
          <li>
            <span>confiável</span>
            <span className="karma-icons smile" aria-hidden="true">
              <Smile size={17} />
              <Smile size={17} />
              <Smile size={17} />
            </span>
          </li>
          <li>
            <span>legal</span>
            <span className="karma-icons ice" aria-hidden="true">
              <Snowflake size={17} />
              <Snowflake size={17} />
              <Snowflake size={17} />
            </span>
          </li>
          <li>
            <span>nerd</span>
            <span className="karma-icons heart" aria-hidden="true">
              <Heart size={17} />
              <Heart size={17} />
              <Heart size={17} />
            </span>
          </li>
        </ul>
      </div>
      <PostIt color="yellow" tilt={4} className="postit-hero">
        <p className="postit-title">to-do 2026</p>
        <ul>
          <li className="done">entrar na {currentRole.company}</li>
          <li className="done">colocar a Kiwi no ar</li>
          <li>dominar o mundo</li>
        </ul>
      </PostIt>
    </section>
  );
}

export function Sidebar() {
  const menu = [
    { label: "perfil", href: "#perfil", icon: Smile },
    { label: "projetos", href: "#projetos", icon: FolderHeart, count: projects.length + 2 },
    { label: "trajetória", href: "#trajetoria", icon: Briefcase, count: experiences.length },
    { label: "amigos", href: "#amigos", icon: Users, count: friends.length },
    { label: "recados", href: "#recados", icon: MessageSquareText },
  ];
  return (
    <aside className="sidebar" aria-label="Menu do perfil">
      <div className="panel side-card">
        <p className="side-name">Higor Wilvert</p>
        <p className="side-meta">{currentRole.title}, Brasil</p>
        <ul className="side-menu">
          {menu.map(({ label, href, icon: MenuIcon, count }) => (
            <li key={href}>
              <a href={href}>
                <MenuIcon size={16} aria-hidden="true" />
                {label}
                {count !== undefined && <span>({count})</span>}
              </a>
            </li>
          ))}
        </ul>
        <div className="side-links">
          <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
            <Github size={15} aria-hidden="true" /> GitHub
          </a>
          <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
            <Linkedin size={15} aria-hidden="true" /> LinkedIn
          </a>
        </div>
      </div>
      <div className="panel side-card">
        <VisitCounter />
        <p className="side-connection">conexão: 56 kbps (mentira, é fibra)</p>
      </div>
      <div className="panel side-card">
        <p className="side-label">aquário</p>
        <Aquarium />
      </div>
      <PostIt color="pink" tilt={-4} className="postit-side">
        me chama pra um café ☕ ou pra um projeto novo!
      </PostIt>
    </aside>
  );
}

export function AboutPanel() {
  return (
    <Panel id="sobre" title="sobre mim">
      <div className="quem-sou">
        <h3>quem sou eu</h3>
        <p>
          Comecei no desenvolvimento desktop com C++, Qt e SQL Server e, com o tempo, fui para a web com Node.js, NestJS e React. Hoje faço parte
          da {currentRole.company}, onde gosto de trabalhar perto do problema, trocar ideias com a equipe e encontrar soluções simples de manter e
          evoluir.
        </p>
      </div>
      <ProfileTabs
        tabs={[
          { id: "social", label: "social", content: <Facts rows={profileTabs.social} /> },
          { id: "profissional", label: "profissional", content: <Facts rows={profileTabs.profissional} /> },
          { id: "pessoal", label: "pessoal", content: <Facts rows={profileTabs.pessoal} /> },
        ]}
      />
    </Panel>
  );
}

export function ProjectsPanel() {
  const p = featuredProject;
  const blu = brandProject;
  return (
    <Panel id="projetos" title="álbum de projetos" count={projects.length + 2}>
      <article className="featured">
        <div className="browser" aria-hidden="true">
          <div className="browser-bar">
            <span className="browser-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="browser-url">http://{p.domain}</span>
          </div>
          <Image src={p.screenshot} alt="" width={1425} height={990} className="browser-shot" />
        </div>
        <div className="featured-copy">
          <p className="kicker">
            <span className="sticker">em destaque</span> {p.category}
          </p>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <ul className="checks">
            {p.features.map((f) => (
              <li key={f}>
                <Check size={15} aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
          <Tags items={p.technologies} />
          <a href={p.website} target="_blank" rel="noopener noreferrer" className="btn btn-aqua">
            conhecer a Kiwi
          </a>
        </div>
      </article>
      <article className="featured featured-flip" id={blu.id}>
        <div className="blu-media">
          <div className="browser">
            <div className="browser-bar" aria-hidden="true">
              <span className="browser-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="browser-url">{blu.tab}</span>
            </div>
            <Film src={blu.video} poster={blu.poster} label="O site da Blu sendo percorrido: a fachada ao pôr do sol, o apartamento por dentro e a cidade à noite" />
          </div>
          <div className="brand-card" role="img" aria-label="Logo blu e as cores da marca">
            <Image src={blu.logo} alt="" width={126} height={64} />
            {blu.palette.map((color) => (
              <i key={color} style={{ background: color }} />
            ))}
          </div>
        </div>
        <div className="featured-copy">
          <p className="kicker">
            <span className="sticker sticker-green">novo</span> {blu.category}
          </p>
          <h3>{blu.title}</h3>
          <p>{blu.description}</p>
          <ul className="checks">
            {blu.features.map((f) => (
              <li key={f}>
                <Check size={15} aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
          <Tags items={blu.technologies} />
        </div>
      </article>
      <ul className="album">
        {projects.map((project) => (
          <li key={project.title} className="album-item">
            <div className="app-icon" style={{ background: project.tint }}>
              <Image src={project.image} alt={`Logo do ${project.title}`} width={160} height={160} />
            </div>
            <div>
              <p className="kicker">
                {project.category === "Em desenvolvimento" ? <span className="construction">em construção</span> : project.category}
              </p>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <ul className="checks">
                {project.features.map((f) => (
                  <li key={f}>
                    <Check size={15} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <Tags items={project.technologies} />
            </div>
          </li>
        ))}
      </ul>
      <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" className="more-link">
        ver mais no GitHub
      </a>
    </Panel>
  );
}

export function ExperiencePanel() {
  return (
    <Panel id="trajetoria" title="trajetória profissional" count={experiences.length}>
      <ol className="timeline">
        {experiences.map((xp) => (
          <li key={`${xp.company}-${xp.period}`} className={xp.current ? "is-current" : ""}>
            <span className="orb" style={{ "--orb": xp.color } as CSSProperties} aria-hidden="true">
              {xp.company[0]}
            </span>
            <article>
              <p className="timeline-head">
                <strong>{xp.company}</strong>
                <span>{xp.period}</span>
                {xp.current && <span className="sticker sticker-green">cargo atual</span>}
              </p>
              <h3>{xp.title}</h3>
              {xp.achievements.map((a) => (
                <p key={a}>{a}</p>
              ))}
              {xp.technologies.length > 0 && <Tags items={xp.technologies} />}
            </article>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export function ScrapsPanel() {
  const contacts = [
    { icon: Mail, label: "e-mail", href: `mailto:${socialLinks.email}` },
    { icon: Linkedin, label: "LinkedIn", href: socialLinks.linkedin },
    { icon: Github, label: "GitHub", href: socialLinks.github },
    { icon: Phone, label: socialLinks.phoneLabel, href: socialLinks.phone },
  ];
  return (
    <Panel id="recados" title="recados">
      <div className="scrap pinned">
        <Image src="/euu.webp" alt="" width={56} height={56} className="scrap-avatar" />
        <div>
          <p className="scrap-author">
            <strong>Higor Wilvert</strong> <span>fixado no topo</span>
          </p>
          <p>
            vlw pela visita! se quiser falar de um projeto, de uma vaga ou só trocar uma ideia, deixa um recado aqui embaixo ou me chama por um
            dos links. bora construir algo juntos?
          </p>
        </div>
      </div>
      <div className="guestbook-wrap">
        <PostIt color="blue" tilt={3} className="postit-scraps">
          seja legal nos recados :)
        </PostIt>
        <Guestbook />
      </div>
      <ul className="contact-row">
        {contacts.map(({ icon: ContactIcon, label, href }) => (
          <li key={label}>
            <a
              href={href}
              className="btn btn-sm"
              target={href.startsWith("https") ? "_blank" : undefined}
              rel={href.startsWith("https") ? "noopener noreferrer" : undefined}
            >
              <ContactIcon size={15} aria-hidden="true" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function FriendsColumn() {
  return (
    <aside className="rightcol" aria-label="Amigos e comunidades">
      <Panel id="amigos" title="amigos" count={friends.length}>
        <p className="panel-note">as tecnologias com quem eu ando todo dia</p>
        <ul className="friends">
          {friends.map(({ name, icon: FriendIcon, color }) => (
            <li key={name}>
              <span className="friend-tile">
                <FriendIcon aria-hidden={true} color={color} />
              </span>
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="comunidades" count={communities.length}>
        <ul className="communities">
          {communities.map((c) => (
            <li key={c.name}>
              <span className="community-tile" style={{ "--tile": c.color } as CSSProperties} aria-hidden="true">
                {c.glyph}
              </span>
              <span>{c.name}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </aside>
  );
}

export function Footer() {
  const badges = [
    { top: "feito com", bottom: "NEXT.JS", tone: "dark" },
    { top: "melhor em", bottom: "1024×768", tone: "aqua" },
    { top: "powered by", bottom: "CAFÉ", tone: "brown" },
    { top: "zero", bottom: "TABELAS", tone: "green" },
    { top: "à prova do", bottom: "BUG 2000", tone: "tang" },
  ];
  return (
    <footer className="footer">
      <ul className="badges" aria-label="Selos do site">
        {badges.map((b) => (
          <li key={b.bottom} className={`badge badge-${b.tone}`}>
            <span>{b.top}</span>
            <strong>{b.bottom}</strong>
          </li>
        ))}
      </ul>
      <p>
        © {new Date().getFullYear()} Higor Wilvert. Feito com código, cuidado e muita nostalgia.{" "}
        <a href="#perfil">voltar ao topo</a>
      </p>
    </footer>
  );
}
