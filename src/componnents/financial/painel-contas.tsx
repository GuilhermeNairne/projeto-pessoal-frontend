import { PanelsType } from "@/types/financial-types";
import { formatarValorBR } from "@/utils/convert-to-real";
import {
  Box,
  Center,
  Flex,
  Grid,
  HStack,
  Icon,
  Spinner,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { IconType } from "react-icons";
import { PiPiggyBankFill, PiWalletFill } from "react-icons/pi";

type Props = {
  paineis: PanelsType[];
  isLoading: boolean;
};

type GlassCardProps = {
  label: string;
  valor: string;
  icon: IconType;
  destaque?: boolean;
};

function GlassCard({ label, valor, icon, destaque = false }: GlassCardProps) {
  const vidroBg = useColorModeValue(
    "linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(222, 232, 255, 0.5) 100%)",
    "rgba(255, 255, 255, 0.04)",
  );
  const vidroBorda = useColorModeValue(
    "rgba(47, 91, 211, 0.16)",
    "rgba(255, 255, 255, 0.08)",
  );
  const vidroBordaHover = useColorModeValue(
    "rgba(47, 91, 211, 0.32)",
    "rgba(255, 255, 255, 0.18)",
  );
  const reflexo = useColorModeValue(
    "inset 0 1px 0 rgba(255, 255, 255, 0.9)",
    "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
  );
  const sombra = useColorModeValue(
    "0 1px 2px rgba(15, 23, 42, 0.06), 0 6px 16px -8px rgba(15, 23, 42, 0.14)",
    "0 12px 32px -16px rgba(0, 0, 0, 0.6)",
  );
  const chipBg = useColorModeValue(
    "rgba(47, 91, 211, 0.10)",
    "rgba(96, 140, 255, 0.16)",
  );
  const azul = useColorModeValue("#2F5BD3", "#8FB2FF");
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
      position="relative"
      zIndex={1}
      display="flex"
      flexDir="column"
      justifyContent="space-between"
      gap={5}
      h="130px"
      p="18px"
      borderRadius="16px"
      bg={destaque ? ambarVidro : vidroBg}
      border="1px solid"
      borderColor={destaque ? ambarBorda : vidroBorda}
      boxShadow={`${reflexo}, ${sombra}`}
      backdropFilter="blur(16px) saturate(140%)"
      sx={{
        WebkitBackdropFilter: "blur(16px) saturate(140%)",
        transition: "transform 0.2s ease, border-color 0.2s ease",
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "&:hover": { transform: "none" },
        },
      }}
      _hover={{
        transform: "translateY(-2px)",
        borderColor: destaque ? ambarBordaHover : vidroBordaHover,
      }}
    >
      <HStack gap={3}>
        <Flex
          align="center"
          justify="center"
          boxSize="32px"
          borderRadius="10px"
          bg={destaque ? "rgba(245, 166, 35, 0.14)" : chipBg}
          flexShrink={0}
        >
          <Icon
            as={icon}
            boxSize="18px"
            color={destaque ? "accent.text" : azul}
          />
        </Flex>
        <Text
          fontSize="xs"
          fontWeight="bold"
          letterSpacing="0.18em"
          textTransform="uppercase"
          color={destaque ? "accent.text" : azul}
          noOfLines={1}
        >
          {label}
        </Text>
      </HStack>

      <HStack gap={2} align="baseline">
        <Text
          fontSize="sm"
          color={destaque ? "accent.text" : "text.muted"}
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

  if (isLoading) {
    return (
      <Center mt={50}>
        <Spinner size={"lg"} />
      </Center>
    );
  }

  if (!paineis?.length) {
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

      {paineis.map((conta) => (
        <GlassCard
          key={conta.id}
          label={conta.name}
          valor={formatarValorBR(conta.initial_value) ?? "0,00"}
          icon={PiWalletFill}
        />
      ))}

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
        />
      </Box>
    </Grid>
  );
}
