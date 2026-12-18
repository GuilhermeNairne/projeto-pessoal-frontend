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
  Flex,
  HStack,
  Icon,
  Link,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import {
  IoChevronDownCircleOutline,
  IoChevronUpCircleOutline,
} from "react-icons/io5";

type Props = {
  panel: PanelsType;
  refetch: () => void;
  navigate: () => void;
};

export function ComponenteMovimentos({ panel, refetch, navigate }: Props) {
  const toast = useToast();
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
      <HStack
        display={"flex"}
        justifyContent={"space-between"}
        alignItems={"center"}
        mt={"35px"}
      >
        <Text fontSize={{ base: "md", lg: "lg" }} fontWeight={"bold"}>
          Entradas e saídas
        </Text>
        <Link
          onClick={() => navigate()}
          display={"flex"}
          flexDir={"row"}
          alignItems={"center"}
          gap={{ base: 2, lg: 3 }}
          flexShrink={0}
        >
          <Text fontSize={"lg"} display={{ base: "none", lg: "block" }}>
            Ver todas movimentações
          </Text>
          <Text
            fontSize={"md"}
            whiteSpace={"nowrap"}
            display={{ base: "block", lg: "none" }}
          >
            Ver todas
          </Text>
          <Icon as={FaList} boxSize={{ base: "4", lg: "5" }} />
        </Link>
      </HStack>

      <Stack mt={"10px"}>
        <Box
          display={"flex"}
          flexDir={"row"}
          bg={"menu_principal"}
          borderRadius={"5px"}
          w={"full"}
          h={"35px"}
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
          maxH={"250px"}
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
          {panel.movements && panel.movements.length > 0
            ? panel.movements.slice(0, 5).map((occ, index) => (
                <Box
                  boxShadow="md"
                  display="flex"
                  flexDir="row"
                  bg={index % 2 === 0 ? "surface.stripe.odd" : "surface.stripe.even"}
                  borderRadius={"5px"}
                  w="full"
                  h="35px"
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
                    as={FaPencilAlt}
                    onClick={() => setEditingMovement(occ)}
                  />
                  <Icon
                    w={{ base: "5%", lg: "2%" }}
                    ml={{ base: 2, lg: 0 }}
                    as={FaTrash}
                    onClick={() => setMovementToDelete(occ)}
                  />
                </Box>
              ))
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
