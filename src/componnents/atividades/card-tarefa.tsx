import { LuClipboardCheck } from "react-icons/lu";
import {
  Box,
  Checkbox,
  Flex,
  HStack,
  Icon,
  IconButton,
  Text,
  useToast,
} from "@chakra-ui/react";
import { CiClock2 } from "react-icons/ci";
import { FaPencil } from "react-icons/fa6";
import { ListTarefasReturnType, useTarefas } from "@/hooks/useTarefas";
import { useGlassStyles } from "../glass";

type Props = {
  onClick: () => void;
  refetch: () => void;
  dadosTarefa: ListTarefasReturnType;
};

export function CardTarefa({ dadosTarefa, onClick, refetch }: Props) {
  const toast = useToast();
  const vidro = useGlassStyles();
  const { editTarefa } = useTarefas();
  const concluida = dadosTarefa.status === "Concluida";
  const horas = Math.floor(Number(dadosTarefa.tempo) / 60);
  const minutos = Number(dadosTarefa.tempo) % 60;
  const tempoFormatado = `${String(horas).padStart(2, "0")}h${String(minutos).padStart(2, "0")}m`;

  async function handleEditaTarefa() {
    try {
      await editTarefa(dadosTarefa.id, {
        status: concluida ? "Pendente" : "Concluida",
      });

      refetch();
    } catch (error) {
      toast({
        position: "top",
        isClosable: true,
        status: "error",
        title: "Erro ao editar status da tarefa!",
      });
    }
  }

  return (
    <Flex
      position={"relative"}
      flexDir={`column`}
      gap={2}
      w={"full"}
      p={3}
      pl={4}
      borderRadius={"12px"}
      overflow={"hidden"}
      bg={vidro.rowBg}
      border={"1px solid"}
      borderColor={vidro.hairline}
      opacity={concluida ? 0.75 : 1}
      transition={"background 0.15s ease, opacity 0.15s ease"}
      _hover={{ bg: vidro.rowBgHover }}
      _before={{
        content: '""',
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        w: "3px",
        bg: concluida ? vidro.entrada : vidro.azul,
      }}
    >
      <HStack justifyContent={`space-between`} alignItems={"flex-start"} gap={3}>
        <HStack alignItems={"flex-start"} gap={2} minW={0}>
          <Icon
            as={LuClipboardCheck}
            mt={"2px"}
            flexShrink={0}
            boxSize={4}
            color={concluida ? vidro.entrada : vidro.azul}
          />
          <Text
            fontWeight={`semibold`}
            fontSize={"sm"}
            lineHeight={"short"}
            color={concluida ? vidro.textoSuave : "text.primary"}
            textDecoration={concluida ? "line-through" : undefined}
          >
            {dadosTarefa.nome}
          </Text>
        </HStack>

        <Checkbox
          colorScheme="blue"
          size="lg"
          flexShrink={0}
          aria-label={
            concluida ? "Marcar tarefa como pendente" : "Marcar tarefa como concluída"
          }
          onChange={() => handleEditaTarefa()}
          isChecked={concluida}
          borderColor={vidro.borderHover}
          sx={{
            "& .chakra-checkbox__control": {
              borderRadius: "full",
            },
          }}
        />
      </HStack>

      {dadosTarefa.descricao && (
        <Text fontSize={"sm"} color={vidro.textoSuave} noOfLines={3}>
          {dadosTarefa.descricao}
        </Text>
      )}

      <HStack justifyContent={`space-between`} alignItems={`center`}>
        <Flex alignItems={`center`} gap={1.5} color={vidro.textoSuave}>
          <Icon as={CiClock2} sx={{ strokeWidth: 1 }} />
          <Text
            fontSize={"xs"}
            fontFamily={"var(--font-geist-mono)"}
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            {tempoFormatado}
          </Text>
        </Flex>

        <Box>
          <IconButton
            aria-label="Editar tarefa"
            icon={<Icon as={FaPencil} boxSize={"12px"} />}
            size={"sm"}
            variant={"ghost"}
            borderRadius={"full"}
            color={vidro.textoSuave}
            _hover={{ bg: vidro.chipBg, color: vidro.azul }}
            onClick={() => onClick()}
          />
        </Box>
      </HStack>
    </Flex>
  );
}
