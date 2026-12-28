"use client";

import { useState } from "react";
import { useQuery } from "react-query";
import { FaPencil } from "react-icons/fa6";
import { FaTrash } from "react-icons/fa";
import { IoIosAddCircleOutline } from "react-icons/io";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Center,
  Flex,
  HStack,
  Icon,
  IconButton,
  Spinner,
  Stack,
  Text,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { useGlassStyles } from "@/componnents/glass";
import { BotaoPilula, PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { ScrollBarcss } from "@/utils/scroll-bar-css";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { useAuthContext } from "@/contexts/AuthContext";
import { useCategoies } from "@/hooks/useCategories";
import { usePanels } from "@/hooks/usePanels";
import { CategoriesType } from "@/types/financial-types";
import { ModalCategoria } from "@/componnents/financial/modal-categoria";
import { ModalConfirmarExclusaoCategoria } from "@/componnents/financial/modal-confirmar-exclusao-categoria";

export default function CategoriasFinanceiro() {
  const toast = useToast();
  const router = useRouter();
  const { user } = useAuthContext();
  const searchParams = useSearchParams();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { listCategories, deleteCategory } = useCategoies();
  const { listPanels } = usePanels();
  const vidro = useGlassStyles();
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<
    CategoriesType | undefined
  >(undefined);
  const [categoriaParaExcluir, setCategoriaParaExcluir] =
    useState<CategoriesType | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: panels, isLoading: isLoadingPanels } = useQuery({
    queryKey: ["panels", user?.id],
    queryFn: async () => listPanels(user?.id ?? ""),
  });

  const id_panel =
    searchParams.get("id_panel") ??
    (panels?.data[0]?.id ? String(panels.data[0].id) : null);
  const painel = panels?.data.find((item) => String(item.id) === id_panel);

  const {
    data: categories,
    refetch,
    isLoading: isLoadingCategories,
  } = useQuery({
    queryKey: ["categories", id_panel],
    queryFn: async () => listCategories(id_panel ?? ""),
    enabled: !!id_panel,
  });

  function handleSelectPanel(id: number) {
    router.replace(`/modules/financeiro/categorias?id_panel=${id}`);
  }

  // Exclui direto: chamada pelo botão de segurar (modal) ou pelo diálogo (lista)
  async function handleDelete(categoria: CategoriesType) {
    if (isDeleting) return;

    try {
      setIsDeleting(true);
      await deleteCategory(categoria.id);

      setCategoriaParaExcluir(null);
      refetch();

      toast({
        title: "Categoria excluída com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      setCategoriaParaExcluir(null);

      toast({
        title: "Não foi possível excluir a categoria",
        description:
          "Verifique se ela não possui movimentações vinculadas e tente novamente.",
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

      <ModalCategoria
        isOpen={isOpen}
        onClose={onClose}
        reload={refetch}
        onDelete={handleDelete}
        panel_id={Number(id_panel)}
        categoria={categoriaSelecionada}
      />

      <ModalConfirmarExclusaoCategoria
        categoria={categoriaParaExcluir}
        isLoading={isDeleting}
        onClose={() => setCategoriaParaExcluir(null)}
        onConfirm={() =>
          categoriaParaExcluir && handleDelete(categoriaParaExcluir)
        }
      />

      <Box w={"full"} overflow="auto" css={ScrollBarcss}>
        <HStack justifyContent={"space-between"} mt={"10px"} gap={3}>
          <Text
            fontSize={{ base: "2xl", lg: "3xl" }}
            fontWeight={"bold"}
            color={"text.primary"}
          >
            Categorias
          </Text>

          {id_panel ? (
            <BotaoPilula
              onClick={() => {
                setCategoriaSelecionada(undefined);
                onOpen();
              }}
            >
              <Icon as={IoIosAddCircleOutline} boxSize={5} />
              Nova categoria
            </BotaoPilula>
          ) : null}
        </HStack>

        <RotuloSecao mt={6}>Painel</RotuloSecao>
        <Flex mt={3} gap={2} flexWrap="wrap">
          {panels?.data.map((panel) => {
            const selecionado = painel?.id === panel.id;

            return (
              <Box
                key={panel.id}
                as="button"
                aria-pressed={selecionado}
                h={"38px"}
                px={4}
                borderRadius={"full"}
                border={"1px solid"}
                borderColor={selecionado ? vidro.azul : vidro.border}
                bg={selecionado ? vidro.chipBg : vidro.rowBg}
                color={selecionado ? vidro.azul : "text.primary"}
                fontSize={"sm"}
                fontWeight={selecionado ? "semibold" : "medium"}
                transition={"background-color 0.2s ease, border-color 0.2s ease"}
                _hover={{
                  bg: selecionado ? vidro.chipBg : vidro.rowBgHover,
                  borderColor: selecionado ? vidro.azul : vidro.borderHover,
                }}
                _focusVisible={{
                  outline: "2px solid",
                  outlineColor: vidro.azul,
                  outlineOffset: "2px",
                }}
                onClick={() => handleSelectPanel(panel.id ?? 0)}
              >
                {panel.name}
              </Box>
            );
          })}
        </Flex>

        <PainelVidro mt={6}>
          <RotuloSecao>
            {painel ? `Categorias de ${painel.name}` : "Categorias"}
          </RotuloSecao>

          <Flex
            mt={4}
            h={"32px"}
            alignItems={"center"}
            px={{ base: "10px", lg: "15px" }}
            borderBottom={"1px solid"}
            borderColor={vidro.hairline}
          >
            <Text
              fontSize={"xs"}
              fontWeight={"bold"}
              letterSpacing={"0.14em"}
              textTransform={"uppercase"}
              color={vidro.textoSuave}
            >
              Categoria
            </Text>
          </Flex>

          <Stack mt={2} gap={2}>
            {isLoadingPanels || isLoadingCategories ? (
              <Center py={16}>
                <Spinner size={"lg"} />
              </Center>
            ) : !id_panel ? (
              <Text py={10} textAlign={"center"} color={vidro.textoSuave}>
                Nenhum painel cadastrado. Crie um painel em Contas financeiras
                para adicionar categorias.
              </Text>
            ) : categories && categories.data.length > 0 ? (
              categories.data.map((categoria) => (
                <Flex
                  key={categoria.id}
                  alignItems={"center"}
                  gap={3}
                  minH={"48px"}
                  px={{ base: "10px", lg: "15px" }}
                  bg={vidro.rowBg}
                  borderRadius={"10px"}
                  transition={"background-color 0.2s ease"}
                  _hover={{ bg: vidro.rowBgHover }}
                >
                  <Box
                    flexShrink={0}
                    boxSize={"10px"}
                    borderRadius={"full"}
                    bg={categoria.color}
                    boxShadow={`0 0 0 2px ${vidro.hairline}`}
                  />
                  <Text
                    flex={1}
                    minW={0}
                    noOfLines={1}
                    fontWeight={"medium"}
                    color={"text.primary"}
                    title={categoria.name}
                  >
                    {categoria.name}
                  </Text>

                  <HStack gap={{ base: 0, lg: 1 }} flexShrink={0}>
                    <IconButton
                      aria-label={`Editar ${categoria.name}`}
                      icon={<Icon as={FaPencil} boxSize="13px" />}
                      size="sm"
                      variant="ghost"
                      color={vidro.textoSuave}
                      _hover={{ color: vidro.azul, bg: vidro.chipBg }}
                      onClick={() => {
                        setCategoriaSelecionada(categoria);
                        onOpen();
                      }}
                    />
                    <IconButton
                      aria-label={`Excluir ${categoria.name}`}
                      icon={<Icon as={FaTrash} boxSize="12px" />}
                      size="sm"
                      variant="ghost"
                      color={vidro.textoSuave}
                      _hover={{ color: vidro.saida, bg: vidro.saidaBg }}
                      onClick={() => setCategoriaParaExcluir(categoria)}
                    />
                  </HStack>
                </Flex>
              ))
            ) : (
              <Text py={10} textAlign={"center"} color={vidro.textoSuave}>
                Nenhuma categoria neste painel. Use{" "}
                <Text as="span" fontWeight={"semibold"} color={vidro.azul}>
                  Nova categoria
                </Text>{" "}
                para criar a primeira.
              </Text>
            )}
          </Stack>
        </PainelVidro>
      </Box>
    </Flex>
  );
}
