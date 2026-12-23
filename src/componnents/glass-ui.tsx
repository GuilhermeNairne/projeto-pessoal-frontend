import { ReactNode, useRef } from "react";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  BoxProps,
  Button,
  ButtonProps,
  HStack,
  Text,
  TextProps,
  useColorModeValue,
} from "@chakra-ui/react";
import { GLASS_BLUR, useGlassStyles } from "./glass";

// Título de seção: pequeno, maiúsculo, espaçado e azul
export function RotuloSecao(props: TextProps) {
  const vidro = useGlassStyles();

  return (
    <Text
      fontSize={"xs"}
      fontWeight={"bold"}
      letterSpacing={"0.18em"}
      textTransform={"uppercase"}
      color={vidro.azul}
      {...props}
    />
  );
}

// Painel de vidro grande, que agrupa o conteúdo de uma página
export function PainelVidro(props: BoxProps) {
  const vidro = useGlassStyles();

  return (
    <Box
      bg={vidro.bg}
      border={"1px solid"}
      borderColor={vidro.border}
      boxShadow={vidro.shadow}
      backdropFilter={GLASS_BLUR}
      sx={{ WebkitBackdropFilter: GLASS_BLUR }}
      p={{ base: "18px", lg: "28px" }}
      borderRadius={"20px"}
      {...props}
    />
  );
}

// Ação principal da área: pílula azul translúcida
export function BotaoPilula(props: ButtonProps) {
  const vidro = useGlassStyles();

  return (
    <Button
      flexShrink={0}
      h={"38px"}
      px={4}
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
      {...props}
    />
  );
}

// Ação destrutiva: pílula vermelha com contorno
export function BotaoExcluir(props: ButtonProps) {
  const vidro = useGlassStyles();

  return (
    <Button
      flexShrink={0}
      h={"40px"}
      px={4}
      gap={2}
      borderRadius={"full"}
      variant={"outline"}
      bg={"transparent"}
      borderColor={vidro.saidaBg}
      color={vidro.saida}
      fontSize={"sm"}
      fontWeight={"semibold"}
      _hover={{ bg: vidro.saidaBg, borderColor: vidro.saida }}
      _active={{ bg: vidro.saidaBg }}
      {...props}
    />
  );
}

// Estilo de campo de vidro, para Input, Select e Textarea
export function useEstiloCampo() {
  const vidro = useGlassStyles();
  // Faz o ícone nativo de data/hora seguir o tema
  const esquemaCor = useColorModeValue("light", "dark");

  return {
    borderRadius: "10px",
    bg: vidro.rowBg,
    borderColor: vidro.hairline,
    color: "text.primary",
    _placeholder: { color: vidro.textoSuave, opacity: 0.8 },
    _hover: { borderColor: vidro.borderHover },
    _focusVisible: {
      borderColor: vidro.azul,
      boxShadow: `0 0 0 1px ${vidro.azul}`,
    },
    sx: { colorScheme: esquemaCor },
  } as const;
}

// Rótulo de campo de formulário
export function RotuloCampo(props: TextProps & { htmlFor?: string }) {
  const { htmlFor, ...resto } = props;

  return (
    <Text
      as={htmlFor ? "label" : "p"}
      {...(htmlFor ? { htmlFor } : {})}
      display={"block"}
      fontSize={"sm"}
      fontWeight={"semibold"}
      color={"text.primary"}
      {...resto}
    />
  );
}

type OpcaoPilula<T extends string> = {
  valor: T;
  label: ReactNode;
  // Cor do texto e do fundo quando a opção está ativa
  cor?: string;
  corFundo?: string;
};

// Escolha entre poucas opções, em pílulas lado a lado
export function SeletorPilulas<T extends string>({
  opcoes,
  valor,
  onChange,
  ariaLabel,
  maxW = "320px",
}: {
  opcoes: OpcaoPilula<T>[];
  valor: T | "";
  onChange: (valor: T) => void;
  ariaLabel: string;
  maxW?: string;
}) {
  const vidro = useGlassStyles();

  return (
    <HStack
      p={1}
      gap={1}
      maxW={maxW}
      borderRadius={"full"}
      bg={vidro.rowBg}
      border={"1px solid"}
      borderColor={vidro.hairline}
      role={"group"}
      aria-label={ariaLabel}
    >
      {opcoes.map((opcao) => {
        const ativo = valor === opcao.valor;
        const cor = opcao.cor ?? vidro.azul;

        return (
          <Box
            key={opcao.valor}
            as="button"
            type="button"
            flex={1}
            h={"34px"}
            borderRadius={"full"}
            aria-pressed={ativo}
            bg={ativo ? (opcao.corFundo ?? vidro.chipBgHover) : "transparent"}
            color={ativo ? cor : vidro.textoSuave}
            fontSize={"sm"}
            fontWeight={"semibold"}
            transition={"background-color 0.15s ease, color 0.15s ease"}
            _hover={{ color: cor }}
            _focusVisible={{
              outline: "2px solid",
              outlineColor: vidro.azul,
              outlineOffset: "2px",
            }}
            onClick={() => onChange(opcao.valor)}
          >
            {opcao.label}
          </Box>
        );
      })}
    </HStack>
  );
}

// Diálogo padrão para confirmar uma exclusão
export function DialogoExcluir({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  titulo,
  children,
  rotuloConfirmar = "Excluir",
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  titulo: string;
  children: ReactNode;
  rotuloConfirmar?: string;
}) {
  const vidro = useGlassStyles();
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog
      isOpen={isOpen}
      leastDestructiveRef={cancelRef}
      onClose={onClose}
    >
      <AlertDialogOverlay />
      <AlertDialogContent mx={{ base: 4 }}>
        <AlertDialogHeader fontSize="lg" fontWeight="bold">
          {titulo}
        </AlertDialogHeader>

        <AlertDialogBody>{children}</AlertDialogBody>

        <AlertDialogFooter gap={2}>
          <Button
            ref={cancelRef}
            variant={"ghost"}
            h={"40px"}
            borderRadius={"full"}
            color={vidro.textoSuave}
            fontSize={"sm"}
            _hover={{ bg: vidro.rowBgHover, color: "text.primary" }}
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            h={"40px"}
            px={5}
            borderRadius={"full"}
            bg={vidro.saida}
            color={"white"}
            _dark={{ color: "#1A0B0B" }}
            fontSize={"sm"}
            fontWeight={"semibold"}
            _hover={{ opacity: 0.9 }}
            _active={{ opacity: 0.85 }}
            isLoading={isLoading}
            onClick={onConfirm}
          >
            {rotuloConfirmar}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
