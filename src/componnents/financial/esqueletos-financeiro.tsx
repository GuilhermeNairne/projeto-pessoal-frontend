"use client";

import { Box, Flex, HStack, Stack, VisuallyHidden } from "@chakra-ui/react";
import { Esqueleto } from "../esqueleto";
import { GLASS_BLUR, useGlassStyles } from "../glass";

// Mesmas colunas da tabela de movimentações do painel
const colunas = {
  nome: { base: "38%", lg: "24%" },
  categoria: "18%",
  valor: { base: "34%", lg: "15%" },
  data: "15%",
  tipo: { base: "10%", lg: "10%" },
};

// Larguras variadas para as linhas não parecerem copiadas
const LARGURAS_NOME = ["70%", "55%", "80%", "60%"];

/** Rosca e legenda do gráfico de gastos enquanto carregam. */
export function EsqueletoGrafico({
  pieSize,
  atrasoBase = 0,
}: {
  pieSize: number;
  atrasoBase?: number;
}) {
  return (
    <Box
      w={"100%"}
      display={"flex"}
      flexDir={{ base: "column", md: "row" }}
      alignItems={{ base: "center", md: "flex-start" }}
      role={"status"}
    >
      <VisuallyHidden>Carregando gráfico</VisuallyHidden>

      {/* Anel com o mesmo tamanho e espessura da rosca real */}
      <Box boxSize={`${pieSize}px`} p={"12px"} flexShrink={0}>
        <Esqueleto
          boxSize={"full"}
          borderRadius={"full"}
          atraso={atrasoBase}
          sx={{
            mask: "radial-gradient(circle closest-side, transparent 71%, #000 72%)",
            WebkitMask:
              "radial-gradient(circle closest-side, transparent 71%, #000 72%)",
          }}
        />
      </Box>

      <Stack
        mt={{ base: 5, md: "20px" }}
        ml={{ base: 0, md: 10 }}
        gap={1.5}
        w={{ base: "100%", md: "280px" }}
        maxW={{ base: `${pieSize}px`, md: "280px" }}
        flexShrink={0}
      >
        {[0, 1, 2, 3].map((i) => (
          <Esqueleto
            key={i}
            h={"44px"}
            borderRadius={"10px"}
            atraso={atrasoBase + 0.12 * (i + 1)}
          />
        ))}
      </Stack>
    </Box>
  );
}

/** Painel inteiro (título, movimentações e gráfico) enquanto carrega. */
export function EsqueletoPainel() {
  const vidro = useGlassStyles();
  const pieSizeTipico = 300;

  return (
    <Box
      aria-hidden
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
        <Esqueleto w={{ base: "140px", lg: "220px" }} h={"32px"} />
        <Esqueleto
          w={{ base: "38px", lg: "190px" }}
          h={"38px"}
          borderRadius={"full"}
        />
      </HStack>

      <Esqueleto mt={{ base: 6, lg: 8 }} w={"150px"} h={"14px"} />

      {/* Linhas do extrato: o brilho desce uma por uma */}
      <Stack mt={"20px"} gap={2}>
        {LARGURAS_NOME.map((largura, i) => {
          const atraso = 0.12 * (i + 1);

          return (
            <Flex
              key={i}
              h={"44px"}
              alignItems={"center"}
              px={{ base: "10px", lg: "15px" }}
              bg={vidro.rowBg}
              borderRadius={"10px"}
            >
              <Box w={colunas.nome} pr={3}>
                <Esqueleto w={largura} h={"12px"} atraso={atraso} />
              </Box>
              <Box
                w={colunas.categoria}
                pr={3}
                display={{ base: "none", lg: "block" }}
              >
                <Esqueleto w={"60%"} h={"10px"} atraso={atraso} />
              </Box>
              <Box w={colunas.valor} pr={3}>
                <Esqueleto w={"72px"} h={"12px"} atraso={atraso} />
              </Box>
              <Box
                w={colunas.data}
                pr={3}
                display={{ base: "none", lg: "block" }}
              >
                <Esqueleto w={"64px"} h={"10px"} atraso={atraso} />
              </Box>
              <Box w={colunas.tipo}>
                <Esqueleto
                  boxSize={"24px"}
                  borderRadius={"full"}
                  atraso={atraso}
                />
              </Box>
            </Flex>
          );
        })}
      </Stack>

      <Box
        h={"1px"}
        bg={vidro.hairline}
        mt={{ base: "28px", lg: "40px" }}
        mb={{ base: "20px", lg: "28px" }}
      />

      <Esqueleto w={"190px"} h={"14px"} mb={6} />
      <Box display={{ base: "none", md: "block" }}>
        <EsqueletoGrafico pieSize={pieSizeTipico} atrasoBase={0.6} />
      </Box>
      <Box display={{ base: "block", md: "none" }}>
        <EsqueletoGrafico pieSize={240} atrasoBase={0.6} />
      </Box>
    </Box>
  );
}
