"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Box, Icon, useColorModeValue } from "@chakra-ui/react";
import { FaMoon, FaSun } from "react-icons/fa";
import { useGlassStyles } from "./glass";

type InterruptorTemaProps = {
  id?: string;
  isChecked: boolean;
  onChange: () => void;
};

// Medidas internas do trilho (descontada a borda de 1px)
const LARGURA = 54;
const BOLINHA = 22;
const FOLGA = 3;
const LONGE = LARGURA - FOLGA - BOLINHA; // 29

// Borda da frente: sai rápido e estica a bolinha pelo trilho
const FRENTE = "0.25s cubic-bezier(0.3, 0.7, 0.4, 1)";
// Borda de trás: alcança depois, com um leve repique ao encaixar
const TRAS = "0.3s cubic-bezier(0.34, 1.3, 0.64, 1) 0.12s";
// Fim da animação (0.12s de atraso + 0.3s) com uma pequena folga
const DURACAO_MS = 450;

/**
 * Interruptor elástico: ao trocar, a bolinha estica até a outra ponta
 * do trilho e depois se encaixa no final.
 *
 * O Chakra desliga todas as transições durante a troca de tema, então a
 * bolinha anima com estado próprio e o onChange só roda ao fim da animação.
 */
export function InterruptorTema({
  id,
  isChecked,
  onChange,
}: InterruptorTemaProps) {
  const vidro = useGlassStyles();
  const reduzirMovimento = useReducedMotion();
  const [ligado, setLigado] = useState(isChecked);
  const pendente = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Acompanha trocas de tema feitas por outro caminho
  useEffect(() => {
    if (!pendente.current) setLigado(isChecked);
  }, [isChecked]);

  useEffect(
    () => () => {
      if (pendente.current) clearTimeout(pendente.current);
    },
    [],
  );

  function alternar() {
    if (pendente.current) return;
    if (reduzirMovimento) {
      setLigado(!ligado);
      onChange();
      return;
    }
    setLigado(!ligado);
    pendente.current = setTimeout(() => {
      pendente.current = null;
      onChange();
    }, DURACAO_MS);
  }

  const trilhoDesligado = useColorModeValue(
    "rgba(15, 23, 42, 0.12)",
    "rgba(255, 255, 255, 0.1)",
  );
  const corIcone = ligado ? vidro.azul : "#E39A1C";

  return (
    <Box
      as="button"
      type="button"
      id={id}
      role="switch"
      aria-checked={ligado}
      onClick={alternar}
      position="relative"
      flexShrink={0}
      w={`${LARGURA + 2}px`}
      h="30px"
      borderRadius="full"
      border="1px solid"
      borderColor={ligado ? "transparent" : vidro.hairline}
      bg={ligado ? vidro.azul : trilhoDesligado}
      cursor="pointer"
      transition="background-color 0.25s ease, border-color 0.25s ease"
      _focusVisible={{
        outline: "2px solid",
        outlineColor: vidro.azul,
        outlineOffset: "2px",
      }}
    >
      <Box
        aria-hidden
        position="absolute"
        top={`${FOLGA}px`}
        bottom={`${FOLGA}px`}
        left={`${ligado ? LONGE : FOLGA}px`}
        right={`${ligado ? FOLGA : LONGE}px`}
        display="flex"
        alignItems="center"
        justifyContent="center"
        borderRadius="full"
        bg="white"
        boxShadow="0 1px 3px rgba(0, 0, 0, 0.25), 0 1px 1px rgba(0, 0, 0, 0.08)"
        sx={{
          // Ligando, a borda direita vai na frente; desligando, a esquerda
          transition: ligado
            ? `right ${FRENTE}, left ${TRAS}`
            : `left ${FRENTE}, right ${TRAS}`,
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      >
        <Icon as={ligado ? FaMoon : FaSun} boxSize="11px" color={corIcone} />
      </Box>
    </Box>
  );
}
