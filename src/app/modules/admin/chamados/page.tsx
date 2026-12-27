"use client";

import { Box, Flex, Text } from "@chakra-ui/react";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { useGlassStyles } from "@/componnents/glass";
import { ListaChamados } from "@/componnents/melhorias/lista-chamados";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

export default function Chamados() {
  const vidro = useGlassStyles();

  return (
    <Flex
      w={"100%"}
      h={"100%"}
      p={{ base: "10px", lg: "20px" }}
      flexDir={{ base: "column", lg: "row" }}
      gap={{ base: 4, lg: 10 }}
      overflow="hidden"
    >
      <MenuMobile />
      <Menu />

      <Box w={"full"} overflow="auto" css={ScrollBarcss} pb={6}>
        <Text
          mt={"10px"}
          fontSize={{ base: "2xl", lg: "3xl" }}
          fontWeight={"bold"}
          color={"text.primary"}
        >
          Chamados
        </Text>
        <Text fontSize={"sm"} color={vidro.textoSuave}>
          Melhorias sugeridas pelos usuários. Os abertos aparecem primeiro.
        </Text>

        <ListaChamados admin />
      </Box>
    </Flex>
  );
}
