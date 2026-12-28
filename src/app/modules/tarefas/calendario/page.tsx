"use client";

import { useQuery } from "react-query";
import { useMemo, useState } from "react";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { useRouter } from "next/navigation";
import { useTarefas } from "@/hooks/useTarefas";
import { ScrollBarcss } from "@/utils/scroll-bar-css";
import { useAuthContext } from "@/contexts/AuthContext";
import { Quadros } from "@/componnents/atividades/quadros";
import { FiltroMes } from "@/componnents/financial/filtro-mes";
import { PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { useGlassStyles } from "@/componnents/glass";
import { ANIMACAO_SURGIR, Esqueleto } from "@/componnents/esqueleto";

import {
  Box,
  Flex,
  HStack,
  SimpleGrid,
  Stack,
  Text,
  useColorModeValue,
  VisuallyHidden,
} from "@chakra-ui/react";

// Quantos chips-esqueleto cada dia mostra enquanto carrega: varia para não
// parecer uma parede uniforme
const PADRAO_ESQUELETO = [1, 2, 0, 1, 1, 0, 2, 1, 0, 2, 1];

export default function Calendario() {
  const router = useRouter();
  const vidro = useGlassStyles();
  const textoHoje = useColorModeValue("white", "#0B1220");
  // Dias do calendário: no escuro, vidro levemente azulado em vez de cinza
  const diaBg = useColorModeValue(
    vidro.rowBg,
    "linear-gradient(160deg, rgba(96, 140, 255, 0.08) 0%, rgba(96, 140, 255, 0.02) 100%)",
  );
  const diaBgHover = useColorModeValue(
    vidro.rowBgHover,
    "linear-gradient(160deg, rgba(96, 140, 255, 0.15) 0%, rgba(96, 140, 255, 0.05) 100%)",
  );
  const diaBorda = useColorModeValue(
    vidro.hairline,
    "rgba(143, 178, 255, 0.14)",
  );
  const diaBordaHover = useColorModeValue(
    vidro.borderHover,
    "rgba(143, 178, 255, 0.3)",
  );
  const diaReflexo = useColorModeValue(
    "none",
    "inset 0 1px 0 rgba(255, 255, 255, 0.06)",
  );
  const { user } = useAuthContext();
  const { listTarefas, listCardsTarefas } = useTarefas();
  const daysName = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const allDays = useMemo(() => {
    return getDaysInMonth(year, month);
  }, [month, year]);
  const paddedDays = [...Array(firstDayOfWeek).fill(null), ...allDays];
  const hoje = new Date();

  function getDaysInMonth(year: number, month: number) {
    const totalDays = new Date(year, month + 1, 0).getDate();

    return Array.from({ length: totalDays }, (_, i) => {
      return new Date(year, month, i + 1);
    });
  }

  function isHoje(day: Date) {
    return (
      day.getFullYear() === hoje.getFullYear() &&
      day.getMonth() === hoje.getMonth() &&
      day.getDate() === hoje.getDate()
    );
  }

  function navigateTarefas(day: number) {
    const date = new Date(year, month, day + 1);
    const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    router.push(`/modules/tarefas/tarefas-semanais/?date=${formatted}`);
  }

  function lightenColor(hex: string, opacity: number = 0.3) {
    return `${hex}${Math.round(opacity * 255)
      .toString(16)
      .padStart(2, "0")}`;
  }

  const { data: tarefas, isLoading: carregandoTarefas } = useQuery({
    queryKey: ["tarefas", month, year],
    queryFn: async () =>
      listTarefas({ user_id: user?.id ?? "", month: month + 1, year: year }),
  });

  const { data: cards, isLoading: carregandoCards } = useQuery({
    queryKey: ["cards", month, year],
    queryFn: async () =>
      listCardsTarefas({
        user_id: user?.id ?? "",
        month: month + 1,
        year: year,
      }),
  });

  return (
    <Flex
      w={"100%"}
      h={"100%"}
      p={{ base: "10px", lg: "20px" }}
      flexDir={{ base: "column", lg: "row" }}
      gap={{ base: 4, lg: 10 }}
      overflow="hidden"
    >
      <MenuMobile />
      <Menu />

      <Stack
        mt={5}
        px={{ base: 2, md: 5, lg: 10 }}
        pb={6}
        w={`full`}
        overflow={"auto"}
        css={ScrollBarcss}
      >
        <Quadros
          totalMes={cards?.data.totalMes ?? 0}
          totalMinutosConcluidos={cards?.data.totalMinutosConcluidos ?? 0}
          totalPendente={cards?.data.totalPendente ?? 0}
          isLoading={carregandoCards}
        />

        <PainelVidro
          mt={{ base: 5, lg: 8 }}
          p={{ base: "12px", md: "18px", lg: "28px" }}
        >
          <Flex
            justify={"space-between"}
            align={{ base: "flex-start", sm: "center" }}
            flexDir={{ base: "column", sm: "row" }}
            gap={3}
          >
            <RotuloSecao>Tarefas do mês</RotuloSecao>
            <FiltroMes
              mesAtual={month + 1}
              anoAtual={year}
              onChange={(mes, ano) => {
                setMonth(mes - 1);
                setYear(ano);
              }}
            />
          </Flex>

          {/* Dias da semana */}
          <SimpleGrid
            columns={7}
            spacing={{ base: 1, md: 2 }}
            mt={{ base: 4, lg: 6 }}
            pb={2}
            borderBottom={"1px solid"}
            borderColor={vidro.hairline}
          >
            {daysName.map((name) => (
              <Text
                key={name}
                textAlign={{ base: "center", md: "left" }}
                px={{ md: 2 }}
                fontSize={{ base: "2xs", md: "xs" }}
                fontWeight={"bold"}
                letterSpacing={{ base: "0.06em", md: "0.18em" }}
                color={vidro.textoSuave}
              >
                {name}
              </Text>
            ))}
          </SimpleGrid>

          {/* Dias do mês */}
          <VisuallyHidden role="status">
            {carregandoTarefas ? "Carregando tarefas" : ""}
          </VisuallyHidden>
          <SimpleGrid
            columns={7}
            spacing={{ base: 1, md: 2 }}
            mt={3}
            aria-busy={carregandoTarefas}
          >
            {paddedDays.map((day: Date | null, index) => {
              if (!day) {
                return <Box key={index} aria-hidden />;
              }

              const dayTarefas =
                tarefas?.data.filter((tarefa) => {
                  const tarefaDate = new Date(tarefa.data);
                  return (
                    tarefaDate.getUTCFullYear() === day.getFullYear() &&
                    tarefaDate.getUTCMonth() === day.getMonth() &&
                    tarefaDate.getUTCDate() === day.getDate()
                  );
                }) ?? [];

              const ehHoje = isHoje(day);
              const nomeDia = day.toLocaleDateString("pt-BR", {
                day: "numeric",
                month: "long",
              });
              const resumo = carregandoTarefas
                ? "carregando"
                : dayTarefas.length
                  ? `${dayTarefas.length} ${dayTarefas.length === 1 ? "tarefa" : "tarefas"}`
                  : "sem tarefas";

              // Onda diagonal: o brilho atrasa conforme a linha e a coluna
              const atraso = (Math.floor(index / 7) + (index % 7)) * 0.1;
              const qtdEsqueleto =
                PADRAO_ESQUELETO[day.getDate() % PADRAO_ESQUELETO.length];

              return (
                <Box
                  key={index}
                  as="button"
                  type="button"
                  aria-label={`Ver tarefas de ${nomeDia}, ${resumo}`}
                  aria-current={ehHoje ? "date" : undefined}
                  onClick={() => navigateTarefas(day.getDate())}
                  h={{ base: "60px", md: "110px", lg: "150px" }}
                  p={{ base: 1, md: 2 }}
                  display={"flex"}
                  flexDir={`column`}
                  alignItems={{ base: "center", md: "flex-start" }}
                  textAlign={"left"}
                  borderRadius={{ base: "8px", md: "12px" }}
                  bg={diaBg}
                  border={"1px solid"}
                  borderColor={ehHoje ? vidro.azul : diaBorda}
                  boxShadow={
                    ehHoje ? `inset 0 0 0 1px ${vidro.azul}` : diaReflexo
                  }
                  overflowY={{ base: "hidden", md: "auto" }}
                  css={ScrollBarcss}
                  transition={"background 0.15s ease, border-color 0.15s ease"}
                  _hover={{
                    bg: diaBgHover,
                    borderColor: ehHoje ? vidro.azul : diaBordaHover,
                  }}
                  _focusVisible={{
                    outline: "2px solid",
                    outlineColor: vidro.azul,
                    outlineOffset: "2px",
                  }}
                >
                  <Flex
                    boxSize={{ base: "22px", md: "26px" }}
                    flexShrink={0}
                    align={`center`}
                    justify={`center`}
                    borderRadius={"full"}
                    bg={ehHoje ? vidro.azul : undefined}
                  >
                    <Text
                      fontSize={{ base: "xs", md: "sm" }}
                      fontWeight={ehHoje ? "bold" : "medium"}
                      fontFamily={"var(--font-geist-mono)"}
                      color={ehHoje ? textoHoje : "text.primary"}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {day.getDate()}
                    </Text>
                  </Flex>

                  {carregandoTarefas ? (
                    <>
                      {/* Celular: pontinhos-esqueleto */}
                      <HStack
                        display={{ base: "flex", md: "none" }}
                        mt={1}
                        gap={1}
                        justifyContent="center"
                      >
                        {Array.from({ length: qtdEsqueleto }, (_, i) => (
                          <Esqueleto
                            key={i}
                            boxSize="7px"
                            borderRadius="full"
                            atraso={atraso}
                          />
                        ))}
                      </HStack>

                      {/* Desktop: chips-esqueleto */}
                      <Stack
                        display={{ base: "none", md: "flex" }}
                        gap={1.5}
                        mt={2}
                        w="full"
                      >
                        {Array.from({ length: qtdEsqueleto }, (_, i) => (
                          <Esqueleto
                            key={i}
                            w={i === 1 ? "75%" : "full"}
                            h={{ md: "42px", lg: "46px" }}
                            atraso={atraso}
                          />
                        ))}
                      </Stack>
                    </>
                  ) : (
                    <>
                      {/* Celular: pontinhos na cor da categoria */}
                      <HStack
                        display={{ base: "flex", md: "none" }}
                        mt={1}
                        gap={1}
                        flexWrap="wrap"
                        justifyContent="center"
                        sx={ANIMACAO_SURGIR}
                      >
                        {dayTarefas.map((tarefa, i) => (
                          <Box
                            key={i}
                            boxSize="7px"
                            borderRadius="full"
                            bg={tarefa.categoria.cor}
                          />
                        ))}
                      </HStack>

                      {/* Desktop: chips com a barra da categoria */}
                      <Stack
                        display={{ base: "none", md: "flex" }}
                        gap={1.5}
                        mt={2}
                        w="full"
                        sx={ANIMACAO_SURGIR}
                      >
                        {dayTarefas.map((tarefa, i) => (
                          <Box
                            key={i}
                            position={"relative"}
                            w={`full`}
                            pl={3}
                            pr={2}
                            py={1.5}
                            borderRadius={"8px"}
                            overflow={"hidden"}
                            bg={lightenColor(tarefa.categoria.cor, 0.14)}
                            _before={{
                              content: '""',
                              position: "absolute",
                              left: 0,
                              top: 0,
                              bottom: 0,
                              w: "3px",
                              bg: tarefa.categoria.cor,
                            }}
                          >
                            <Text
                              fontWeight={`semibold`}
                              fontSize={{ md: "xs", lg: "sm" }}
                              color={"text.primary"}
                              noOfLines={1}
                            >
                              {tarefa.nome}
                            </Text>
                            <Text
                              fontSize={"xs"}
                              color={vidro.textoSuave}
                              noOfLines={1}
                            >
                              {tarefa.categoria.nome}
                            </Text>
                          </Box>
                        ))}
                      </Stack>
                    </>
                  )}
                </Box>
              );
            })}
          </SimpleGrid>
        </PainelVidro>
      </Stack>
    </Flex>
  );
}
