import {
  Box,
  Flex,
  Icon,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { useFormik } from "formik";
import { isAxiosError } from "axios";
import { FaPaperPlane } from "react-icons/fa";
import { useTickets } from "@/hooks/useTickets";
import { TicketArea } from "@/types/ticket-types";
import { getApiErrorMessage } from "@/utils/get-api-error-message";
import { useGlassStyles } from "../glass";
import {
  BotaoPilula,
  RotuloCampo,
  SeletorPilulas,
  useEstiloCampo,
} from "../glass-ui";
import {
  AREA_LABELS,
  AREA_OPCOES,
  DESCRICAO_MIN,
  TEXTO_MAX,
  TITULO_MAX,
} from "./chamado-ui";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  reload: () => void;
};

export function NovoChamadoModal({ isOpen, onClose, reload }: Props) {
  const toast = useToast();
  const vidro = useGlassStyles();
  const estiloCampo = useEstiloCampo();
  const { createTicket } = useTickets();
  const [isLoading, setIsLoading] = useState(false);

  const { values, handleChange, resetForm, handleSubmit, setFieldValue } =
    useFormik({
      initialValues: {
        title: "",
        description: "",
        area: "GERAL" as TicketArea,
      },
      onSubmit: () => {
        handleCreate();
      },
    });

  async function handleCreate() {
    try {
      setIsLoading(true);
      await createTicket({
        title: values.title.trim(),
        description: values.description.trim(),
        area: values.area,
      });

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Chamado enviado! Obrigado pela sugestão.",
      });

      resetForm();
      onClose();
      reload();
    } catch (error) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title:
          isAxiosError(error) && error.response?.status === 429
            ? "Você abriu muitos chamados seguidos. Tente de novo mais tarde."
            : getApiErrorMessage(error, "Erro ao enviar chamado!"),
      });
    } finally {
      setIsLoading(false);
    }
  }

  const tamanhoDescricao = values.description.trim().length;
  const podeEnviar =
    values.title.trim().length >= 3 && tamanhoDescricao >= DESCRICAO_MIN;

  function contador(atual: number, max: number) {
    return (
      <Text
        fontSize={"xs"}
        color={vidro.textoSuave}
        fontFamily={"var(--font-geist-mono)"}
        sx={{ fontVariantNumeric: "tabular-nums" }}
      >
        {atual}/{max}
      </Text>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent mx={{ base: 4 }}>
        <ModalHeader>
          <Text fontSize={"2xl"} fontWeight={"bold"}>
            Novo chamado
          </Text>
          <Text fontSize={"sm"} fontWeight={"normal"} color={vidro.textoSuave}>
            Conte o que você gostaria que fosse melhorado no painel.
          </Text>
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <Stack spacing={6}>
            <Box>
              <Flex justify={"space-between"} align={"baseline"} mb={2}>
                <RotuloCampo htmlFor="chamado-titulo">Título</RotuloCampo>
                {contador(values.title.length, TITULO_MAX)}
              </Flex>
              <Input
                id="chamado-titulo"
                h={"42px"}
                maxLength={TITULO_MAX}
                placeholder="Ex.: Exportar as movimentações em planilha"
                value={values.title}
                onChange={handleChange("title")}
                {...estiloCampo}
              />
            </Box>

            <Box>
              <RotuloCampo mb={2}>Área do painel</RotuloCampo>
              <SeletorPilulas
                ariaLabel={"Área do painel"}
                maxW={"100%"}
                opcoes={AREA_OPCOES.map((area) => ({
                  valor: area,
                  label: AREA_LABELS[area],
                }))}
                valor={values.area}
                onChange={(area) => setFieldValue("area", area)}
              />
            </Box>

            <Box>
              <Flex justify={"space-between"} align={"baseline"} mb={2}>
                <RotuloCampo htmlFor="chamado-descricao">Descrição</RotuloCampo>
                {contador(values.description.length, TEXTO_MAX)}
              </Flex>
              <Textarea
                id="chamado-descricao"
                minH={"160px"}
                maxLength={TEXTO_MAX}
                placeholder="Descreva a melhoria: o que você quer fazer, como funciona hoje e como ficaria melhor"
                value={values.description}
                onChange={handleChange("description")}
                {...estiloCampo}
              />
              {tamanhoDescricao > 0 && tamanhoDescricao < DESCRICAO_MIN && (
                <Text mt={1.5} fontSize={"xs"} color={vidro.textoSuave}>
                  Escreva pelo menos {DESCRICAO_MIN} caracteres.
                </Text>
              )}
            </Box>
          </Stack>
        </ModalBody>

        <ModalFooter mt={4}>
          <BotaoPilula
            h={"40px"}
            px={5}
            leftIcon={<Icon as={FaPaperPlane} boxSize={"12px"} />}
            isLoading={isLoading}
            isDisabled={!podeEnviar}
            onClick={() => handleSubmit()}
          >
            Enviar chamado
          </BotaoPilula>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
