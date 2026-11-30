"use client";

/**
 * Video del hero: vertical en celular y horizontal en pantallas apaisadas.
 * Se reproduce UNA vez (sin loop: un bucle a pantalla completa gasta batería) y
 * queda quieto en el último cuadro. Con movimiento reducido no se carga: queda el póster.
 * El navegador elige la fuente con `media` en <source>; como algunos lo ignoran
 * en <video>, se confirma la elección con matchMedia antes de cargar.
 */
import { useEffect, useRef, useState } from "react";

const APAISADA = "(min-aspect-ratio: 1/1)";
const BASE = "/videos/hero-v1";

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- matchMedia solo existe en el navegador
    setMostrar(true);
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const forma = window.matchMedia(APAISADA).matches ? "horizontal" : "vertical";
    const webm = video.canPlayType('video/webm; codecs="vp9"');
    video.src = `${BASE}-${forma}.${webm ? "webm" : "mp4"}`;
    video.play().catch(() => {
      /* autoplay bloqueado (ahorro de datos): queda el póster */
    });
  }, [mostrar]);

  return (
    <>
      <picture className="hero__fondo">
        <source media={APAISADA} srcSet={`${BASE}-horizontal.jpg`} />
        <img src={`${BASE}-vertical.jpg`} alt="" fetchPriority="high" width={720} height={1280} />
      </picture>
      {mostrar && (
        <video ref={ref} className="hero__video" autoPlay muted playsInline preload="auto" tabIndex={-1} aria-hidden="true" />
      )}
    </>
  );
}
