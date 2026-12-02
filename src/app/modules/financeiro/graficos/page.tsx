"use client";

import { useState } from "react";
import { useQuery } from "react-query";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { usePanels } from "@/hooks/usePanels";
import { PiPiggyBankFill } from "react-icons/pi";
import { FiltroMes } from "@/componnents/financial/filtro-mes";
import { useAuthContext } from "@/contexts/AuthContext";
import { formatarValorBR } from "@/utils/convert-to-real";
import { GraficoGastosMes } from "@/componnents/financial/grafico-gastos-mes";
import { Box, Flex, HStack, Icon, Text } from "@chakra-ui/react";
import { GraficoJurosMensais } from "@/componnents/financial/grafico-juros-mensais";
import { GraficoSalarioDespesas } from "@/componnents/financial/grafico-salario-despesas";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

export default function Graficos() {
  const { user } = useAuthContext();
  const { listPanels } = usePanels();

  const [painelSelecionado, setPainelSelecionado] = useState<{
    id_panel: number;
    panel: string;
  } | null>(null);
  const [anoAtual, setAnoAtual] = useState(new Date().getFullYear());
  const [mesAtual, setMesAtual] = useState(new Date().getMonth() + 1);

  const { data: panels } = useQuery({
    queryKey: ["panels", user?.id],
    queryFn: async () => listPanels(user?.id ?? ""),
  });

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

      <Flex
        flexDir={"column"}
        w={"full"}
        mr={"18px"}
        overflow={"auto"}
        css={ScrollBarcss}
      >
        <Text
          fontSize={{ base: "lg", md: "xl", lg: "2xl" }}
          fontWeight={"bold"}
          color={"text.primary"}
        >
          Selecione o painel
        </Text>
        <Flex
          mt={{ base: "10px", lg: "20px" }}
          gap={{ base: 3, lg: 10 }}
          flexWrap="wrap"
        >
          {panels?.data.map((panel) => (
            <Box
              key={panel.id}
              display="flex"
              flexDir="column"
              bg="surface.card"
              cursor="pointer"
              onClick={() =>
                setPainelSelecionado({
                  id_panel: panel.id ?? 0,
                  panel: panel.name,
                })
              }
              p={{ base: "10px", lg: "15px" }}
              borderWidth={2}
              borderColor={
                painelSelecionado?.panel === panel.name
                  ? "accent.text"
                  : "border.default"
              }
              borderRadius="8px"
              w={{
                base: "100%",
                sm: "calc(50% - 6px)",
                md: "250px",
                lg: "300px",
              }}
              h={{ base: "auto", lg: "130px" }}
              minH="100px"
              boxShadow="lg"
            >
              <HStack gap={{ base: 2, lg: 3 }}>
                <Icon
                  as={PiPiggyBankFill}
                  boxSize={{ base: "6", lg: "8" }}
                  color={
                    painelSelecionado?.panel === panel.name
                      ? "accent.text"
                      : "text.muted"
                  }
                />
                <Text
                  fontWeight="bold"
                  fontSize={{ base: "lg", lg: "2xl" }}
                  color={
                    painelSelecionado?.panel === panel.name
                      ? "accent.text"
                      : "text.muted"
                  }
                >
                  {panel.name}
                </Text>
              </HStack>

              <Text
                mt={{ base: "10px", lg: "20px" }}
                fontSize={{ base: "lg", lg: "2xl" }}
                color={
                  painelSelecionado?.panel === panel.name
                    ? "accent.text"
                    : "text.muted"
                }
              >
                R$ {formatarValorBR(panel.initial_value)}
              </Text>
            </Box>
          ))}
        </Flex>

        {painelSelecionado && (
          <Flex
            w={{ base: "100%", lg: "98%" }}
            h={{ base: "auto", lg: "650px" }}
            minH={{ base: "400px", md: "500px" }}
            bg={"surface.card"}
            mt={{ base: "20px", lg: "40px" }}
            p={{ base: "10px", md: "15px", lg: "20px" }}
            overflow={"auto"}
            css={ScrollBarcss}
            flexDir={"column"}
            borderRadius={10}
          >
            <FiltroMes
              mb={10}
              mesAtual={mesAtual}
              anoAtual={anoAtual}
              onChange={(mes, ano) => {
                setMesAtual(mes);
                setAnoAtual(ano);
              }}
            />

            <GraficoGastosMes
              painelSelecionado={painelSelecionado.id_panel}
              mesAtual={mesAtual}
              anoAtual={anoAtual}
              mostrarMovimentosCategoria
            />

            <GraficoSalarioDespesas
              painelSelecionado={painelSelecionado.id_panel}
              mesAtual={mesAtual}
              anoAtual={anoAtual}
            />

            <GraficoJurosMensais
              painelSelecionado={painelSelecionado.id_panel}
            />
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}
