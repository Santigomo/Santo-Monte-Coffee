"use client";

/** Marca con data-visible="si" los elementos .revelar al entrar en pantalla. El CSS hace el resto. */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function Revelador() {
  const ruta = usePathname();
  useEffect(() => {
    document.documentElement.classList.remove("sin-js");
    const elementos = document.querySelectorAll<HTMLElement>(".revelar:not([data-visible])");
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.visible = "si";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    elementos.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ruta]);
  return null;
}
