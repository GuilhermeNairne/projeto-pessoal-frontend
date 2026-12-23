import {
  Box,
  Icon,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { DefaultInput } from "../default-input";
import { FaSave, FaTrash } from "react-icons/fa";
import { useState } from "react";
import { SeletorCor } from "../seletor-cor";
import { listCategoriesType, useTarefas } from "@/hooks/useTarefas";
import { useFormik } from "formik";
import { useAuthContext } from "@/contexts/AuthContext";
import {
  BotaoExcluir,
  BotaoPilula,
  DialogoExcluir,
  RotuloCampo,
} from "../glass-ui";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  categoria?: listCategoriesType;
  reload: () => void;
};

export function CategoriaModal({ isOpen, onClose, reload, categoria }: Props) {
  const toast = useToast();
  const confirmacao = useDisclosure();
  const { user } = useAuthContext();
  const [isLoading, setIsLoading] = useState(false);
  const { createCategoria, deleteCategoria, editCategoria } = useTarefas();

  const { values, handleChange, resetForm, handleSubmit, setFieldValue } =
    useFormik({
      initialValues: {
        user_id: user?.id ?? "",
        nome: categoria?.nome ?? "",
        cor: categoria?.cor ?? "#830e0e",
      },
      enableReinitialize: true,
      onSubmit: () => {
        categoria?.id ? handleEditCategoria() : handleCreateCategoria();
      },
    });

  async function handleEditCategoria() {
    try {
      setIsLoading(true);
      await editCategoria(categoria?.id ?? 0, values);

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Categoria alterada com sucesso!",
      });

      onClose();
      reload();
      resetForm();
    } catch (error: any) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: "Erro ao editar categoria!",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteCategoria() {
    try {
      setIsLoading(true);
      await deleteCategoria(categoria?.id ?? 0);

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Categoria deletada com sucesso!",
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
        title: "Erro ao deletar categoria!",
      });
      confirmacao.onClose();
    } finally {
      setIsLoading(false);
    }
  }
  async function handleCreateCategoria() {
    try {
      setIsLoading(true);
      await createCategoria(values);

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Categoria cadastrada com sucesso!",
      });

      onClose();
      reload();
      resetForm();
    } catch (error: any) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: "Erro ao cadastrar categoria!",
      });
    } finally {
      setIsLoading(false);
    }
  }


  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="xl" scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent mx={{ base: 4 }}>
          <ModalHeader>
            <Text fontSize={"2xl"} fontWeight={"bold"}>
              {!categoria?.id ? "Adicionar categoria" : "Editar categoria"}
            </Text>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={5}>
              <DefaultInput
                placeholder="Ex.: Estudos"
                position="cima"
                title="Nome"
                value={values.nome}
                onChange={handleChange("nome")}
              />

              <Stack spacing={2}>
                <RotuloCampo>Cor</RotuloCampo>
                <SeletorCor
                  valor={values.cor}
                  nome={values.nome}
                  onChange={(cor) => setFieldValue("cor", cor)}
                />
              </Stack>
            </Stack>
          </ModalBody>
          <ModalFooter gap={3} mt={4} justifyContent={"space-between"}>
            {categoria?.id ? (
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
        titulo={"Excluir categoria"}
        isOpen={confirmacao.isOpen}
        onClose={confirmacao.onClose}
        onConfirm={() => handleDeleteCategoria()}
        isLoading={isLoading}
      >
        Excluir a categoria <b>{categoria?.nome}</b>? Esta ação não pode ser
        desfeita.
      </DialogoExcluir>
    </>
  );
}
