// Cliente mínimo da API REST do Supabase para o mural de recados (sem SDK).
import type { AvatarKind } from "@/components/avatars";

export const enfeites = {
  vlw: "vlw!",
  sucesso: "sucesso!!",
  show: "show de bola",
  addai: "add aí",
  bjs: "bjs",
} as const;
export type Enfeite = keyof typeof enfeites;

export type Recado = {
  id: string;
  nome: string;
  mensagem: string;
  avatar: AvatarKind;
  enfeite: Enfeite | null;
  created_at: string;
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const recadosOn = Boolean(url && key);

function headers(extra: Record<string, string> = {}) {
  const h: Record<string, string> = { apikey: key!, ...extra };
  // chaves antigas (JWT "anon") também vão no Authorization; as novas "publishable" não
  if (key!.startsWith("eyJ")) h.Authorization = `Bearer ${key}`;
  return h;
}

async function fail(res: Response): Promise<never> {
  const body = await res.json().catch(() => null);
  throw new Error(body?.message ?? `erro ${res.status}`);
}

export async function listRecados(limit = 40): Promise<{ items: Recado[]; total: number }> {
  const res = await fetch(`${url}/rest/v1/recados?select=id,nome,mensagem,avatar,enfeite,created_at&order=created_at.desc&limit=${limit}`, {
    headers: headers({ Prefer: "count=exact" }),
    cache: "no-store",
  });
  if (!res.ok) await fail(res);
  const items = (await res.json()) as Recado[];
  const total = Number(res.headers.get("content-range")?.split("/")[1]) || items.length;
  return { items, total };
}

// Retorna `true` se o recado já está público, `false` se ficou aguardando aprovação.
export async function postRecado(r: Omit<Recado, "created_at">): Promise<boolean> {
  const res = await fetch(`${url}/rest/v1/recados`, {
    method: "POST",
    headers: headers({ "Content-Type": "application/json", Prefer: "return=minimal" }),
    body: JSON.stringify(r),
  });
  if (!res.ok) await fail(res);
  const check = await fetch(`${url}/rest/v1/recados?select=id&id=eq.${r.id}`, { headers: headers(), cache: "no-store" });
  return check.ok && ((await check.json()) as unknown[]).length > 0;
}
