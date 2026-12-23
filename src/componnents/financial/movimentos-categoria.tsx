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
import { useGlassStyles } from "../glass";

const numeros = {
  fontFamily: "var(--font-geist-mono)",
  sx: { fontVariantNumeric: "tabular-nums" },
};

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
  const vidro = useGlassStyles();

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
      <HStack justify={"space-between"} align={"center"}>
        <HStack minW={0} gap={2.5}>
          <Box
            flexShrink={0}
            boxSize={"10px"}
            borderRadius={"full"}
            bg={categoria.color}
            boxShadow={`0 0 0 2px ${vidro.hairline}`}
          />
          <Text
            fontSize={"lg"}
            fontWeight={"semibold"}
            color={"text.primary"}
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
          borderRadius={"full"}
          color={vidro.textoSuave}
          _hover={{ bg: vidro.rowBg, color: "text.primary" }}
          onClick={onClose}
        />
      </HStack>

      {isLoading ? (
        <Center py={10}>
          <Spinner />
        </Center>
      ) : quantidade === 0 ? (
        <Text color={vidro.textoSuave}>
          Nenhuma movimentação dessa categoria no mês
        </Text>
      ) : (
        <>
          <Text fontSize={"sm"} color={vidro.textoSuave}>
            {quantidade} {quantidade === 1 ? "movimentação" : "movimentações"}{" "}
            ·{" "}
            <Text as="span" color={"text.primary"} {...numeros}>
              R$ {formatarValorBR(data?.total)}
            </Text>
          </Text>

          <Stack
            gap={1.5}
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
            {data?.movements.map((movimento) => (
              <HStack
                key={movimento.id}
                flexShrink={0}
                minH={"44px"}
                bg={vidro.rowBg}
                borderRadius={"10px"}
                px={"15px"}
                py={"8px"}
                gap={4}
                transition={"background-color 0.2s ease"}
                _hover={{ bg: vidro.rowBgHover }}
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
                <Text
                  flexShrink={0}
                  fontSize={"sm"}
                  color={vidro.textoSuave}
                  {...numeros}
                >
                  {ConvertDataToBR(movimento.date)}
                </Text>
                <Text
                  flexShrink={0}
                  minW={"90px"}
                  textAlign={"right"}
                  fontWeight={"semibold"}
                  color={"text.primary"}
                  {...numeros}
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
