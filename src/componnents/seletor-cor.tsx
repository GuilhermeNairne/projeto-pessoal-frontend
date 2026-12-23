import { useEffect, useState } from "react";
import { FaCheck, FaPlus } from "react-icons/fa";
import { Box, Flex, HStack, Icon, Input, Stack, Text } from "@chakra-ui/react";
import { useGlassStyles } from "./glass";

// Cores pensadas para funcionar nos modos claro e escuro
export const PALETA_CORES = [
  { nome: "vermelho", hex: "#E5484D" },
  { nome: "laranja", hex: "#F76B15" },
  { nome: "âmbar", hex: "#F5A623" },
  { nome: "amarelo", hex: "#EAB308" },
  { nome: "lima", hex: "#84CC16" },
  { nome: "verde", hex: "#30A46C" },
  { nome: "esmeralda", hex: "#12A594" },
  { nome: "ciano", hex: "#05A2C2" },
  { nome: "azul", hex: "#3E63DD" },
  { nome: "índigo", hex: "#6E56CF" },
  { nome: "roxo", hex: "#8E4EC6" },
  { nome: "rosa", hex: "#D6409F" },
  { nome: "marrom", hex: "#A0785A" },
  { nome: "ardósia", hex: "#64748B" },
];

const HEX_VALIDO = /^#?([0-9a-f]{6})$/i;

// Branco ou escuro, o que tiver mais contraste sobre a cor
function corSobre(hex: string) {
  const valido = HEX_VALIDO.exec(hex);
  if (!valido) return "white";
  const n = parseInt(valido[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminancia = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminancia > 0.62 ? "#0B1220" : "white";
}

type Props = {
  valor: string;
  onChange: (cor: string) => void;
  // Nome da categoria, usado na prévia
  nome?: string;
  // Texto do item de exemplo na prévia (ex.: uma tarefa ou um movimento)
  exemplo?: string;
};

export function SeletorCor({
  valor,
  onChange,
  nome,
  exemplo = "Exemplo de tarefa",
}: Props) {
  const vidro = useGlassStyles();
  const [textoHex, setTextoHex] = useState(valor.toUpperCase());

  useEffect(() => {
    setTextoHex(valor.toUpperCase());
  }, [valor]);

  const igual = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const personalizada = !PALETA_CORES.some((cor) => igual(cor.hex, valor));
  const valorNativo = HEX_VALIDO.test(valor)
    ? `#${HEX_VALIDO.exec(valor)![1].toLowerCase()}`
    : "#000000";
  const nomePrevia = nome?.trim() || "Nova categoria";

  const estiloFoco = {
    outline: "2px solid",
    outlineColor: vidro.azul,
    outlineOffset: "3px",
  };

  function alteraHex(texto: string) {
    const formatado = texto.startsWith("#") ? texto : `#${texto}`;
    setTextoHex(formatado.toUpperCase());

    if (HEX_VALIDO.test(formatado)) {
      onChange(formatado.toUpperCase());
    }
  }

  return (
    <Stack gap={5}>
      <Flex gap={2.5} flexWrap={"wrap"} role={"group"} aria-label={"Cores"}>
        {PALETA_CORES.map((cor) => {
          const selecionada = igual(cor.hex, valor);

          return (
            <Box
              key={cor.hex}
              as="button"
              type="button"
              aria-label={`Cor ${cor.nome}`}
              aria-pressed={selecionada}
              title={cor.nome}
              onClick={() => onChange(cor.hex)}
              boxSize={"32px"}
              display={"flex"}
              alignItems={"center"}
              justifyContent={"center"}
              borderRadius={"full"}
              bg={cor.hex}
              boxShadow={`inset 0 0 0 1px rgba(0, 0, 0, 0.12)`}
              outline={selecionada ? "2px solid" : undefined}
              outlineColor={selecionada ? vidro.azul : undefined}
              outlineOffset={"3px"}
              transition={"transform 0.15s ease"}
              _hover={{ transform: "scale(1.08)" }}
              _focusVisible={estiloFoco}
              sx={{
                "@media (prefers-reduced-motion: reduce)": {
                  transition: "none",
                  "&:hover": { transform: "none" },
                },
              }}
            >
              {selecionada && (
                <Icon as={FaCheck} boxSize={"12px"} color={corSobre(cor.hex)} />
              )}
            </Box>
          );
        })}

        {/* Cor personalizada: abre o seletor nativo do sistema */}
        <Box
          as="label"
          position={"relative"}
          title={"Escolher outra cor"}
          boxSize={"32px"}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
          borderRadius={"full"}
          cursor={"pointer"}
          bg={personalizada ? valor : vidro.rowBg}
          border={personalizada ? "none" : "1.5px dashed"}
          borderColor={vidro.borderHover}
          outline={personalizada ? "2px solid" : undefined}
          outlineColor={personalizada ? vidro.azul : undefined}
          outlineOffset={"3px"}
          color={personalizada ? corSobre(valor) : vidro.azul}
          sx={{ "&:focus-within": estiloFoco }}
        >
          <Icon as={personalizada ? FaCheck : FaPlus} boxSize={"12px"} />
          <Input
            type="color"
            aria-label={"Escolher outra cor"}
            value={valorNativo}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            position={"absolute"}
            inset={0}
            w={"full"}
            h={"full"}
            p={0}
            opacity={0}
            cursor={"pointer"}
          />
        </Box>
      </Flex>

      <HStack gap={3}>
        <Text
          as="label"
          htmlFor="seletor-cor-hex"
          fontSize={"xs"}
          fontWeight={"bold"}
          letterSpacing={"0.14em"}
          textTransform={"uppercase"}
          color={vidro.textoSuave}
        >
          Hex
        </Text>
        <Input
          id="seletor-cor-hex"
          value={textoHex}
          onChange={(e) => alteraHex(e.target.value)}
          maxLength={7}
          w={"120px"}
          h={"36px"}
          borderRadius={"10px"}
          bg={vidro.rowBg}
          borderColor={vidro.hairline}
          fontFamily={"var(--font-geist-mono)"}
          fontSize={"sm"}
          spellCheck={false}
          _hover={{ borderColor: vidro.borderHover }}
          _focusVisible={{
            borderColor: vidro.azul,
            boxShadow: `0 0 0 1px ${vidro.azul}`,
          }}
        />
      </HStack>

      {/* Prévia de como a categoria aparece no app */}
      <Box>
        <Text
          fontSize={"xs"}
          fontWeight={"bold"}
          letterSpacing={"0.14em"}
          textTransform={"uppercase"}
          color={vidro.textoSuave}
        >
          Prévia
        </Text>

        <Flex
          mt={2}
          gap={3}
          p={3}
          borderRadius={"12px"}
          bg={vidro.rowBg}
          border={"1px solid"}
          borderColor={vidro.hairline}
          alignItems={"center"}
          flexWrap={"wrap"}
        >
          <HStack gap={2.5} minW={0} flex={1}>
            <Box
              flexShrink={0}
              boxSize={"10px"}
              borderRadius={"full"}
              bg={valor}
              boxShadow={`0 0 0 2px ${vidro.hairline}`}
            />
            <Text fontWeight={"medium"} color={"text.primary"} noOfLines={1}>
              {nomePrevia}
            </Text>
          </HStack>

          <Box
            position={"relative"}
            pl={3}
            pr={3}
            py={1.5}
            borderRadius={"8px"}
            overflow={"hidden"}
            bg={`${valorNativo}24`}
            maxW={"200px"}
            _before={{
              content: '""',
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              w: "3px",
              bg: valor,
            }}
          >
            <Text
              fontSize={"xs"}
              fontWeight={"semibold"}
              color={"text.primary"}
              noOfLines={1}
            >
              {exemplo}
            </Text>
            <Text fontSize={"xs"} color={vidro.textoSuave} noOfLines={1}>
              {nomePrevia}
            </Text>
          </Box>
        </Flex>
      </Box>
    </Stack>
  );
}
