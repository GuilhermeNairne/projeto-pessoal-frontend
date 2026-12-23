import { useFormik } from "formik";
import { FaSave } from "react-icons/fa";
import { usePanels } from "@/hooks/usePanels";
import { DefaultInput } from "../default-input";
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
  useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { useAuthContext } from "@/contexts/AuthContext";
import { maskCurrencyInput, parseCurrencyInput } from "@/utils/convert-to-real";
import { getApiErrorMessage } from "@/utils/get-api-error-message";
import { BotaoPilula } from "../glass-ui";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export function ModalNovoPainel({ isOpen, onClose }: Props) {
  const toast = useToast();
  const { user } = useAuthContext();
  const { createPanel } = usePanels();
  const [isLoading, setIsLoading] = useState(false);
  const { values, handleChange, setFieldValue, resetForm } = useFormik({
    initialValues: {
      name: "",
      inicial_value: "",
    },
    onSubmit: (values) => {},
  });

  async function handleClick() {
    try {
      setIsLoading(true);
      const params = {
        user_id: user?.id ?? "",
        name: values.name,
        initial_value: Number(parseCurrencyInput(values.inicial_value)),
      };

      await createPanel(params);
      onClose();
      resetForm();
      return toast({
        title: "Painel criado com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });
    } catch (error: any) {
      toast({
        title: getApiErrorMessage(error, "Erro ao criar painel!"),
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent mx={{ base: 4 }}>
        <ModalHeader>
          <Text fontSize={"2xl"} fontWeight={"bold"}>
            Novo painel
          </Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Stack spacing={5}>
            <DefaultInput
              placeholder="Ex.: Conta corrente"
              position="cima"
              title="Nome"
              value={values.name}
              onChange={handleChange("name")}
            />
            <DefaultInput
              placeholder="R$ 0,00"
              position="cima"
              title="Saldo inicial"
              mono
              value={values.inicial_value}
              onChange={(e) =>
                setFieldValue("inicial_value", maskCurrencyInput(e.target.value))
              }
            />
          </Stack>
        </ModalBody>

        <ModalFooter mt={4}>
          <BotaoPilula
            h={"40px"}
            px={5}
            leftIcon={<Icon as={FaSave} boxSize={"13px"} />}
            isLoading={isLoading}
            isDisabled={!values.name.trim()}
            onClick={handleClick}
          >
            Salvar
          </BotaoPilula>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
