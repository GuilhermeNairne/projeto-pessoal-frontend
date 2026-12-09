"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { Flex, Link, Stack, useToast } from "@chakra-ui/react";
import { useAuthContext } from "@/contexts/AuthContext";
import {
  AUTH_CORES,
  AuthBotao,
  AuthInput,
  AuthInputSenha,
  AuthLayout,
  AuthRodape,
  AuthTitulo,
} from "@/componnents/auth/auth-layout";

export default function Login() {
  const toast = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuthContext();

  const { values, handleChange, setFieldValue, handleSubmit } = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    enableReinitialize: true,
    onSubmit: () => {
      handleLogin();
    },
  });

  async function handleLogin() {
    try {
      setIsLoading(true);
      await signIn(values);

      router.push("/home");
      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Login realizado com sucesso!",
      });
    } catch (error: any) {
      setFieldValue("password", "");

      if (error?.response?.status === 429) {
        toast({
          position: "top",
          status: "warning",
          isClosable: true,
          title: "Muitas tentativas de login!",
          description: "Aguarde alguns minutos antes de tentar novamente.",
        });
      } else {
        toast({
          position: "top",
          status: "error",
          isClosable: true,
          title: "Erro ao realizar login!",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout onSubmit={handleSubmit}>
      <AuthTitulo
        titulo="Bem-vindo de volta"
        subtitulo="Olá! Informe seus dados para acessar sua conta"
      />

      <Stack mt={10} spacing={4}>
        <AuthInput
          type="email"
          autoComplete="email"
          aria-label="E-mail"
          placeholder="E-mail"
          value={values.email}
          onChange={handleChange("email")}
        />
        <AuthInputSenha
          autoComplete="current-password"
          aria-label="Senha"
          placeholder="Senha"
          value={values.password}
          onChange={handleChange("password")}
        />
      </Stack>

      <Flex justify="flex-end" mt={3}>
        <Link
          fontSize="sm"
          fontWeight="semibold"
          color={AUTH_CORES.texto}
          onClick={() => router.push("/modules/recuperar-senha")}
        >
          Esqueci a senha
        </Link>
      </Flex>

      <AuthBotao mt={8} isLoading={isLoading}>
        Logar
      </AuthBotao>

      <AuthRodape
        texto="Não tem uma conta?"
        link="Cadastre-se"
        onClick={() => router.push("/modules/primeiro-acesso")}
      />
    </AuthLayout>
  );
}
