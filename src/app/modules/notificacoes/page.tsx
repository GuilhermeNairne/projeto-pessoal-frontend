"use client";

import {
  Box,
  Flex,
  Grid,
  HStack,
  Icon,
  IconButton,
  Stack,
  Text,
  VisuallyHidden,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { DefaultInput } from "@/componnents/default-input";
import { NotificacaoModal } from "@/componnents/notificacoes/notificacao-modal";
import { IoIosAddCircleOutline } from "react-icons/io";
import { FaPencil } from "react-icons/fa6";
import { FaWhatsapp, FaSave } from "react-icons/fa";
import { MdEmail, MdRepeat } from "react-icons/md";
import { IconType } from "react-icons";
import { useEffect, useState } from "react";
import { ConvertDataToBR } from "@/utils/convert-data-to-BR";
import { useAuthContext } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "react-query";
import { NotificacaoType, useNotifications } from "@/hooks/useNotifications";
import { useGlassStyles } from "@/componnents/glass";
import { ANIMACAO_SURGIR, Esqueleto } from "@/componnents/esqueleto";
import { BotaoPilula, PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

// Colunas compartilhadas entre o cabeçalho e as linhas da lista
// Larguras variadas das linhas-esqueleto, para não parecerem copiadas
const LARGURAS_ESQUELETO = [
  { titulo: "70%", descricao: "85%" },
  { titulo: "55%", descricao: "65%" },
  { titulo: "80%", descricao: "75%" },
  { titulo: "60%", descricao: "55%" },
];

const COLUNAS_MD = "minmax(0, 1.3fr) minmax(0, 1.6fr) 150px 190px 40px";

export default function Notificacoes() {
  const { user } = useAuthContext();
  const vidro = useGlassStyles();
  const { isOpen, onClose, onOpen } = useDisclosure();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { listNotifications, getContact, updateContact } = useNotifications();
  const ambarBg = useColorModeValue(
    "rgba(217, 138, 18, 0.12)",
    "rgba(245, 166, 35, 0.14)",
  );

  const [email, setEmail] = useState("");
  const [salvandoContato, setSalvandoContato] = useState(false);
  const [telefone, setTelefone] = useState("");
  const [notificacaoSelecionada, setNotificacaoSelecionada] = useState<
    NotificacaoType | undefined
  >(undefined);

  const {
    data: notificacoes,
    refetch,
    isLoading,
  } = useQuery({
    queryKey: ["notificacoes", user?.id],
    queryFn: () => listNotifications(user?.id ?? ""),
    // enabled: !!user?.id,
  });

  const { data: contato } = useQuery({
    queryKey: ["notificacoes-contato", user?.id],
    queryFn: getContact,
    enabled: !!user?.id,
    refetchOnWindowFocus: false,
  });

  // Mostra o e-mail de notificação salvo; sem ele, o envio usa o e-mail de login.
  useEffect(() => {
    if (contato) setEmail(contato.notificationEmail ?? contato.loginEmail);
  }, [contato]);

  async function handleSalvarContato() {
    const novoEmail = email.trim();

    if (novoEmail && !/^\S+@\S+\.\S+$/.test(novoEmail)) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: "Informe um e-mail válido.",
      });
      return;
    }

    try {
      setSalvandoContato(true);
      const salvo = await updateContact(novoEmail || null);
      setEmail(salvo.notificationEmail ?? salvo.loginEmail);
      queryClient.setQueryData(["notificacoes-contato", user?.id], salvo);

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Dados de contato salvos com sucesso!",
      });
    } catch (error: any) {
      const message = error?.response?.data?.message;
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: Array.isArray(message)
          ? message.join(", ")
          : (message ?? "Erro ao salvar dados de contato!"),
      });
    } finally {
      setSalvandoContato(false);
    }
  }

  // Notificações vindas de tarefa têm isCurrent true enquanto pendentes,
  // mas nunca se repetem: o campo que vale é recurring.
  function isRecurring(notificacao: NotificacaoType) {
    return notificacao.recurring ?? notificacao.isCurrent;
  }

  function abrirModal(notificacao?: NotificacaoType) {
    setNotificacaoSelecionada(notificacao);
    onOpen();
  }

  function chipCanal(
    icon: IconType,
    label: string,
    cor: string,
    fundo: string,
  ) {
    return (
      <HStack
        key={label}
        gap={1.5}
        h={"24px"}
        px={2.5}
        borderRadius={"full"}
        bg={fundo}
        color={cor}
        flexShrink={0}
      >
        <Icon as={icon} boxSize={"12px"} />
        <Text fontSize={"xs"} fontWeight={"semibold"}>
          {label}
        </Text>
      </HStack>
    );
  }

  const estiloCabecalho = {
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

      <NotificacaoModal
        isOpen={isOpen}
        onClose={onClose}
        notificacao={notificacaoSelecionada}
        reload={refetch}
      />

      <Box w={"full"} overflow="auto" css={ScrollBarcss} pb={6}>
        <Text
          mt={"10px"}
          fontSize={{ base: "2xl", lg: "3xl" }}
          fontWeight={"bold"}
          color={"text.primary"}
        >
          Notificações
        </Text>

        {/* Contato usado no envio */}
        <PainelVidro mt={6}>
          <RotuloSecao>Dados para envio</RotuloSecao>
          <Text mt={2} fontSize={"sm"} color={vidro.textoSuave}>
            Sem um e-mail próprio, os avisos vão para o e-mail de login.
          </Text>

          <Flex
            mt={5}
            flexDir={{ base: "column", md: "row" }}
            gap={{ base: 3, md: 5 }}
            alignItems={{ base: "stretch", md: "flex-end" }}
          >
            <Box flex={1}>
              <DefaultInput
                placeholder="Informe o e-mail"
                position="cima"
                title="E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
              />
            </Box>

            <Box flex={1}>
              <DefaultInput
                placeholder="Informe o telefone"
                position="cima"
                title="Telefone (WhatsApp)"
                value={telefone}
                isDisabled
                onChange={(e) => setTelefone(e.target.value)}
              />
            </Box>

            <BotaoPilula
              h={"40px"}
              leftIcon={<Icon as={FaSave} boxSize={"14px"} />}
              isLoading={salvandoContato}
              onClick={handleSalvarContato}
            >
              Salvar contato
            </BotaoPilula>
          </Flex>
        </PainelVidro>

        {/* Lista de notificações */}
        <PainelVidro mt={6}>
          <Flex
            justifyContent={"space-between"}
            alignItems={"center"}
            gap={3}
            flexWrap={"wrap"}
          >
            <RotuloSecao>Notificações cadastradas</RotuloSecao>
            <BotaoPilula onClick={() => abrirModal(undefined)}>
              <Icon as={IoIosAddCircleOutline} boxSize={5} />
              Nova notificação
            </BotaoPilula>
          </Flex>

          <Grid
            display={{ base: "none", md: "grid" }}
            templateColumns={COLUNAS_MD}
            gap={4}
            mt={5}
            h={"32px"}
            alignItems={"center"}
            px={"15px"}
            borderBottom={"1px solid"}
            borderColor={vidro.hairline}
          >
            <Text {...estiloCabecalho}>Título</Text>
            <Text {...estiloCabecalho}>Descrição</Text>
            <Text {...estiloCabecalho}>Quando</Text>
            <Text {...estiloCabecalho}>Canal</Text>
            <Box />
          </Grid>

          <Stack mt={{ base: 4, md: 2 }} gap={2}>
            {isLoading ? (
              <>
                <VisuallyHidden role="status">
                  Carregando notificações
                </VisuallyHidden>
                {/* Linhas-esqueleto nas mesmas colunas; o brilho desce uma a uma */}
                {LARGURAS_ESQUELETO.map((larguras, i) => {
                  const atraso = 0.12 * i;

                  return (
                    <Grid
                      key={i}
                      aria-hidden
                      templateColumns={{
                        base: "minmax(0, 1fr) auto",
                        md: COLUNAS_MD,
                      }}
                      templateAreas={{
                        base: `"titulo acao" "descricao descricao" "quando canal"`,
                        md: `"titulo descricao quando canal acao"`,
                      }}
                      columnGap={4}
                      rowGap={3}
                      alignItems={"center"}
                      minH={"52px"}
                      px={{ base: "12px", md: "15px" }}
                      py={{ base: 3, md: 2 }}
                      bg={vidro.rowBg}
                      borderRadius={"10px"}
                    >
                      <Esqueleto
                        gridArea={"titulo"}
                        w={larguras.titulo}
                        h={"14px"}
                        atraso={atraso}
                      />
                      <Esqueleto
                        gridArea={"descricao"}
                        w={larguras.descricao}
                        h={"10px"}
                        atraso={atraso}
                      />
                      <Esqueleto
                        gridArea={"quando"}
                        w={"84px"}
                        h={"12px"}
                        atraso={atraso}
                      />
                      <Esqueleto
                        gridArea={"canal"}
                        justifySelf={{ base: "end", md: "start" }}
                        w={"74px"}
                        h={"22px"}
                        borderRadius={"full"}
                        atraso={atraso}
                      />
                      <Esqueleto
                        gridArea={"acao"}
                        justifySelf={"end"}
                        boxSize={"28px"}
                        borderRadius={"full"}
                        atraso={atraso}
                      />
                    </Grid>
                  );
                })}
              </>
            ) : notificacoes?.data && notificacoes.data.length > 0 ? (
              notificacoes.data.map((notificacao) => {
                const recorrente = isRecurring(notificacao);
                const porEmail =
                  notificacao.method === "EMAIL" ||
                  notificacao.method === "BOTH";
                const porWhatsapp =
                  notificacao.method === "WHATSAPP" ||
                  notificacao.method === "BOTH";

                return (
                  <Grid
                    key={notificacao.id}
                    templateColumns={{
                      base: "minmax(0, 1fr) auto",
                      md: COLUNAS_MD,
                    }}
                    templateAreas={{
                      base: `"titulo acao" "descricao descricao" "quando canal"`,
                      md: `"titulo descricao quando canal acao"`,
                    }}
                    columnGap={4}
                    rowGap={2}
                    alignItems={"center"}
                    minH={"52px"}
                    px={{ base: "12px", md: "15px" }}
                    py={{ base: 3, md: 2 }}
                    bg={vidro.rowBg}
                    borderRadius={"10px"}
                    transition={"background-color 0.2s ease"}
                    _hover={{ bg: vidro.rowBgHover }}
                    sx={ANIMACAO_SURGIR}
                  >
                    <HStack gridArea={"titulo"} gap={2} minW={0}>
                      <Text
                        fontWeight={"semibold"}
                        color={"text.primary"}
                        noOfLines={1}
                        title={notificacao.title}
                      >
                        {notificacao.title}
                      </Text>
                      {notificacao.tarefaId && (
                        <Text
                          flexShrink={0}
                          px={2}
                          py={"1px"}
                          borderRadius={"full"}
                          bg={ambarBg}
                          color={"accent.text"}
                          fontSize={"10px"}
                          fontWeight={"bold"}
                          letterSpacing={"0.08em"}
                          textTransform={"uppercase"}
                        >
                          Tarefa
                        </Text>
                      )}
                    </HStack>

                    <Text
                      gridArea={"descricao"}
                      fontSize={"sm"}
                      color={vidro.textoSuave}
                      noOfLines={{ base: 2, md: 1 }}
                      title={notificacao.description}
                    >
                      {notificacao.description}
                    </Text>

                    <HStack
                      gridArea={"quando"}
                      gap={1.5}
                      color={"text.primary"}
                    >
                      {recorrente && (
                        <Icon
                          as={MdRepeat}
                          boxSize={"14px"}
                          color={vidro.azul}
                          aria-label={"Recorrente"}
                        />
                      )}
                      <Text
                        fontSize={"sm"}
                        fontFamily={
                          recorrente ? undefined : "var(--font-geist-mono)"
                        }
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {recorrente
                          ? `Todo dia ${new Date(notificacao.date).getUTCDate()}`
                          : ConvertDataToBR(notificacao.date)}
                      </Text>
                    </HStack>

                    <HStack
                      gridArea={"canal"}
                      gap={1.5}
                      flexWrap={"wrap"}
                      justifyContent={{ base: "flex-end", md: "flex-start" }}
                    >
                      {porEmail &&
                        chipCanal(MdEmail, "E-mail", vidro.azul, vidro.chipBg)}
                      {porWhatsapp &&
                        chipCanal(
                          FaWhatsapp,
                          "WhatsApp",
                          vidro.entrada,
                          vidro.entradaBg,
                        )}
                    </HStack>

                    <IconButton
                      gridArea={"acao"}
                      justifySelf={"end"}
                      aria-label={`Editar ${notificacao.title}`}
                      icon={<Icon as={FaPencil} boxSize="13px" />}
                      size="sm"
                      variant="ghost"
                      color={vidro.textoSuave}
                      _hover={{ color: vidro.azul, bg: vidro.chipBg }}
                      onClick={() => abrirModal(notificacao)}
                    />
                  </Grid>
                );
              })
            ) : (
              <Text py={10} textAlign={"center"} color={vidro.textoSuave}>
                Nenhuma notificação ainda. Use{" "}
                <Text as="span" fontWeight={"semibold"} color={vidro.azul}>
                  Nova notificação
                </Text>{" "}
                para criar a primeira.
              </Text>
            )}
          </Stack>
        </PainelVidro>
      </Box>
    </Flex>
  );
}
