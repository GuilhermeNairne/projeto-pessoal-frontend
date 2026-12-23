"use client";

import { useState } from "react";
import { useQuery } from "react-query";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { usePanels } from "@/hooks/usePanels";
import { PiWalletFill } from "react-icons/pi";
import { FiltroMes } from "@/componnents/financial/filtro-mes";
import { useAuthContext } from "@/contexts/AuthContext";
import { formatarValorBR } from "@/utils/convert-to-real";
import { GraficoGastosMes } from "@/componnents/financial/grafico-gastos-mes";
import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { GraficoJurosMensais } from "@/componnents/financial/grafico-juros-mensais";
import { GraficoSalarioDespesas } from "@/componnents/financial/grafico-salario-despesas";
import { GlassCard } from "@/componnents/financial/painel-contas";
import { PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { useGlassStyles } from "@/componnents/glass";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

export default function Graficos() {
  const { user } = useAuthContext();
  const { listPanels } = usePanels();
  const vidro = useGlassStyles();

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

  const separador = (
    <Box
      h={"1px"}
      bg={vidro.hairline}
      my={{ base: "28px", lg: "36px" }}
    />
  );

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
        mr={{ lg: "18px" }}
        overflow={"auto"}
        css={ScrollBarcss}
      >
        <RotuloSecao mt={"10px"}>Selecione o painel</RotuloSecao>

        <Grid
          mt={4}
          gap={{ base: 4, lg: 6 }}
          templateColumns={{
            base: "1fr",
            sm: "repeat(auto-fill, minmax(260px, 1fr))",
          }}
        >
          {panels?.data.map((panel) => (
            <GlassCard
              key={panel.id}
              label={panel.name}
              valor={formatarValorBR(panel.initial_value) ?? "0,00"}
              icon={PiWalletFill}
              selecionado={painelSelecionado?.id_panel === panel.id}
              onClick={() =>
                setPainelSelecionado({
                  id_panel: panel.id ?? 0,
                  panel: panel.name,
                })
              }
            />
          ))}
        </Grid>

        {painelSelecionado ? (
          <PainelVidro mt={{ base: "24px", lg: "40px" }} flexShrink={0}>
            <Flex
              justify={"space-between"}
              align={{ base: "flex-start", md: "center" }}
              flexDir={{ base: "column", md: "row" }}
              gap={4}
              mb={{ base: "24px", lg: "32px" }}
            >
              <Text
                fontSize={{ base: "2xl", lg: "3xl" }}
                fontWeight={"bold"}
                color={"text.primary"}
                noOfLines={1}
              >
                {painelSelecionado.panel}
              </Text>
              <FiltroMes
                mesAtual={mesAtual}
                anoAtual={anoAtual}
                onChange={(mes, ano) => {
                  setMesAtual(mes);
                  setAnoAtual(ano);
                }}
              />
            </Flex>

            <GraficoGastosMes
              painelSelecionado={painelSelecionado.id_panel}
              mesAtual={mesAtual}
              anoAtual={anoAtual}
              mostrarMovimentosCategoria
            />

            {separador}

            <GraficoSalarioDespesas
              painelSelecionado={painelSelecionado.id_panel}
              mesAtual={mesAtual}
              anoAtual={anoAtual}
            />

            {separador}

            <GraficoJurosMensais
              painelSelecionado={painelSelecionado.id_panel}
            />
          </PainelVidro>
        ) : (
          <Text mt={8} color={vidro.textoSuave}>
            Escolha um painel acima para ver os gráficos.
          </Text>
        )}
      </Flex>
    </Flex>
  );
}
