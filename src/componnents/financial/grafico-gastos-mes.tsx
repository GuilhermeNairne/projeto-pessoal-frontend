import { usePanels } from "@/hooks/usePanels";
import { ExpensesGraphicsCategoryType } from "@/types/financial-types";
import { formatarValorBR } from "@/utils/convert-to-real";
import {
  Box,
  Center,
  HStack,
  Spinner,
  Stack,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useState } from "react";
import { useQuery } from "react-query";
import { VictoryPie, VictoryTheme } from "victory";
import { FiltroMes } from "./filtro-mes";
import { MovimentosCategoria } from "./movimentos-categoria";

type Props = {
  painelSelecionado: number;
  // Quando informados, o mês é controlado por fora e o filtro interno não aparece
  mesAtual?: number;
  anoAtual?: number;
  // Permite clicar numa categoria para ver as movimentações dela no mês
  mostrarMovimentosCategoria?: boolean;
};

export function GraficoGastosMes({
  painelSelecionado,
  mostrarMovimentosCategoria: mostrarMovimentosCategoriaProp = false,
  ...props
}: Props) {
  const { expensesGraphics } = usePanels();
  const [anoInterno, setAnoInterno] = useState(new Date().getFullYear());
  const [mesInterno, setMesInterno] = useState(new Date().getMonth() + 1);
  const filtroExterno =
    props.mesAtual !== undefined && props.anoAtual !== undefined;
  const mesAtual = props.mesAtual ?? mesInterno;
  const anoAtual = props.anoAtual ?? anoInterno;
  const pieSize = useBreakpointValue({ base: 260, md: 350 }) ?? 350;
  const pieInnerRadius = useBreakpointValue({ base: 50, md: 80 }) ?? 80;

  // A seleção fica guardada junto com o painel/mês em que foi feita, assim
  // ela some sozinha quando o usuário troca de painel ou de mês
  const contextoAtual = `${painelSelecionado}-${mesAtual}-${anoAtual}`;
  const [selecao, setSelecao] = useState<{
    contexto: string;
    categoriaId: number;
  } | null>(null);
  const [categoriaHoverId, setCategoriaHoverId] = useState<number | null>(
    null,
  );

  const {
    data: expensesGraphicsData,
    isLoading: isLoadingGraphics,
  } = useQuery({
    queryKey: ["graphics", mesAtual, anoAtual, painelSelecionado],
    queryFn: async () =>
      expensesGraphics(painelSelecionado ?? 0, mesAtual, anoAtual),
  });

  // Só habilita quando a API devolve o id das categorias (evita selecionar a
  // categoria errada caso o front seja publicado antes do back-end)
  const mostrarMovimentosCategoria =
    mostrarMovimentosCategoriaProp &&
    !!expensesGraphicsData?.categories.every(
      (categoria) => typeof categoria.id === "number",
    );

  const categoriaSelecionada =
    mostrarMovimentosCategoria && selecao?.contexto === contextoAtual
      ? expensesGraphicsData?.categories.find(
          (categoria) => categoria.id === selecao.categoriaId,
        )
      : undefined;

  const categoriaDestacadaId = categoriaHoverId ?? categoriaSelecionada?.id;

  function alternarCategoria(categoria: ExpensesGraphicsCategoryType) {
    if (!mostrarMovimentosCategoria) return;

    setSelecao(
      categoriaSelecionada?.id === categoria.id
        ? null
        : { contexto: contextoAtual, categoriaId: categoria.id },
    );
  }

  function opacidadeCategoria(id: number) {
    return categoriaDestacadaId === undefined || categoriaDestacadaId === id
      ? 1
      : 0.35;
  }

  return (
    <Box>
      <Text fontSize={"lg"} fontWeight={"bold"}>
        Gráfico de gastos do mês
      </Text>

      {filtroExterno ? null : (
        <FiltroMes
          mt={10}
          mesAtual={mesAtual}
          anoAtual={anoAtual}
          onChange={(mes, ano) => {
            setMesInterno(mes);
            setAnoInterno(ano);
          }}
        />
      )}

      {expensesGraphicsData?.total_expenses === 0 ? (
        <Text mt={10} fontWeight={`bold`}>
          Nenhum movimento registrado nesse mês
        </Text>
      ) : (
        <Stack>
          {isLoadingGraphics ? (
            <Center mt={20}>
              <Spinner size={"lg"} />
            </Center>
          ) : (
            <Box
              w={"100%"}
              display={"flex"}
              flexDir={{ base: "column", md: "row" }}
              alignItems={{ base: "center", md: "flex-start" }}
            >
              <Stack position={"relative"} w={`${pieSize}px`} flexShrink={0}>
                <VictoryPie
                  width={pieSize}
                  height={pieSize}
                  padding={{ top: 30, bottom: 30, left: 50, right: 50 }}
                  innerRadius={pieInnerRadius}
                  padAngle={2}
                  startAngle={90}
                  labels={({ datum }) => `R$ ${formatarValorBR(datum.y)}`}
                  endAngle={450}
                  theme={VictoryTheme.clean}
                  style={{
                    parent: {
                      backgroundColor: "var(--chakra-colors-surface-card)",
                    },
                    labels: {
                      fontWeight: "bold",
                    },
                    data: {
                      fill: ({ datum }) => datum.color,
                      opacity: ({ datum }) => opacidadeCategoria(datum.id),
                      cursor: mostrarMovimentosCategoria
                        ? "pointer"
                        : "default",
                      transition: "opacity 0.2s",
                    },
                  }}
                  events={
                    mostrarMovimentosCategoria
                      ? [
                          {
                            target: "data",
                            eventHandlers: {
                              onClick: (_event, { datum }) => {
                                alternarCategoria(datum);
                                return [];
                              },
                              onMouseOver: (_event, { datum }) => {
                                setCategoriaHoverId(datum.id);
                                return [];
                              },
                              onMouseOut: () => {
                                setCategoriaHoverId(null);
                                return [];
                              },
                            },
                          },
                        ]
                      : undefined
                  }
                  data={expensesGraphicsData?.categories}
                />

                <Stack
                  position={"absolute"}
                  top={"50%"}
                  left={"50%"}
                  transform={"translate(-50%, -50%)"}
                  gap={0}
                  align={"center"}
                  pointerEvents={"none"}
                >
                  <Text fontSize={"sm"} color={"text.muted"}>
                    Total gasto
                  </Text>
                  <Text fontSize={"lg"} fontWeight={"bold"}>
                    R$ {formatarValorBR(expensesGraphicsData?.total_expenses)}
                  </Text>
                </Stack>
              </Stack>

              <Stack
                mt={{ base: 5, md: "20px" }}
                ml={{ base: 0, md: 10 }}
                maxH={"200px"}
                overflowY={"auto"}
                overflowX="hidden"
                w={{ base: "100%", md: "250px" }}
                maxW={{ base: `${pieSize}px`, md: "250px" }}
                flexShrink={0}
                sx={{
                  "::-webkit-scrollbar": {
                    display: "none",
                  },
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
              >
                {expensesGraphicsData?.categories
                  ? expensesGraphicsData.categories.map((item) => (
                      <HStack
                        key={item.id ?? item.x}
                        w={"100%"}
                        cursor={
                          mostrarMovimentosCategoria ? "pointer" : "default"
                        }
                        opacity={
                          mostrarMovimentosCategoria
                            ? opacidadeCategoria(item.id)
                            : 1
                        }
                        transition={"opacity 0.2s"}
                        onClick={() => alternarCategoria(item)}
                        onMouseEnter={
                          mostrarMovimentosCategoria
                            ? () => setCategoriaHoverId(item.id)
                            : undefined
                        }
                        onMouseLeave={
                          mostrarMovimentosCategoria
                            ? () => setCategoriaHoverId(null)
                            : undefined
                        }
                      >
                        <Box
                          flexShrink={0}
                          borderRadius="5px"
                          w="20px"
                          h="20px"
                          bg={item.color}
                        />
                        <Text
                          flex={1}
                          minW={0}
                          overflow={"hidden"}
                          textOverflow={"ellipsis"}
                          whiteSpace={"nowrap"}
                          title={item.x}
                          fontSize="lg"
                          fontWeight="bold"
                        >
                          {item.x}
                        </Text>
                      </HStack>
                    ))
                  : null}
              </Stack>

              {mostrarMovimentosCategoria ? (
                <Box
                  mt={{ base: 6, md: "20px" }}
                  ml={{ base: 0, md: 10 }}
                  flex={{ md: 1 }}
                  minW={0}
                  w={{ base: "100%", md: "auto" }}
                  maxW={{ base: "100%", md: "600px" }}
                >
                  {categoriaSelecionada ? (
                    <MovimentosCategoria
                      painelSelecionado={painelSelecionado}
                      categoria={categoriaSelecionada}
                      mesAtual={mesAtual}
                      anoAtual={anoAtual}
                      onClose={() => setSelecao(null)}
                    />
                  ) : (
                    <Text color={"text.muted"} fontSize={"sm"}>
                      Clique em uma categoria para ver as movimentações do
                      mês.
                    </Text>
                  )}
                </Box>
              ) : null}
            </Box>
          )}
        </Stack>
      )}
    </Box>
  );
}
