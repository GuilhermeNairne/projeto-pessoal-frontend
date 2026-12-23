import { useFormik } from "formik";
import { FaSave, FaTrash } from "react-icons/fa";
import { DefaultInput } from "../default-input";
import { usePanels } from "@/hooks/usePanels";
import { EditPanelType } from "@/types/financial-types";
import {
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
import { useState } from "react";
import { maskCurrencyInput } from "@/utils/convert-to-real";
import { BotaoExcluir, BotaoPilula, DialogoExcluir } from "../glass-ui";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  refetch: () => void;
  panelValues: EditPanelType;
};

export function EditPanelModal({
  refetch,
  isOpen,
  onClose,
  panelValues,
}: Props) {
  const toast = useToast();
  const { editPanel, deletePanel } = usePanels();
  const [isLoading, setIsLoading] = useState(false);
  const {
    isOpen: isConfirmOpen,
    onOpen: onConfirmOpen,
    onClose: onConfirmClose,
  } = useDisclosure();
  const { values, handleChange, setFieldValue, resetForm } = useFormik({
    initialValues: {
      id: panelValues.id,
      panel: panelValues.panel,
      value: maskCurrencyInput(
        String(Math.round(Number(panelValues.value) * 100)),
        true,
      ),
    },
    enableReinitialize: true,
    onSubmit: (values) => { },
  });

  async function handleDelete() {
    try {
      setIsLoading(true);
      await deletePanel(panelValues.id);
      onConfirmClose();
      onClose();
      refetch();
      return toast({
        title: "Painel excluído com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "Erro ao excluir painel",
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleEdit() {
    try {
      setIsLoading(true);
      await editPanel(values);
      onClose();
      refetch();
      return toast({
        title: "Painel alterado com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "Erro ao alterar painel",
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  }


  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent mx={{ base: 4 }}>
        <ModalHeader>
          <Text fontSize={"2xl"} fontWeight={"bold"}>
            Editar painel
          </Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Stack spacing={5}>
            <DefaultInput
              placeholder="Informe o nome do painel"
              position="cima"
              title="Nome"
              value={values.panel}
              onChange={handleChange("panel")}
            />
            <DefaultInput
              placeholder="R$ 0,00"
              position="cima"
              title="Saldo"
              mono
              value={String(values.value)}
              onChange={(e) =>
                setFieldValue("value", maskCurrencyInput(e.target.value, true))
              }
            />
          </Stack>
        </ModalBody>
        <ModalFooter gap={3} mt={4} justifyContent={"space-between"}>
          <BotaoExcluir
            leftIcon={<Icon as={FaTrash} boxSize={"12px"} />}
            isDisabled={isLoading}
            onClick={onConfirmOpen}
          >
            Excluir
          </BotaoExcluir>
          <BotaoPilula
            h={"40px"}
            px={5}
            leftIcon={<Icon as={FaSave} boxSize={"13px"} />}
            isLoading={isLoading}
            isDisabled={!values.panel?.trim()}
            onClick={handleEdit}
          >
            Salvar
          </BotaoPilula>
        </ModalFooter>
      </ModalContent>

      <DialogoExcluir
        titulo={"Excluir painel"}
        isOpen={isConfirmOpen}
        onClose={onConfirmClose}
        onConfirm={handleDelete}
        isLoading={isLoading}
      >
        Deseja excluir o painel <b>{panelValues.panel}</b>? Todos os dados
        vinculados a ele também serão apagados e esta ação não pode ser
        desfeita.
      </DialogoExcluir>
    </Modal>
  );
}
