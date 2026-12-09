/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
  },
  // Sem o prefixo NEXT_PUBLIC_, o Next não manda a env pro navegador; listar aqui injeta no build.
  // O mural chama o Supabase direto do navegador, e a chave publishable é pública por natureza.
  env: {
    NEXT_SUPABASE_URL: process.env.NEXT_SUPABASE_URL ?? "",
    NEXT_SUPABASE_ANON_KEY: process.env.NEXT_SUPABASE_ANON_KEY ?? "",
  },
};

export default nextConfig;
