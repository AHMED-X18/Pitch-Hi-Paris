import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// Export statique : le dossier out/ se déploie tel quel sur Vercel, GitHub Pages ou Netlify.
// Pour une page GitHub Pages de projet (https://<compte>.github.io/<depot>/), définir
// NEXT_PUBLIC_BASE_PATH=/<depot> au moment du build.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

// En mode dev, Next.js bloque par défaut les pages ouvertes par l'adresse réseau (http://10.x.x.x:3000) :
// la page s'affiche mais aucun bouton ne répond. On autorise donc les adresses IPv4 de cette machine.
const adressesLocales = Object.values(networkInterfaces())
  .flatMap((i) => i ?? [])
  .filter((i) => i.family === "IPv4")
  .map((i) => i.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: adressesLocales,
  output: "export",
  devIndicators: false, // sinon le logo Next.js recouvre la barre du bas
  basePath,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
