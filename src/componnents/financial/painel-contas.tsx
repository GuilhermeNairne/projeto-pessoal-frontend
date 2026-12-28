import { PanelsType } from "@/types/financial-types";
import { formatarValorBR } from "@/utils/convert-to-real";
import {
  Box,
  Center,
  Flex,
  Grid,
  HStack,
  Icon,
  VisuallyHidden,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { IconType } from "react-icons";
import { PiPiggyBankFill, PiWalletFill } from "react-icons/pi";
import { GLASS_BLUR, useGlassStyles } from "../glass";
import { Esqueleto } from "../esqueleto";

type Props = {
  paineis: PanelsType[];
  isLoading: boolean;
};

type GlassCardProps = {
  label: string;
  valor: string;
  icon: IconType;
  destaque?: boolean;
  // Com onClick o card vira um botão selecionável (ex.: escolher o painel)
  onClick?: () => void;
  selecionado?: boolean;
  // Enquanto carrega, nome e valor viram barras-esqueleto
  carregando?: boolean;
  atraso?: number;
};

export function GlassCard({
  label,
  valor,
  icon,
  destaque = false,
  onClick,
  selecionado = false,
  carregando = false,
  atraso = 0,
}: GlassCardProps) {
  const vidro = useGlassStyles();
  const ambarVidro = useColorModeValue(
    "linear-gradient(135deg, rgba(255, 250, 240, 0.78) 0%, rgba(255, 214, 150, 0.45) 100%)",
    "rgba(245, 166, 35, 0.07)",
  );
  const ambarBorda = useColorModeValue(
    "rgba(217, 138, 18, 0.35)",
    "rgba(245, 166, 35, 0.35)",
  );
  const ambarBordaHover = useColorModeValue(
    "rgba(217, 138, 18, 0.6)",
    "rgba(245, 166, 35, 0.6)",
  );

  return (
    <Box
      as={onClick ? "button" : "div"}
      onClick={onClick}
      aria-pressed={onClick ? selecionado : undefined}
      w="100%"
      textAlign="left"
      position="relative"
      zIndex={1}
      display="flex"
      flexDir="column"
      justifyContent="space-between"
      gap={5}
      h="130px"
      p="18px"
      borderRadius="16px"
      bg={destaque ? ambarVidro : vidro.bg}
      border="1px solid"
      borderColor={
        destaque ? ambarBorda : selecionado ? vidro.azul : vidro.border
      }
      boxShadow={
        selecionado
          ? `${vidro.shadow}, inset 0 0 0 1px ${vidro.azul}`
          : vidro.shadow
      }
      _focusVisible={{
        outline: "2px solid",
        outlineColor: vidro.azul,
        outlineOffset: "2px",
      }}
      backdropFilter={GLASS_BLUR}
      sx={{
        WebkitBackdropFilter: GLASS_BLUR,
        transition: "transform 0.2s ease, border-color 0.2s ease",
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "&:hover": { transform: "none" },
        },
      }}
      _hover={
        carregando
          ? undefined
          : {
              transform: "translateY(-2px)",
              borderColor: destaque
                ? ambarBordaHover
                : selecionado
                  ? vidro.azul
                  : vidro.borderHover,
            }
      }
    >
      <HStack gap={3}>
        <Flex
          align="center"
          justify="center"
          boxSize="32px"
          borderRadius="10px"
          bg={destaque ? "rgba(245, 166, 35, 0.14)" : vidro.chipBg}
          flexShrink={0}
        >
          <Icon
            as={icon}
            boxSize="18px"
            color={destaque ? "accent.text" : vidro.azul}
            opacity={carregando ? 0.45 : 1}
          />
        </Flex>
        {carregando ? (
          <Esqueleto
            w="96px"
            h="12px"
            tom={destaque ? "ambar" : "padrao"}
            atraso={atraso}
          />
        ) : (
          <Text
            fontSize="xs"
            fontWeight="bold"
            letterSpacing="0.18em"
            textTransform="uppercase"
            color={destaque ? "accent.text" : vidro.azul}
            noOfLines={1}
          >
            {label}
          </Text>
        )}
      </HStack>

      {carregando ? (
        // Mesma altura da linha do valor
        <Flex h="36px" align="center">
          <Esqueleto
            w="140px"
            h="26px"
            tom={destaque ? "ambar" : "padrao"}
            atraso={atraso + 0.1}
          />
        </Flex>
      ) : (
        <HStack gap={2} align="baseline">
          <Text
            fontSize="sm"
            color={destaque ? "accent.text" : vidro.textoSuave}
            opacity={0.8}
            fontFamily="var(--font-geist-mono)"
          >
            R$
          </Text>
          <Text
            fontSize="2xl"
            fontWeight="semibold"
            color={destaque ? "accent.text" : "text.primary"}
            fontFamily="var(--font-geist-mono)"
            letterSpacing="-0.01em"
            sx={{ fontVariantNumeric: "tabular-nums" }}
            noOfLines={1}
          >
            {valor}
          </Text>
        </HStack>
      )}
    </Box>
  );
}

export function PainelContas({ paineis, isLoading }: Props) {
  const brilhoFrio = useColorModeValue(
    "none",
    "radial-gradient(closest-side, rgba(96, 140, 255, 0.22), transparent)",
  );
  const brilhoAmbar = useColorModeValue(
    "none",
    "radial-gradient(closest-side, rgba(245, 166, 35, 0.2), transparent)",
  );

  if (!isLoading && !paineis?.length) {
    return (
      <Center mt={"200px"} display={"flex"} flexDir={"column"} gap={5} w="full">
        <Text color={"text.muted"} fontSize={"2xl"} fontWeight={"bold"}>
          Você ainda não criou nenhum painel.
        </Text>
        <Text color={"text.muted"} fontSize={"2xl"} fontWeight={"bold"}>
          Clique no botão acima para adicionar um.
        </Text>
      </Center>
    );
  }

  const total = paineis.reduce(
    (soma, item) => soma + Number(item.initial_value),
    0,
  );

  return (
    <Grid
      position="relative"
      mt={"20px"}
      gap={{ base: 4, lg: 6 }}
      templateColumns={{
        base: "1fr",
        sm: "repeat(auto-fill, minmax(260px, 1fr))",
      }}
    >
      <Box
        position="absolute"
        top={0}
        left={0}
        w="45%"
        h="100%"
        bgImage={brilhoFrio}
        pointerEvents="none"
        zIndex={0}
        aria-hidden
      />

      {isLoading ? (
        <>
          <VisuallyHidden role="status">Carregando painéis</VisuallyHidden>
          {/* O brilho passa de card em card, da esquerda para a direita */}
          {[0, 1].map((i) => (
            <GlassCard
              key={i}
              label=""
              valor=""
              icon={PiWalletFill}
              carregando
              atraso={i * 0.2}
            />
          ))}
        </>
      ) : (
        paineis.map((conta) => (
          <GlassCard
            key={conta.id}
            label={conta.name}
            valor={formatarValorBR(conta.initial_value) ?? "0,00"}
            icon={PiWalletFill}
          />
        ))
      )}

      <Box position="relative">
        <Box
          position="absolute"
          inset={0}
          bgImage={brilhoAmbar}
          pointerEvents="none"
          zIndex={0}
          aria-hidden
        />
        <GlassCard
          label="Total"
          valor={formatarValorBR(total) ?? "0,00"}
          icon={PiPiggyBankFill}
          destaque
          carregando={isLoading}
          atraso={0.4}
        />
      </Box>
    </Grid>
  );
}
