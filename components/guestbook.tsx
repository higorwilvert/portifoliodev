"use client";

import { type FormEvent, useEffect, useState } from "react";
import { sfx } from "@/lib/audio";
import { socialLinks } from "@/lib/portfolio";
import { type Enfeite, enfeites, listRecados, postRecado, type Recado, recadosOn } from "@/lib/recados";
import { Avatar, type AvatarKind, avatarKinds, avatarLabel } from "./avatars";

const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];
function ago(iso: string) {
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  for (const [unit, size] of units) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit);
  return "agora mesmo";
}

export function Glitter({ kind }: { kind: Enfeite }) {
  return <span className={`glitter glitter-${kind}`}>{enfeites[kind]}</span>;
}

export default function Guestbook() {
  const [items, setItems] = useState<Recado[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(recadosOn ? "loading" : "ready");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [avatar, setAvatar] = useState<AvatarKind>("peixe");
  const [enfeite, setEnfeite] = useState<Enfeite | null>(null);
  const [trap, setTrap] = useState("");
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!recadosOn) return;
    listRecados()
      .then(({ items, total }) => {
        setItems(items);
        setTotal(total);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const nome = name.trim();
    const mensagem = message.trim();
    if (!nome || !mensagem) return setNote("preenche seu nome e o recado :)");

    if (!recadosOn) {
      const subject = `Recado do site, de ${nome}`;
      window.location.href = `mailto:${socialLinks.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mensagem)}`;
      sfx.ding();
      return setNote("abrimos seu e-mail com o recado pronto. é só enviar!");
    }

    const last = Number(localStorage.getItem("hw-last-scrap") ?? 0);
    if (Date.now() - last < 30_000) return setNote("calma! espera uns segundinhos pra mandar outro.");
    // ponytail: honeypot + freio no banco; captcha só se o spam passar disso
    if (trap) return setNote("recado enviado!");

    setSending(true);
    setNote("");
    const recado = { id: crypto.randomUUID(), nome, mensagem, avatar, enfeite };
    try {
      const visible = await postRecado(recado);
      localStorage.setItem("hw-last-scrap", String(Date.now()));
      sfx.ding();
      setMessage("");
      setEnfeite(null);
      if (visible) {
        setItems((list) => [{ ...recado, created_at: new Date().toISOString() }, ...list]);
        setTotal((n) => n + 1);
        setNote("recado publicado! valeu :)");
      } else setNote("recado enviado! ele aparece aqui assim que o Higor aprovar.");
    } catch (error) {
      setNote(error instanceof Error && error.message.includes("muitos") ? error.message : "não deu pra enviar agora. tenta de novo em instantes.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="guestbook">
      <form className="scrap-form" onSubmit={submit}>
        <fieldset className="avatar-pick">
          <legend>escolha sua foto</legend>
          {avatarKinds.map((kind) => (
            <label key={kind} className={avatar === kind ? "is-picked" : ""}>
              <input type="radio" name="avatar" value={kind} checked={avatar === kind} onChange={() => setAvatar(kind)} className="sr-only" />
              <Avatar kind={kind} size={44} />
              <span className="sr-only">{avatarLabel(kind)}</span>
            </label>
          ))}
        </fieldset>

        <label htmlFor="scrap-name">seu nome</label>
        <input id="scrap-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={40} required placeholder="como você quer ser chamado" />

        <label htmlFor="scrap-message">recado</label>
        <textarea
          id="scrap-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={4}
          maxLength={500}
          placeholder="fala de um projeto, de uma vaga ou só manda um oi :)"
        />

        {recadosOn && (
          <fieldset className="enfeite-pick">
            <legend>enfeite (opcional)</legend>
            {(Object.keys(enfeites) as Enfeite[]).map((kind) => (
              <button
                key={kind}
                type="button"
                className={enfeite === kind ? "is-picked" : ""}
                aria-pressed={enfeite === kind}
                onClick={() => setEnfeite(enfeite === kind ? null : kind)}
              >
                <Glitter kind={kind} />
              </button>
            ))}
          </fieldset>
        )}

        <label className="trap" aria-hidden="true">
          site
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </label>

        <div className="scrap-actions">
          <button type="submit" className="btn btn-aqua" disabled={sending} data-sfx="none">
            {sending ? "enviando…" : "enviar recado"}
          </button>
          <span className="scrap-hint" aria-live="polite">
            {note || (recadosOn ? "seu recado fica público aqui no mural" : "o recado abre no seu e-mail, pronto para enviar")}
          </span>
        </div>
      </form>

      {recadosOn && (
        <div className="scrapbook" aria-live="polite">
          <p className="scrapbook-head">
            {status === "ready" ? `${total} ${total === 1 ? "recado" : "recados"} no mural` : status === "loading" ? "carregando recados…" : "não deu pra carregar os recados agora. tenta recarregar a página."}
          </p>
          {status === "ready" && items.length === 0 && <p className="scrapbook-empty">nenhum recado ainda. seja o primeiro!</p>}
          <ol>
            {items.map((r) => (
              <li key={r.id} className="scrap">
                <Avatar kind={r.avatar} size={56} />
                <div>
                  <p className="scrap-author">
                    <strong>{r.nome}</strong> <span>{ago(r.created_at)}</span>
                  </p>
                  <p className="scrap-text">{r.mensagem}</p>
                  {r.enfeite && <Glitter kind={r.enfeite} />}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
