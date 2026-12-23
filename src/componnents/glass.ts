import { useColorModeValue } from "@chakra-ui/react";

export const GLASS_BLUR = "blur(16px) saturate(140%)";

// Material de vidro usado no menu, nos cards de saldo e nos painéis das contas.
// O modo escuro usa vidro quase transparente; o claro, um gradiente branco→azul.
// Modais e diálogos usam os mesmos valores pelo tema (mytheme.ts).
export function useGlassStyles() {
  const reflexo = useColorModeValue(
    "inset 0 1px 0 rgba(255, 255, 255, 0.9)",
    "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
  );
  const sombra = useColorModeValue(
    "0 1px 2px rgba(15, 23, 42, 0.06), 0 6px 16px -8px rgba(15, 23, 42, 0.14)",
    "0 12px 32px -16px rgba(0, 0, 0, 0.6)",
  );

  return {
    bg: useColorModeValue(
      "linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(222, 232, 255, 0.5) 100%)",
      "rgba(255, 255, 255, 0.04)",
    ),
    // Vidro quase opaco, para o que fica por cima da página (gaveta do menu)
    bgSolido: useColorModeValue(
      "linear-gradient(160deg, rgba(255, 255, 255, 0.97) 0%, rgba(236, 242, 255, 0.96) 100%)",
      "linear-gradient(160deg, rgba(30, 42, 68, 0.97) 0%, rgba(20, 29, 50, 0.98) 100%)",
    ),
    overlay: useColorModeValue(
      "rgba(15, 23, 42, 0.35)",
      "rgba(6, 10, 20, 0.55)",
    ),
    border: useColorModeValue(
      "rgba(47, 91, 211, 0.16)",
      "rgba(255, 255, 255, 0.08)",
    ),
    borderHover: useColorModeValue(
      "rgba(47, 91, 211, 0.32)",
      "rgba(255, 255, 255, 0.18)",
    ),
    shadow: `${reflexo}, ${sombra}`,
    reflexo,
    chipBg: useColorModeValue(
      "rgba(47, 91, 211, 0.10)",
      "rgba(96, 140, 255, 0.16)",
    ),
    chipBgHover: useColorModeValue(
      "rgba(47, 91, 211, 0.18)",
      "rgba(96, 140, 255, 0.26)",
    ),
    azul: useColorModeValue("#2F5BD3", "#8FB2FF"),
    // Texto secundário: cinza-azulado com contraste suficiente sobre o vidro claro
    textoSuave: useColorModeValue("#52607A", "#7C89A8"),
    rowBg: useColorModeValue(
      "rgba(255, 255, 255, 0.55)",
      "rgba(255, 255, 255, 0.03)",
    ),
    rowBgHover: useColorModeValue(
      "rgba(255, 255, 255, 0.85)",
      "rgba(255, 255, 255, 0.07)",
    ),
    hairline: useColorModeValue(
      "rgba(47, 91, 211, 0.22)",
      "rgba(255, 255, 255, 0.08)",
    ),
    entrada: useColorModeValue("#15803D", "#4ADE80"),
    entradaBg: useColorModeValue(
      "rgba(21, 128, 61, 0.12)",
      "rgba(74, 222, 128, 0.12)",
    ),
    saida: useColorModeValue("#B91C1C", "#F87171"),
    saidaBg: useColorModeValue(
      "rgba(185, 28, 28, 0.10)",
      "rgba(248, 113, 113, 0.12)",
    ),
  };
}
