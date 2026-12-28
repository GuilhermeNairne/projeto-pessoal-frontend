"use client";

import { keyframes } from "@emotion/react";
import { Box, BoxProps, useColorModeValue } from "@chakra-ui/react";

// Faixa de luz que atravessa o bloco da esquerda para a direita
const brilho = keyframes`
  from { background-position: 150% 0; }
  to { background-position: -50% 0; }
`;

type EsqueletoProps = BoxProps & {
  /** Atraso do brilho, em segundos: escalonar cria o efeito de onda */
  atraso?: number;
  /** "ambar" para blocos dentro de cards de destaque (ex.: Total) */
  tom?: "padrao" | "ambar";
};

/** Bloco de carregamento de vidro com um brilho que passa por cima. */
export function Esqueleto({
  atraso = 0,
  tom = "padrao",
  sx,
  ...props
}: EsqueletoProps) {
  const basePadrao = useColorModeValue(
    "rgba(15, 23, 42, 0.06)",
    "rgba(143, 178, 255, 0.07)",
  );
  const luzPadrao = useColorModeValue(
    "rgba(15, 23, 42, 0.12)",
    "rgba(143, 178, 255, 0.2)",
  );
  const baseAmbar = useColorModeValue(
    "rgba(217, 138, 18, 0.12)",
    "rgba(245, 166, 35, 0.1)",
  );
  const luzAmbar = useColorModeValue(
    "rgba(217, 138, 18, 0.26)",
    "rgba(245, 166, 35, 0.26)",
  );
  const base = tom === "ambar" ? baseAmbar : basePadrao;
  const luz = tom === "ambar" ? luzAmbar : luzPadrao;

  return (
    <Box
      aria-hidden
      borderRadius={"8px"}
      bgColor={base}
      bgImage={`linear-gradient(100deg, transparent 30%, ${luz} 50%, transparent 70%)`}
      bgSize={"200% 100%"}
      bgRepeat={"no-repeat"}
      sx={{
        animation: `${brilho} 1.8s ease-in-out ${atraso}s infinite`,
        "@media (prefers-reduced-motion: reduce)": {
          animation: "none",
          backgroundImage: "none",
        },
        ...sx,
      }}
      {...props}
    />
  );
}

// Entrada suave do conteúdo real quando os dados chegam (usar em sx)
const surgir = keyframes`
  from { opacity: 0; transform: translateY(2px); }
  to { opacity: 1; transform: none; }
`;
export const ANIMACAO_SURGIR = {
  animation: `${surgir} 0.25s ease-out`,
  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
};
