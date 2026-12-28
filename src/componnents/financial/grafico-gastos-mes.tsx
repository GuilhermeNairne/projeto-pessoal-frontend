import { usePanels } from "@/hooks/usePanels";
import { ExpensesGraphicsCategoryType } from "@/types/financial-types";
import { formatarValorBR } from "@/utils/convert-to-real";
import {
  Box,
  HStack,
  Stack,
  Text,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";
import { useState } from "react";
import { useQuery } from "react-query";
import { VictoryPie, VictoryTheme } from "victory";
import { FiltroMes } from "./filtro-mes";
import { MovimentosCategoria } from "./movimentos-categoria";
import { useGlassStyles } from "../glass";
import { EsqueletoGrafico } from "./esqueletos-financeiro";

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
  const vidro = useGlassStyles();
  // Anel em volta da bolinha para cores escuras não sumirem no fundo
  const anelCor = useColorModeValue(
    "rgba(15, 23, 42, 0.10)",
    "rgba(255, 255, 255, 0.16)",
  );
  const [anoInterno, setAnoInterno] = useState(new Date().getFullYear());
  const [mesInterno, setMesInterno] = useState(new Date().getMonth() + 1);
  const filtroExterno =
    props.mesAtual !== undefined && props.anoAtual !== undefined;
  const mesAtual = props.mesAtual ?? mesInterno;
  const anoAtual = props.anoAtual ?? anoInterno;
  // Sem rótulos fora da rosca, a margem só precisa caber a fatia em destaque
  const pieSize = useBreakpointValue({ base: 240, md: 300 }) ?? 300;
  const pieRaio = pieSize / 2 - 12;
  const pieInnerRadius = Math.round(pieRaio * 0.72);
  const pieRaioDestaque = pieRaio + 7;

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

  // Do maior gasto para o menor, na rosca e na legenda (sem alterar o cache)
  const categoriasOrdenadas = [...(expensesGraphicsData?.categories ?? [])].sort(
    (a, b) => b.y - a.y,
  );

  // Destaque e seleção só funcionam quando a API devolve o id das categorias
  // (evita destacar a categoria errada caso o front seja publicado antes do back-end)
  const permiteDestaque = !!expensesGraphicsData?.categories.every(
    (categoria) => typeof categoria.id === "number",
  );
  const mostrarMovimentosCategoria =
    mostrarMovimentosCategoriaProp && permiteDestaque;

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

  const totalGasto = expensesGraphicsData?.total_expenses ?? 0;
  const categoriaEmFoco =
    categoriaDestacadaId === undefined
      ? undefined
      : expensesGraphicsData?.categories.find(
          (categoria) => categoria.id === categoriaDestacadaId,
        );

  function percentualDe(valor: number) {
    return totalGasto > 0 ? (valor / totalGasto) * 100 : 0;
  }

  function formatarPercentual(percentual: number) {
    return percentual > 0 && percentual < 1
      ? "<1%"
      : `${Math.round(percentual)}%`;
  }

  const numeros = {
    fontFamily: "var(--font-geist-mono)",
    sx: { fontVariantNumeric: "tabular-nums" },
  };

  return (
    <Box>
      <Text
        fontSize={"xs"}
        fontWeight={"bold"}
        letterSpacing={"0.18em"}
        textTransform={"uppercase"}
        color={vidro.azul}
      >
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
        <Text mt={10} color={vidro.textoSuave}>
          Nenhum movimento registrado nesse mês
        </Text>
      ) : (
        <Stack mt={filtroExterno ? 4 : 0}>
          {isLoadingGraphics ? (
            <EsqueletoGrafico pieSize={pieSize} />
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
                  padding={12}
                  radius={({ datum }) =>
                    categoriaDestacadaId !== undefined &&
                    datum.id === categoriaDestacadaId
                      ? pieRaioDestaque
                      : pieRaio
                  }
                  innerRadius={pieInnerRadius}
                  cornerRadius={4}
                  padAngle={1.5}
                  startAngle={90}
                  endAngle={450}
                  labels={() => ""}
                  theme={VictoryTheme.clean}
                  style={{
                    parent: {
                      backgroundColor: "transparent",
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
                    permiteDestaque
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
                  data={categoriasOrdenadas}
                />

                <Stack
                  position={"absolute"}
                  top={"50%"}
                  left={"50%"}
                  transform={"translate(-50%, -50%)"}
                  w={`${pieInnerRadius * 2 - 24}px`}
                  gap={0.5}
                  align={"center"}
                  textAlign={"center"}
                  pointerEvents={"none"}
                  aria-live={"polite"}
                >
                  <Text
                    fontSize={"2xs"}
                    fontWeight={"bold"}
                    letterSpacing={"0.16em"}
                    textTransform={"uppercase"}
                    color={categoriaEmFoco ? "text.primary" : vidro.textoSuave}
                    noOfLines={1}
                    maxW={"100%"}
                  >
                    {categoriaEmFoco ? categoriaEmFoco.x : "Total gasto"}
                  </Text>
                  <Text
                    fontSize={{ base: "md", md: "xl" }}
                    fontWeight={"semibold"}
                    color={"text.primary"}
                    whiteSpace={"nowrap"}
                    {...numeros}
                  >
                    R$ {formatarValorBR(categoriaEmFoco?.y ?? totalGasto)}
                  </Text>
                  <Text
                    fontSize={"xs"}
                    color={vidro.textoSuave}
                    visibility={categoriaEmFoco ? "visible" : "hidden"}
                    {...numeros}
                  >
                    {formatarPercentual(percentualDe(categoriaEmFoco?.y ?? 0))}{" "}
                    do total
                  </Text>
                </Stack>
              </Stack>

              <Stack
                mt={{ base: 5, md: "20px" }}
                ml={{ base: 0, md: 10 }}
                gap={1.5}
                maxH={"260px"}
                overflowY={"auto"}
                overflowX="hidden"
                w={{ base: "100%", md: "280px" }}
                maxW={{ base: `${pieSize}px`, md: "280px" }}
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
                  ? categoriasOrdenadas.map((item) => {
                      const percentual = percentualDe(item.y);
                      const selecionada = categoriaSelecionada?.id === item.id;

                      return (
                        <Box
                          key={item.id ?? item.x}
                          as={mostrarMovimentosCategoria ? "button" : "div"}
                          aria-pressed={
                            mostrarMovimentosCategoria ? selecionada : undefined
                          }
                          display={"block"}
                          w={"100%"}
                          flexShrink={0}
                          textAlign={"left"}
                          px={"10px"}
                          py={"8px"}
                          borderRadius={"10px"}
                          border={"1px solid"}
                          borderColor={selecionada ? vidro.border : "transparent"}
                          bg={selecionada ? vidro.rowBgHover : vidro.rowBg}
                          cursor={
                            mostrarMovimentosCategoria ? "pointer" : "default"
                          }
                          opacity={
                            permiteDestaque ? opacidadeCategoria(item.id) : 1
                          }
                          transition={
                            "opacity 0.2s, background-color 0.2s ease"
                          }
                          _hover={
                            permiteDestaque
                              ? { bg: vidro.rowBgHover }
                              : undefined
                          }
                          _focusVisible={{
                            outline: "2px solid",
                            outlineColor: vidro.azul,
                            outlineOffset: "2px",
                          }}
                          onClick={() => alternarCategoria(item)}
                          onMouseEnter={
                            permiteDestaque
                              ? () => setCategoriaHoverId(item.id)
                              : undefined
                          }
                          onMouseLeave={
                            permiteDestaque
                              ? () => setCategoriaHoverId(null)
                              : undefined
                          }
                        >
                          <HStack gap={2.5}>
                            <Box
                              flexShrink={0}
                              boxSize={"10px"}
                              borderRadius={"full"}
                              bg={item.color}
                              boxShadow={`0 0 0 2px ${anelCor}`}
                            />
                            <Text
                              flex={1}
                              minW={0}
                              overflow={"hidden"}
                              textOverflow={"ellipsis"}
                              whiteSpace={"nowrap"}
                              title={item.x}
                              fontSize={"md"}
                              fontWeight={"medium"}
                              color={"text.primary"}
                            >
                              {item.x}
                            </Text>
                            <Text
                              flexShrink={0}
                              fontSize={"sm"}
                              color={"text.primary"}
                              whiteSpace={"nowrap"}
                              {...numeros}
                            >
                              R$ {formatarValorBR(item.y)}
                            </Text>
                          </HStack>
                          <HStack mt={"6px"} ml={"20px"} gap={2}>
                            <Box
                              flex={1}
                              h={"3px"}
                              borderRadius={"full"}
                              bg={vidro.hairline}
                              overflow={"hidden"}
                            >
                              <Box
                                h={"100%"}
                                w={`${percentual}%`}
                                borderRadius={"full"}
                                bg={item.color}
                              />
                            </Box>
                            <Text
                              flexShrink={0}
                              minW={"32px"}
                              textAlign={"right"}
                              fontSize={"xs"}
                              color={vidro.textoSuave}
                              {...numeros}
                            >
                              {formatarPercentual(percentual)}
                            </Text>
                          </HStack>
                        </Box>
                      );
                    })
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
                    <Text color={vidro.textoSuave} fontSize={"sm"}>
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
