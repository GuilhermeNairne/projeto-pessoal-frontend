"use client";

import { useRef, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Icon,
  IconButton,
  Input,
  Spinner,
  Stack,
  Text,
  useColorModeValue,
  useDisclosure,
  useToast,
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
} from "@chakra-ui/react";
import { FaCamera, FaSave, FaTrash, FaPencilAlt } from "react-icons/fa";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { DefaultInput } from "@/componnents/default-input";
import { useAuthContext } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/useAuth";
import { passwordPolicySchema } from "@/schemas/auth.schema";
import { getApiErrorMessage } from "@/utils/get-api-error-message";
import { useGlassStyles } from "@/componnents/glass";
import { BotaoPilula, PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

const defaultPicture =
  "https://www.shutterstock.com/image-vector/default-avatar-profile-icon-social-600nw-1906669723.jpg";

const MAX_PROFILE_PICTURE_SIZE = 5 * 1024 * 1024;

export default function Perfil() {
  const { user, signOut, updateUser } = useAuthContext();
  const {
    updateUsername,
    changePassword,
    uploadProfilePicture,
    deleteAccount,
  } = useAuth();
  const toast = useToast();
  const vidro = useGlassStyles();
  const perigoBorda = useColorModeValue(
    "rgba(185, 28, 28, 0.28)",
    "rgba(248, 113, 113, 0.28)",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [profilePicture, setProfilePicture] = useState<string>(
    user?.profilePicture || defaultPicture,
  );
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [username, setUsername] = useState(user?.name ?? "");
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteAccountPassword, setDeleteAccountPassword] = useState("");

  function handleSelectPicture() {
    fileInputRef.current?.click();
  }

  async function handlePictureChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        position: "top",
        status: "error",
        isClosable: true,
        title: "Arquivo inválido",
        description: "Selecione um arquivo de imagem.",
      });
      return;
    }

    if (file.size > MAX_PROFILE_PICTURE_SIZE) {
      toast({
        position: "top",
        status: "error",
        isClosable: true,
        title: "Imagem muito grande",
        description: `A imagem deve ter no máximo ${MAX_PROFILE_PICTURE_SIZE / (1024 * 1024)}MB.`,
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setProfilePicture(previewUrl);

    try {
      setIsUploadingPicture(true);
      const data = await uploadProfilePicture(file);

      updateUser({ profilePicture: data.profilePicture });

      toast({
        position: "top",
        status: "success",
        isClosable: true,
        title: "Foto de perfil atualizada!",
      });
    } catch (error: any) {
      setProfilePicture(user?.profilePicture || defaultPicture);

      if (error?.response?.status === 413) {
        toast({
          position: "top",
          status: "error",
          isClosable: true,
          title: "Imagem muito grande",
          description: `A imagem deve ter no máximo ${MAX_PROFILE_PICTURE_SIZE / (1024 * 1024)}MB.`,
        });
      } else {
        toast({
          position: "top",
          status: "error",
          isClosable: true,
          title: "Erro ao atualizar a foto de perfil!",
        });
      }
    } finally {
      setIsUploadingPicture(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleChangeUsername() {
    if (!username.trim()) {
      toast({
        position: "top",
        status: "warning",
        isClosable: true,
        title: "Informe um nome de usuário válido.",
      });
      return;
    }

    try {
      setIsSavingUsername(true);

      await updateUsername(username.trim());
      updateUser({ name: username.trim() });

      toast({
        position: "top",
        status: "success",
        isClosable: true,
        title: "Nome de usuário atualizado com sucesso!",
      });

      setIsEditingUsername(false);
    } catch {
      toast({
        position: "top",
        status: "error",
        isClosable: true,
        title: "Erro ao atualizar o nome de usuário!",
      });
    } finally {
      setIsSavingUsername(false);
    }
  }

  function handleCancelEditUsername() {
    setUsername(user?.name ?? "");
    setIsEditingUsername(false);
  }

  async function handleChangePassword() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        position: "top",
        status: "warning",
        isClosable: true,
        title: "Preencha todos os campos de senha.",
      });
      return;
    }

    try {
      passwordPolicySchema.validateSync(newPassword);
    } catch (validationError) {
      toast({
        position: "top",
        status: "warning",
        isClosable: true,
        title: (validationError as Error).message,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        position: "top",
        status: "warning",
        isClosable: true,
        title: "As senhas não coincidem.",
      });
      return;
    }

    try {
      setIsSavingPassword(true);

      await changePassword(currentPassword, newPassword);

      toast({
        position: "top",
        status: "success",
        isClosable: true,
        title: "Senha alterada com sucesso!",
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      const status = error?.response?.status;

      toast({
        position: "top",
        status: "error",
        isClosable: true,
        title:
          status === 401
            ? "Senha atual incorreta."
            : status === 400
              ? getApiErrorMessage(error, "Erro ao alterar a senha!")
              : "Erro ao alterar a senha!",
      });
    } finally {
      setIsSavingPassword(false);
    }
  }

  async function handleDeleteAccount() {
    if (!deleteAccountPassword) {
      toast({
        position: "top",
        status: "warning",
        isClosable: true,
        title: "Informe sua senha para confirmar a exclusão.",
      });
      return;
    }

    try {
      setIsDeletingAccount(true);

      await deleteAccount(deleteAccountPassword);

      toast({
        position: "top",
        status: "success",
        isClosable: true,
        title: "Conta excluída com sucesso.",
      });

      onClose();

      try {
        await signOut();
      } catch {
        // account no longer exists — session is already invalid server-side
      }

      window.location.href = "/login";
    } catch (error: any) {
      if (error?.response?.status === 401 || error?.response?.status === 400) {
        toast({
          position: "top",
          status: "error",
          isClosable: true,
          title: "Senha incorreta.",
        });
      } else {
        toast({
          position: "top",
          status: "error",
          isClosable: true,
          title: "Erro ao excluir a conta!",
        });
      }
    } finally {
      setIsDeletingAccount(false);
    }
  }

  function handleCloseDeleteDialog() {
    setDeleteAccountPassword("");
    onClose();
  }


  const estiloRotulo = {
    fontSize: "xs",
    fontWeight: "bold",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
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

      <Box w={"full"} overflow="auto" css={ScrollBarcss} pb={10}>
        <Text
          mt={"10px"}
          fontSize={{ base: "2xl", lg: "3xl" }}
          fontWeight={"bold"}
          color={"text.primary"}
        >
          Configurações da conta
        </Text>

        {/* Meus dados */}
        <PainelVidro mt={6}>
          <RotuloSecao>Meus dados</RotuloSecao>

          <Flex
            mt={5}
            flexDir={{ base: "column", md: "row" }}
            alignItems={{ base: "center", md: "center" }}
            gap={{ base: 5, md: 8 }}
          >
            <Flex flexDir={"column"} alignItems={"center"} gap={2}>
              <Box position={"relative"}>
                <Avatar
                  size={"2xl"}
                  src={profilePicture}
                  name={user?.name}
                  boxShadow={`0 0 0 3px ${vidro.chipBg}, 0 0 0 4px ${vidro.azul}`}
                />
                {isUploadingPicture && (
                  <Center
                    position={"absolute"}
                    inset={0}
                    borderRadius={"full"}
                    bg={vidro.overlay}
                  >
                    <Spinner color={"white"} />
                  </Center>
                )}
                <IconButton
                  aria-label={"Alterar foto"}
                  icon={<Icon as={FaCamera} boxSize={"14px"} />}
                  position={"absolute"}
                  bottom={0}
                  right={0}
                  size={"sm"}
                  borderRadius={"full"}
                  bg={vidro.azul}
                  color={"white"}
                  _dark={{ color: "#0B1220" }}
                  boxShadow={vidro.shadow}
                  _hover={{ opacity: 0.9 }}
                  isDisabled={isUploadingPicture}
                  onClick={handleSelectPicture}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handlePictureChange}
                />
              </Box>
              <Button
                variant={"link"}
                size={"sm"}
                color={vidro.azul}
                fontWeight={"semibold"}
                isDisabled={isUploadingPicture}
                onClick={handleSelectPicture}
              >
                Alterar foto
              </Button>
            </Flex>

            <Stack
              flex={1}
              w={"100%"}
              spacing={5}
              textAlign={{ base: "center", md: "left" }}
            >
              <Box>
                <Text {...estiloRotulo}>Nome de usuário</Text>

                {isEditingUsername ? (
                  <Flex
                    mt={2}
                    gap={2}
                    flexWrap={"wrap"}
                    justifyContent={{ base: "center", md: "flex-start" }}
                  >
                    <Input
                      autoFocus
                      aria-label={"Nome de usuário"}
                      placeholder="Informe seu nome de usuário"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleChangeUsername();
                        if (e.key === "Escape") handleCancelEditUsername();
                      }}
                      w={{ base: "100%", sm: "260px" }}
                      h={"40px"}
                      borderRadius={"10px"}
                      bg={vidro.rowBg}
                      borderColor={vidro.hairline}
                      _hover={{ borderColor: vidro.borderHover }}
                      _focusVisible={{
                        borderColor: vidro.azul,
                        boxShadow: `0 0 0 1px ${vidro.azul}`,
                      }}
                    />
                    <BotaoPilula
                      h={"40px"}
                      leftIcon={<Icon as={FaSave} boxSize={"13px"} />}
                      isLoading={isSavingUsername}
                      onClick={handleChangeUsername}
                    >
                      Salvar
                    </BotaoPilula>
                    <Button
                      variant="ghost"
                      h={"40px"}
                      borderRadius={"full"}
                      color={vidro.textoSuave}
                      onClick={handleCancelEditUsername}
                    >
                      Cancelar
                    </Button>
                  </Flex>
                ) : (
                  <HStack
                    mt={1}
                    gap={2}
                    justifyContent={{ base: "center", md: "flex-start" }}
                  >
                    <Text
                      fontSize={{ base: "xl", lg: "2xl" }}
                      fontWeight={"semibold"}
                      color={"text.primary"}
                      noOfLines={1}
                    >
                      {user?.name}
                    </Text>
                    <IconButton
                      aria-label={"Editar nome"}
                      icon={<Icon as={FaPencilAlt} boxSize={"13px"} />}
                      size={"sm"}
                      variant={"ghost"}
                      borderRadius={"full"}
                      color={vidro.textoSuave}
                      _hover={{ color: vidro.azul, bg: vidro.chipBg }}
                      onClick={() => setIsEditingUsername(true)}
                    />
                  </HStack>
                )}
              </Box>

              <Box>
                <Text {...estiloRotulo}>E-mail</Text>
                <Text mt={1} color={vidro.textoSuave} wordBreak={"break-all"}>
                  {user?.email}
                </Text>
              </Box>
            </Stack>
          </Flex>
        </PainelVidro>

        {/* Alterar senha */}
        <PainelVidro mt={6}>
          <RotuloSecao>Alterar senha</RotuloSecao>

          <Stack mt={5} spacing={4} maxW={{ base: "100%", md: "400px" }}>
            <DefaultInput
              position="cima"
              title="Senha atual"
              placeholder="Informe sua senha atual"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />

            <DefaultInput
              position="cima"
              title="Nova senha"
              placeholder="Informe a nova senha"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <DefaultInput
              position="cima"
              title="Confirmar nova senha"
              placeholder="Confirme a nova senha"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <BotaoPilula
              mt={1}
              h={"40px"}
              alignSelf={{ base: "stretch", md: "flex-start" }}
              leftIcon={<Icon as={FaSave} boxSize={"13px"} />}
              isLoading={isSavingPassword}
              onClick={handleChangePassword}
            >
              Alterar senha
            </BotaoPilula>
          </Stack>
        </PainelVidro>

        {/* Excluir conta */}
        <PainelVidro mt={6} borderColor={perigoBorda}>
          <RotuloSecao color={vidro.saida}>Excluir conta</RotuloSecao>
          <Text mt={3} mb={5} color={vidro.textoSuave} maxW={"640px"}>
            Ao excluir sua conta, todos os seus dados serão permanentemente
            removidos. Essa ação não pode ser desfeita.
          </Text>

          <Button
            h={"40px"}
            px={5}
            borderRadius={"full"}
            variant={"outline"}
            borderColor={perigoBorda}
            color={vidro.saida}
            bg={"transparent"}
            fontSize={"sm"}
            fontWeight={"semibold"}
            leftIcon={<Icon as={FaTrash} boxSize={"12px"} />}
            _hover={{ bg: vidro.saidaBg, borderColor: vidro.saida }}
            _active={{ bg: vidro.saidaBg }}
            onClick={onOpen}
          >
            Excluir minha conta
          </Button>
        </PainelVidro>
      </Box>

      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={handleCloseDeleteDialog}
      >
        <AlertDialogOverlay />

        <AlertDialogContent>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">
            Excluir conta
          </AlertDialogHeader>

          <AlertDialogBody>
            <Text mb={3}>
              Tem certeza que deseja excluir sua conta <b>{user?.name}</b>?
            </Text>
            <Text color={"text.muted"} fontSize={"sm"} mb={4}>
              Esta ação é permanente e não pode ser desfeita. Todos os dados
              associados à sua conta, incluindo contas financeiras, tarefas,
              categorias e notificações cadastradas, serão excluídos
              definitivamente.
            </Text>

            <DefaultInput
              position="cima"
              title="Confirme sua senha"
              placeholder="Informe sua senha atual"
              type="password"
              value={deleteAccountPassword}
              onChange={(e) => setDeleteAccountPassword(e.target.value)}
            />
          </AlertDialogBody>

          <AlertDialogFooter>
            <Button ref={cancelRef} onClick={handleCloseDeleteDialog}>
              Cancelar
            </Button>

            <Button
              colorScheme="red"
              ml={3}
              isLoading={isDeletingAccount}
              onClick={handleDeleteAccount}
            >
              Excluir conta
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Flex>
  );
}
