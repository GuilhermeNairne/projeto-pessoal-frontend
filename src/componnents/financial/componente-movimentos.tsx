import { useState } from "react";
import { FaList, FaPencilAlt, FaTrash } from "react-icons/fa";
import { useMovements } from "@/hooks/useMovements";
import { MovementsType, PanelsType } from "@/types/financial-types";
import { ConvertDataToBR } from "@/utils/convert-data-to-BR";
import { formatarValorBR } from "@/utils/convert-to-real";
import { ModalRegistrarMovimento } from "./modal-registrar-movimento";
import { ModalConfirmarExclusaoMovimento } from "./modal-confirmar-exclusao-movimento";
import {
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  IconButton,
  Stack,
  Text,
  TextProps,
  useToast,
} from "@chakra-ui/react";
import { IoArrowDown, IoArrowUp } from "react-icons/io5";
import { useGlassStyles } from "../glass";

type Props = {
  panel: PanelsType;
  refetch: () => void;
  navigate: () => void;
};

// Mesmas larguras no cabeçalho e nas linhas para as colunas alinharem;
// as ações ocupam o espaço que sobra no fim da linha
const colunas = {
  nome: { base: "38%", lg: "24%" },
  categoria: "18%",
  valor: { base: "34%", lg: "15%" },
  data: "15%",
  tipo: { base: "10%", lg: "10%" },
};

const cabecalho: TextProps = {
  fontSize: "xs",
  fontWeight: "bold",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const numeros: TextProps = {
  fontFamily: "var(--font-geist-mono)",
  sx: { fontVariantNumeric: "tabular-nums" },
};

export function ComponenteMovimentos({ panel, refetch, navigate }: Props) {
  const toast = useToast();
  const vidro = useGlassStyles();
  const { deleteMovement } = useMovements();
  const [editingMovement, setEditingMovement] = useState<MovementsType | null>(
    null,
  );
  const [movementToDelete, setMovementToDelete] =
    useState<MovementsType | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
    <>
      <HStack justifyContent={"space-between"} alignItems={"center"} mt={"32px"}>
        <Text
          fontSize={"xs"}
          fontWeight={"bold"}
          letterSpacing={"0.18em"}
          textTransform={"uppercase"}
          color={vidro.azul}
        >
          Entradas e saídas
        </Text>
        <Button
          variant={"link"}
          onClick={() => navigate()}
          color={vidro.azul}
          fontWeight={"semibold"}
          fontSize={{ base: "sm", lg: "md" }}
          rightIcon={<Icon as={FaList} boxSize={4} />}
          flexShrink={0}
        >
          <Box as="span" display={{ base: "none", lg: "inline" }}>
            Ver todas movimentações
          </Box>
          <Box as="span" display={{ base: "inline", lg: "none" }}>
            Ver todas
          </Box>
        </Button>
      </HStack>

      <Stack mt={"12px"} gap={2}>
        <Flex
          w={"full"}
          h={"32px"}
          alignItems={"center"}
          px={{ base: "10px", lg: "15px" }}
          borderBottom={"1px solid"}
          borderColor={vidro.hairline}
          color={vidro.textoSuave}
        >
          <Text w={colunas.nome} {...cabecalho}>
            Movimentação
          </Text>
          <Text
            w={colunas.categoria}
            display={{ base: "none", lg: "block" }}
            {...cabecalho}
          >
            Categoria
          </Text>
          <Text w={colunas.valor} {...cabecalho}>
            Valor
          </Text>
          <Text
            w={colunas.data}
            display={{ base: "none", lg: "block" }}
            {...cabecalho}
          >
            Data
          </Text>
          <Text w={colunas.tipo} {...cabecalho}>
            Tipo
          </Text>
        </Flex>
        <Flex
          w={"full"}
          flexDir={"column"}
          gap={2}
          maxH={"250px"}
          overflowY="auto"
          sx={{
            "::-webkit-scrollbar": {
              display: "none",
            },
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {panel.movements && panel.movements.length > 0
            ? panel.movements.slice(0, 5).map((occ, index) => {
                const entrada = occ.movement_type === "IN";

                return (
                  <Flex
                    key={occ.id ?? index}
                    w="full"
                    minH="44px"
                    flexShrink={0}
                    alignItems="center"
                    px={{ base: "10px", lg: "15px" }}
                    bg={vidro.rowBg}
                    borderRadius={"10px"}
                    transition={"background-color 0.2s ease"}
                    _hover={{ bg: vidro.rowBgHover }}
                  >
                    <Text
                      w={colunas.nome}
                      pr={2}
                      color="text.primary"
                      fontSize={{ base: "sm", lg: "md" }}
                      noOfLines={1}
                      title={occ.name}
                    >
                      {occ.name}
                    </Text>
                    <Text
                      w={colunas.categoria}
                      pr={2}
                      color={vidro.textoSuave}
                      display={{ base: "none", lg: "block" }}
                      noOfLines={1}
                    >
                      {occ.categories?.name}
                    </Text>
                    <Text
                      w={colunas.valor}
                      color="text.primary"
                      fontSize={{ base: "xs", sm: "sm", lg: "md" }}
                      whiteSpace={"nowrap"}
                      {...numeros}
                    >
                      R$ {formatarValorBR(occ.value)}
                    </Text>
                    <Text
                      w={colunas.data}
                      color={vidro.textoSuave}
                      display={{ base: "none", lg: "block" }}
                      {...numeros}
                    >
                      {ConvertDataToBR(occ.date)}
                    </Text>

                    <Box w={colunas.tipo}>
                      <Flex
                        align="center"
                        justify="center"
                        boxSize="24px"
                        borderRadius="full"
                        bg={entrada ? vidro.entradaBg : vidro.saidaBg}
                        title={entrada ? "Entrada" : "Saída"}
                        aria-label={entrada ? "Entrada" : "Saída"}
                        role="img"
                      >
                        <Icon
                          as={entrada ? IoArrowUp : IoArrowDown}
                          color={entrada ? vidro.entrada : vidro.saida}
                          boxSize="14px"
                        />
                      </Flex>
                    </Box>

                    <HStack ml="auto" gap={{ base: 0, lg: 1 }} flexShrink={0}>
                      <IconButton
                        aria-label={`Editar ${occ.name}`}
                        icon={<Icon as={FaPencilAlt} boxSize="13px" />}
                        size="xs"
                        variant="ghost"
                        color={vidro.textoSuave}
                        _hover={{ color: vidro.azul, bg: vidro.chipBg }}
                        onClick={() => setEditingMovement(occ)}
                      />
                      <IconButton
                        aria-label={`Excluir ${occ.name}`}
                        icon={<Icon as={FaTrash} boxSize="12px" />}
                        size="xs"
                        variant="ghost"
                        color={vidro.textoSuave}
                        _hover={{ color: vidro.saida, bg: vidro.saidaBg }}
                        onClick={() => setMovementToDelete(occ)}
                      />
                    </HStack>
                  </Flex>
                );
              })
            : null}
        </Flex>
      </Stack>

      <ModalRegistrarMovimento
        isOpen={!!editingMovement}
        onClose={() => setEditingMovement(null)}
        refetch={refetch}
        painel={panel.name}
        painel_id={String(panel.id ?? "")}
        categorys={panel.categories ?? []}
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
            panel.id ?? 0,
            movementToDelete.value,
          )
        }
      />
    </>
  );
}
