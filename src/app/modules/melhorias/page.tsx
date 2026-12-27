"use client";

import { useQueryClient } from "react-query";
import { IoIosAddCircleOutline } from "react-icons/io";
import { Box, Flex, Icon, Text, useDisclosure } from "@chakra-ui/react";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { BotaoPilula } from "@/componnents/glass-ui";
import { useGlassStyles } from "@/componnents/glass";
import { ListaChamados } from "@/componnents/melhorias/lista-chamados";
import { NovoChamadoModal } from "@/componnents/melhorias/novo-chamado-modal";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

export default function Melhorias() {
  const vidro = useGlassStyles();
  const queryClient = useQueryClient();
  const { isOpen, onOpen, onClose } = useDisclosure();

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
        <Flex
          justifyContent={"space-between"}
          alignItems={"center"}
          mt={"10px"}
          gap={3}
        >
          <Box>
            <Text
              fontSize={{ base: "2xl", lg: "3xl" }}
              fontWeight={"bold"}
              color={"text.primary"}
            >
              Meus chamados
            </Text>
            <Text fontSize={"sm"} color={vidro.textoSuave}>
              Sugira melhorias para o painel e acompanhe as respostas.
            </Text>
          </Box>
          <BotaoPilula
            leftIcon={<Icon as={IoIosAddCircleOutline} boxSize={"18px"} />}
            onClick={onOpen}
          >
            Novo chamado
          </BotaoPilula>
        </Flex>

        <ListaChamados />
      </Box>

      <NovoChamadoModal
        isOpen={isOpen}
        onClose={onClose}
        reload={() => queryClient.invalidateQueries("tickets")}
      />
    </Flex>
  );
}
