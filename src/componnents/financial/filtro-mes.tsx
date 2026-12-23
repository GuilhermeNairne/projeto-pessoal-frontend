import { HStack, Icon, IconButton, StackProps, Text } from "@chakra-ui/react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useGlassStyles } from "../glass";

type Props = Omit<StackProps, "onChange"> & {
  mesAtual: number;
  anoAtual: number;
  onChange: (mes: number, ano: number) => void;
};

export function FiltroMes({ mesAtual, anoAtual, onChange, ...rest }: Props) {
  const vidro = useGlassStyles();

  function alteraMes(funcao: "proximo" | "anterior") {
    const data = new Date(anoAtual, mesAtual - 1);
    data.setMonth(data.getMonth() + (funcao === "proximo" ? 1 : -1));
    onChange(data.getMonth() + 1, data.getFullYear());
  }

  const nomeMes = new Date(anoAtual, mesAtual - 1).toLocaleString("pt-BR", {
    month: "long",
  });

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

  return (
    <HStack gap={3} {...rest}>
      <IconButton
        aria-label="Mês anterior"
        icon={<Icon as={FaChevronLeft} boxSize="10px" />}
        onClick={() => alteraMes("anterior")}
        {...estiloSeta}
      />
      <Text
        minW={"130px"}
        textAlign={"center"}
        fontWeight={"semibold"}
        color={"text.primary"}
        textTransform={"capitalize"}
        aria-live={"polite"}
      >
        {nomeMes}{" "}
        <Text as="span" color={vidro.textoSuave} fontWeight={"medium"}>
          {anoAtual}
        </Text>
      </Text>
      <IconButton
        aria-label="Próximo mês"
        icon={<Icon as={FaChevronRight} boxSize="10px" />}
        onClick={() => alteraMes("proximo")}
        {...estiloSeta}
      />
    </HStack>
  );
}
