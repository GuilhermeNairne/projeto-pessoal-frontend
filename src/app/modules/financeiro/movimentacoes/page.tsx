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
  FaPencilAlt,
  FaTrash,
} from "react-icons/fa";
import {
  Box,
  Center,
  Flex,
  HStack,
  Icon,
  Spinner,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";

import {
  IoChevronDownCircleOutline,
  IoChevronUpCircleOutline,
} from "react-icons/io5";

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
        sx={{
          "::-webkit-scrollbar": {
            display: "none",
          },
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        <HStack
          display={"flex"}
          justifyContent={"space-between"}
          alignItems={"center"}
          mt={"35px"}
          mb={activeModal ? 5 : 0}
          flexShrink={0}
        >
          <Text fontSize={"2xl"} fontWeight={"bold"}>
            Entradas e saídas
          </Text>
          <Box
            onClick={() =>
              activeModal === "filtros"
                ? setActiveModal(null)
                : setActiveModal("filtros")
            }
            display={"flex"}
            flexDir={"row"}
            alignItems={"center"}
            gap={3}
          >
            <Text fontSize={"lg"}>Filtrar por</Text>
            <Icon
              as={activeModal === "filtros" ? FaChevronUp : FaChevronDown}
              boxSize={"5"}
            />
          </Box>
        </HStack>

        <Box flexShrink={0}>
          <Filtros
            id_panel={id_panel ?? ""}
            open={activeModal === "filtros"}
            filtrosValues={aplicarFiltros}
          />
        </Box>

        <Stack mt={5} flex={1} minH={"300px"}>
          <Box
            display={"flex"}
            flexDir={"row"}
            bg={"menu_principal"}
            borderRadius={"5px"}
            w={"full"}
            flexShrink={0}
            h={activeModal === "filtros" ? "40px" : "45px"}
            alignItems={"center"}
            px={"15px"}
          >
            <Text w={{ base: "45%", lg: "25%" }} color={"white"}>
              Movimentação
            </Text>
            <Text
              w={"20%"}
              color={"white"}
              display={{ base: "none", lg: "block" }}
            >
              Categoria
            </Text>
            <Text w={{ base: "30%", lg: "15%" }} color={"white"}>
              Valor
            </Text>
            <Text
              w={"15%"}
              color={"white"}
              display={{ base: "none", lg: "block" }}
            >
              Data
            </Text>
            <Text w={"15%"} color={"white"}>
              Tipo
            </Text>
            <Text w={{ base: "5%", lg: "10%" }} color={"white"}></Text>
            <Text w={{ base: "5%", lg: "10%" }} color={"white"}></Text>
          </Box>
          <Flex
            w={"full"}
            flexDir={"column"}
            gap={3}
            flex={1}
            minH={0}
            borderRadius={"5px"}
            overflowY="auto"
            sx={{
              "::-webkit-scrollbar": {
                display: "none",
              },
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {result && result.data.movements.length > 0 ? (
              result.data.movements.map((occ, index) => (
                <Box
                  boxShadow="md"
                  display="flex"
                  flexDir="row"
                  bg={index % 2 === 0 ? "surface.stripe.odd" : "surface.stripe.even"}
                  borderRadius={"5px"}
                  w="full"
                  h="35px"
                  flexShrink={0}
                  alignItems="center"
                  px="15px"
                  py={"10px"}
                >
                  <Text
                    w={{ base: "45%", lg: "23%" }}
                    pr={{ base: 2, lg: 0 }}
                    color="text.primary"
                    fontSize={{ base: "sm", lg: "md" }}
                    whiteSpace={{ base: "nowrap", lg: "normal" }}
                    overflow={{ base: "hidden", lg: "visible" }}
                    textOverflow={"ellipsis"}
                  >
                    {occ.name}
                  </Text>
                  <Text
                    w="18%"
                    color="text.primary"
                    display={{ base: "none", lg: "block" }}
                  >
                    {occ.categories?.name}
                  </Text>
                  <Text
                    w={{ base: "30%", lg: "12%" }}
                    color="text.primary"
                    fontSize={{ base: "sm", lg: "md" }}
                    whiteSpace={"nowrap"}
                  >
                    R$ {formatarValorBR(occ.value)}
                  </Text>
                  <Text
                    w="16%"
                    color="text.primary"
                    display={{ base: "none", lg: "block" }}
                  >
                    {ConvertDataToBR(occ.date)}
                  </Text>

                  <HStack w={{ base: "15%", lg: "29%" }}>
                    <Icon
                      as={
                        occ.movement_type === "IN"
                          ? IoChevronUpCircleOutline
                          : IoChevronDownCircleOutline
                      }
                      color={occ.movement_type === "IN" ? "green" : "red"}
                      boxSize="5"
                    />
                  </HStack>

                  <Icon
                    w={{ base: "5%", lg: "2%" }}
                    as={FaTrash}
                    onClick={() => setMovementToDelete(occ)}
                  />
                  <Icon
                    w={{ base: "5%", lg: "2%" }}
                    ml={{ base: 2, lg: 0 }}
                    as={FaPencilAlt}
                    onClick={() => setEditingMovement(occ)}
                  />
                </Box>
              ))
            ) : isLoading ? (
              <Center mt={20}>
                <Spinner size={"lg"} />
              </Center>
            ) : (
              <Center mt={20}>
                <Text fontSize={"lg"} fontWeight={"bold"} color={"text.muted"}>
                  Nenhuma movimentação registrada!
                </Text>
              </Center>
            )}
          </Flex>

          <HStack
            display={"flex"}
            justifyContent={"center"}
            alignItems={"center"}
            mt={{ base: 4, lg: 10 }}
            flexShrink={0}
            flexWrap={"wrap"}
          >
            <Box
              borderRadius={4}
              w={`25px`}
              h={`25px`}
              display={"flex"}
              justifyContent={`center`}
              alignItems={`center`}
              onClick={() => actualPage > 1 && setActualPage(actualPage - 1)}
              bg={
                result?.data.pagination.page === 1
                  ? "gray.500"
                  : "menu_principal"
              }
            >
              <Icon as={FaChevronLeft} color={`white`} />
            </Box>
            {pages.map((page, index) =>
              page === "..." ? (
                <Box
                  key={`reticencias-${index}`}
                  w={`25px`}
                  h={`25px`}
                  display={"flex"}
                  justifyContent={`center`}
                  alignItems={`center`}
                >
                  <Text fontWeight={`bold`} fontSize={`md`}>
                    …
                  </Text>
                </Box>
              ) : (
                <Stack key={page}>
                  <Box
                    borderRadius={4}
                    w={`25px`}
                    h={`25px`}
                    display={"flex"}
                    justifyContent={`center`}
                    alignItems={`center`}
                    bg={"menu_principal"}
                    onClick={() => setActualPage(page)}
                  >
                    <Text fontWeight={`bold`} fontSize={`md`} color={`white`}>
                      {page}
                    </Text>
                  </Box>
                  {result?.data.pagination.page === page ? (
                    <Box w={`25px`} bg={`menu_principal`} h={`2px`} />
                  ) : null}
                </Stack>
              ),
            )}
            <Box
              borderRadius={4}
              w={`25px`}
              h={`25px`}
              display={"flex"}
              justifyContent={`center`}
              alignItems={`center`}
              onClick={() =>
                actualPage < totalPages && setActualPage(actualPage + 1)
              }
              bg={
                result?.data.pagination.totalPages ===
                result?.data.pagination.page
                  ? "gray.500"
                  : "menu_principal"
              }
            >
              <Icon as={FaChevronRight} color={`white`} />
            </Box>
          </HStack>
        </Stack>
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
