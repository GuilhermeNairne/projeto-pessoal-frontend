import { useState } from "react";
import { useQuery } from "react-query";
import { FaRegCommentDots } from "react-icons/fa";
import {
  Box,
  Center,
  Grid,
  HStack,
  Icon,
  Select,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useTickets } from "@/hooks/useTickets";
import {
  TicketArea,
  TicketStatus,
  TicketType,
  TicketsFilterType,
} from "@/types/ticket-types";
import { useGlassStyles } from "../glass";
import { PainelVidro, RotuloCampo, useEstiloCampo } from "../glass-ui";
import { Paginacao } from "../paginacao";
import { ChamadoDetalheModal } from "./chamado-detalhe-modal";
import {
  AREA_LABELS,
  AREA_OPCOES,
  ChipArea,
  ChipStatus,
  STATUS_LABELS,
  STATUS_OPCOES,
  formatarData,
} from "./chamado-ui";

// Colunas compartilhadas entre o cabeçalho e as linhas (desktop)
const COLUNAS_LG = "minmax(0, 1fr) 130px 130px 100px";

type Props = {
  // Admin lista todos os chamados, vê o autor e pode responder
  admin?: boolean;
};

export function ListaChamados({ admin }: Props) {
  const vidro = useGlassStyles();
  const estiloCampo = useEstiloCampo();
  const { listMyTickets, listAllTickets } = useTickets();
  const [actualPage, setActualPage] = useState(1);
  const [filtros, setFiltros] = useState<TicketsFilterType>({});
  const [ticketAberto, setTicketAberto] = useState<number | null>(null);

  const { data: result, isLoading } = useQuery({
    // Os filtros fazem parte da chave: mudar o filtro já busca de novo
    queryKey: ["tickets", admin ? "admin" : "meus", actualPage, filtros],
    queryFn: async () =>
      admin
        ? listAllTickets(filtros, actualPage)
        : listMyTickets(filtros, actualPage),
  });

  // O backend devolve a última página válida quando a pedida não existe mais;
  // a paginação segue a página que ele devolveu
  const paginaAtual = result?.data.pagination.page ?? actualPage;

  function filtrar(campo: keyof TicketsFilterType, valor: string) {
    setFiltros((atual) => ({ ...atual, [campo]: valor || undefined }));
    setActualPage(1);
  }

  const tickets = result?.data.tickets ?? [];
  const total = result?.data.pagination.total ?? 0;
  const temFiltro = !!filtros.status || !!filtros.area;

  const estiloCabecalho = {
    fontSize: "xs",
    fontWeight: "bold",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: vidro.textoSuave,
  } as const;

  function respostas(ticket: TicketType) {
    const qtd = ticket._count.messages;
    return qtd === 0
      ? "Sem resposta"
      : `${qtd} ${qtd === 1 ? "atualização" : "atualizações"}`;
  }

  function linha(ticket: TicketType) {
    const subtitulo = admin
      ? `${ticket.user?.name ?? "Usuário removido"} · ${respostas(ticket)}`
      : respostas(ticket);

    return (
      <Grid
        key={ticket.id}
        as="button"
        type="button"
        onClick={() => setTicketAberto(ticket.id)}
        aria-label={`Abrir chamado ${ticket.title}`}
        textAlign={"left"}
        w={"100%"}
        templateColumns={{ base: "minmax(0, 1fr) auto", lg: COLUNAS_LG }}
        templateAreas={{
          base: `"titulo status" "area data"`,
          lg: `"titulo area status data"`,
        }}
        columnGap={{ base: 3, lg: 4 }}
        rowGap={2}
        alignItems={"center"}
        minH={"60px"}
        px={{ base: "12px", lg: "15px" }}
        py={3}
        bg={vidro.rowBg}
        borderRadius={"10px"}
        transition={"background-color 0.2s ease"}
        _hover={{ bg: vidro.rowBgHover }}
        _focusVisible={{
          outline: "2px solid",
          outlineColor: vidro.azul,
          outlineOffset: "2px",
        }}
      >
        <Box gridArea={"titulo"} minW={0}>
          <Text
            fontWeight={"semibold"}
            color={"text.primary"}
            noOfLines={1}
            title={ticket.title}
          >
            {ticket.title}
          </Text>
          <HStack gap={1.5} color={vidro.textoSuave}>
            <Icon as={FaRegCommentDots} boxSize={"11px"} flexShrink={0} />
            <Text fontSize={"sm"} noOfLines={1}>
              {subtitulo}
            </Text>
          </HStack>
        </Box>

        <Box gridArea={"area"}>
          <ChipArea area={ticket.area} />
        </Box>

        <Box gridArea={"status"} textAlign={{ base: "right", lg: "left" }}>
          <ChipStatus status={ticket.status} />
        </Box>

        <Text
          gridArea={"data"}
          fontSize={"sm"}
          color={vidro.textoSuave}
          fontFamily={"var(--font-geist-mono)"}
          textAlign={{ base: "right", lg: "left" }}
          whiteSpace={"nowrap"}
        >
          {formatarData(ticket.createdAt)}
        </Text>
      </Grid>
    );
  }

  return (
    <>
      <PainelVidro mt={6} display={"flex"} flexDir={"column"} flexShrink={0}>
        <SimpleGrid
          columns={{ base: 1, md: 2 }}
          spacing={{ base: 4, lg: 5 }}
          maxW={{ md: "520px" }}
        >
          <Stack spacing={2}>
            <RotuloCampo htmlFor="filtro-status-chamado">Status</RotuloCampo>
            <Select
              id="filtro-status-chamado"
              h={"42px"}
              placeholder="Todos os status"
              value={filtros.status ?? ""}
              onChange={(e) => filtrar("status", e.target.value as TicketStatus)}
              {...estiloCampo}
            >
              {STATUS_OPCOES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </Select>
          </Stack>

          <Stack spacing={2}>
            <RotuloCampo htmlFor="filtro-area-chamado">Área</RotuloCampo>
            <Select
              id="filtro-area-chamado"
              h={"42px"}
              placeholder="Todas as áreas"
              value={filtros.area ?? ""}
              onChange={(e) => filtrar("area", e.target.value as TicketArea)}
              {...estiloCampo}
            >
              {AREA_OPCOES.map((area) => (
                <option key={area} value={area}>
                  {AREA_LABELS[area]}
                </option>
              ))}
            </Select>
          </Stack>
        </SimpleGrid>

        {total > 0 && (
          <Text mt={5} fontSize={"sm"} color={vidro.textoSuave}>
            {total} {total === 1 ? "chamado" : "chamados"}
          </Text>
        )}

        <Grid
          display={{ base: "none", lg: "grid" }}
          templateColumns={COLUNAS_LG}
          gap={4}
          mt={3}
          h={"32px"}
          alignItems={"center"}
          px={"15px"}
          borderBottom={"1px solid"}
          borderColor={vidro.hairline}
        >
          <Text {...estiloCabecalho}>Chamado</Text>
          <Text {...estiloCabecalho}>Área</Text>
          <Text {...estiloCabecalho}>Status</Text>
          <Text {...estiloCabecalho}>Aberto em</Text>
        </Grid>

        <Stack mt={{ base: 4, lg: 2 }} gap={2} minH={"240px"}>
          {isLoading ? (
            <Center py={16}>
              <Spinner size={"lg"} />
            </Center>
          ) : tickets.length > 0 ? (
            tickets.map(linha)
          ) : (
            <Center py={16} px={4}>
              <Text textAlign={"center"} color={vidro.textoSuave}>
                {temFiltro
                  ? "Nenhum chamado encontrado. Ajuste ou limpe os filtros."
                  : admin
                    ? "Nenhum chamado aberto ainda."
                    : "Você ainda não abriu nenhum chamado. Tem uma ideia para melhorar o painel? Abra um novo chamado."}
              </Text>
            </Center>
          )}
        </Stack>

        <Paginacao
          paginaAtual={paginaAtual}
          totalPaginas={result?.data.pagination.totalPages ?? 1}
          onChange={setActualPage}
        />
      </PainelVidro>

      <ChamadoDetalheModal
        ticketId={ticketAberto}
        admin={admin}
        onClose={() => setTicketAberto(null)}
      />
    </>
  );
}
