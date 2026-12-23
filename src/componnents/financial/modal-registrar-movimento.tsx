import { FaSave } from "react-icons/fa";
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
  Select,
  SimpleGrid,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useFormik } from "formik";
import {
  CategoriesType,
  MovementsType,
  PanelsType,
} from "@/types/financial-types";
import { useMovements } from "@/hooks/useMovements";
import { useState } from "react";
import { brToIso } from "@/utils/brToIso";
import {
  maskCurrencyInput,
  parseCurrencyInput,
} from "@/utils/convert-to-real";
import { useGlassStyles } from "../glass";
import {
  BotaoPilula,
  RotuloCampo,
  SeletorPilulas,
  useEstiloCampo,
} from "../glass-ui";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  refetch: () => void;
  movement?: MovementsType | null;
  painel?: string;
  painel_id?: string;
  categorys?: CategoriesType[];
  paineis?: PanelsType[];
};

function isoToInputDate(iso: string) {
  const date = new Date(iso);
  date.setMinutes(date.getMinutes() + date.getTimezoneOffset());

  return date.toISOString().split("T")[0];
}

export function ModalRegistrarMovimento({
  isOpen,
  onClose,
  painel,
  painel_id,
  categorys,
  paineis,
  refetch,
  movement,
}: Props) {
  const toast = useToast();
  const vidro = useGlassStyles();
  const estiloCampo = useEstiloCampo();
  const { createMovement, updateMovement } = useMovements();
  const [isLoading, setIsLoading] = useState(false);
  const [painelSelecionadoId, setPainelSelecionadoId] = useState("");
  const isEditing = !!movement;
  const selecionarPainel = !!paineis;

  const painelEscolhido = selecionarPainel
    ? paineis?.find((item) => String(item.id) === painelSelecionadoId)
    : undefined;

  const painelIdAtual = selecionarPainel
    ? painelSelecionadoId
    : (painel_id ?? "");
  const categoriasAtuais = selecionarPainel
    ? (painelEscolhido?.categories ?? [])
    : (categorys ?? []);

  const { values, handleChange, setFieldValue, resetForm } = useFormik({
    initialValues: {
      name: movement?.name ?? "",
      value: movement
        ? maskCurrencyInput(String(Math.round(movement.value * 100)))
        : "",
      category_id: movement?.category_id ?? 0,
      movement_type: movement?.movement_type ?? "",
      painel_id: Number(painelIdAtual),
      date: movement
        ? isoToInputDate(movement.date)
        : brToIso(new Date().toLocaleDateString("pt-BR")),
    },
    enableReinitialize: true,
    onSubmit: (values) => { },
  });

  async function handleClick() {
    if (selecionarPainel && !painelSelecionadoId) {
      toast({
        title: "Selecione um painel",
        status: "error",
        position: "top",
        isClosable: true,
      });
      return;
    }

    // O backend exige categoria do painel, Entrada/Saída e valor maior que zero
    const erroValidacao = !Number(values.category_id)
      ? "Selecione a categoria"
      : !values.movement_type
        ? "Selecione o tipo da movimentação"
        : parseCurrencyInput(String(values.value)) <= 0
          ? "Informe um valor maior que zero"
          : null;

    if (erroValidacao) {
      toast({
        title: erroValidacao,
        status: "error",
        position: "top",
        isClosable: true,
      });
      return;
    }

    try {
      setIsLoading(true);

      if (isEditing && movement?.id) {
        await updateMovement(
          movement.id,
          values as unknown as Partial<MovementsType>,
        );
      } else {
        await createMovement(values as unknown as MovementsType);
      }

      toast({
        title: isEditing
          ? "Movimentação atualizada com sucesso!"
          : "Movimentação registrada com sucesso!",
        status: "success",
        position: "top",
        isClosable: true,
      });

      onClose();
      refetch();
      resetForm();
      setPainelSelecionadoId("");
    } catch (error) {
      toast({
        title: isEditing
          ? "Erro ao atualizar movimentação"
          : "Erro ao registrar movimentação",
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  }

  function handleClose() {
    setPainelSelecionadoId("");
    onClose();
  }

  const painelNomeAtual = selecionarPainel
    ? (painelEscolhido?.name ?? "")
    : (painel ?? "");

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent mx={{ base: 4 }}>
        <ModalHeader pr={12}>
          <Text fontSize={"2xl"} fontWeight={"bold"}>
            {isEditing ? "Editar movimento" : "Registrar movimento"}
          </Text>
          {painelNomeAtual && (
            <Text fontSize={"sm"} fontWeight={"medium"} color={vidro.textoSuave}>
              {painelNomeAtual}
            </Text>
          )}
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <Stack spacing={5}>
            {selecionarPainel && (
              <Stack spacing={2}>
                <RotuloCampo htmlFor="movimento-painel">Painel</RotuloCampo>
                <Select
                  id="movimento-painel"
                  h={"42px"}
                  placeholder="Selecione o painel"
                  value={painelSelecionadoId}
                  onChange={(e) => setPainelSelecionadoId(e.target.value)}
                  {...estiloCampo}
                >
                  {paineis?.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
              </Stack>
            )}

            <DefaultInput
              title="Nome da movimentação"
              position="cima"
              placeholder="Ex.: Mercado"
              value={values.name}
              onChange={handleChange("name")}
            />

            <Stack spacing={2}>
              <RotuloCampo>Tipo da movimentação</RotuloCampo>
              <SeletorPilulas
                ariaLabel={"Tipo da movimentação"}
                opcoes={[
                  {
                    valor: "IN",
                    label: "Entrada",
                    cor: vidro.entrada,
                    corFundo: vidro.entradaBg,
                  },
                  {
                    valor: "OUT",
                    label: "Saída",
                    cor: vidro.saida,
                    corFundo: vidro.saidaBg,
                  },
                ]}
                valor={values.movement_type as "IN" | "OUT" | ""}
                onChange={(tipo) => setFieldValue("movement_type", tipo)}
              />
            </Stack>

            <Stack spacing={2}>
              <RotuloCampo htmlFor="movimento-categoria">Categoria</RotuloCampo>
              <Select
                id="movimento-categoria"
                h={"42px"}
                placeholder={
                  selecionarPainel && !painelSelecionadoId
                    ? "Escolha um painel primeiro"
                    : "Selecione a categoria"
                }
                isDisabled={selecionarPainel && !painelSelecionadoId}
                value={values.category_id || ""}
                onChange={handleChange("category_id")}
                {...estiloCampo}
              >
                {categoriasAtuais.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.name}
                  </option>
                ))}
              </Select>
            </Stack>

            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={5}>
              <DefaultInput
                title="Valor"
                placeholder="R$ 0,00"
                position="cima"
                mono
                value={String(values.value)}
                onChange={(e) =>
                  setFieldValue("value", maskCurrencyInput(e.target.value))
                }
              />

              <DefaultInput
                title="Data"
                placeholder="Informe a data da movimentação"
                position="cima"
                type="date"
                value={values.date}
                onChange={handleChange("date")}
              />
            </SimpleGrid>
          </Stack>
        </ModalBody>

        <ModalFooter mt={4}>
          <BotaoPilula
            h={"40px"}
            px={5}
            leftIcon={<Icon as={FaSave} boxSize={"13px"} />}
            isLoading={isLoading}
            onClick={handleClick}
          >
            Salvar
          </BotaoPilula>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
