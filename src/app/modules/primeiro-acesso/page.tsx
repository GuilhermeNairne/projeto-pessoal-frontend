"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { Box, Stack, useToast } from "@chakra-ui/react";
import { useAuth } from "@/hooks/useAuth";
import { registerSchema } from "@/schemas/auth.schema";
import { getApiErrorMessage } from "@/utils/get-api-error-message";
import {
  AuthBotao,
  AuthErro,
  AuthInput,
  AuthInputSenha,
  AuthLayout,
  AuthRodape,
  AuthTitulo,
} from "@/componnents/auth/auth-layout";

export default function PrimeiroAcesso() {
  const toast = useToast();
  const router = useRouter();
  const { firstAccess } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
  } = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      password_repetead: "",
    },
    enableReinitialize: true,
    validationSchema: registerSchema,
    onSubmit: () => {
      handleFirstAccess();
    },
  });

  async function handleFirstAccess() {
    try {
      setIsLoading(true);
      await firstAccess({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Primeiro acesso realizado com sucesso!",
      });

      resetForm();
      router.push("/modules/financeiro");
    } catch (error: any) {
      toast({
        position: "top",
        status: "error",
        isClosable: true,
        title:
          getApiErrorMessage(error, "Erro ao realizar primeiro acesso!"),
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout onSubmit={handleSubmit}>
      <AuthTitulo
        titulo="Crie sua conta"
        subtitulo="Preencha seus dados para começar a usar a plataforma"
      />

      <Stack mt={10} spacing={4}>
        <AuthInput
          name="name"
          autoComplete="name"
          aria-label="Nome completo"
          placeholder="Nome completo"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
        />

        <Box>
          <AuthInput
            name="email"
            type="email"
            autoComplete="email"
            aria-label="E-mail"
            placeholder="E-mail"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            isInvalid={!!(touched.email && errors.email)}
          />
          <AuthErro>{touched.email && errors.email}</AuthErro>
        </Box>

        <Box>
          <AuthInputSenha
            name="password"
            autoComplete="new-password"
            aria-label="Senha"
            placeholder="Senha"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            isInvalid={!!(touched.password && errors.password)}
          />
          <AuthErro>{touched.password && errors.password}</AuthErro>
        </Box>

        <Box>
          <AuthInputSenha
            name="password_repetead"
            autoComplete="new-password"
            aria-label="Confirme sua senha"
            placeholder="Confirme sua senha"
            value={values.password_repetead}
            onChange={handleChange}
            onBlur={handleBlur}
            isInvalid={
              !!(touched.password_repetead && errors.password_repetead)
            }
          />
          <AuthErro>
            {touched.password_repetead && errors.password_repetead}
          </AuthErro>
        </Box>
      </Stack>

      <AuthBotao mt={8} isLoading={isLoading}>
        Cadastrar
      </AuthBotao>

      <AuthRodape
        texto="Já tem uma conta?"
        link="Entrar"
        onClick={() => router.push("/login")}
      />
    </AuthLayout>
  );
}
