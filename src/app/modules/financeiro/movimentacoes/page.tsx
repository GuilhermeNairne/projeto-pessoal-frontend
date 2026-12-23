"use client";

import { useEffect, useState } from "react";
import { useQuery } from "react-query";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { useSearchParams } from "next/navigation";
import { useMovements } from "@/hooks/useMovements";
import { useCategoies } from "@/hooks/useCategories";
import { MovementsType } from "@/types/financial-types";
import { formatarValorBR } from "@/utils/convert-to-real";
import { ConvertDataToBR } from "@/utils/convert-data-to-BR";
import { Filtros, FiltrosMovementsType } from "@/componnents/financial/filtros";
import { ModalRegistrarMovimento } from "@/componnents/financial/modal-registrar-movimento";
import { ModalConfirmarExclusaoMovimento } from "@/componnents/financial/modal-confirmar-exclusao-movimento";
import {
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaChevronUp,
  FaFilter,
  FaPencilAlt,
  FaTrash,
} from "react-icons/fa";
import { IoArrowDown, IoArrowUp } from "react-icons/io5";
import {
  Box,
  Center,
  Flex,
  Grid,
  HStack,
  Icon,
  IconButton,
  Spinner,
  Stack,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { useGlassStyles } from "@/componnents/glass";
import { BotaoPilula, PainelVidro } from "@/componnents/glass-ui";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

// Colunas compartilhadas entre o cabeçalho e as linhas (desktop)
const COLUNAS_LG =
  "minmax(0, 1.6fr) minmax(0, 1fr) 150px 110px 56px 80px";

// Primeira, última, atual e vizinhas; "..." no lugar dos intervalos.
function getPaginas(atual: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  let inicio = Math.max(2, atual - 1);
  let fim = Math.min(total - 1, atual + 1);
  if (atual <= 2) fim = 3;
  if (atual >= total - 1) inicio = total - 2;

  const paginas: (number | "...")[] = [1];
  if (inicio > 2) paginas.push("...");
  for (let p = inicio; p <= fim; p++) paginas.push(p);
  if (fim < total - 1) paginas.push("...");
  paginas.push(total);

  return paginas;
}

export default function Movimentacoes() {
  const toast = useToast();
  const searchParams = useSearchParams();
  const id_panel = searchParams.get("id_panel");
  const [actualPage, setActualPage] = useState(1);
  const { deleteMovement, listMovements } = useMovements();
  const { listCategories } = useCategoies();
  const [activeModal, setActiveModal] = useState<"filtros" | null>(null);
  const [filtros, setFiltros] = useState<FiltrosMovementsType | null>({});
  const [editingMovement, setEditingMovement] =
    useState<MovementsType | null>(null);
  const [movementToDelete, setMovementToDelete] =
    useState<MovementsType | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    data: result,
    refetch,
    isLoading,
  } = useQuery({
    // Os filtros fazem parte da chave: mudar o filtro já busca de novo
    queryKey: ["movements", id_panel, actualPage, filtros],
    queryFn: async () => listMovements(id_panel ?? "", filtros, actualPage),
  });

  // O backend devolve a última página válida quando a pedida não existe mais
  // (ex.: depois de excluir o único item da última página)
  const serverPage = result?.data.pagination.page;
  useEffect(() => {
    if (serverPage && serverPage !== actualPage) setActualPage(serverPage);
  }, [serverPage, actualPage]);

  function aplicarFiltros(values: FiltrosMovementsType) {
    setFiltros(values);
    setActualPage(1);
  }

  const { data: categories } = useQuery({
    queryKey: ["categories", id_panel],
    queryFn: async () => listCategories(id_panel ?? ""),
  });

  const totalPages = result?.data.pagination.totalPages ?? 1;
  const pages = getPaginas(
    result?.data.pagination.page ?? actualPage,
    totalPages,
  );

  async function handleDelete(
    id: number,
    panel_id: number,
    movement_value: number,
  ) {
    try {
      setIsDeleting(true);
      await deleteMovement(id, panel_id, movement_value);

      setMovementToDelete(null);
      refetch();

      return toast({
        title: "Movimentação deletada com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      return toast({
        title: "Erro ao deletar movimentação",
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
    }
  }


  const vidro = useGlassStyles();
  const textoAtivo = useColorModeValue("white", "#0B1220");
  const paginaAtual = result?.data.pagination.page ?? actualPage;
  const naPrimeira = paginaAtual <= 1;
  const naUltima = paginaAtual >= totalPages;

  // Filtros que restringem a lista (a ordenação não conta)
  const totalFiltros = [
    filtros?.name?.trim(),
    filtros?.movement_type,
    filtros?.category_id,
  ].filter(Boolean).length;

  const corCategoria = (id: number) =>
    categories?.data.find((categoria) => categoria.id === id)?.color;

  const estiloCabecalho = {
    fontSize: "xs",
    fontWeight: "bold",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: vidro.textoSuave,
  } as const;

  const estiloSeta = {
    size: "sm",
    borderRadius: "full",
    bg: vidro.rowBg,
    border: "1px solid",
    borderColor: vidro.hairline,
    color: vidro.azul,
    _hover: { bg: vidro.chipBg },
    _active: { bg: vidro.chipBgHover },
  } as const;

  const filtrosAbertos = activeModal === "filtros";

  return (
    <Flex
      w={"100%"}
      h={"100%"}
      p={{ base: "10px", lg: "20px" }}
      flexDir={{ base: "column", lg: "row" }}
      gap={{ base: 4, lg: 10 }}
      overflow="hidden"
    >
      <MenuMobile />
      <Menu />

      <Flex
        w={"full"}
        flex={1}
        minH={0}
        flexDir={"column"}
        overflowY={"auto"}
        css={ScrollBarcss}
        pb={6}
      >
        <Flex
          justifyContent={"space-between"}
          alignItems={"center"}
          mt={"10px"}
          gap={3}
          flexShrink={0}
        >
          <Text
            fontSize={{ base: "2xl", lg: "3xl" }}
            fontWeight={"bold"}
            color={"text.primary"}
          >
            Entradas e saídas
          </Text>
          <BotaoPilula
            aria-expanded={filtrosAbertos}
            aria-controls={"painel-filtros"}
            leftIcon={<Icon as={FaFilter} boxSize={"12px"} />}
            rightIcon={
              <Icon
                as={filtrosAbertos ? FaChevronUp : FaChevronDown}
                boxSize={"10px"}
              />
            }
            onClick={() => setActiveModal(filtrosAbertos ? null : "filtros")}
          >
            Filtros{totalFiltros > 0 ? ` · ${totalFiltros}` : ""}
          </BotaoPilula>
        </Flex>

        <Box id={"painel-filtros"} flexShrink={0} mt={filtrosAbertos ? 5 : 0}>
          <Filtros
            id_panel={id_panel ?? ""}
            open={filtrosAbertos}
            filtrosValues={aplicarFiltros}
          />
        </Box>

        <PainelVidro mt={6} display={"flex"} flexDir={"column"} flexShrink={0}>
          <Grid
            display={{ base: "none", lg: "grid" }}
            templateColumns={COLUNAS_LG}
            gap={4}
            h={"32px"}
            alignItems={"center"}
            px={"15px"}
            borderBottom={"1px solid"}
            borderColor={vidro.hairline}
          >
            <Text {...estiloCabecalho}>Movimentação</Text>
            <Text {...estiloCabecalho}>Categoria</Text>
            <Text {...estiloCabecalho} textAlign={"right"}>
              Valor
            </Text>
            <Text {...estiloCabecalho}>Data</Text>
            <Text {...estiloCabecalho} textAlign={"center"}>
              Tipo
            </Text>
            <Box />
          </Grid>

          <Stack mt={{ base: 0, lg: 2 }} gap={2} minH={"240px"}>
            {isLoading ? (
              <Center py={16}>
                <Spinner size={"lg"} />
              </Center>
            ) : result && result.data.movements.length > 0 ? (
              result.data.movements.map((occ, index) => {
                const entrada = occ.movement_type === "IN";
                const cor = corCategoria(occ.category_id);

                return (
                  <Grid
                    key={occ.id ?? index}
                    templateColumns={{
                      base: "minmax(0, 1fr) auto auto",
                      lg: COLUNAS_LG,
                    }}
                    templateAreas={{
                      base: `"nome valor tipo" "categoria data acoes"`,
                      lg: `"nome categoria valor data tipo acoes"`,
                    }}
                    columnGap={{ base: 3, lg: 4 }}
                    rowGap={1}
                    alignItems={"center"}
                    minH={"48px"}
                    px={{ base: "12px", lg: "15px" }}
                    py={{ base: 2.5, lg: 1.5 }}
                    bg={vidro.rowBg}
                    borderRadius={"10px"}
                    transition={"background-color 0.2s ease"}
                    _hover={{ bg: vidro.rowBgHover }}
                  >
                    <Text
                      gridArea={"nome"}
                      fontWeight={"medium"}
                      color={"text.primary"}
                      noOfLines={1}
                      title={occ.name}
                    >
                      {occ.name}
                    </Text>

                    <HStack gridArea={"categoria"} gap={2} minW={0}>
                      {cor && (
                        <Box
                          flexShrink={0}
                          boxSize={"8px"}
                          borderRadius={"full"}
                          bg={cor}
                        />
                      )}
                      <Text
                        fontSize={"sm"}
                        color={vidro.textoSuave}
                        noOfLines={1}
                      >
                        {occ.categories?.name ?? "—"}
                      </Text>
                    </HStack>

                    <Text
                      gridArea={"valor"}
                      textAlign={"right"}
                      fontWeight={"semibold"}
                      color={"text.primary"}
                      fontFamily={"var(--font-geist-mono)"}
                      whiteSpace={"nowrap"}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      <Text as="span" fontSize={"xs"} color={vidro.textoSuave}>
                        R${" "}
                      </Text>
                      {formatarValorBR(occ.value)}
                    </Text>

                    <Text
                      gridArea={"data"}
                      fontSize={"sm"}
                      color={vidro.textoSuave}
                      fontFamily={"var(--font-geist-mono)"}
                      textAlign={{ base: "right", lg: "left" }}
                      whiteSpace={"nowrap"}
                    >
                      {ConvertDataToBR(occ.date)}
                    </Text>

                    <Flex gridArea={"tipo"} justify={"center"}>
                      <Flex
                        boxSize={"26px"}
                        align={"center"}
                        justify={"center"}
                        borderRadius={"full"}
                        bg={entrada ? vidro.entradaBg : vidro.saidaBg}
                        role={"img"}
                        aria-label={entrada ? "Entrada" : "Saída"}
                      >
                        <Icon
                          as={entrada ? IoArrowUp : IoArrowDown}
                          color={entrada ? vidro.entrada : vidro.saida}
                          boxSize={"14px"}
                        />
                      </Flex>
                    </Flex>

                    <HStack gridArea={"acoes"} gap={0} justifyContent={"flex-end"}>
                      <IconButton
                        aria-label={`Editar ${occ.name}`}
                        icon={<Icon as={FaPencilAlt} boxSize="13px" />}
                        size="sm"
                        variant="ghost"
                        color={vidro.textoSuave}
                        _hover={{ color: vidro.azul, bg: vidro.chipBg }}
                        onClick={() => setEditingMovement(occ)}
                      />
                      <IconButton
                        aria-label={`Excluir ${occ.name}`}
                        icon={<Icon as={FaTrash} boxSize="12px" />}
                        size="sm"
                        variant="ghost"
                        color={vidro.textoSuave}
                        _hover={{ color: vidro.saida, bg: vidro.saidaBg }}
                        onClick={() => setMovementToDelete(occ)}
                      />
                    </HStack>
                  </Grid>
                );
              })
            ) : (
              <Center py={16} px={4}>
                <Text textAlign={"center"} color={vidro.textoSuave}>
                  {totalFiltros > 0
                    ? "Nenhuma movimentação encontrada. Ajuste ou limpe os filtros."
                    : "Nenhuma movimentação registrada ainda."}
                </Text>
              </Center>
            )}
          </Stack>

          {/* Paginação */}
          {totalPages > 1 && (
            <HStack
              as="nav"
              aria-label={"Paginação"}
              justifyContent={"center"}
              alignItems={"center"}
              mt={6}
              gap={1.5}
              flexWrap={"wrap"}
            >
              <IconButton
                aria-label={"Página anterior"}
                icon={<Icon as={FaChevronLeft} boxSize="10px" />}
                isDisabled={naPrimeira}
                onClick={() => setActualPage(paginaAtual - 1)}
                {...estiloSeta}
              />
              {pages.map((page, index) =>
                page === "..." ? (
                  <Text
                    key={`reticencias-${index}`}
                    w={"28px"}
                    textAlign={"center"}
                    color={vidro.textoSuave}
                    aria-hidden
                  >
                    …
                  </Text>
                ) : (
                  <Box
                    key={page}
                    as="button"
                    type="button"
                    aria-label={`Página ${page}`}
                    aria-current={page === paginaAtual ? "page" : undefined}
                    onClick={() => setActualPage(page)}
                    boxSize={"32px"}
                    borderRadius={"full"}
                    bg={page === paginaAtual ? vidro.azul : "transparent"}
                    color={page === paginaAtual ? textoAtivo : "text.primary"}
                    fontSize={"sm"}
                    fontWeight={page === paginaAtual ? "bold" : "medium"}
                    fontFamily={"var(--font-geist-mono)"}
                    transition={"background-color 0.15s ease"}
                    _hover={page === paginaAtual ? undefined : { bg: vidro.chipBg }}
                    _focusVisible={{
                      outline: "2px solid",
                      outlineColor: vidro.azul,
                      outlineOffset: "2px",
                    }}
                  >
                    {page}
                  </Box>
                ),
              )}
              <IconButton
                aria-label={"Próxima página"}
                icon={<Icon as={FaChevronRight} boxSize="10px" />}
                isDisabled={naUltima}
                onClick={() => setActualPage(paginaAtual + 1)}
                {...estiloSeta}
              />
            </HStack>
          )}
        </PainelVidro>
      </Flex>

      <ModalRegistrarMovimento
        isOpen={!!editingMovement}
        onClose={() => setEditingMovement(null)}
        refetch={refetch}
        painel=""
        painel_id={id_panel ?? ""}
        categorys={categories?.data ?? []}
        movement={editingMovement}
      />

      <ModalConfirmarExclusaoMovimento
        movement={movementToDelete}
        isLoading={isDeleting}
        onClose={() => setMovementToDelete(null)}
        onConfirm={() =>
          movementToDelete &&
          handleDelete(
            movementToDelete.id ?? 0,
            Number(id_panel) ?? 0,
            movementToDelete.value,
          )
        }
      />
    </Flex>
  );
}
