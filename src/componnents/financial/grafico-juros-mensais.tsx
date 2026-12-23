import { usePanels } from "@/hooks/usePanels";
import { formatarValorBR } from "@/utils/convert-to-real";
import { Box, Flex, Stack, Text } from "@chakra-ui/react";
import { useQuery } from "react-query";
import { useGlassStyles } from "../glass";
import { RotuloSecao } from "../glass-ui";

type Props = {
  painelSelecionado: number;
};

// Altura da barra do mês com mais juros; as outras são proporcionais a ela
const ALTURA_MAXIMA = 160;

const numeros = {
  fontFamily: "var(--font-geist-mono)",
  sx: { fontVariantNumeric: "tabular-nums" },
};

export function GraficoJurosMensais({ painelSelecionado }: Props) {
  const { feesByMonth } = usePanels();
  const vidro = useGlassStyles();

  const { data: feesData } = useQuery({
    queryKey: ["fees", painelSelecionado],
    queryFn: async () => feesByMonth(painelSelecionado),
  });

  const meses = feesData?.data ?? [];
  const maiorTotal = Math.max(0, ...meses.map((fee) => Number(fee.total)));

  return (
    <Stack gap={0}>
      <RotuloSecao>Juros por mês (R$)</RotuloSecao>

      {feesData && meses.length === 0 ? (
        <Text mt={6} color={vidro.textoSuave}>
          Nenhum movimento de juros registrado
        </Text>
      ) : (
        <Box
          mt={6}
          overflowX={"auto"}
          sx={{
            "::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
          }}
        >
          <Flex
            as="ul"
            listStyleType={"none"}
            gap={3}
            align={"flex-end"}
            w={"max-content"}
            pb={1}
          >
            {meses.map((fee) => {
              const total = Number(fee.total);
              const altura =
                maiorTotal > 0
                  ? Math.max(4, (total / maiorTotal) * ALTURA_MAXIMA)
                  : 0;
              const data = new Date(fee.year, fee.month - 1);
              const mes = data
                .toLocaleString("pt-BR", { month: "short" })
                .replace(".", "")
                .replace(/^./, (letra) => letra.toUpperCase());

              return (
                <Flex
                  as="li"
                  key={`${fee.year}-${fee.month}`}
                  role="group"
                  flexDir={"column"}
                  align={"center"}
                  gap={2}
                  w={"76px"}
                  aria-label={`${data.toLocaleString("pt-BR", {
                    month: "long",
                    year: "numeric",
                  })}: R$ ${formatarValorBR(total)}`}
                >
                  <Text
                    fontSize={"xs"}
                    fontWeight={"semibold"}
                    color={"text.primary"}
                    whiteSpace={"nowrap"}
                    {...numeros}
                  >
                    {formatarValorBR(total)}
                  </Text>
                  <Box
                    w={"36px"}
                    h={`${altura}px`}
                    borderRadius={"8px 8px 4px 4px"}
                    bg={vidro.azul}
                    opacity={0.7}
                    transition={"opacity 0.2s ease"}
                    _groupHover={{ opacity: 1 }}
                  />
                  <Box textAlign={"center"} lineHeight={1.2}>
                    <Text
                      fontSize={"sm"}
                      fontWeight={"medium"}
                      color={"text.primary"}
                    >
                      {mes}
                    </Text>
                    <Text fontSize={"xs"} color={vidro.textoSuave} {...numeros}>
                      {fee.year}
                    </Text>
                  </Box>
                </Flex>
              );
            })}
          </Flex>
        </Box>
      )}
    </Stack>
  );
}
