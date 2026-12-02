import { useMovements } from "@/hooks/useMovements";
import { ExpensesGraphicsCategoryType } from "@/types/financial-types";
import { ConvertDataToBR } from "@/utils/convert-data-to-BR";
import { formatarValorBR } from "@/utils/convert-to-real";
import {
  Box,
  Center,
  HStack,
  IconButton,
  Spinner,
  Stack,
  Text,
} from "@chakra-ui/react";
import { IoClose } from "react-icons/io5";
import { useQuery } from "react-query";

type Props = {
  painelSelecionado: number;
  categoria: ExpensesGraphicsCategoryType;
  mesAtual: number;
  anoAtual: number;
  onClose: () => void;
};

export function MovimentosCategoria({
  painelSelecionado,
  categoria,
  mesAtual,
  anoAtual,
  onClose,
}: Props) {
  const { listMovementsByCategory } = useMovements();

  // A chave começa com "graphics" para ser atualizada junto com o gráfico
  // quando um movimento é criado, editado ou excluído
  const { data, isLoading } = useQuery({
    queryKey: [
      "graphics",
      "category-movements",
      painelSelecionado,
      categoria.id,
      mesAtual,
      anoAtual,
    ],
    queryFn: async () =>
      listMovementsByCategory(
        painelSelecionado,
        categoria.id,
        mesAtual,
        anoAtual,
      ),
  });

  const quantidade = data?.movements.length ?? 0;

  return (
    <Stack w={"100%"} gap={3}>
      <HStack justify={"space-between"} align={"flex-start"}>
        <HStack minW={0}>
          <Box
            flexShrink={0}
            borderRadius="5px"
            w="20px"
            h="20px"
            bg={categoria.color}
          />
          <Text
            fontSize={"lg"}
            fontWeight={"bold"}
            overflow={"hidden"}
            textOverflow={"ellipsis"}
            whiteSpace={"nowrap"}
            title={categoria.x}
          >
            {categoria.x}
          </Text>
        </HStack>

        <IconButton
          aria-label="Fechar movimentações da categoria"
          icon={<IoClose />}
          size={"sm"}
          variant={"ghost"}
          onClick={onClose}
        />
      </HStack>

      {isLoading ? (
        <Center py={10}>
          <Spinner />
        </Center>
      ) : quantidade === 0 ? (
        <Text color={"text.muted"}>
          Nenhuma movimentação dessa categoria no mês
        </Text>
      ) : (
        <>
          <Text fontSize={"sm"} color={"text.muted"}>
            {quantidade} {quantidade === 1 ? "movimentação" : "movimentações"}{" "}
            · R$ {formatarValorBR(data?.total)}
          </Text>

          <Stack
            gap={1}
            maxH={{ base: "300px", md: "380px" }}
            overflowY={"auto"}
            sx={{
              "::-webkit-scrollbar": {
                display: "none",
              },
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {data?.movements.map((movimento, index) => (
              <HStack
                key={movimento.id}
                bg={
                  index % 2 === 0
                    ? "surface.stripe.odd"
                    : "surface.stripe.even"
                }
                borderRadius={"5px"}
                px={"15px"}
                py={"8px"}
                gap={4}
              >
                <Text
                  flex={1}
                  minW={0}
                  overflow={"hidden"}
                  textOverflow={"ellipsis"}
                  whiteSpace={"nowrap"}
                  title={movimento.name}
                  color={"text.primary"}
                >
                  {movimento.name}
                </Text>
                <Text flexShrink={0} fontSize={"sm"} color={"text.muted"}>
                  {ConvertDataToBR(movimento.date)}
                </Text>
                <Text
                  flexShrink={0}
                  minW={"90px"}
                  textAlign={"right"}
                  fontWeight={"bold"}
                  color={"text.primary"}
                >
                  R$ {formatarValorBR(movimento.value)}
                </Text>
              </HStack>
            ))}
          </Stack>
        </>
      )}
    </Stack>
  );
}
