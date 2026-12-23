import {
  Box,
  Button,
  Flex,
  Icon,
  Select,
  SimpleGrid,
  Stack,
} from "@chakra-ui/react";
import { DefaultInput } from "../default-input";
import { FaFilter } from "react-icons/fa";
import { useCategoies } from "@/hooks/useCategories";
import { useQuery } from "react-query";
import { useFormik } from "formik";
import { useGlassStyles } from "../glass";
import {
  BotaoPilula,
  PainelVidro,
  RotuloCampo,
  SeletorPilulas,
  useEstiloCampo,
} from "../glass-ui";

export type FiltrosMovementsType = {
  name?: string;
  order_date?: string;
  movement_type?: string;
  category_id?: string;
};

type Props = {
  open: boolean;
  id_panel?: string;
  filtrosValues: (values: FiltrosMovementsType) => void;
};

export function Filtros({ open, id_panel, filtrosValues }: Props) {
  const vidro = useGlassStyles();
  const estiloCampo = useEstiloCampo();
  const { listCategories } = useCategoies();

  const { data: categories } = useQuery({
    queryKey: ["categories", id_panel],
    queryFn: async () => listCategories(id_panel ?? ""),
  });

  const temCategorias = !!categories && categories.data.length > 0;

  const { values, handleChange, resetForm, handleSubmit, setFieldValue } =
    useFormik({
      initialValues: {
        name: "",
        order_date: "DESC",
        movement_type: "",
        category_id: "",
      },
      enableReinitialize: true,
      onSubmit: (values) => {
        filtrosValues(values);
      },
    });

  // Abre/recolhe animando a linha do grid de 0fr a 1fr, em CSS puro.
  // (O Collapse do Chakra v2 não anima com o framer-motion 12.)
  // Abrir um pouco mais devagar que fechar; sem animação se o sistema pedir.
  const curva = "cubic-bezier(0.4, 0, 0.2, 1)";

  return (
    <Box
      display={"grid"}
      gridTemplateRows={open ? "1fr" : "0fr"}
      opacity={open ? 1 : 0}
      visibility={open ? "visible" : "hidden"}
      aria-hidden={!open}
      sx={{
        transition: open
          ? `grid-template-rows 0.45s ${curva}, opacity 0.3s ease 0.1s, visibility 0s`
          : `grid-template-rows 0.35s ${curva}, opacity 0.2s ease, visibility 0s linear 0.35s`,
        "@media (prefers-reduced-motion: reduce)": { transition: "none" },
      }}
    >
      <Box minH={0} overflow={"hidden"}>
        <Box pt={5} pb={2}>
          <PainelVidro
            as="form"
            p={{ base: "16px", lg: "22px" }}
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
          >
            <SimpleGrid
              columns={{ base: 1, md: 2, xl: 4 }}
              spacing={{ base: 4, lg: 5 }}
              alignItems={"end"}
            >
              <Box>
                <DefaultInput
                  placeholder="Ex.: Mercado"
                  position="cima"
                  title="Nome do movimento"
                  value={values.name}
                  onChange={handleChange("name")}
                />
              </Box>

              <Stack spacing={2}>
                <RotuloCampo htmlFor="filtro-categoria">Categoria</RotuloCampo>
                <Select
                  id="filtro-categoria"
                  h={"42px"}
                  placeholder={
                    temCategorias ? "Todas as categorias" : "Nenhuma categoria"
                  }
                  isDisabled={!temCategorias}
                  value={values.category_id}
                  onChange={handleChange("category_id")}
                  {...estiloCampo}
                >
                  {categories?.data.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </Stack>

              <Stack spacing={2}>
                <RotuloCampo>Movimento</RotuloCampo>
                <SeletorPilulas
                  ariaLabel={"Tipo de movimento"}
                  maxW={"100%"}
                  opcoes={[
                    { valor: "TODOS", label: "Todos" },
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
                  valor={
                    (values.movement_type || "TODOS") as "TODOS" | "IN" | "OUT"
                  }
                  onChange={(tipo) =>
                    setFieldValue("movement_type", tipo === "TODOS" ? "" : tipo)
                  }
                />
              </Stack>

              <Stack spacing={2}>
                <RotuloCampo>Ordenar por data</RotuloCampo>
                <SeletorPilulas
                  ariaLabel={"Ordenar por data"}
                  maxW={"100%"}
                  opcoes={[
                    { valor: "DESC", label: "Mais recentes" },
                    { valor: "ASC", label: "Mais antigos" },
                  ]}
                  valor={values.order_date as "DESC" | "ASC"}
                  onChange={(ordem) => setFieldValue("order_date", ordem)}
                />
              </Stack>
            </SimpleGrid>

            <Flex
              mt={5}
              justifyContent={"flex-end"}
              alignItems={"center"}
              flexWrap={"wrap"}
              gap={4}
            >
              <Button
                variant={"link"}
                size={"sm"}
                color={vidro.azul}
                fontWeight={"semibold"}
                onClick={() => {
                  resetForm();
                  filtrosValues({});
                }}
              >
                Limpar filtros
              </Button>
              <BotaoPilula
                type="submit"
                h={"40px"}
                px={5}
                leftIcon={<Icon as={FaFilter} boxSize={"12px"} />}
              >
                Filtrar
              </BotaoPilula>
            </Flex>
          </PainelVidro>
        </Box>
      </Box>
    </Box>
  );
}
