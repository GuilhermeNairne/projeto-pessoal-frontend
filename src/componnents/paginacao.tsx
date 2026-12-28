import { Box, HStack, Icon, IconButton, Text, useColorModeValue } from "@chakra-ui/react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useGlassStyles } from "./glass";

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

type Props = {
  paginaAtual: number;
  totalPaginas: number;
  onChange: (pagina: number) => void;
};

// Paginação das listas; some quando só há uma página
export function Paginacao({ paginaAtual, totalPaginas, onChange }: Props) {
  const vidro = useGlassStyles();
  const textoAtivo = useColorModeValue("white", "#0B1220");

  if (totalPaginas <= 1) return null;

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
        isDisabled={paginaAtual <= 1}
        onClick={() => onChange(paginaAtual - 1)}
        {...estiloSeta}
      />
      {getPaginas(paginaAtual, totalPaginas).map((page, index) =>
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
            onClick={() => onChange(page)}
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
        isDisabled={paginaAtual >= totalPaginas}
        onClick={() => onChange(paginaAtual + 1)}
        {...estiloSeta}
      />
    </HStack>
  );
}
