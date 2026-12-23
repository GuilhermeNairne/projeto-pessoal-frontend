import {
  Box,
  Checkbox,
  Flex,
  Icon,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  SimpleGrid,
  Stack,
  Text,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { FaSave, FaTrash } from "react-icons/fa";
import { DefaultInput } from "../default-input";
import { DefatultTextarea } from "../financial/default-textarea";
import { useFormik } from "formik";
import { brToIso } from "@/utils/brToIso";
import { ListTarefasReturnType, useTarefas } from "@/hooks/useTarefas";
import { useQuery } from "react-query";
import { useAuthContext } from "@/contexts/AuthContext";
import { useState } from "react";
import { useGlassStyles } from "../glass";
import {
  BotaoExcluir,
  BotaoPilula,
  DialogoExcluir,
  RotuloCampo,
  useEstiloCampo,
} from "../glass-ui";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  tarefa?: ListTarefasReturnType;
  reload: () => void;
};

function getErrorMessage(error: any, fallback: string) {
  const message = error?.response?.data?.message;

  if (Array.isArray(message)) return message.join("\n");
  if (typeof message === "string" && error?.response?.status === 400) {
    return message;
  }

  return fallback;
}

export function TarefaModal({ isOpen, onClose, tarefa, reload }: Props) {
  const toast = useToast();
  const vidro = useGlassStyles();
  const estiloCampo = useEstiloCampo();
  const confirmacao = useDisclosure();
  const hoje = brToIso(new Date().toLocaleDateString("pt-BR"));
  const { user } = useAuthContext();
  const tempoMinutos = tarefa?.tempo ?? 0;
  const horas = Math.floor(Number(tempoMinutos) / 60);
  const minutos = Number(tempoMinutos) % 60;
  const [isLoading, setIsLoading] = useState(false);
  const { listCategorias, createTarefa, editTarefa, deleteTarefa } =
    useTarefas();

  const { data: categorias } = useQuery({
    queryKey: [`categorias`, user?.id],
    queryFn: async () => listCategorias(user?.id ?? ""),
  });

  const { values, handleChange, resetForm, handleSubmit, setFieldValue } =
    useFormik({
      initialValues: {
        nome: tarefa?.nome ?? "",
        tempo: tarefa?.tempo
          ? `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}`
          : "",
        descricao: tarefa?.descricao ?? "",
        categoriaId: Number(tarefa?.categoriaId) ?? 0,
        data: tarefa?.data
          ? tarefa.data.split("T")[0]
          : brToIso(new Date().toLocaleDateString("pt-BR")),
        userId: user?.id ?? "",
        enviarAviso: !!tarefa?.notificacao,
        dataAviso: tarefa?.notificacao?.date.slice(0, 10) ?? "",
      },
      enableReinitialize: true,
      onSubmit: () => {
        if (!validateAviso()) return;

        tarefa?.id ? handleEditTarefa() : handleCreateTarefa();
      },
    });

  // Aviso existente com a data intacta: nada a validar nem a enviar no PATCH
  const avisoInalterado =
    values.enviarAviso &&
    !!tarefa?.notificacao &&
    values.dataAviso === tarefa.notificacao.date.slice(0, 10);

  function validateAviso() {
    if (!values.enviarAviso || avisoInalterado) return true;

    const title = !values.dataAviso
      ? "Informe a data do aviso!"
      : values.dataAviso < hoje
        ? "A data do aviso deve ser hoje ou posterior!"
        : "";

    if (title) {
      toast({ position: "top", isClosable: true, status: "error", title });
    }

    return !title;
  }

  async function handleEditTarefa() {
    try {
      setIsLoading(true);
      const { enviarAviso, dataAviso, ...campos } = values;

      await editTarefa(
        tarefa?.id ?? 0,
        avisoInalterado ? campos : { ...campos, enviarAviso, dataAviso },
      );

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Tarefa alterada com sucesso!",
      });

      onClose();
      reload();
      resetForm();
    } catch (error: any) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: getErrorMessage(error, "Erro ao editar tarefa!"),
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteTarafe() {
    try {
      setIsLoading(true);
      await deleteTarefa(tarefa?.id ?? 0);

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Tarefa deletada com sucesso!",
      });

      confirmacao.onClose();

      onClose();
      reload();
      resetForm();
    } catch (error: any) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: "Erro ao deletar tarefa!",
      });
      confirmacao.onClose();
    } finally {
      setIsLoading(false);
    }
  }
  async function handleCreateTarefa() {
    try {
      setIsLoading(true);
      await createTarefa(values);

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Tarefa cadastrada com sucesso!",
      });

      onClose();
      reload();
      resetForm();
    } catch (error: any) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: getErrorMessage(error, "Erro ao cadastrar tarefa!"),
      });
    } finally {
      setIsLoading(false);
    }
  }

  const temCategorias = !!categorias && categorias.data.length > 0;

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="xl" scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent mx={{ base: 4 }}>
          <ModalHeader>
            <Text fontSize={"2xl"} fontWeight={"bold"}>
              {!tarefa?.id ? "Adicionar tarefa" : "Editar tarefa"}
            </Text>
          </ModalHeader>
          <ModalCloseButton />

          <ModalBody>
            <Stack spacing={5}>
              <DefaultInput
                placeholder="Ex.: Estudar inglês"
                position="cima"
                title="Tarefa"
                value={values.nome}
                onChange={handleChange("nome")}
              />

              <DefatultTextarea
                placeholder="Detalhes da tarefa"
                position="cima"
                title="Descrição"
                value={values.descricao}
                onChange={handleChange("descricao")}
              />

              <Stack spacing={2}>
                <RotuloCampo htmlFor="tarefa-categoria">Categoria</RotuloCampo>
                <Select
                  id="tarefa-categoria"
                  h={"42px"}
                  placeholder={
                    temCategorias
                      ? "Selecione a categoria"
                      : "Nenhuma categoria. Crie uma em Categorias"
                  }
                  isDisabled={!temCategorias}
                  value={values.categoriaId}
                  onChange={handleChange("categoriaId")}
                  {...estiloCampo}
                >
                  {categorias?.data.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.nome}
                    </option>
                  ))}
                </Select>
              </Stack>

              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={5}>
                <DefaultInput
                  placeholder="Informe a duração da tarefa"
                  position="cima"
                  title="Duração (hh:mm)"
                  type={"time"}
                  value={values.tempo}
                  onChange={handleChange("tempo")}
                />

                <DefaultInput
                  title="Data"
                  placeholder="Informe a data da tarefa"
                  position="cima"
                  type="date"
                  value={values.data}
                  onChange={handleChange("data")}
                />
              </SimpleGrid>

              {/* Aviso por notificação */}
              <Box
                p={4}
                borderRadius={"12px"}
                bg={vidro.rowBg}
                border={"1px solid"}
                borderColor={vidro.hairline}
              >
                <Checkbox
                  isChecked={values.enviarAviso}
                  onChange={(e) => setFieldValue("enviarAviso", e.target.checked)}
                  colorScheme="blue"
                  alignItems={"flex-start"}
                >
                  <Text fontSize={"sm"} fontWeight={"semibold"} color={"text.primary"}>
                    Enviar aviso
                  </Text>
                  <Text fontSize={"sm"} color={vidro.textoSuave}>
                    Cria uma notificação para lembrar desta tarefa na data
                    escolhida.
                  </Text>
                </Checkbox>

                {values.enviarAviso && (
                  <Box mt={4} maxW={{ base: "100%", sm: "50%" }} pr={{ sm: 2.5 }}>
                    <DefaultInput
                      title="Data do aviso"
                      placeholder="Informe a data do aviso"
                      position="cima"
                      type="date"
                      min={hoje}
                      value={values.dataAviso}
                      onChange={handleChange("dataAviso")}
                    />
                    {tarefa?.notificacao && !tarefa.notificacao.isCurrent && (
                      <Flex mt={2} gap={2} align={"center"} flexWrap={"wrap"}>
                        <Text
                          px={2}
                          py={"1px"}
                          borderRadius={"full"}
                          bg={vidro.chipBg}
                          color={vidro.azul}
                          fontSize={"10px"}
                          fontWeight={"bold"}
                          letterSpacing={"0.08em"}
                          textTransform={"uppercase"}
                        >
                          Aviso enviado
                        </Text>
                        <Text fontSize={"sm"} color={vidro.textoSuave}>
                          Alterar a data reativa o aviso.
                        </Text>
                      </Flex>
                    )}
                  </Box>
                )}
              </Box>
            </Stack>
          </ModalBody>

          <ModalFooter gap={3} mt={4} justifyContent={"space-between"}>
            {tarefa?.id ? (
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
              onClick={() => handleSubmit()}
            >
              Salvar
            </BotaoPilula>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <DialogoExcluir
        titulo={"Excluir tarefa"}
        isOpen={confirmacao.isOpen}
        onClose={confirmacao.onClose}
        onConfirm={() => handleDeleteTarafe()}
        isLoading={isLoading}
      >
        Excluir a tarefa <b>{tarefa?.nome}</b>? Esta ação não pode ser
        desfeita.
      </DialogoExcluir>
    </>
  );
}
