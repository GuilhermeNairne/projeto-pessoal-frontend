import { Flex } from "@chakra-ui/react";
import { GLASS_BLUR, useGlassStyles } from "./glass";
import { MenuConteudo } from "./menu-conteudo";

export function Menu() {
  const vidro = useGlassStyles();

  return (
    <Flex
      as="aside"
      display={{ base: "none", lg: "flex" }}
      w={"16%"}
      maxW={"16%"}
      minW={"16%"}
      h={"100%"}
      p={"20px"}
      pt={"28px"}
      flexDir={"column"}
      overflowY={"auto"}
      borderRadius={"20px"}
      bg={vidro.bg}
      border={"1px solid"}
      borderColor={vidro.border}
      boxShadow={vidro.shadow}
      backdropFilter={GLASS_BLUR}
      sx={{ WebkitBackdropFilter: GLASS_BLUR }}
    >
      <MenuConteudo />
    </Flex>
  );
}
