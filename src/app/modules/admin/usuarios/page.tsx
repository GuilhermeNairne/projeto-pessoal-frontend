"use client";

import { useQuery } from "react-query";
import { Menu } from "@/componnents/menu";
import { useAdmin } from "@/hooks/useAdmin";
import { MenuMobile } from "@/componnents/menu-mobile";
import { AdminUserType, RoleType } from "@/types/admin-types";
import { FaPlus, FaTimes } from "react-icons/fa";
import {
  Avatar,
  Box,
  Center,
  Flex,
  Grid,
  HStack,
  Icon,
  Spinner,
  Stack,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { useGlassStyles } from "@/componnents/glass";
import { PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

// Colunas compartilhadas entre o cabeçalho e as linhas (desktop)
const COLUNAS_LG = "minmax(0, 1.4fr) 120px minmax(0, 1.6fr)";

export default function Usuarios() {
  const toast = useToast();
  const vidro = useGlassStyles();
  const { listUsers, listRoles, addRole, removeRole } = useAdmin();
  const ambarBg = useColorModeValue(
    "rgba(217, 138, 18, 0.12)",
    "rgba(245, 166, 35, 0.14)",
  );

  const {
    data: result,
    refetch,
    isLoading,
  } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => listUsers(),
  });

  const { data: rolesResult } = useQuery({
    queryKey: ["admin-roles"],
    queryFn: async () => listRoles(),
  });

  const allRoles = rolesResult?.data ?? [];
  const totalUsuarios = result?.data.length ?? 0;

  async function handleAddRole(user: AdminUserType, role: RoleType) {
    try {
      await addRole(user.id, role);

      refetch();

      return toast({
        title: "Papel adicionado com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      return toast({
        title: "Erro ao adicionar papel",
        status: "error",
        position: "top",
        isClosable: true,
      });
    }
  }

  async function handleRemoveRole(user: AdminUserType, role: RoleType) {
    try {
      await removeRole(user.id, role);

      refetch();

      return toast({
        title: "Papel removido com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      return toast({
        title: "Erro ao remover papel",
        status: "error",
        position: "top",
        isClosable: true,
      });
    }
  }

  const estiloCabecalho = {
    fontSize: "xs",
    fontWeight: "bold",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: vidro.textoSuave,
  } as const;

  const estiloFoco = {
    outline: "2px solid",
    outlineColor: vidro.azul,
    outlineOffset: "2px",
  };

  // Papel que o usuário tem: chip preenchido com botão de remover
  function chipPapel(user: AdminUserType, role: RoleType) {
    const admin = role.name === "ADMIN";
    const cor = admin ? "accent.text" : vidro.azul;

    return (
      <HStack
        key={role.id}
        h={"28px"}
        pl={3}
        pr={1}
        gap={1}
        borderRadius={"full"}
        bg={admin ? ambarBg : vidro.chipBg}
        color={cor}
      >
        <Text fontSize={"xs"} fontWeight={"bold"} letterSpacing={"0.06em"}>
          {role.name}
        </Text>
        <Box
          as="button"
          type="button"
          aria-label={`Remover papel ${role.name} de ${user.name}`}
          onClick={() => handleRemoveRole(user, role)}
          boxSize={"20px"}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
          borderRadius={"full"}
          _hover={{ bg: vidro.chipBgHover }}
          _focusVisible={estiloFoco}
        >
          <Icon as={FaTimes} boxSize={"10px"} />
        </Box>
      </HStack>
    );
  }

  // Papel que falta: chip tracejado que adiciona ao clicar
  function chipAdicionar(user: AdminUserType, role: RoleType) {
    return (
      <HStack
        key={role.id}
        as="button"
        type="button"
        aria-label={`Adicionar papel ${role.name} a ${user.name}`}
        onClick={() => handleAddRole(user, role)}
        h={"28px"}
        px={3}
        gap={1.5}
        borderRadius={"full"}
        border={"1px dashed"}
        borderColor={vidro.borderHover}
        color={vidro.textoSuave}
        transition={"background-color 0.15s ease, color 0.15s ease"}
        _hover={{ bg: vidro.chipBg, color: vidro.azul, borderColor: vidro.azul }}
        _focusVisible={estiloFoco}
      >
        <Icon as={FaPlus} boxSize={"9px"} />
        <Text fontSize={"xs"} fontWeight={"bold"} letterSpacing={"0.06em"}>
          {role.name}
        </Text>
      </HStack>
    );
  }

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
          Usuários
        </Text>

        <PainelVidro mt={6}>
          <HStack gap={3} align={"baseline"}>
            <RotuloSecao>Usuários</RotuloSecao>
            {totalUsuarios > 0 && (
              <Text fontSize={"sm"} color={vidro.textoSuave}>
                {totalUsuarios} {totalUsuarios === 1 ? "usuário" : "usuários"}
              </Text>
            )}
          </HStack>

          <Grid
            display={{ base: "none", lg: "grid" }}
            templateColumns={COLUNAS_LG}
            gap={4}
            mt={5}
            h={"32px"}
            alignItems={"center"}
            px={"15px"}
            borderBottom={"1px solid"}
            borderColor={vidro.hairline}
          >
            <Text {...estiloCabecalho}>Usuário</Text>
            <Text {...estiloCabecalho}>Criado em</Text>
            <Text {...estiloCabecalho}>Papéis</Text>
          </Grid>

          <Stack mt={{ base: 4, lg: 2 }} gap={2}>
            {isLoading ? (
              <Center py={16}>
                <Spinner size={"lg"} />
              </Center>
            ) : result && result.data.length > 0 ? (
              result.data.map((user) => {
                const missingRoles = allRoles.filter(
                  (role) =>
                    !user.roles.some((userRole) => userRole.id === role.id),
                );

                return (
                  <Grid
                    key={user.id}
                    templateColumns={{ base: "minmax(0, 1fr)", lg: COLUNAS_LG }}
                    columnGap={4}
                    rowGap={3}
                    alignItems={"center"}
                    minH={"60px"}
                    px={{ base: "12px", lg: "15px" }}
                    py={3}
                    bg={vidro.rowBg}
                    borderRadius={"10px"}
                    transition={"background-color 0.2s ease"}
                    _hover={{ bg: vidro.rowBgHover }}
                  >
                    <HStack gap={3} minW={0}>
                      <Avatar
                        size={"sm"}
                        name={user.name}
                        src={user.profilePicture ?? undefined}
                        bg={vidro.chipBg}
                        color={vidro.azul}
                        fontWeight={"bold"}
                        flexShrink={0}
                      />
                      <Box minW={0}>
                        <Text
                          fontWeight={"semibold"}
                          color={"text.primary"}
                          noOfLines={1}
                          title={user.name}
                        >
                          {user.name}
                        </Text>
                        <Text
                          fontSize={"sm"}
                          color={vidro.textoSuave}
                          noOfLines={1}
                          title={user.email}
                        >
                          {user.email}
                        </Text>
                      </Box>
                    </HStack>

                    <Text
                      display={{ base: "none", lg: "block" }}
                      fontSize={"sm"}
                      color={"text.primary"}
                      fontFamily={"var(--font-geist-mono)"}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                    </Text>

                    <Flex gap={2} flexWrap={"wrap"}>
                      {user.roles.map((role) => chipPapel(user, role))}
                      {missingRoles.map((role) => chipAdicionar(user, role))}
                    </Flex>
                  </Grid>
                );
              })
            ) : (
              <Text py={10} textAlign={"center"} color={vidro.textoSuave}>
                Nenhum usuário encontrado.
              </Text>
            )}
          </Stack>
        </PainelVidro>
      </Box>
    </Flex>
  );
}
