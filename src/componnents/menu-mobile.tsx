import { HiMenu } from "react-icons/hi";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerOverlay,
  Flex,
  Icon,
  IconButton,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import { useAuthContext } from "@/contexts/AuthContext";
import { GLASS_BLUR, useGlassStyles } from "./glass";
import { MenuConteudo } from "./menu-conteudo";

export function MenuMobile() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { user } = useAuthContext();
  const vidro = useGlassStyles();

  return (
    <>
      <Flex
        display={{ base: "flex", lg: "none" }}
        w="full"
        h="60px"
        px={4}
        mb={3}
        alignItems="center"
        justifyContent="space-between"
        borderRadius="16px"
        bg={vidro.bg}
        border="1px solid"
        borderColor={vidro.border}
        boxShadow={vidro.shadow}
        backdropFilter={GLASS_BLUR}
        sx={{ WebkitBackdropFilter: GLASS_BLUR }}
      >
        <Text
          color="text.primary"
          fontWeight="semibold"
          fontSize="md"
          noOfLines={1}
        >
          {user?.name}
        </Text>

        <IconButton
          aria-label="Abrir menu"
          icon={<Icon as={HiMenu} boxSize={6} />}
          variant="ghost"
          color={vidro.azul}
          borderRadius="12px"
          _hover={{ bg: vidro.chipBg }}
          onClick={onOpen}
        />
      </Flex>

      <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="xs">
        <DrawerOverlay bg={vidro.overlay} backdropFilter="blur(6px)" />
        <DrawerContent
          bg={vidro.bgSolido}
          borderRight="1px solid"
          borderColor={vidro.border}
          borderRightRadius="20px"
          boxShadow={vidro.shadow}
        >
          <DrawerCloseButton color={vidro.textoSuave} mt={2} />

          <DrawerBody pt="28px" px="20px" pb={6}>
            <MenuConteudo onNavigate={onClose} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
