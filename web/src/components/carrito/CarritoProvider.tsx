"use client";

/**
 * Pedido de varios cafés, SIN precios (decisión del dueño): se guardan las líneas
 * en localStorage y se envían juntas por WhatsApp.
 * localStorage se lee en un useEffect (en el servidor no existe y rompería la
 * hidratación) y siempre dentro de try/catch (en modo privado puede estar bloqueado).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface LineaPedido {
  id: number;
  slug: string;
  nombre: string;
  nombre_en: string | null;
  proceso: string | null;
  bolsa: string | null;
  presentacion: number; // gramos
  cantidad: number;
}

interface Contexto {
  lineas: LineaPedido[];
  totalBolsas: number;
  abierto: boolean;
  abrir: () => void;
  cerrar: () => void;
  agregar: (linea: LineaPedido) => void;
  cambiar: (id: number, presentacion: number, cantidad: number) => void;
  quitar: (id: number, presentacion: number) => void;
  quitarIds: (ids: number[]) => void;
  vaciar: () => void;
}

const CLAVE = "sm-pedido-v1";
const MAX = 24; // tope por línea: evita pedidos absurdos por un dedo pegado
const CarritoContexto = createContext<Contexto | null>(null);

export function CarritoProvider({ children }: { children: ReactNode }) {
  const [lineas, setLineas] = useState<LineaPedido[]>([]);
  const [cargado, setCargado] = useState(false);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leer localStorage solo es posible después de montar
      if (Array.isArray(guardado)) setLineas(guardado);
    } catch {
      /* almacenamiento bloqueado o dañado: se empieza vacío */
    }
    setCargado(true);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lineas));
    } catch {
      /* sin almacenamiento el pedido vive solo en esta pestaña */
    }
  }, [lineas, cargado]);

  const agregar = useCallback((nueva: LineaPedido) => {
    setLineas((actual) => {
      const i = actual.findIndex((l) => l.id === nueva.id && l.presentacion === nueva.presentacion);
      if (i === -1) return [...actual, { ...nueva, cantidad: Math.min(MAX, nueva.cantidad) }];
      const copia = [...actual];
      copia[i] = { ...copia[i], cantidad: Math.min(MAX, copia[i].cantidad + nueva.cantidad) };
      return copia;
    });
  }, []);

  const cambiar = useCallback((id: number, presentacion: number, cantidad: number) => {
    setLineas((actual) =>
      cantidad <= 0
        ? actual.filter((l) => !(l.id === id && l.presentacion === presentacion))
        : actual.map((l) => (l.id === id && l.presentacion === presentacion ? { ...l, cantidad: Math.min(MAX, cantidad) } : l)),
    );
  }, []);

  const valor = useMemo<Contexto>(
    () => ({
      lineas,
      totalBolsas: lineas.reduce((s, l) => s + l.cantidad, 0),
      abierto,
      abrir: () => setAbierto(true),
      cerrar: () => setAbierto(false),
      agregar,
      cambiar,
      quitar: (id, presentacion) => cambiar(id, presentacion, 0),
      quitarIds: (ids) => setLineas((actual) => actual.filter((l) => !ids.includes(l.id))),
      vaciar: () => setLineas([]),
    }),
    [lineas, abierto, agregar, cambiar],
  );

  return <CarritoContexto.Provider value={valor}>{children}</CarritoContexto.Provider>;
}

export function useCarrito(): Contexto {
  const ctx = useContext(CarritoContexto);
  if (!ctx) throw new Error("useCarrito debe usarse dentro de <CarritoProvider>");
  return ctx;
}
