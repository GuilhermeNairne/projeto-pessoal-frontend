import { FormEvent, ReactNode, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import {
  Box,
  Button,
  ButtonProps,
  Flex,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputProps,
  InputRightElement,
  LightMode,
  Link,
  Text,
} from "@chakra-ui/react";
import { LoginIlustracao } from "@/componnents/auth/login-ilustracao";

// Visual compartilhado pelas telas de login, cadastro e recuperação de senha.

export const AUTH_CORES = {
  titulo: "#0F172A",
  texto: "#334155",
  textoSuave: "#64748B",
  primaria: "#1E293B",
};

export const authEstiloInput: InputProps = {
  h: "56px",
  px: 5,
  bg: "white",
  color: AUTH_CORES.titulo,
  fontSize: "md",
  borderRadius: "12px",
  borderColor: "#CBD5E1",
  _hover: { borderColor: "#94A3B8" },
  _placeholder: { color: AUTH_CORES.textoSuave },
  focusBorderColor: AUTH_CORES.primaria,
};

type AuthLayoutProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
};

export function AuthLayout({ onSubmit, children }: AuthLayoutProps) {
  return (
    <LightMode>
      <Flex flex={1} flexDir="column" w="full" minH="100vh" bg="#F3F4F6">
        <Flex
          flex={1}
          align="center"
          justify="center"
          gap={{ lg: 20, xl: 32 }}
          px={{ base: 4, sm: 8 }}
          py={{ base: 8, md: 10 }}
        >
          <Box
            as="form"
            noValidate
            onSubmit={onSubmit}
            w="full"
            maxW="480px"
            bg="white"
            borderRadius="28px"
            boxShadow="0 10px 40px rgba(15, 23, 42, 0.06)"
            px={{ base: 6, sm: 12 }}
            py={{ base: 10, sm: 14 }}
          >
            {children}
          </Box>

          <LoginIlustracao />
        </Flex>
      </Flex>
    </LightMode>
  );
}

type AuthTituloProps = {
  titulo: string;
  subtitulo: ReactNode;
};

export function AuthTitulo({ titulo, subtitulo }: AuthTituloProps) {
  return (
    <>
      <Text
        as="h1"
        textAlign="center"
        fontSize={{ base: "3xl", sm: "4xl" }}
        fontWeight="bold"
        letterSpacing="-0.02em"
        color={AUTH_CORES.titulo}
      >
        {titulo}
      </Text>
      <Text
        mt={3}
        mx="auto"
        maxW="340px"
        textAlign="center"
        fontSize="lg"
        color={AUTH_CORES.texto}
      >
        {subtitulo}
      </Text>
    </>
  );
}

export function AuthInput(props: InputProps) {
  return <Input {...authEstiloInput} {...props} />;
}

export function AuthInputSenha(props: InputProps) {
  const [mostrar, setMostrar] = useState(false);

  return (
    <InputGroup>
      <AuthInput pr="56px" {...props} type={mostrar ? "text" : "password"} />
      <InputRightElement h="56px" w="56px">
        <IconButton
          size="md"
          variant="ghost"
          color={AUTH_CORES.textoSuave}
          aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"}
          icon={<Icon as={mostrar ? FiEyeOff : FiEye} boxSize={5} />}
          onClick={() => setMostrar(!mostrar)}
        />
      </InputRightElement>
    </InputGroup>
  );
}

export function AuthErro({ children }: { children?: ReactNode }) {
  if (!children) return null;

  return (
    <Text mt={1.5} fontSize="sm" fontWeight="medium" color="red.600">
      {children}
    </Text>
  );
}

export function AuthBotao(props: ButtonProps) {
  return (
    <Button
      type="submit"
      w="full"
      h="56px"
      bg={AUTH_CORES.primaria}
      color="white"
      borderRadius="12px"
      fontSize="lg"
      fontWeight="semibold"
      _hover={{ bg: "#162032" }}
      _active={{ bg: AUTH_CORES.titulo }}
      {...props}
    />
  );
}

type AuthRodapeProps = {
  texto?: string;
  link: string;
  onClick: () => void;
};

export function AuthRodape({ texto, link, onClick }: AuthRodapeProps) {
  return (
    <HStack mt={10} justify="center" spacing={1} fontSize="md">
      {texto && <Text color={AUTH_CORES.texto}>{texto}</Text>}
      <Link fontWeight="bold" color={AUTH_CORES.titulo} onClick={onClick}>
        {link}
      </Link>
    </HStack>
  );
}
