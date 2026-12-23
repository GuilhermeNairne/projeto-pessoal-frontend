"use client";

import { useRef, useState } from "react";
import { useQuery } from "react-query";
import { Menu } from "@/componnents/menu";
import { useAdmin } from "@/hooks/useAdmin";
import { MenuMobile } from "@/componnents/menu-mobile";
import { RoleType } from "@/types/admin-types";
import { FaPencil } from "react-icons/fa6";
import { FaCheck, FaPlus, FaShieldAlt, FaTimes, FaTrash } from "react-icons/fa";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  Button,
  Center,
  Flex,
  Grid,
  HStack,
  Icon,
  IconButton,
  Input,
  Spinner,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useGlassStyles } from "@/componnents/glass";
import { BotaoPilula, PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

// Colunas compartilhadas entre o cabeçalho e as linhas
const COLUNAS = {
  base: "minmax(0, 1fr) auto",
  md: "minmax(0, 1fr) 140px 88px",
};

export default function Papeis() {
  const toast = useToast();
  const vidro = useGlassStyles();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const { listRoles, createRole, renameRole, deleteRole } = useAdmin();

  const {
    data: result,
    refetch,
    isLoading,
  } = useQuery({
    queryKey: ["admin-roles"],
    queryFn: async () => listRoles(),
  });

  const [novoNome, setNovoNome] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [papelParaExcluir, setPapelParaExcluir] = useState<RoleType | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  function errorMessage(error: any, fallback: string) {
    if (error?.response?.status === 409) return "Já existe um papel com esse nome";
    if (error?.response?.status === 404) return "Papel não encontrado";
    return fallback;
  }

  async function handleCreateRole() {
    if (!novoNome.trim()) return;

    setIsCreating(true);
    try {
      await createRole(novoNome.trim());
      setNovoNome("");
      refetch();

      return toast({
        title: "Papel criado com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      return toast({
        title: errorMessage(error, "Erro ao criar papel"),
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsCreating(false);
    }
  }

  function startEdit(role: RoleType) {
    setEditingId(role.id);
    setEditValue(role.name);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditValue("");
  }

  async function handleRenameRole(role: RoleType) {
    if (!editValue.trim() || editValue.trim() === role.name) {
      return cancelEdit();
    }

    setIsSaving(true);
    try {
      await renameRole(role.id, editValue.trim());
      cancelEdit();
      refetch();

      return toast({
        title: "Papel renomeado com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      return toast({
        title: errorMessage(error, "Erro ao renomear papel"),
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteRole(role: RoleType) {
    setIsDeleting(true);
    try {
      await deleteRole(role.id);
      setPapelParaExcluir(null);
      refetch();

      return toast({
        title: "Papel removido com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      setPapelParaExcluir(null);

      return toast({
        title: errorMessage(error, "Erro ao remover papel"),
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
    }
  }

  const estiloInput = {
    h: "40px",
    borderRadius: "10px",
    bg: vidro.rowBg,
    borderColor: vidro.hairline,
    _hover: { borderColor: vidro.borderHover },
    _focusVisible: {
      borderColor: vidro.azul,
      boxShadow: `0 0 0 1px ${vidro.azul}`,
    },
  } as const;

  const estiloCabecalho = {
    fontSize: "xs",
    fontWeight: "bold",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: vidro.textoSuave,
  } as const;

  const estiloAcao = {
    size: "sm",
    variant: "ghost",
    color: vidro.textoSuave,
  } as const;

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

      <AlertDialog
        isOpen={!!papelParaExcluir}
        leastDestructiveRef={cancelRef}
        onClose={() => setPapelParaExcluir(null)}
      >
        <AlertDialogOverlay />
        <AlertDialogContent mx={{ base: 4 }}>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">
            Excluir papel
          </AlertDialogHeader>

          <AlertDialogBody>
            Excluir o papel <b>{papelParaExcluir?.name}</b>? Os usuários que têm
            esse papel vão perdê-lo.
          </AlertDialogBody>

          <AlertDialogFooter gap={3}>
            <Button ref={cancelRef} onClick={() => setPapelParaExcluir(null)}>
              Cancelar
            </Button>
            <Button
              colorScheme="red"
              isLoading={isDeleting}
              onClick={() => papelParaExcluir && handleDeleteRole(papelParaExcluir)}
            >
              Excluir
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Box w={"full"} overflow="auto" css={ScrollBarcss} pb={6}>
        <Text
          mt={"10px"}
          fontSize={{ base: "2xl", lg: "3xl" }}
          fontWeight={"bold"}
          color={"text.primary"}
        >
          Papéis
        </Text>

        {/* Criar papel */}
        <PainelVidro mt={6}>
          <RotuloSecao>
            <label htmlFor="novo-papel">Novo papel</label>
          </RotuloSecao>
          <Flex mt={4} gap={3} flexDir={{ base: "column", sm: "row" }}>
            <Input
              id="novo-papel"
              placeholder={"Nome do novo papel"}
              w={{ base: "100%", sm: "300px" }}
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateRole();
              }}
              {...estiloInput}
            />
            <BotaoPilula
              h={"40px"}
              leftIcon={<Icon as={FaPlus} boxSize={"11px"} />}
              isLoading={isCreating}
              isDisabled={!novoNome.trim()}
              onClick={handleCreateRole}
            >
              Adicionar
            </BotaoPilula>
          </Flex>
        </PainelVidro>

        {/* Lista de papéis */}
        <PainelVidro mt={6}>
          <RotuloSecao>Papéis cadastrados</RotuloSecao>

          <Grid
            templateColumns={COLUNAS}
            gap={4}
            mt={5}
            h={"32px"}
            alignItems={"center"}
            px={{ base: "12px", md: "15px" }}
            borderBottom={"1px solid"}
            borderColor={vidro.hairline}
          >
            <Text {...estiloCabecalho}>Nome</Text>
            <Text {...estiloCabecalho} display={{ base: "none", md: "block" }}>
              Criado em
            </Text>
            <Box />
          </Grid>

          <Stack mt={2} gap={2}>
            {isLoading ? (
              <Center py={16}>
                <Spinner size={"lg"} />
              </Center>
            ) : result && result.data.length > 0 ? (
              result.data.map((role) => {
                const editando = editingId === role.id;

                return (
                  <Grid
                    key={role.id}
                    templateColumns={COLUNAS}
                    gap={4}
                    alignItems={"center"}
                    minH={"52px"}
                    px={{ base: "12px", md: "15px" }}
                    py={2}
                    bg={vidro.rowBg}
                    borderRadius={"10px"}
                    transition={"background-color 0.2s ease"}
                    _hover={{ bg: vidro.rowBgHover }}
                  >
                    <HStack gap={3} minW={0}>
                      <Flex
                        boxSize={"30px"}
                        flexShrink={0}
                        align={"center"}
                        justify={"center"}
                        borderRadius={"10px"}
                        bg={vidro.chipBg}
                      >
                        <Icon as={FaShieldAlt} boxSize={"13px"} color={vidro.azul} />
                      </Flex>

                      {editando ? (
                        <Input
                          autoFocus
                          aria-label={`Novo nome para ${role.name}`}
                          maxW={"300px"}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleRenameRole(role);
                            if (e.key === "Escape") cancelEdit();
                          }}
                          {...estiloInput}
                          h={"34px"}
                        />
                      ) : (
                        <Text
                          fontWeight={"semibold"}
                          letterSpacing={"0.04em"}
                          color={"text.primary"}
                          noOfLines={1}
                          title={role.name}
                        >
                          {role.name}
                        </Text>
                      )}
                    </HStack>

                    <Text
                      display={{ base: "none", md: "block" }}
                      fontSize={"sm"}
                      color={role.created_at ? "text.primary" : vidro.textoSuave}
                      fontFamily={"var(--font-geist-mono)"}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {role.created_at
                        ? new Date(role.created_at).toLocaleDateString("pt-BR")
                        : "—"}
                    </Text>

                    <HStack gap={1} justifyContent={"flex-end"}>
                      {editando ? (
                        <>
                          <IconButton
                            aria-label={"Salvar nome"}
                            icon={<Icon as={FaCheck} boxSize={"13px"} />}
                            isLoading={isSaving}
                            onClick={() => handleRenameRole(role)}
                            {...estiloAcao}
                            color={vidro.entrada}
                            _hover={{ bg: vidro.entradaBg }}
                          />
                          <IconButton
                            aria-label={"Cancelar edição"}
                            icon={<Icon as={FaTimes} boxSize={"13px"} />}
                            onClick={cancelEdit}
                            {...estiloAcao}
                            _hover={{ color: vidro.azul, bg: vidro.chipBg }}
                          />
                        </>
                      ) : (
                        <>
                          <IconButton
                            aria-label={`Renomear ${role.name}`}
                            icon={<Icon as={FaPencil} boxSize={"13px"} />}
                            onClick={() => startEdit(role)}
                            {...estiloAcao}
                            _hover={{ color: vidro.azul, bg: vidro.chipBg }}
                          />
                          <IconButton
                            aria-label={`Excluir ${role.name}`}
                            icon={<Icon as={FaTrash} boxSize={"12px"} />}
                            onClick={() => setPapelParaExcluir(role)}
                            {...estiloAcao}
                            _hover={{ color: vidro.saida, bg: vidro.saidaBg }}
                          />
                        </>
                      )}
                    </HStack>
                  </Grid>
                );
              })
            ) : (
              <Text py={10} textAlign={"center"} color={vidro.textoSuave}>
                Nenhum papel ainda. Crie o primeiro no campo acima.
              </Text>
            )}
          </Stack>
        </PainelVidro>
      </Box>
    </Flex>
  );
}
