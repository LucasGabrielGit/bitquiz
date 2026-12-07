import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BitQuiz — Simulados de Entrevista Técnica & Pegadinhas Dev",
  description:
    "Plataforma colaborativa de Dev para Dev com desafios cronometrados de 15s em CSS, SQL, JavaScript/TypeScript e Git. Sem login para jogar.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0B0F17] text-[#F9FAFB] selection:bg-[#D9F99D] selection:text-[#0B0F17]">
        {children}
      </body>
    </html>
  );
}
