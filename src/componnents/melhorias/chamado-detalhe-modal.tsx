import {
  Box,
  Center,
  Flex,
  HStack,
  Icon,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Spinner,
  Stack,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { useQuery, useQueryClient } from "react-query";
import { FaPaperPlane } from "react-icons/fa";
import { useTickets } from "@/hooks/useTickets";
import { TicketMessageType, TicketStatus } from "@/types/ticket-types";
import { getApiErrorMessage } from "@/utils/get-api-error-message";
import { useGlassStyles } from "../glass";
import {
  BotaoPilula,
  RotuloCampo,
  RotuloSecao,
  SeletorPilulas,
  useEstiloCampo,
} from "../glass-ui";
import {
  ChipArea,
  ChipStatus,
  STATUS_LABELS,
  STATUS_OPCOES,
  TEXTO_MAX,
  formatarDataHora,
  useCoresStatus,
} from "./chamado-ui";

type Props = {
  ticketId: number | null;
  onClose: () => void;
  // Admin vê o autor e pode responder / mudar o status
  admin?: boolean;
};

export function ChamadoDetalheModal({ ticketId, onClose, admin }: Props) {
  const toast = useToast();
  const vidro = useGlassStyles();
  const estiloCampo = useEstiloCampo();
  const coresStatus = useCoresStatus();
  const queryClient = useQueryClient();
  const { getMyTicket, getTicket, answerTicket } = useTickets();

  // null = ainda não mexeu no seletor, que mostra o status atual
  const [statusEscolhido, setStatusEscolhido] = useState<TicketStatus | null>(
    null,
  );
  const [mensagem, setMensagem] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: result, isLoading } = useQuery({
    queryKey: ["ticket", admin ? "admin" : "meus", ticketId],
    queryFn: async () =>
      admin ? getTicket(ticketId ?? 0) : getMyTicket(ticketId ?? 0),
    enabled: ticketId !== null,
  });

  const ticket = result?.data;
  const status = statusEscolhido ?? ticket?.status ?? "";

  function fechar() {
    setMensagem("");
    setStatusEscolhido(null);
    onClose();
  }

  const statusMudou = !!ticket && !!status && status !== ticket.status;
  const podeEnviar = statusMudou || !!mensagem.trim();

  async function handleAnswer() {
    if (!ticket || !podeEnviar) return;

    try {
      setIsSaving(true);
      await answerTicket(ticket.id, {
        ...(statusMudou ? { status: status as TicketStatus } : {}),
        ...(mensagem.trim() ? { message: mensagem.trim() } : {}),
      });

      queryClient.invalidateQueries("tickets");
      queryClient.invalidateQueries("ticket");
      fechar();

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Chamado atualizado com sucesso!",
      });
    } catch (error) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: getApiErrorMessage(error, "Erro ao atualizar chamado!"),
      });
    } finally {
      setIsSaving(false);
    }
  }

  function entradaLinhaDoTempo(entrada: TicketMessageType) {
    return (
      <Box
        key={entrada.id}
        position={"relative"}
        pl={5}
        pb={5}
        borderLeft={"1px solid"}
        borderColor={vidro.hairline}
        _last={{ pb: 0, borderColor: "transparent" }}
      >
        <Box
          position={"absolute"}
          left={"-5px"}
          top={"6px"}
          boxSize={"9px"}
          borderRadius={"full"}
          bg={
            entrada.statusChange
              ? coresStatus[entrada.statusChange].cor
              : vidro.azul
          }
        />

        <HStack gap={2} flexWrap={"wrap"}>
          <Text fontSize={"sm"} fontWeight={"semibold"} color={"text.primary"}>
            {entrada.author?.name ?? "Administrador"}
          </Text>
          <Text
            fontSize={"xs"}
            color={vidro.textoSuave}
            fontFamily={"var(--font-geist-mono)"}
          >
            {formatarDataHora(entrada.createdAt)}
          </Text>
        </HStack>

        {entrada.statusChange && (
          <HStack mt={1.5} gap={2}>
            <Text fontSize={"sm"} color={vidro.textoSuave}>
              Alterou o status para
            </Text>
            <ChipStatus status={entrada.statusChange} />
          </HStack>
        )}

        {entrada.message && (
          <Text
            mt={2}
            p={3}
            borderRadius={"12px"}
            bg={vidro.rowBg}
            border={"1px solid"}
            borderColor={vidro.hairline}
            fontSize={"sm"}
            color={"text.primary"}
            whiteSpace={"pre-wrap"}
            wordBreak={"break-word"}
          >
            {entrada.message}
          </Text>
        )}
      </Box>
    );
  }

  return (
    <Modal
      isOpen={ticketId !== null}
      onClose={fechar}
      size="2xl"
      scrollBehavior="inside"
    >
      <ModalOverlay />
      <ModalContent mx={{ base: 4 }}>
        <ModalHeader pr={12}>
          {ticket ? (
            <>
              <HStack gap={2} mb={2} flexWrap={"wrap"}>
                <ChipStatus status={ticket.status} />
                <ChipArea area={ticket.area} />
                <Text
                  fontSize={"xs"}
                  fontWeight={"normal"}
                  color={vidro.textoSuave}
                  fontFamily={"var(--font-geist-mono)"}
                >
                  #{ticket.id}
                </Text>
              </HStack>
              <Text fontSize={"2xl"} fontWeight={"bold"} wordBreak={"break-word"}>
                {ticket.title}
              </Text>
              <Text fontSize={"sm"} fontWeight={"normal"} color={vidro.textoSuave}>
                {admin
                  ? `Aberto por ${ticket.user?.name ?? "usuário removido"}${
                      ticket.user ? ` (${ticket.user.email})` : ""
                    } em ${formatarDataHora(ticket.createdAt)}`
                  : `Aberto em ${formatarDataHora(ticket.createdAt)}`}
              </Text>
            </>
          ) : (
            <Text fontSize={"2xl"} fontWeight={"bold"}>
              Chamado
            </Text>
          )}
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          {isLoading || !ticket ? (
            <Center py={16}>
              <Spinner size={"lg"} />
            </Center>
          ) : (
            <Stack spacing={7}>
              <Box>
                <RotuloSecao mb={3}>Descrição</RotuloSecao>
                <Text
                  color={"text.primary"}
                  whiteSpace={"pre-wrap"}
                  wordBreak={"break-word"}
                >
                  {ticket.description}
                </Text>
              </Box>

              <Box>
                <RotuloSecao mb={4}>Respostas</RotuloSecao>
                {ticket.messages.length > 0 ? (
                  <Box ml={1}>{ticket.messages.map(entradaLinhaDoTempo)}</Box>
                ) : (
                  <Text fontSize={"sm"} color={vidro.textoSuave}>
                    {admin
                      ? "Nenhuma resposta ainda."
                      : "Nenhuma resposta ainda. Acompanhe por aqui o andamento do seu chamado."}
                  </Text>
                )}
              </Box>

              {admin && (
                <Box
                  p={{ base: 4, lg: 5 }}
                  borderRadius={"16px"}
                  bg={vidro.rowBg}
                  border={"1px solid"}
                  borderColor={vidro.hairline}
                >
                  <RotuloSecao mb={4}>Responder</RotuloSecao>

                  <RotuloCampo mb={2}>Status</RotuloCampo>
                  <SeletorPilulas
                    ariaLabel={"Status do chamado"}
                    maxW={"100%"}
                    opcoes={STATUS_OPCOES.map((opcao) => ({
                      valor: opcao,
                      label: STATUS_LABELS[opcao],
                      ...coresStatus[opcao],
                    }))}
                    valor={status}
                    onChange={setStatusEscolhido}
                  />

                  <Flex justify={"space-between"} align={"baseline"} mt={5} mb={2}>
                    <RotuloCampo htmlFor="chamado-resposta">
                      Mensagem (opcional)
                    </RotuloCampo>
                    <Text
                      fontSize={"xs"}
                      color={vidro.textoSuave}
                      fontFamily={"var(--font-geist-mono)"}
                    >
                      {mensagem.length}/{TEXTO_MAX}
                    </Text>
                  </Flex>
                  <Textarea
                    id="chamado-resposta"
                    minH={"100px"}
                    maxLength={TEXTO_MAX}
                    placeholder="Escreva uma resposta para o usuário"
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    {...estiloCampo}
                  />
                </Box>
              )}
            </Stack>
          )}
        </ModalBody>

        {admin && ticket && (
          <ModalFooter mt={2}>
            <BotaoPilula
              h={"40px"}
              px={5}
              leftIcon={<Icon as={FaPaperPlane} boxSize={"12px"} />}
              isLoading={isSaving}
              isDisabled={!podeEnviar}
              onClick={handleAnswer}
            >
              {statusMudou && !mensagem.trim()
                ? "Salvar status"
                : "Enviar resposta"}
            </BotaoPilula>
          </ModalFooter>
        )}
      </ModalContent>
    </Modal>
  );
}
