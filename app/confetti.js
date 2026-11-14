"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// O confete é só enfeite: a biblioteca sai do pacote inicial e é baixada depois.
const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

export default function Confetti() {
  const [tamanho, setTamanho] = useState(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const atualizar = () =>
      setTamanho({ width: window.innerWidth, height: window.innerHeight });
    atualizar();
    window.addEventListener("resize", atualizar);
    return () => window.removeEventListener("resize", atualizar);
  }, []);

  if (!tamanho) return null;

  return (
    <ReactConfetti
      width={tamanho.width}
      height={tamanho.height}
      numberOfPieces={400}
    />
  );
}
