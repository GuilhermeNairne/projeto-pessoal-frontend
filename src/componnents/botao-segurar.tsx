"use client";

import {
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  Box,
  HStack,
  Spinner,
  useColorModeValue,
  VisuallyHidden,
} from "@chakra-ui/react";
import { useGlassStyles } from "./glass";

type Fase = "parado" | "segurando" | "concluido";

type BotaoSegurarProps = {
  onConfirm: () => void;
  children: ReactNode;
  leftIcon?: ReactNode;
  isLoading?: boolean;
  isDisabled?: boolean;
  /** Tempo que é preciso segurar, em ms */
  duracao?: number;
  dica?: string;
};

// Um toque mais curto que isso é tratado como clique: mostra a dica
const TOQUE_RAPIDO_MS = 300;

/**
 * Botão de exclusão que precisa ser segurado: o vermelho preenche o botão
 * da esquerda para a direita e, ao chegar no fim, chama onConfirm.
 * Soltar antes cancela. Funciona com mouse, toque e Espaço/Enter.
 */
export function BotaoSegurar({
  onConfirm,
  children,
  leftIcon,
  isLoading,
  isDisabled,
  duracao = 1200,
  dica = "Segure para excluir",
}: BotaoSegurarProps) {
  const vidro = useGlassStyles();
  const corSobre = useColorModeValue("white", "#1A0B0B");
  const idDica = useId();

  const [fase, setFase] = useState<Fase>("parado");
  const [mostrarDica, setMostrarDica] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerDica = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inicio = useRef(0);

  const bloqueado = isDisabled || isLoading || fase === "concluido";

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (timerDica.current) clearTimeout(timerDica.current);
    },
    [],
  );

  // Depois de concluir, volta ao normal quando a exclusão termina
  // (se o modal fechar antes, o componente só desmonta)
  useEffect(() => {
    if (fase !== "concluido" || isLoading) return;
    const t = setTimeout(() => setFase("parado"), 800);
    return () => clearTimeout(t);
  }, [fase, isLoading]);

  function comecar() {
    if (bloqueado || fase === "segurando") return;
    setMostrarDica(false);
    inicio.current = Date.now();
    setFase("segurando");
    timer.current = setTimeout(() => {
      timer.current = null;
      setFase("concluido");
      navigator.vibrate?.(20);
      onConfirm();
    }, duracao);
  }

  function soltar() {
    if (fase !== "segurando") return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setFase("parado");

    if (Date.now() - inicio.current < TOQUE_RAPIDO_MS) {
      setMostrarDica(true);
      if (timerDica.current) clearTimeout(timerDica.current);
      timerDica.current = setTimeout(() => setMostrarDica(false), 1500);
    }
  }

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    comecar();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) comecar();
  }

  function onKeyUp(e: KeyboardEvent) {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    soltar();
  }

  const rotulo = mostrarDica ? dica : children;
  const conteudo = (
    <HStack gap={2} justify={"center"} whiteSpace={"nowrap"}>
      {leftIcon}
      <span>{rotulo}</span>
    </HStack>
  );

  return (
    <Box
      as={"button"}
      type={"button"}
      position={"relative"}
      overflow={"hidden"}
      flexShrink={0}
      h={"40px"}
      px={4}
      borderRadius={"full"}
      border={"1px solid"}
      borderColor={fase === "parado" ? vidro.saidaBg : vidro.saida}
      bg={"transparent"}
      color={vidro.saida}
      fontSize={"sm"}
      fontWeight={"semibold"}
      cursor={isDisabled ? "not-allowed" : "pointer"}
      opacity={isDisabled ? 0.4 : 1}
      disabled={isDisabled || isLoading}
      aria-describedby={idDica}
      transition={"background-color 0.2s ease, border-color 0.2s ease"}
      _hover={bloqueado ? undefined : { bg: vidro.saidaBg }}
      _focusVisible={{
        outline: "2px solid",
        outlineColor: vidro.saida,
        outlineOffset: "2px",
      }}
      sx={{
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
        touchAction: "none",
      }}
      onPointerDown={onPointerDown}
      onPointerUp={soltar}
      onPointerLeave={soltar}
      onPointerCancel={soltar}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={soltar}
      onContextMenu={(e: MouseEvent) => e.preventDefault()}
    >
      {conteudo}

      {/* Preenchimento: mesma etiqueta em cor invertida, recortada pelo progresso */}
      <Box
        aria-hidden
        position={"absolute"}
        inset={0}
        display={"flex"}
        alignItems={"center"}
        justifyContent={"center"}
        px={4}
        bg={vidro.saida}
        color={corSobre}
        pointerEvents={"none"}
        sx={{
          clipPath: fase === "parado" ? "inset(0 100% 0 0)" : "inset(0 0 0 0)",
          transition:
            fase === "parado"
              ? "clip-path 0.25s ease-out"
              : `clip-path ${duracao}ms linear`,
        }}
      >
        {isLoading && fase === "concluido" ? <Spinner size={"sm"} /> : conteudo}
      </Box>

      <VisuallyHidden id={idDica}>{dica}</VisuallyHidden>
    </Box>
  );
}
