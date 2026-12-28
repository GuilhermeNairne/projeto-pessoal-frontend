import { useState } from "react";
import { useFormik } from "formik";
import { SeletorCor } from "../seletor-cor";
import { FaSave, FaTrash } from "react-icons/fa";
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
  useToast,
} from "@chakra-ui/react";
import { DefaultInput } from "../default-input";
import { BotaoPilula, BotaoSegurar, RotuloCampo } from "../glass-ui";
import { useCategoies } from "@/hooks/useCategories";
import { CategoriesType } from "@/types/financial-types";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  reload: () => void;
  onDelete: (categoria: CategoriesType) => void;
  panel_id: number;
  categoria?: CategoriesType;
};

export function ModalCategoria({
  isOpen,
  onClose,
  reload,
  onDelete,
  panel_id,
  categoria,
}: Props) {
  const toast = useToast();
  const { createCategory, updateCategory } = useCategoies();
  const [isLoading, setIsLoading] = useState(false);
  const isEditing = !!categoria?.id;

  const { values, handleChange, setFieldValue, resetForm } = useFormik({
    initialValues: {
      name: categoria?.name ?? "",
      color: categoria?.color ?? "#830e0e",
    },
    enableReinitialize: true,
    onSubmit: () => {},
  });

  async function handleSave() {
    if (isLoading) return;

    if (!values.name.trim()) {
      toast({
        title: "Informe o nome da categoria",
        status: "error",
        position: "top",
        isClosable: true,
      });
      return;
    }

    try {
      setIsLoading(true);

      if (isEditing) {
        await updateCategory(categoria.id, {
          name: values.name.trim(),
          color: values.color,
        });
      } else {
        await createCategory({
          name: values.name.trim(),
          color: values.color,
          panel_id,
        });
      }

      toast({
        title: isEditing
          ? "Categoria alterada com sucesso!"
          : "Categoria cadastrada com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });

      onClose();
      reload();
      resetForm();
    } catch (error) {
      toast({
        title: isEditing
          ? "Erro ao editar categoria"
          : "Erro ao cadastrar categoria",
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent mx={{ base: 4 }}>
        <ModalHeader>
          <Text fontSize={"2xl"} fontWeight={"bold"}>
            {isEditing ? "Editar categoria" : "Adicionar categoria"}
          </Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Stack spacing={5}>
            <DefaultInput
              placeholder="Ex.: Mercado"
              position="cima"
              title="Nome"
              value={values.name}
              onChange={handleChange("name")}
            />

            <Stack spacing={2}>
              <RotuloCampo>Cor</RotuloCampo>
              <SeletorCor
                valor={values.color}
                nome={values.name}
                exemplo="Exemplo de movimento"
                onChange={(cor) => setFieldValue("color", cor)}
              />
            </Stack>
          </Stack>
        </ModalBody>
        <ModalFooter gap={3} mt={4} justifyContent={"space-between"}>
          {isEditing ? (
            <BotaoSegurar
              leftIcon={<Icon as={FaTrash} boxSize={"12px"} />}
              isLoading={isLoading}
              onConfirm={() => {
                onClose();
                onDelete(categoria);
              }}
            >
              Excluir
            </BotaoSegurar>
          ) : (
            <Box />
          )}

          <BotaoPilula
            h={"40px"}
            px={5}
            leftIcon={<Icon as={FaSave} boxSize={"13px"} />}
            isLoading={isLoading}
            onClick={handleSave}
          >
            Salvar
          </BotaoPilula>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
