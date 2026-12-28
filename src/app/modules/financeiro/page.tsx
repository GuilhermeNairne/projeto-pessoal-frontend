"use client";

import { useState } from "react";
import { useQuery } from "react-query";
import { Menu } from "@/componnents/menu";
import { FaPencil } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import { usePanels } from "@/hooks/usePanels";
import { FaTags } from "react-icons/fa";
import { GrTransaction } from "react-icons/gr";
import { IoIosAddCircleOutline } from "react-icons/io";
import { useAuthContext } from "@/contexts/AuthContext";
import { PainelContas } from "@/componnents/financial/painel-contas";
import { EditPanelModal } from "@/componnents/financial/modal-edit-panel";
import { ModalNovoPainel } from "@/componnents/financial/modal-novo-painel";
import { ComponenteMovimentos } from "@/componnents/financial/componente-movimentos";
import { ModalRegistrarMovimento } from "@/componnents/financial/modal-registrar-movimento";
import {
  CategoriesType,
  EditPanelType,
  ModalType,
} from "@/types/financial-types";

import {
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  IconButton,
  Link,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { GLASS_BLUR, useGlassStyles } from "@/componnents/glass";
import { ScrollBarcss } from "@/utils/scroll-bar-css";
import { MenuMobile } from "@/componnents/menu-mobile";
import { GraficoGastosMes } from "@/componnents/financial/grafico-gastos-mes";
import { EsqueletoPainel } from "@/componnents/financial/esqueletos-financeiro";

export default function Financeiro() {
  const router = useRouter();
  const { user } = useAuthContext();
  const { listPanels } = usePanels();
  const isMobile = useBreakpointValue({ base: true, lg: false });
  const vidro = useGlassStyles();
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editPanelValues, setEditPanelValues] = useState<EditPanelType>();
  const [openTransactionModal, setOpenTransactionModal] = useState<{
    open: boolean;
    idPainel: string;
    name: string;
    categories: CategoriesType[];
  }>({ open: false, idPainel: "", name: "", categories: [] });

  const {
    data: panels,
    refetch: refetchPanel,
    isLoading,
  } = useQuery({
    queryKey: ["panels", user?.id],
    queryFn: async () => listPanels(user?.id ?? ""),
  });

  function handleEditPanel({ id, panel, value }: EditPanelType) {
    setEditPanelValues({ panel, value, id });
    setActiveModal("editPanel");
  }

  return (
    <Flex
      w={"100%"}
      h={"100%"}
      p={{ base: "20px", lg: "20px" }}
      flexDir={{ base: "column", lg: "row" }}
      gap={{ base: 4, lg: 10 }}
      overflow="hidden"
    >
      <MenuMobile />
      <Menu />

      <ModalNovoPainel
        isOpen={activeModal === "newPanel"}
        onClose={() => {
          (setActiveModal(null), refetchPanel());
        }}
      />

      <EditPanelModal
        isOpen={activeModal === "editPanel"}
        onClose={() => setActiveModal(null)}
        refetch={() => refetchPanel()}
        panelValues={{
          id: editPanelValues?.id ?? 0,
          panel: editPanelValues?.panel ?? "",
          value: editPanelValues?.value ?? "",
        }}
      />

      <ModalRegistrarMovimento
        isOpen={openTransactionModal.open === true}
        refetch={() => refetchPanel()}
        onClose={() =>
          setOpenTransactionModal({
            open: false,
            idPainel: "",
            name: "",
            categories: [],
          })
        }
        painel={openTransactionModal.name}
        painel_id={openTransactionModal.idPainel}
        categorys={openTransactionModal.categories}
      />

      <Flex
        flexDir={"column"}
        w={"full"}
        mr={"18px"}
        overflow={"auto"}
        css={ScrollBarcss}
      >
        <HStack justifyContent={"flex-end"} mt={"10px"} mr={"10px"}>
          <Link
            display={"flex"}
            flexDir={"row"}
            alignItems={"center"}
            gap={2}
            onClick={() => setActiveModal("newPanel")}
          >
            <Text fontSize={"lg"}>Novo painel</Text>
            <Icon as={IoIosAddCircleOutline} boxSize={"8"} />
          </Link>
        </HStack>

        <PainelContas paineis={panels?.data ?? []} isLoading={isLoading} />

        {isLoading && <EsqueletoPainel />}

        {panels?.data.map((panel, index) => (
          <Box
            key={index}
            display={"flex"}
            flexDir={"column"}
            bg={vidro.bg}
            border={"1px solid"}
            borderColor={vidro.border}
            boxShadow={vidro.shadow}
            backdropFilter={GLASS_BLUR}
            sx={{ WebkitBackdropFilter: GLASS_BLUR }}
            mt={"50px"}
            p={{ base: "18px", lg: "28px" }}
            borderRadius={"20px"}
          >
            <HStack justifyContent={"space-between"} gap={3}>
              <HStack gap={3} minW={0}>
                <Text
                  fontSize={{ base: "2xl", lg: "3xl" }}
                  fontWeight={"bold"}
                  color={"text.primary"}
                  noOfLines={1}
                >
                  {panel.name}
                </Text>
                <IconButton
                  aria-label={`Editar ${panel.name}`}
                  icon={<Icon as={FaPencil} boxSize={"13px"} />}
                  size={"sm"}
                  minW={"32px"}
                  h={"32px"}
                  borderRadius={"10px"}
                  bg={vidro.chipBg}
                  color={vidro.azul}
                  _hover={{ bg: vidro.chipBgHover }}
                  _active={{ bg: vidro.chipBgHover }}
                  onClick={() =>
                    handleEditPanel({
                      panel: panel.name,
                      value: String(panel.initial_value),
                      id: panel.id ?? 0,
                    })
                  }
                />
              </HStack>
              <Button
                aria-label={"Registrar movimento"}
                onClick={() =>
                  setOpenTransactionModal({
                    open: true,
                    idPainel: String(panel.id) ?? "",
                    name: panel.name,
                    categories: panel.categories ?? [],
                  })
                }
                flexShrink={0}
                h={"38px"}
                minW={"38px"}
                px={{ base: 0, lg: 4 }}
                gap={2}
                borderRadius={"full"}
                border={"1px solid"}
                borderColor={vidro.border}
                bg={vidro.chipBg}
                color={vidro.azul}
                fontSize={"sm"}
                fontWeight={"semibold"}
                _hover={{ bg: vidro.chipBgHover, borderColor: vidro.borderHover }}
                _active={{ bg: vidro.chipBgHover }}
              >
                <Icon as={GrTransaction} boxSize={4} />
                {isMobile ? null : <Text as="span">Registrar movimento</Text>}
              </Button>
            </HStack>

            <ComponenteMovimentos
              panel={panel}
              refetch={() => refetchPanel()}
              navigate={() =>
                router.push(
                  `/modules/financeiro/movimentacoes?id_panel=${panel.id}`,
                )
              }
            />

            <Box
              h={"1px"}
              bg={vidro.hairline}
              mt={{ base: "28px", lg: "40px" }}
              mb={{ base: "20px", lg: "28px" }}
            />

            <Flex
              w={"100%"}
              flexDir={{ base: "column", lg: "row" }}
              gap={{ base: 6, lg: 5 }}
              justifyContent={"space-between"}
              alignItems={"flex-start"}
            >
              <GraficoGastosMes painelSelecionado={panel.id ?? 0} />

              <Button
                variant={"link"}
                order={{ base: -1, lg: 0 }}
                alignSelf={"flex-start"}
                color={vidro.azul}
                fontWeight={"semibold"}
                fontSize={{ base: "sm", lg: "md" }}
                rightIcon={<Icon as={FaTags} boxSize={4} />}
                onClick={() =>
                  router.push(
                    `/modules/financeiro/categorias?id_panel=${panel.id}`,
                  )
                }
              >
                Gerenciar categorias
              </Button>
            </Flex>
          </Box>
        ))}
      </Flex>
    </Flex>
  );
}
