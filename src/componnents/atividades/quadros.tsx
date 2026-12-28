import { ListCardsTarefasType } from "@/hooks/useTarefas";
import {
  Box,
  Flex,
  Grid,
  GridProps,
  HStack,
  Icon,
  Text,
} from "@chakra-ui/react";
import { IconType } from "react-icons";
import { FaCheck } from "react-icons/fa";
import { MdOutlinePendingActions } from "react-icons/md";
import { TiClipboard } from "react-icons/ti";
import { GLASS_BLUR, useGlassStyles } from "../glass";
import { Esqueleto } from "../esqueleto";

// Valor em partes: o número em destaque e a unidade menor ao lado (ex.: 12 h 30 m)
type Parte = { numero: number; unidade: string };

type QuadroProps = {
  label: string;
  icon: IconType;
  cor: string;
  corFundo: string;
  partes: Parte[];
  gridColumn?: GridProps["gridColumn"];
  isLoading?: boolean;
};

function Quadro({
  label,
  icon,
  cor,
  corFundo,
  partes,
  gridColumn,
  isLoading,
}: QuadroProps) {
  const vidro = useGlassStyles();

  return (
    <Box
      gridColumn={gridColumn}
      display="flex"
      flexDir="column"
      justifyContent="space-between"
      gap={{ base: 4, md: 5 }}
      minH={{ base: "110px", md: "130px" }}
      p={{ base: "14px", md: "18px" }}
      borderRadius="16px"
      bg={vidro.bg}
      border="1px solid"
      borderColor={vidro.border}
      boxShadow={vidro.shadow}
      backdropFilter={GLASS_BLUR}
      sx={{
        WebkitBackdropFilter: GLASS_BLUR,
        transition: "transform 0.2s ease, border-color 0.2s ease",
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "&:hover": { transform: "none" },
        },
      }}
      _hover={{ transform: "translateY(-2px)", borderColor: vidro.borderHover }}
    >
      <HStack gap={3} align="center">
        <Flex
          align="center"
          justify="center"
          boxSize="32px"
          borderRadius="10px"
          bg={corFundo}
          flexShrink={0}
        >
          <Icon as={icon} boxSize="18px" color={cor} />
        </Flex>
        <Text
          fontSize="xs"
          fontWeight="bold"
          letterSpacing={{ base: "0.1em", md: "0.18em" }}
          textTransform="uppercase"
          color={cor}
          lineHeight="short"
        >
          {label}
        </Text>
      </HStack>

      {isLoading ? (
        // Mesma altura da linha do número, para a tela não pular quando chegar
        <Flex h={{ base: "30px", md: "36px" }} align="center">
          <Esqueleto w="96px" h={{ base: "22px", md: "26px" }} />
        </Flex>
      ) : (
        <HStack gap={3} align="baseline" flexWrap="wrap">
          {partes.map((parte) => (
            <HStack key={parte.unidade} gap={1} align="baseline">
              <Text
                fontSize={{ base: "xl", md: "2xl" }}
                fontWeight="semibold"
                color="text.primary"
                fontFamily="var(--font-geist-mono)"
                letterSpacing="-0.01em"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {parte.numero}
              </Text>
              <Text
                fontSize="sm"
                color={vidro.textoSuave}
                fontFamily="var(--font-geist-mono)"
              >
                {parte.unidade}
              </Text>
            </HStack>
          ))}
        </HStack>
      )}
    </Box>
  );
}

export function Quadros({
  isLoading,
  ...values
}: ListCardsTarefasType & { isLoading?: boolean }) {
  const vidro = useGlassStyles();

  const horas = Math.floor(values.totalMinutosConcluidos / 60);
  const minutos = values.totalMinutosConcluidos % 60;
  const tarefas = (total: number) => (total === 1 ? "tarefa" : "tarefas");

  return (
    <Grid
      gap={{ base: 3, lg: 6 }}
      templateColumns={{
        base: "repeat(2, minmax(0, 1fr))",
        md: "repeat(3, minmax(0, 260px))",
      }}
    >
      <Quadro
        label="Metas cumpridas"
        icon={FaCheck}
        cor={vidro.entrada}
        corFundo={vidro.entradaBg}
        partes={[
          { numero: horas, unidade: "h" },
          { numero: minutos, unidade: "min" },
        ]}
        gridColumn={{ base: "span 2", md: "auto" }}
        isLoading={isLoading}
      />
      <Quadro
        label="Pendentes"
        icon={MdOutlinePendingActions}
        cor={vidro.saida}
        corFundo={vidro.saidaBg}
        partes={[
          {
            numero: values.totalPendente,
            unidade: tarefas(values.totalPendente),
          },
        ]}
        isLoading={isLoading}
      />
      <Quadro
        label="Tarefas cadastradas"
        icon={TiClipboard}
        cor={vidro.azul}
        corFundo={vidro.chipBg}
        partes={[
          { numero: values.totalMes, unidade: tarefas(values.totalMes) },
        ]}
        isLoading={isLoading}
      />
    </Grid>
  );
}
