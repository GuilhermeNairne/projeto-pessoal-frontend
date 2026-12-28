import { Text, TextProps, useColorModeValue } from "@chakra-ui/react";
import { useGlassStyles } from "../glass";
import { TicketArea, TicketStatus } from "@/types/ticket-types";

export const STATUS_LABELS: Record<TicketStatus, string> = {
  ABERTO: "Aberto",
  EM_ANDAMENTO: "Em andamento",
  CONCLUIDO: "Concluído",
  RECUSADO: "Recusado",
};

export const AREA_LABELS: Record<TicketArea, string> = {
  GERAL: "Geral",
  FINANCEIRO: "Financeiro",
  TAREFAS: "Tarefas",
  NOTIFICACOES: "Notificações",
};

export const STATUS_OPCOES = Object.keys(STATUS_LABELS) as TicketStatus[];
export const AREA_OPCOES = Object.keys(AREA_LABELS) as TicketArea[];

export const TITULO_MAX = 120;
export const TEXTO_MAX = 5000;
export const DESCRICAO_MIN = 10;

// Cor do texto e do fundo de cada status
export function useCoresStatus(): Record<
  TicketStatus,
  { cor: string; corFundo: string }
> {
  const vidro = useGlassStyles();
  const ambarBg = useColorModeValue(
    "rgba(217, 138, 18, 0.12)",
    "rgba(245, 166, 35, 0.14)",
  );

  return {
    ABERTO: { cor: vidro.azul, corFundo: vidro.chipBg },
    EM_ANDAMENTO: { cor: "accent.text", corFundo: ambarBg },
    CONCLUIDO: { cor: vidro.entrada, corFundo: vidro.entradaBg },
    RECUSADO: { cor: vidro.saida, corFundo: vidro.saidaBg },
  };
}

const estiloChip = {
  as: "span",
  display: "inline-block",
  px: 2.5,
  py: "2px",
  borderRadius: "full",
  fontSize: "10px",
  fontWeight: "bold",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
} as const;

export function ChipStatus({
  status,
  ...props
}: { status: TicketStatus } & TextProps) {
  const { cor, corFundo } = useCoresStatus()[status];

  return (
    <Text {...estiloChip} color={cor} bg={corFundo} {...props}>
      {STATUS_LABELS[status]}
    </Text>
  );
}

export function ChipArea({ area, ...props }: { area: TicketArea } & TextProps) {
  const vidro = useGlassStyles();

  return (
    <Text
      {...estiloChip}
      color={vidro.textoSuave}
      bg={vidro.rowBg}
      border={"1px solid"}
      borderColor={vidro.hairline}
      {...props}
    >
      {AREA_LABELS[area]}
    </Text>
  );
}

export function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

export function formatarDataHora(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
