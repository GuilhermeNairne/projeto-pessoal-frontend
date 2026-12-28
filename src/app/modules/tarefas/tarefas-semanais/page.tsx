"use client";

import { ptBR } from "date-fns/locale";
import "react-day-picker/dist/style.css";
import { CiClock2 } from "react-icons/ci";
import "../../../../utils/mini-calendar.css";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { DayPicker } from "react-day-picker";
import { MdOutlinePlaylistAdd } from "react-icons/md";
import { ScrollBarcss } from "@/utils/scroll-bar-css";
import { useRouter, useSearchParams } from "next/navigation";
import { CardTarefa } from "@/componnents/atividades/card-tarefa";
import { BotaoPilula, PainelVidro } from "@/componnents/glass-ui";
import { useGlassStyles } from "@/componnents/glass";
import { ANIMACAO_SURGIR, Esqueleto } from "@/componnents/esqueleto";

import {
  Box,
  Flex,
  HStack,
  Icon,
  SimpleGrid,
  Stack,
  Text,
  useColorModeValue,
  useDisclosure,
  VisuallyHidden,
} from "@chakra-ui/react";
import { TarefaModal } from "@/componnents/atividades/tarefa-modal";
import { ListTarefasReturnType, useTarefas } from "@/hooks/useTarefas";
import { useQuery } from "react-query";
import { ConvertDataToBR } from "@/utils/convert-data-to-BR";
import { useState } from "react";
import { FaCheck } from "react-icons/fa";
import { useAuthContext } from "@/contexts/AuthContext";

// Quantos cards-esqueleto cada dia mostra enquanto carrega (de domingo a sábado)
const PADRAO_ESQUELETO = [2, 1, 3, 2, 1, 2, 3];

// Anel de progresso: quantas tarefas do dia já foram concluídas
function AnelProgresso({
  concluidas,
  total,
}: {
  concluidas: number;
  total: number;
}) {
  const vidro = useGlassStyles();
  const tamanho = 40;
  const traco = 3;
  const raio = (tamanho - traco) / 2;
  const circunferencia = 2 * Math.PI * raio;
  const progresso = total > 0 ? concluidas / total : 0;

  if (total > 0 && concluidas === total) {
    return (
      <Flex
        boxSize={`${tamanho}px`}
        flexShrink={0}
        align={"center"}
        justify={"center"}
        borderRadius={"full"}
        bg={vidro.entradaBg}
        aria-label={"Todas as tarefas concluídas"}
        role={"img"}
      >
        <Icon as={FaCheck} boxSize={4} color={vidro.entrada} />
      </Flex>
    );
  }

  return (
    <Box
      position={"relative"}
      boxSize={`${tamanho}px`}
      flexShrink={0}
      role={"img"}
      aria-label={`${concluidas} de ${total} tarefas concluídas`}
    >
      <svg
        width={tamanho}
        height={tamanho}
        style={{ transform: "rotate(-90deg)" }}
      >
        <circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={raio}
          fill="none"
          stroke={vidro.hairline}
          strokeWidth={traco}
        />
        <circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={raio}
          fill="none"
          stroke={vidro.azul}
          strokeWidth={traco}
          strokeLinecap="round"
          strokeDasharray={circunferencia}
          strokeDashoffset={circunferencia * (1 - progresso)}
        />
      </svg>
      <Text
        position={"absolute"}
        inset={0}
        display={"flex"}
        alignItems={"center"}
        justifyContent={"center"}
        fontSize={"10px"}
        fontWeight={"semibold"}
        fontFamily={"var(--font-geist-mono)"}
        color={vidro.textoSuave}
        aria-hidden
      >
        {concluidas}/{total}
      </Text>
    </Box>
  );
}

export default function TarefasSemanais() {
  const router = useRouter();
  const vidro = useGlassStyles();
  const textoHoje = useColorModeValue("white", "#0B1220");
  const { user } = useAuthContext();
  const searchParams = useSearchParams();
  const { listTarefaPorDia } = useTarefas();
  const dateParam = searchParams.get("date");
  const parsedDate = dateParam ? new Date(dateParam) : new Date();
  const { isOpen, onClose, onOpen } = useDisclosure();
  const [tarefaSelecionada, setTarefaSelecionada] =
    useState<ListTarefasReturnType | null>();
  const baseDate = dateParam ? new Date(dateParam) : new Date();
  const startOfWeek = new Date(baseDate);
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(baseDate.getDate() - baseDate.getDay());

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setHours(0, 0, 0, 0);
  endOfWeek.setDate(startOfWeek.getDate() + 6);

  const monthName = parsedDate.toLocaleString("pt-BR", { month: "long" });
  const hoje = new Date();

  const weekDays = Array.from({ length: 7 }).map((_, index) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + index);
    return d;
  });

  const {
    data: tarefas,
    refetch,
    isLoading,
    isIdle,
  } = useQuery({
    queryKey: ["tarefas-semana", startOfWeek, endOfWeek, user?.id],
    enabled: !!user?.id,
    queryFn: async () =>
      listTarefaPorDia(
        ConvertDataToBR(String(startOfWeek)),
        ConvertDataToBR(String(endOfWeek)),
        user?.id ?? "",
      ),
  });
  // Antes do usuário carregar a consulta fica "idle" (sem isLoading no v3)
  const carregando = !tarefas && (isLoading || isIdle);

  function getWeekOfMonth(date: Date) {
    if (!date || isNaN(date.getTime())) return 1;

    const dayOfMonth = date.getDate();

    return Math.ceil(dayOfMonth / 7);
  }

  function capitalize(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function isHoje(day: Date) {
    return (
      day.getFullYear() === hoje.getFullYear() &&
      day.getMonth() === hoje.getMonth() &&
      day.getDate() === hoje.getDate()
    );
  }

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

      <TarefaModal
        isOpen={isOpen}
        reload={() => refetch()}
        onClose={() => {
          (onClose(), setTarefaSelecionada(null));
        }}
        tarefa={tarefaSelecionada ?? ({} as ListTarefasReturnType)}
      />

      <Stack
        px={{ base: 2, md: 5, lg: 10 }}
        pb={6}
        w={`full`}
        overflow={"auto"}
        css={ScrollBarcss}
      >
        <Flex
          mr={3}
          justifyContent={`space-between`}
          alignItems={{ base: "flex-start", md: "center" }}
          flexDir={{ base: "column", md: "row" }}
          gap={4}
        >
          <Text
            color={"text.primary"}
            fontSize={{ base: "xl", lg: "3xl" }}
            fontWeight={`bold`}
            letterSpacing={"-0.01em"}
          >
            {`${getWeekOfMonth(parsedDate)}ª semana de ${monthName}`}
          </Text>

          <BotaoPilula
            leftIcon={<Icon as={MdOutlinePlaylistAdd} boxSize={5} />}
            onClick={() => onOpen()}
          >
            Adicionar tarefa
          </BotaoPilula>
        </Flex>

        <VisuallyHidden role="status">
          {carregando ? "Carregando tarefas da semana" : ""}
        </VisuallyHidden>
        <SimpleGrid
          columns={{ base: 1, sm: 2, md: 3, lg: 4 }}
          mt={{ base: 4, lg: 8 }}
          spacing={{ base: 4, md: 6, lg: 8 }}
          aria-busy={carregando}
        >
          <PainelVidro
            display={{ base: "none", lg: "flex" }}
            justifyContent={"center"}
            h={400}
            p={"18px"}
          >
            <DayPicker
              mode={undefined}
              showOutsideDays
              defaultMonth={startOfWeek}
              modifiers={{ semana: { from: startOfWeek, to: endOfWeek } }}
              modifiersClassNames={{ semana: "rdp-semana" }}
              onDayClick={() => router.push("/modules/tarefas/calendario")}
              formatters={{
                formatCaption: (date) => {
                  const text = date.toLocaleDateString("pt-BR", {
                    month: "long",
                    year: "numeric",
                  });
                  return capitalize(text);
                },
              }}
              locale={ptBR}
            />
          </PainelVidro>

          {weekDays.map((day, diaIndex) => {
            // O brilho atravessa os dias da esquerda para a direita
            const atrasoDia = diaIndex * 0.15;
            const tarefaDoDia = tarefas?.data[String(day.getUTCDate())];
            const totalTarefas = tarefaDoDia?.totalTarefas ?? 0;
            const totalConcluidas = tarefaDoDia?.totalConcluidas ?? 0;
            const ehHoje = isHoje(day);

            return (
              <PainelVidro
                key={day.toISOString()}
                p={"16px"}
                h={{ base: "auto", lg: 400 }}
                minH={{ base: 200, md: 300 }}
                display={`flex`}
                flexDir={`column`}
                borderColor={ehHoje ? vidro.azul : vidro.border}
                boxShadow={
                  ehHoje
                    ? `${vidro.shadow}, inset 0 0 0 1px ${vidro.azul}`
                    : vidro.shadow
                }
                aria-current={ehHoje ? "date" : undefined}
              >
                <Flex
                  justifyContent={`space-between`}
                  alignItems={`flex-start`}
                  gap={3}
                >
                  <Stack gap={1} minW={0}>
                    <HStack gap={2}>
                      <Text
                        fontSize={"xs"}
                        fontWeight={"bold"}
                        letterSpacing={"0.18em"}
                        textTransform={"uppercase"}
                        color={vidro.azul}
                        noOfLines={1}
                      >
                        {day.toLocaleDateString("pt-BR", { weekday: "long" })}
                      </Text>
                      {ehHoje && (
                        <Text
                          px={2}
                          py={"1px"}
                          borderRadius={"full"}
                          bg={vidro.azul}
                          color={textoHoje}
                          fontSize={"10px"}
                          fontWeight={"bold"}
                          letterSpacing={"0.08em"}
                          textTransform={"uppercase"}
                        >
                          Hoje
                        </Text>
                      )}
                    </HStack>

                    <Text
                      fontSize={"2xl"}
                      fontWeight={"semibold"}
                      color={"text.primary"}
                      fontFamily={"var(--font-geist-mono)"}
                      letterSpacing={"-0.01em"}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {day.toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "2-digit",
                      })}
                    </Text>

                    {carregando ? (
                      <Flex h={"18px"} align={"center"}>
                        <Esqueleto w={"150px"} h={"10px"} atraso={atrasoDia} />
                      </Flex>
                    ) : (
                      <HStack gap={1.5} color={vidro.textoSuave}>
                        <Icon as={CiClock2} sx={{ strokeWidth: 1 }} />
                        <Text fontSize={"xs"}>
                          <Text as="span" fontFamily={"var(--font-geist-mono)"}>
                            {tarefaDoDia?.tempoRestante ?? "0h0m"}
                          </Text>{" "}
                          restantes · {totalTarefas}{" "}
                          {totalTarefas === 1 ? "tarefa" : "tarefas"}
                        </Text>
                      </HStack>
                    )}
                  </Stack>

                  {carregando ? (
                    // Anel-esqueleto com o tamanho e a espessura do anel real
                    <Esqueleto
                      boxSize={"40px"}
                      flexShrink={0}
                      borderRadius={"full"}
                      atraso={atrasoDia}
                      sx={{
                        mask: "radial-gradient(circle closest-side, transparent 84%, #000 85%)",
                        WebkitMask:
                          "radial-gradient(circle closest-side, transparent 84%, #000 85%)",
                      }}
                    />
                  ) : (
                    totalTarefas > 0 && (
                      <AnelProgresso
                        concluidas={totalConcluidas}
                        total={totalTarefas}
                      />
                    )
                  )}
                </Flex>

                <Box
                  w={"full"}
                  h={"1px"}
                  bg={vidro.hairline}
                  mt={4}
                  flexShrink={0}
                />

                <Flex
                  flex={1}
                  minH={0}
                  overflowY={"auto"}
                  flexDir={`column`}
                  gap={2.5}
                  pt={3}
                  pr={1}
                  css={ScrollBarcss}
                  // Remonta ao terminar de carregar, para a entrada animar
                  key={carregando ? "carregando" : "pronto"}
                  sx={carregando ? undefined : ANIMACAO_SURGIR}
                >
                  {carregando ? (
                    Array.from(
                      { length: PADRAO_ESQUELETO[diaIndex] },
                      (_, i) => {
                        const atraso = atrasoDia + 0.12 * (i + 1);

                        return (
                          <Box
                            key={i}
                            aria-hidden
                            position={"relative"}
                            flexShrink={0}
                            p={3}
                            pl={4}
                            borderRadius={"12px"}
                            overflow={"hidden"}
                            bg={vidro.rowBg}
                            border={"1px solid"}
                            borderColor={vidro.hairline}
                            _before={{
                              content: '""',
                              position: "absolute",
                              left: 0,
                              top: 0,
                              bottom: 0,
                              w: "3px",
                              bg: vidro.hairline,
                            }}
                          >
                            <HStack justify={"space-between"} gap={3}>
                              <Esqueleto
                                w={i % 2 ? "55%" : "75%"}
                                h={"12px"}
                                atraso={atraso}
                              />
                              <Esqueleto
                                boxSize={"20px"}
                                borderRadius={"full"}
                                atraso={atraso}
                              />
                            </HStack>
                            <Esqueleto
                              mt={4}
                              w={"56px"}
                              h={"10px"}
                              atraso={atraso}
                            />
                          </Box>
                        );
                      },
                    )
                  ) : tarefaDoDia && tarefaDoDia.tarefas.length > 0 ? (
                    tarefaDoDia.tarefas.map((tarefa) => (
                      <CardTarefa
                        key={tarefa.id}
                        dadosTarefa={tarefa}
                        refetch={() => refetch()}
                        onClick={() => {
                          (setTarefaSelecionada(tarefa), onOpen());
                        }}
                      />
                    ))
                  ) : (
                    <Flex flex={1} align={"center"} justify={"center"} py={6}>
                      <Text fontSize={"sm"} color={vidro.textoSuave}>
                        Nenhuma tarefa
                      </Text>
                    </Flex>
                  )}
                </Flex>
              </PainelVidro>
            );
          })}
        </SimpleGrid>
      </Stack>
    </Flex>
  );
}
