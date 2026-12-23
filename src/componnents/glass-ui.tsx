import { Box, BoxProps, Button, ButtonProps, Text, TextProps } from "@chakra-ui/react";
import { GLASS_BLUR, useGlassStyles } from "./glass";

// Título de seção: pequeno, maiúsculo, espaçado e azul
export function RotuloSecao(props: TextProps) {
  const vidro = useGlassStyles();

  return (
    <Text
      fontSize={"xs"}
      fontWeight={"bold"}
      letterSpacing={"0.18em"}
      textTransform={"uppercase"}
      color={vidro.azul}
      {...props}
    />
  );
}

// Painel de vidro grande, que agrupa o conteúdo de uma página
export function PainelVidro(props: BoxProps) {
  const vidro = useGlassStyles();

  return (
    <Box
      bg={vidro.bg}
      border={"1px solid"}
      borderColor={vidro.border}
      boxShadow={vidro.shadow}
      backdropFilter={GLASS_BLUR}
      sx={{ WebkitBackdropFilter: GLASS_BLUR }}
      p={{ base: "18px", lg: "28px" }}
      borderRadius={"20px"}
      {...props}
    />
  );
}

// Ação principal da área: pílula azul translúcida
export function BotaoPilula(props: ButtonProps) {
  const vidro = useGlassStyles();

  return (
    <Button
      flexShrink={0}
      h={"38px"}
      px={4}
      gap={2}
      borderRadius={"full"}
      border={"1px solid"}
      borderColor={vidro.border}
      bg={vidro.chipBg}
      color={vidro.azul}
      fontSize={"sm"}
      fontWeight={"semibold"}
      _hover={{ bg: vidro.chipBgHover, borderColor: vidro.borderHover }}
      _active={{ bg: vidro.chipBgHover }}
      {...props}
    />
  );
}
