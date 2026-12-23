import {
  Box,
  Flex,
  Grid,
  Icon,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { FaSave, FaTrash, FaWhatsapp } from "react-icons/fa";
import { MdEmail, MdNotificationsActive } from "react-icons/md";
import { IconType } from "react-icons";
import { useState } from "react";
import { useFormik } from "formik";
import { useQueryClient } from "react-query";
import { useAuthContext } from "@/contexts/AuthContext";
import { NotificacaoType, useNotifications } from "@/hooks/useNotifications";
import { useGlassStyles } from "../glass";
import {
  BotaoExcluir,
  BotaoPilula,
  DialogoExcluir,
  RotuloCampo,
  SeletorPilulas,
  useEstiloCampo,
} from "../glass-ui";

type Canal = "EMAIL" | "WHATSAPP" | "BOTH";

// WhatsApp e Ambos ainda não estão disponíveis
const CANAIS: { valor: Canal; label: string; icon: IconType; disponivel: boolean }[] = [
  { valor: "EMAIL", label: "E-mail", icon: MdEmail, disponivel: true },
  { valor: "WHATSAPP", label: "WhatsApp", icon: FaWhatsapp, disponivel: false },
  { valor: "BOTH", label: "Ambos", icon: MdNotificationsActive, disponivel: false },
];

type Props = {
  isOpen: boolean;
  onClose: () => void;
  notificacao?: NotificacaoType;
  reload: () => void;
};

export function NotificacaoModal({
  isOpen,
  onClose,
  notificacao,
  reload,
}: Props) {
  const toast = useToast();
  const vidro = useGlassStyles();
  const estiloCampo = useEstiloCampo();
  const confirmacao = useDisclosure();
  const { user } = useAuthContext();
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const { createNotification, editNotification, deleteNotification } =
    useNotifications();
  const isTarefa = !!notificacao?.tarefaId;
  // Para notificação de tarefa, isCurrent significa "pendente", não recorrente
  const isRecurring = notificacao?.recurring ?? notificacao?.isCurrent ?? false;

  // A notificação de uma tarefa aparece como checkbox/data no modal da tarefa
  function reloadTarefas() {
    queryClient.invalidateQueries("tarefas");
    queryClient.invalidateQueries("tarefas-semana");
  }

  const { values, handleChange, resetForm, handleSubmit, setFieldValue } =
    useFormik({
      initialValues: {
        title: notificacao?.title ?? "",
        description: notificacao?.description ?? "",
        date: notificacao?.date ? notificacao.date.substring(0, 10) : "",
        recurrentDay:
          isRecurring && notificacao?.date
            ? String(new Date(notificacao.date).getUTCDate())
            : "1",
        isCurrent: isRecurring,
        method: notificacao?.method ?? "EMAIL",
      },
      enableReinitialize: true,
      onSubmit: () => {
        notificacao?.id ? handleEdit() : handleCreate();
      },
    });

  function buildDate() {
    if (values.isCurrent) {
      const today = new Date();
      const day = Number(values.recurrentDay);
      const month =
        today.getDate() >= day ? today.getMonth() + 1 : today.getMonth();
      const year = month > 11 ? today.getFullYear() + 1 : today.getFullYear();
      const adjustedMonth = month > 11 ? 0 : month;
      return new Date(year, adjustedMonth, day).toISOString().substring(0, 10);
    }
    return values.date;
  }

  async function handleCreate() {
    try {
      setIsLoading(true);
      await createNotification({
        userId: user?.id ?? "",
        title: values.title,
        description: values.description,
        date: buildDate(),
        isCurrent: values.isCurrent,
        method: values.method as "EMAIL" | "WHATSAPP" | "BOTH",
      });

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Notificação cadastrada com sucesso!",
      });

      onClose();
      reload();
      resetForm();
    } catch (error: any) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: "Erro ao cadastrar notificação!",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleEdit() {
    try {
      setIsLoading(true);
      await editNotification(notificacao?.id ?? 0, {
        title: values.title,
        description: values.description,
        date: buildDate(),
        // Não alterar isCurrent de notificação de tarefa (controlado pelo backend)
        ...(isTarefa ? {} : { isCurrent: values.isCurrent }),
        method: values.method as "EMAIL" | "WHATSAPP" | "BOTH",
      });

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Notificação alterada com sucesso!",
      });

      onClose();
      reload();
      reloadTarefas();
      resetForm();
    } catch (error: any) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: "Erro ao editar notificação!",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    try {
      setIsLoading(true);
      await deleteNotification(notificacao?.id ?? 0);

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Notificação deletada com sucesso!",
      });

      confirmacao.onClose();
      onClose();
      reload();
      reloadTarefas();
      resetForm();
    } catch (error: any) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: "Erro ao deletar notificação!",
      });
      confirmacao.onClose();
    } finally {
      setIsLoading(false);
    }
  }

  const podeSalvar =
    !!values.title.trim() && (values.isCurrent || !!values.date);

  const estiloFoco = {
    outline: "2px solid",
    outlineColor: vidro.azul,
    outlineOffset: "2px",
  };

  function rotulo(texto: string, htmlFor?: string) {
    return (
      <RotuloCampo htmlFor={htmlFor} mb={2}>
        {texto}
      </RotuloCampo>
    );
  }

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="xl" scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent mx={{ base: 4 }}>
          <ModalHeader>
            <Text fontSize={"2xl"} fontWeight={"bold"}>
              {!notificacao?.id ? "Adicionar notificação" : "Editar notificação"}
            </Text>
          </ModalHeader>
          <ModalCloseButton />

          <ModalBody>
            <Stack spacing={6}>
              <Box>
                {rotulo("Título", "notificacao-titulo")}
                <Input
                  id="notificacao-titulo"
                  h={"42px"}
                  placeholder="Ex.: Pagar o aluguel"
                  value={values.title}
                  onChange={handleChange("title")}
                  {...estiloCampo}
                />
              </Box>

              <Box>
                {rotulo("Descrição", "notificacao-descricao")}
                <Textarea
                  id="notificacao-descricao"
                  minH={"90px"}
                  placeholder="O que deve aparecer no aviso"
                  value={values.description}
                  onChange={handleChange("description")}
                  {...estiloCampo}
                />
              </Box>

              {/* Quando enviar */}
              <Box>
                {rotulo("Quando enviar")}

                {isTarefa ? (
                  <Box
                    p={3}
                    borderRadius={"12px"}
                    bg={vidro.rowBg}
                    border={"1px solid"}
                    borderColor={vidro.hairline}
                  >
                    <Text
                      as="span"
                      display={"inline-block"}
                      px={2}
                      py={"1px"}
                      borderRadius={"full"}
                      bg={"rgba(245, 166, 35, 0.14)"}
                      color={"accent.text"}
                      fontSize={"10px"}
                      fontWeight={"bold"}
                      letterSpacing={"0.08em"}
                      textTransform={"uppercase"}
                    >
                      Vinculada a uma tarefa
                    </Text>
                    <Text mt={2} fontSize={"sm"} color={vidro.textoSuave}>
                      A recorrência é controlada pela tarefa. Aqui você pode
                      ajustar o texto, a data e o canal.
                    </Text>
                  </Box>
                ) : (
                  <SeletorPilulas
                    ariaLabel={"Frequência"}
                    opcoes={[
                      { valor: "unica", label: "Uma vez" },
                      { valor: "mensal", label: "Todo mês" },
                    ]}
                    valor={values.isCurrent ? "mensal" : "unica"}
                    onChange={(opcao) =>
                      setFieldValue("isCurrent", opcao === "mensal")
                    }
                  />
                )}

                {values.isCurrent ? (
                  <Box mt={4}>
                    <Text fontSize={"sm"} color={vidro.textoSuave} mb={2}>
                      Dia do mês para envio
                    </Text>
                    <SimpleGrid
                      columns={7}
                      spacing={1.5}
                      maxW={"320px"}
                      role={"group"}
                      aria-label={"Dia do mês"}
                    >
                      {Array.from({ length: 31 }, (_, i) => String(i + 1)).map(
                        (dia) => {
                          const selecionado = values.recurrentDay === dia;

                          return (
                            <Box
                              key={dia}
                              as="button"
                              type="button"
                              aria-label={`Dia ${dia}`}
                              aria-pressed={selecionado}
                              onClick={() => setFieldValue("recurrentDay", dia)}
                              h={"36px"}
                              borderRadius={"full"}
                              bg={selecionado ? vidro.azul : "transparent"}
                              color={selecionado ? "white" : "text.primary"}
                              _dark={{
                                color: selecionado ? "#0B1220" : "text.primary",
                              }}
                              fontSize={"sm"}
                              fontWeight={selecionado ? "bold" : "medium"}
                              fontFamily={"var(--font-geist-mono)"}
                              sx={{ fontVariantNumeric: "tabular-nums" }}
                              transition={"background-color 0.15s ease"}
                              _hover={
                                selecionado ? undefined : { bg: vidro.chipBg }
                              }
                              _focusVisible={estiloFoco}
                            >
                              {dia}
                            </Box>
                          );
                        },
                      )}
                    </SimpleGrid>
                  </Box>
                ) : (
                  <Box mt={4} maxW={"240px"}>
                    <Text
                      as="label"
                      htmlFor="notificacao-data"
                      display={"block"}
                      fontSize={"sm"}
                      color={vidro.textoSuave}
                      mb={2}
                    >
                      Data do envio
                    </Text>
                    <Input
                      id="notificacao-data"
                      type="date"
                      h={"42px"}
                      value={values.date}
                      onChange={handleChange("date")}
                      fontFamily={"var(--font-geist-mono)"}
                      {...estiloCampo}
                    />
                  </Box>
                )}
              </Box>

              {/* Canal de envio */}
              <Box>
                {rotulo("Canal de envio")}
                <Grid
                  templateColumns={{ base: "1fr", sm: "repeat(3, 1fr)" }}
                  gap={2}
                  role={"group"}
                  aria-label={"Canal de envio"}
                >
                  {CANAIS.map((canal) => {
                    const selecionado = values.method === canal.valor;

                    return (
                      <Flex
                        key={canal.valor}
                        as="button"
                        type="button"
                        aria-pressed={selecionado}
                        disabled={!canal.disponivel}
                        onClick={() => setFieldValue("method", canal.valor)}
                        align={"center"}
                        gap={2.5}
                        p={3}
                        borderRadius={"12px"}
                        border={"1px solid"}
                        borderColor={selecionado ? vidro.azul : vidro.hairline}
                        boxShadow={
                          selecionado ? `inset 0 0 0 1px ${vidro.azul}` : undefined
                        }
                        bg={selecionado ? vidro.chipBg : vidro.rowBg}
                        opacity={canal.disponivel ? 1 : 0.55}
                        cursor={canal.disponivel ? "pointer" : "not-allowed"}
                        textAlign={"left"}
                        transition={"background-color 0.15s ease, border-color 0.15s ease"}
                        _hover={
                          canal.disponivel && !selecionado
                            ? { borderColor: vidro.borderHover, bg: vidro.rowBgHover }
                            : undefined
                        }
                        _focusVisible={estiloFoco}
                      >
                        <Flex
                          boxSize={"30px"}
                          flexShrink={0}
                          align={"center"}
                          justify={"center"}
                          borderRadius={"10px"}
                          bg={
                            canal.valor === "WHATSAPP"
                              ? vidro.entradaBg
                              : vidro.chipBg
                          }
                        >
                          <Icon
                            as={canal.icon}
                            boxSize={"15px"}
                            color={
                              canal.valor === "WHATSAPP"
                                ? vidro.entrada
                                : vidro.azul
                            }
                          />
                        </Flex>
                        <Box minW={0}>
                          <Text
                            fontSize={"sm"}
                            fontWeight={"semibold"}
                            color={"text.primary"}
                          >
                            {canal.label}
                          </Text>
                          {!canal.disponivel && (
                            <Text
                              fontSize={"10px"}
                              fontWeight={"bold"}
                              letterSpacing={"0.08em"}
                              textTransform={"uppercase"}
                              color={vidro.textoSuave}
                            >
                              Em breve
                            </Text>
                          )}
                        </Box>
                      </Flex>
                    );
                  })}
                </Grid>
              </Box>
            </Stack>
          </ModalBody>

          <ModalFooter gap={3} mt={4} justifyContent={"space-between"}>
            {notificacao?.id ? (
              <BotaoExcluir
                leftIcon={<Icon as={FaTrash} boxSize={"12px"} />}
                isDisabled={isLoading}
                onClick={confirmacao.onOpen}
              >
                Excluir
              </BotaoExcluir>
            ) : (
              <Box />
            )}

            <BotaoPilula
              h={"40px"}
              px={5}
              leftIcon={<Icon as={FaSave} boxSize={"13px"} />}
              isLoading={isLoading}
              isDisabled={!podeSalvar}
              onClick={() => handleSubmit()}
            >
              Salvar
            </BotaoPilula>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <DialogoExcluir
        titulo={"Excluir notificação"}
        isOpen={confirmacao.isOpen}
        onClose={confirmacao.onClose}
        onConfirm={() => handleDelete()}
        isLoading={isLoading}
      >
        Excluir a notificação <b>{notificacao?.title}</b>? Esta ação não pode
        ser desfeita.
      </DialogoExcluir>
    </>
  );
}
