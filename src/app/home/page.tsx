"use client";

import { useState } from "react";
import { useQuery } from "react-query";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { GrTransaction } from "react-icons/gr";
import { FaChevronRight } from "react-icons/fa";
import { IoIosAddCircleOutline } from "react-icons/io";
import { MdPowerSettingsNew } from "react-icons/md";
import { Menu } from "@/componnents/menu";
import { MenuMobile } from "@/componnents/menu-mobile";
import { TarefaModal } from "@/componnents/atividades/tarefa-modal";
import { ModalRegistrarMovimento } from "@/componnents/financial/modal-registrar-movimento";
import { useAuthContext } from "@/contexts/AuthContext";
import { usePanels } from "@/hooks/usePanels";
import { useTarefas } from "@/hooks/useTarefas";
import { useNotifications } from "@/hooks/useNotifications";
import { useAdmin } from "@/hooks/useAdmin";
import { formatarValorBR } from "@/utils/convert-to-real";
import { useTickets } from "@/hooks/useTickets";
import {
  MODULOS_LIVRES,
  ModuleKey,
  hasModuleAccess,
} from "@/config/module-access";
import { modulesNav } from "@/config/modules-nav";
import {
  Box,
  Button,
  ButtonProps,
  Flex,
  HStack,
  Icon,
  Spinner,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { GLASS_BLUR, useGlassStyles } from "@/componnents/glass";
import { PainelVidro, RotuloSecao } from "@/componnents/glass-ui";
import { ScrollBarcss } from "@/utils/scroll-bar-css";

// Ação principal da página: pílula âmbar translúcida
function BotaoAmbar(props: ButtonProps) {
  const fundo = useColorModeValue(
    "rgba(245, 166, 35, 0.18)",
    "rgba(245, 166, 35, 0.16)",
  );
  const borda = useColorModeValue("#C27A0E", "#B8740F");
  const bordaHover = useColorModeValue("#A8690A", "#D08A1A");
  const texto = useColorModeValue("#6B4206", "#F5A623");

  return (
    <Button
      h={"44px"}
      px={5}
      gap={2}
      borderRadius={"full"}
      bg={fundo}
      border={"1px solid"}
      borderColor={borda}
      color={texto}
      backdropFilter={GLASS_BLUR}
      fontSize={"sm"}
      fontWeight={"bold"}
      transition={"background-color 0.2s ease, border-color 0.2s ease"}
      _hover={{ bg: "rgba(245, 166, 35, 0.26)", borderColor: bordaHover }}
      _active={{ bg: "rgba(245, 166, 35, 0.32)" }}
      {...props}
    />
  );
}

const MotionBox = motion(Box);

export default function Home() {
  const router = useRouter();
  const { user } = useAuthContext();
  const [isTarefaModalOpen, setIsTarefaModalOpen] = useState(false);
  const [isMovimentoModalOpen, setIsMovimentoModalOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const now = new Date();
  const primeiroNome = user?.name?.split(" ")[0] ?? "";
  const saudacao =
    now.getHours() < 12
      ? "Bom dia,"
      : now.getHours() < 18
        ? "Boa tarde,"
        : "Boa noite,";
  const dataLabel = now
    .toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    })
    .replace(/\./g, "")
    .toUpperCase();

  const isAdmin = hasModuleAccess(user, "admin");
  const modulosDisponiveis = modulesNav
    .filter((item) => hasModuleAccess(user, item.moduleKey))
    .map((item) =>
      isAdmin && item.versaoAdmin ? { ...item, ...item.versaoAdmin } : item,
    );
  // Módulos livres (ex.: Melhorias) não contam como permissão concedida
  const semPermissoes = !modulosDisponiveis.some(
    (item) => !MODULOS_LIVRES.includes(item.moduleKey),
  );

  const { listPanels } = usePanels();
  const {
    data: panels,
    isLoading: isLoadingPanels,
    refetch: refetchPanels,
  } = useQuery({
    queryKey: ["home-panels", user?.id],
    queryFn: () => listPanels(user?.id ?? ""),
    enabled: !!user?.id && hasModuleAccess(user, "financeiro"),
  });

  const { listCardsTarefas } = useTarefas();
  const {
    data: tarefasCards,
    isLoading: isLoadingTarefas,
    refetch: refetchTarefasCards,
  } = useQuery({
    queryKey: ["home-tarefas-cards", user?.id],
    queryFn: () =>
      listCardsTarefas({
        user_id: user?.id ?? "",
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      }),
    enabled: !!user?.id && hasModuleAccess(user, "tarefas"),
  });

  const { listNotifications } = useNotifications();
  const { data: notificacoes, isLoading: isLoadingNotificacoes } = useQuery({
    queryKey: ["home-notificacoes", user?.id],
    queryFn: () => listNotifications(user?.id ?? ""),
    enabled: !!user?.id && hasModuleAccess(user, "notificacoes"),
  });

  const { listUsers } = useAdmin();
  const { data: adminUsers, isLoading: isLoadingAdminUsers } = useQuery({
    queryKey: ["home-admin-users", user?.id],
    queryFn: () => listUsers(),
    enabled: !!user?.id && hasModuleAccess(user, "admin"),
  });

  // Admin: chamados pendentes de todos (abertos + em andamento);
  // usuário: os próprios chamados. O total vem da paginação.
  const { listMyTickets, listAllTickets } = useTickets();
  const { data: totalChamados, isLoading: isLoadingChamados } = useQuery({
    queryKey: ["tickets", "home", user?.id, isAdmin],
    queryFn: async () => {
      if (!isAdmin) {
        const result = await listMyTickets({}, 1);
        return result.data.pagination.total;
      }

      const pendentes = await Promise.all(
        (["ABERTO", "EM_ANDAMENTO"] as const).map((status) =>
          listAllTickets({ status }, 1),
        ),
      );
      return pendentes.reduce(
        (total, result) => total + result.data.pagination.total,
        0,
      );
    },
    enabled: !!user?.id,
  });


  const vidro = useGlassStyles();
  const brilhoFrio = useColorModeValue(
    "none",
    "radial-gradient(closest-side, rgba(96, 140, 255, 0.18), transparent)",
  );

  const saldoTotal =
    panels?.data?.reduce(
      (total, item) => total + Number(item.initial_value),
      0,
    ) ?? 0;

  const plural = (n: number, um: string, varios: string) =>
    n === 1 ? um : varios;

  function getModuleStat(moduleKey: ModuleKey) {
    switch (moduleKey) {
      case "financeiro":
        return {
          loading: isLoadingPanels,
          prefixo: "R$",
          valor: formatarValorBR(saldoTotal) ?? "0,00",
        };
      case "tarefas": {
        const total = tarefasCards?.data.totalPendente ?? 0;
        return {
          loading: isLoadingTarefas,
          valor: String(total),
          unidade: plural(total, "pendente", "pendentes"),
        };
      }
      case "notificacoes": {
        const total = notificacoes?.data.length ?? 0;
        return {
          loading: isLoadingNotificacoes,
          valor: String(total),
          unidade: plural(total, "cadastrada", "cadastradas"),
        };
      }
      case "melhorias": {
        const total = totalChamados ?? 0;
        return {
          loading: isLoadingChamados,
          valor: String(total),
          unidade: isAdmin
            ? plural(total, "pendente", "pendentes")
            : plural(total, "chamado", "chamados"),
        };
      }
      case "admin": {
        const total = adminUsers?.data.length ?? 0;
        return {
          loading: isLoadingAdminUsers,
          valor: String(total),
          unidade: plural(total, "usuário", "usuários"),
        };
      }
      default:
        return null;
    }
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

      <TarefaModal
        isOpen={isTarefaModalOpen}
        onClose={() => setIsTarefaModalOpen(false)}
        reload={() => refetchTarefasCards()}
      />

      <ModalRegistrarMovimento
        isOpen={isMovimentoModalOpen}
        onClose={() => setIsMovimentoModalOpen(false)}
        refetch={() => refetchPanels()}
        paineis={panels?.data ?? []}
      />

      <PainelVidro
        position={"relative"}
        display={"flex"}
        flexDir={"column"}
        w={"full"}
        p={{ base: "24px", lg: "40px" }}
        borderRadius={"24px"}
        overflow={"auto"}
        css={ScrollBarcss}
      >
        {/* Brilho suave (só no modo escuro), recortado para não criar rolagem */}
        <Box
          position={"absolute"}
          inset={0}
          overflow={"hidden"}
          borderRadius={"inherit"}
          pointerEvents={"none"}
          aria-hidden
        >
          <Box
            position={"absolute"}
            top={"-120px"}
            left={"-80px"}
            w={"520px"}
            h={"420px"}
            bgImage={brilhoFrio}
          />
        </Box>

        <Box position={"relative"} zIndex={1}>
          <Flex
            justifyContent={"space-between"}
            alignItems={{ base: "flex-start", md: "flex-end" }}
            flexDir={{ base: "column", md: "row" }}
            gap={2}
          >
            <Box>
              <Text
                fontSize={"xs"}
                fontWeight={"bold"}
                letterSpacing={"0.2em"}
                color={"accent.text"}
                fontFamily={"var(--font-geist-sans)"}
              >
                {saudacao.toUpperCase()}
              </Text>
              <Text
                fontSize={{ base: "3xl", lg: "4xl" }}
                fontWeight={"bold"}
                lineHeight={"1.15"}
                letterSpacing={"-0.02em"}
                color={"text.primary"}
                fontFamily={"var(--font-geist-sans)"}
              >
                {primeiroNome}
              </Text>
            </Box>

            <Text
              fontSize={"xs"}
              letterSpacing={"0.15em"}
              color={vidro.textoSuave}
              fontFamily={"var(--font-geist-mono)"}
            >
              {dataLabel}
            </Text>
          </Flex>

          <Box h={"1px"} bg={vidro.hairline} mt={"24px"} mb={"28px"} />

          {semPermissoes && (
            <Flex
              flexDir={"column"}
              alignItems={"center"}
              justifyContent={"center"}
              gap={3}
              border={"1px dashed"}
              borderColor={vidro.borderHover}
              bg={vidro.rowBg}
              borderRadius={"16px"}
              py={"60px"}
              px={"20px"}
            >
              <Flex
                boxSize={"48px"}
                align={"center"}
                justify={"center"}
                borderRadius={"14px"}
                bg={vidro.chipBg}
              >
                <Icon as={MdPowerSettingsNew} boxSize={6} color={vidro.azul} />
              </Flex>
              <Text
                fontSize={"lg"}
                fontWeight={"bold"}
                color={"text.primary"}
                textAlign={"center"}
              >
                Você não possui permissões para acessar aos módulos
              </Text>
              <Text fontSize={"sm"} color={vidro.textoSuave} textAlign={"center"}>
                Peça a um administrador para liberar seus módulos.
              </Text>
            </Flex>
          )}

          {modulosDisponiveis.length > 0 && (
            <>
              <RotuloSecao mt={semPermissoes ? "28px" : 0} mb={"12px"}>
                Sistemas disponíveis
              </RotuloSecao>

              <Flex flexDir={"column"} gap={2.5}>
                {modulosDisponiveis.map((item, index) => {
                  const stat = getModuleStat(item.moduleKey);

                  return (
                    <MotionBox
                      key={item.moduleKey}
                      as="button"
                      onClick={() => router.push(`/${item.rota}`)}
                      initial={
                        prefersReducedMotion ? undefined : { opacity: 0, x: -12 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, delay: index * 0.06 }}
                      display={"flex"}
                      alignItems={"center"}
                      justifyContent={"space-between"}
                      w={"100%"}
                      gap={4}
                      minH={"76px"}
                      py={"14px"}
                      px={{ base: "12px", lg: "18px" }}
                      bg={vidro.rowBg}
                      border={"1px solid"}
                      borderColor={vidro.hairline}
                      borderRadius={"14px"}
                      sx={{
                        transition:
                          "background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease",
                        "@media (prefers-reduced-motion: reduce)": {
                          transition: "none",
                          "&:hover": { transform: "none" },
                        },
                      }}
                      _hover={{
                        bg: vidro.rowBgHover,
                        borderColor: vidro.borderHover,
                        transform: "translateX(4px)",
                      }}
                      _focusVisible={{
                        outline: "2px solid",
                        outlineColor: vidro.azul,
                        outlineOffset: "2px",
                      }}
                    >
                      <HStack gap={4} minW={0}>
                        <Flex
                          boxSize={"40px"}
                          flexShrink={0}
                          align={"center"}
                          justify={"center"}
                          borderRadius={"12px"}
                          bg={vidro.chipBg}
                        >
                          <Icon
                            as={item.icon}
                            boxSize={item.iconSize ? "24px" : "20px"}
                            color={vidro.azul}
                          />
                        </Flex>

                        <Box textAlign={"left"} minW={0}>
                          <Text
                            fontSize={"lg"}
                            fontWeight={"semibold"}
                            color={"text.primary"}
                            noOfLines={1}
                          >
                            {item.nome}
                          </Text>
                          <Text
                            fontSize={"sm"}
                            color={vidro.textoSuave}
                            noOfLines={1}
                          >
                            {item.descricao}
                          </Text>
                        </Box>
                      </HStack>

                      <HStack gap={3} flexShrink={0}>
                        {stat &&
                          (stat.loading ? (
                            <Spinner size={"xs"} color={"accent.text"} />
                          ) : (
                            <HStack
                              gap={1.5}
                              align={"baseline"}
                              fontFamily={"var(--font-geist-mono)"}
                              whiteSpace={"nowrap"}
                            >
                              {stat.prefixo && (
                                <Text fontSize={"sm"} color={vidro.textoSuave}>
                                  {stat.prefixo}
                                </Text>
                              )}
                              <Text
                                fontSize={{ base: "md", lg: "lg" }}
                                fontWeight={"bold"}
                                color={"accent.text"}
                                sx={{ fontVariantNumeric: "tabular-nums" }}
                              >
                                {stat.valor}
                              </Text>
                              {stat.unidade && (
                                <Text fontSize={"sm"} color={vidro.textoSuave}>
                                  {stat.unidade}
                                </Text>
                              )}
                            </HStack>
                          ))}
                        <Icon
                          as={FaChevronRight}
                          boxSize={3}
                          color={vidro.textoSuave}
                        />
                      </HStack>
                    </MotionBox>
                  );
                })}
              </Flex>

              {(hasModuleAccess(user, "financeiro") ||
                hasModuleAccess(user, "tarefas")) && (
                <>
                  <RotuloSecao mt={"32px"} mb={"12px"}>
                    Ações rápidas
                  </RotuloSecao>
                  {/* No mobile, empilhados e com a largura do maior; lado a lado a partir de sm */}
                  <Flex
                    direction={{ base: "column", sm: "row" }}
                    w={"fit-content"}
                    gap={3}
                  >
                    {hasModuleAccess(user, "financeiro") && (
                      <BotaoAmbar
                        leftIcon={<Icon as={GrTransaction} boxSize={"16px"} />}
                        onClick={() => setIsMovimentoModalOpen(true)}
                      >
                        Novo lançamento
                      </BotaoAmbar>
                    )}
                    {hasModuleAccess(user, "tarefas") && (
                      <BotaoAmbar
                        leftIcon={
                          <Icon as={IoIosAddCircleOutline} boxSize={"18px"} />
                        }
                        onClick={() => setIsTarefaModalOpen(true)}
                      >
                        Nova tarefa
                      </BotaoAmbar>
                    )}
                  </Flex>
                </>
              )}
            </>
          )}
        </Box>
      </PainelVidro>
    </Flex>
  );
}
