import React from "react";
import Link from "next/link";
import { DoMatLogo } from "./DoMatLogo";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 py-10 bg-[#080D19]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-col items-center sm:items-start gap-2">
          <DoMatLogo variant="full" />
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} DoMat. Wszelkie prawa zastrzeżone.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-slate-400">
          <Link href="/polityka-prywatnosci" className="hover:text-white transition">Polityka prywatności i cookies</Link>
          <Link href="/regulamin" className="hover:text-white transition">Regulamin usług</Link>
          <Link href="/dla-szkol" className="hover:text-white transition">
            Narzędzia dla szkół
          </Link>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-blue-400 transition"
          >
            LinkedIn
          </a>
          <a
            href="https://tiktok.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-pink-400 transition"
          >
            TikTok
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-pink-400 transition"
          >
            Instagram
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-blue-400 transition"
          >
            YouTube
          </a>
        </div>
      </div>
    </footer>
  );
};

