"use client";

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
  useDisclosure,
} from "@chakra-ui/react";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { listCategoriesType, useTarefas } from "@/hooks/useTarefas";
import { useAuthContext } from "@/contexts/AuthContext";
import { useQuery } from "react-query";
import { FaPencil } from "react-icons/fa6";
import { IoIosAddCircleOutline } from "react-icons/io";
import { CategoriaModal } from "@/componnents/atividades/categoria-modal";
import { useState } from "react";
import { useGlassStyles } from "@/componnents/glass";
import { BotaoPilula, PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

export default function Categorias() {
  const { user } = useAuthContext();
  const vidro = useGlassStyles();
  const { isOpen, onClose, onOpen } = useDisclosure();
  const { listCategorias, graficoCategorias } = useTarefas();
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<
    listCategoriesType | undefined
  >(undefined);

  const {
    data: categorias,
    refetch,
    isLoading: isLoadingCategorias,
  } = useQuery({
    queryKey: [`categorias`, user?.id],
    queryFn: () => listCategorias(user?.id ?? ""),
  });

  const { data: grafico, isLoading: isLoadingGrafico } = useQuery({
    queryKey: [`grafico`, user?.id],
    queryFn: () => graficoCategorias(user?.id ?? ""),
  });

  const concluidas = (grafico?.data ?? []).filter((item) => item.total > 0);
  const maiorTotal = Math.max(1, ...concluidas.map((item) => item.total));

  const estiloCabecalho = {
    fontSize: "xs",
    fontWeight: "bold",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: vidro.textoSuave,
  } as const;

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

      <CategoriaModal
        isOpen={isOpen}
        onClose={onClose}
        reload={refetch}
        categoria={categoriaSelecionada}
      />

      <Box w={"full"} overflow="auto" css={ScrollBarcss} pb={6}>
        <Flex
          justifyContent={"space-between"}
          alignItems={{ base: "flex-start", md: "center" }}
          flexDir={{ base: "column", md: "row" }}
          mt={"10px"}
          gap={3}
        >
          <Text
            fontSize={{ base: "2xl", lg: "3xl" }}
            fontWeight={"bold"}
            color={"text.primary"}
          >
            Categorias e acompanhamento
          </Text>

          <BotaoPilula
            onClick={() => {
              setCategoriaSelecionada(undefined);
              onOpen();
            }}
          >
            <Icon as={IoIosAddCircleOutline} boxSize={5} />
            Nova categoria
          </BotaoPilula>
        </Flex>

        <Grid
          mt={6}
          gap={6}
          alignItems={"start"}
          templateColumns={{
            base: "minmax(0, 1fr)",
            lg: "minmax(0, 3fr) minmax(0, 2fr)",
          }}
        >
          {/* Lista de categorias */}
          <PainelVidro>
            <RotuloSecao>Categorias</RotuloSecao>

            <Flex
              mt={4}
              h={"32px"}
              alignItems={"center"}
              justifyContent={"space-between"}
              px={{ base: "10px", lg: "15px" }}
              borderBottom={"1px solid"}
              borderColor={vidro.hairline}
            >
              <Text {...estiloCabecalho}>Categoria</Text>
              <Text {...estiloCabecalho} mr={{ base: "44px", lg: "48px" }}>
                Pendentes
              </Text>
            </Flex>

            <Stack mt={2} gap={2}>
              {isLoadingCategorias ? (
                <Center py={16}>
                  <Spinner size={"lg"} />
                </Center>
              ) : categorias && categorias.data.length > 0 ? (
                categorias.data.map((categoria) => {
                  const pendentes = categoria.tarefasPendentes ?? 0;

                  return (
                    <Flex
                      key={categoria.id ?? categoria.nome}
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
                        bg={categoria.cor}
                        boxShadow={`0 0 0 2px ${vidro.hairline}`}
                      />
                      <Text
                        flex={1}
                        minW={0}
                        noOfLines={1}
                        fontWeight={"medium"}
                        color={"text.primary"}
                        title={categoria.nome}
                      >
                        {categoria.nome}
                      </Text>

                      <Text
                        flexShrink={0}
                        minW={"32px"}
                        px={2}
                        py={"2px"}
                        textAlign={"center"}
                        borderRadius={"full"}
                        bg={pendentes > 0 ? vidro.chipBg : "transparent"}
                        color={pendentes > 0 ? vidro.azul : vidro.textoSuave}
                        fontSize={"sm"}
                        fontWeight={"semibold"}
                        fontFamily={"var(--font-geist-mono)"}
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                        aria-label={`${pendentes} ${pendentes === 1 ? "tarefa pendente" : "tarefas pendentes"}`}
                      >
                        {pendentes}
                      </Text>

                      <IconButton
                        aria-label={`Editar ${categoria.nome}`}
                        icon={<Icon as={FaPencil} boxSize="13px" />}
                        size="sm"
                        variant="ghost"
                        flexShrink={0}
                        color={vidro.textoSuave}
                        _hover={{ color: vidro.azul, bg: vidro.chipBg }}
                        onClick={() => {
                          setCategoriaSelecionada(categoria);
                          onOpen();
                        }}
                      />
                    </Flex>
                  );
                })
              ) : (
                <Text py={10} textAlign={"center"} color={vidro.textoSuave}>
                  Nenhuma categoria ainda. Use{" "}
                  <Text as="span" fontWeight={"semibold"} color={vidro.azul}>
                    Nova categoria
                  </Text>{" "}
                  para criar a primeira.
                </Text>
              )}
            </Stack>
          </PainelVidro>

          {/* Acompanhamento: tarefas concluídas por categoria */}
          <PainelVidro>
            <RotuloSecao>Tarefas concluídas por categoria</RotuloSecao>

            {isLoadingGrafico ? (
              <Center py={16}>
                <Spinner size={"lg"} />
              </Center>
            ) : concluidas.length > 0 ? (
              <Stack as="ul" listStyleType={"none"} mt={5} gap={4}>
                {concluidas.map((item) => (
                  <Box
                    as="li"
                    key={item.nome}
                    aria-label={`${item.nome}: ${item.total} ${item.total === 1 ? "tarefa concluída" : "tarefas concluídas"}`}
                  >
                    <HStack gap={3} aria-hidden>
                      <Box
                        flexShrink={0}
                        boxSize={"10px"}
                        borderRadius={"full"}
                        bg={item.cor}
                        boxShadow={`0 0 0 2px ${vidro.hairline}`}
                      />
                      <Text
                        flex={1}
                        minW={0}
                        noOfLines={1}
                        fontSize={"sm"}
                        fontWeight={"medium"}
                        color={"text.primary"}
                        title={item.nome}
                      >
                        {item.nome}
                      </Text>
                      <Text
                        flexShrink={0}
                        fontSize={"sm"}
                        fontWeight={"semibold"}
                        fontFamily={"var(--font-geist-mono)"}
                        color={"text.primary"}
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {item.total}
                      </Text>
                    </HStack>

                    <Box
                      mt={2}
                      ml={"22px"}
                      h={"6px"}
                      borderRadius={"full"}
                      bg={vidro.hairline}
                      overflow={"hidden"}
                      aria-hidden
                    >
                      <Box
                        h={"full"}
                        w={`${Math.max(3, (item.total / maiorTotal) * 100)}%`}
                        borderRadius={"full"}
                        bg={item.cor}
                      />
                    </Box>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Text py={10} textAlign={"center"} color={vidro.textoSuave}>
                Nenhuma tarefa concluída ainda.
              </Text>
            )}
          </PainelVidro>
        </Grid>
      </Box>
    </Flex>
  );
}
