import { usePanels } from "@/hooks/usePanels";
import { formatarValorBR } from "@/utils/convert-to-real";
import {
  Box,
  Center,
  Spinner,
  Stack,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useQuery } from "react-query";
import {
  VictoryAxis,
  VictoryBar,
  VictoryChart,
  VictoryContainer,
  VictoryTheme,
} from "victory";
import { useGlassStyles } from "../glass";
import { RotuloSecao } from "../glass-ui";

type Props = {
  painelSelecionado: number;
  mesAtual: number;
  anoAtual: number;
};

export function GraficoSalarioDespesas({
  painelSelecionado,
  mesAtual,
  anoAtual,
}: Props) {
  const { totalSalary, expensesGraphics } = usePanels();
  const vidro = useGlassStyles();
  const chartWidth = useBreakpointValue({ base: 320, md: 550 }) ?? 550;
  const chartHeight = 110;

  const { data: salaryData, isLoading: isLoadingSalary } = useQuery({
    queryKey: ["salary", mesAtual, anoAtual, painelSelecionado],
    queryFn: async () =>
      totalSalary(painelSelecionado ?? 0, mesAtual, anoAtual),
  });

  const { data: expensesData, isLoading: isLoadingExpenses } = useQuery({
    queryKey: ["graphics", mesAtual, anoAtual, painelSelecionado],
    queryFn: async () =>
      expensesGraphics(painelSelecionado ?? 0, mesAtual, anoAtual),
  });

  const isLoading = isLoadingSalary || isLoadingExpenses;

  const data = [
    {
      x: "Salário    ",
      y: salaryData?.total_salary ?? 0,
      color: vidro.entrada,
    },
    {
      x: "Despesas",
      y: expensesData?.total_expenses ?? 0,
      color: vidro.saida,
    },
  ];

  const semMovimentos = data.every((item) => item.y === 0);

  return (
    <Box>
      <RotuloSecao>Salário x Despesas do mês</RotuloSecao>

      {isLoading ? (
        <Center mt={10}>
          <Spinner size={"lg"} />
        </Center>
      ) : semMovimentos ? (
        <Text mt={6} color={vidro.textoSuave}>
          Nenhum movimento registrado nesse mês
        </Text>
      ) : (
        <Stack p={1} mt={6} align={"flex-start"}>
          <VictoryChart
            theme={VictoryTheme.clean}
            domainPadding={{ y: 20 }}
            width={chartWidth}
            height={chartHeight}
            padding={{ top: 15, bottom: 25, left: 90, right: 90 }}
            containerComponent={<VictoryContainer responsive={false} />}
          >
            <VictoryAxis
              style={{
                axis: { stroke: "transparent" },
                grid: { stroke: "transparent" },
                tickLabels: {
                  fontWeight: 600,
                  fontSize: 14,
                  fill: vidro.textoSuave,
                },
              }}
            />
            <VictoryBar
              horizontal
              barWidth={22}
              cornerRadius={{ topRight: 6, bottomRight: 6 }}
              data={data}
              labels={({ datum }) => `R$ ${formatarValorBR(datum.y)}`}
              style={{
                data: { fill: ({ datum }) => datum.color },
                labels: {
                  fontWeight: 600,
                  fontSize: 14,
                  fontFamily: "var(--font-geist-mono)",
                  fill: "var(--chakra-colors-text-primary)",
                },
              }}
            />
          </VictoryChart>
        </Stack>
      )}
    </Box>
  );
}
