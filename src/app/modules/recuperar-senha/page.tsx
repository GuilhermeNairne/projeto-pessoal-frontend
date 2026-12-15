"use client";

import { FormEvent, useRef, useState } from "react";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { FiCheck } from "react-icons/fi";
import {
  Box,
  Flex,
  HStack,
  Icon,
  Input,
  Link,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useAuth } from "@/hooks/useAuth";
import { getApiErrorMessage } from "@/utils/get-api-error-message";
import {
  recoveryEmailSchema,
  recoveryCodeSchema,
  recoveryNewPasswordSchema,
} from "@/schemas/auth.schema";
import {
  AUTH_CORES,
  AuthBotao,
  AuthErro,
  AuthInput,
  AuthInputSenha,
  AuthLayout,
  AuthRodape,
  AuthTitulo,
  authEstiloInput,
} from "@/componnents/auth/auth-layout";

type Step = "email" | "code" | "newPassword" | "success";

export default function RecuperarSenha() {
  const toast = useToast();
  const router = useRouter();
  const {
    sendPasswordRecoveryEmail,
    validateRecoveryCode,
    resetPassword,
  } = useAuth();

  const [step, setStep] = useState<Step>("email");
  const [isLoading, setIsLoading] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const codeInputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const emailForm = useFormik({
    initialValues: { email: "" },
    validationSchema: recoveryEmailSchema,
    onSubmit: () => handleSendEmail(),
  });

  const codeForm = useFormik({
    initialValues: { code: "" },
    validationSchema: recoveryCodeSchema,
    enableReinitialize: true,
    onSubmit: () => handleValidateCode(),
  });

  const passwordForm = useFormik({
    initialValues: { newPassword: "", newPasswordRepeated: "" },
    validationSchema: recoveryNewPasswordSchema,
    onSubmit: () => handleResetPassword(),
  });

  async function handleSendEmail() {
    try {
      setIsLoading(true);
      await sendPasswordRecoveryEmail(emailForm.values.email);

      setRecoveryEmail(emailForm.values.email);
      setStep("code");
      toast({
        position: "top",
        isClosable: true,
        status: "success",
        title: "Código enviado para o seu e-mail!",
      });
    } catch (error: any) {
      if (error?.response?.status === 429) {
        toast({
          position: "top",
          status: "warning",
          isClosable: true,
          title: "Muitas tentativas!",
          description: "Aguarde alguns minutos antes de solicitar um novo código.",
        });
      } else {
        toast({
          position: "top",
          status: "error",
          isClosable: true,
          title:
            error?.response?.data?.message ?? "Erro ao enviar e-mail de recuperação!",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleValidateCode() {
    try {
      setIsLoading(true);
      await validateRecoveryCode(recoveryEmail, codeForm.values.code);

      setStep("newPassword");
    } catch (error: any) {
      if (error?.response?.status === 429) {
        toast({
          position: "top",
          status: "warning",
          isClosable: true,
          title: "Muitas tentativas!",
          description: "Aguarde alguns minutos antes de tentar novamente.",
        });
      } else {
        toast({
          position: "top",
          status: "error",
          isClosable: true,
          title: error?.response?.data?.message ?? "Código inválido!",
          description: "Solicite um novo código caso ele tenha expirado.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResetPassword() {
    try {
      setIsLoading(true);
      await resetPassword(passwordForm.values.newPassword);

      setStep("success");
    } catch (error: any) {
      toast({
        position: "top",
        status: "error",
        isClosable: true,
        title:
          getApiErrorMessage(error, "Erro ao atualizar senha!"),
      });
    } finally {
      setIsLoading(false);
    }
  }

  function handleCodeDigitChange(index: number, digit: string) {
    const sanitized = digit.replace(/\D/g, "").slice(-1);
    const currentDigits = codeForm.values.code.split("");
    currentDigits[index] = sanitized;

    const nextCode = currentDigits.join("").slice(0, 6);
    codeForm.setFieldValue("code", nextCode);

    if (sanitized && index < 5) {
      codeInputsRef.current[index + 1]?.focus();
    }
  }

  function handleCodeKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !codeForm.values.code[index] && index > 0) {
      codeInputsRef.current[index - 1]?.focus();
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    if (step === "email") return emailForm.handleSubmit(event);
    if (step === "code") return codeForm.handleSubmit(event);
    if (step === "newPassword") return passwordForm.handleSubmit(event);

    event.preventDefault();
    router.push("/login");
  }

  return (
    <AuthLayout onSubmit={handleFormSubmit}>
      {step === "email" && (
        <>
          <AuthTitulo
            titulo="Esqueceu sua senha?"
            subtitulo="Informe seu e-mail para receber um código de verificação"
          />

          <Box mt={10}>
            <AuthInput
              name="email"
              type="email"
              autoComplete="email"
              aria-label="E-mail"
              placeholder="E-mail"
              value={emailForm.values.email}
              onChange={emailForm.handleChange}
              onBlur={emailForm.handleBlur}
              isInvalid={!!(emailForm.touched.email && emailForm.errors.email)}
            />
            <AuthErro>
              {emailForm.touched.email && emailForm.errors.email}
            </AuthErro>
          </Box>

          <AuthBotao mt={8} isLoading={isLoading}>
            Enviar código
          </AuthBotao>
        </>
      )}

      {step === "code" && (
        <>
          <AuthTitulo
            titulo="Verifique seu e-mail"
            subtitulo={
              <>
                Enviamos um código de 6 dígitos para{" "}
                <Text as="span" fontWeight="bold" color={AUTH_CORES.titulo}>
                  {recoveryEmail}
                </Text>
              </>
            }
          />

          <HStack mt={10} justify="center" spacing={{ base: 2, sm: 3 }}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Input
                key={index}
                ref={(el) => {
                  codeInputsRef.current[index] = el;
                }}
                {...authEstiloInput}
                px={0}
                w={{ base: "44px", sm: "52px" }}
                h={{ base: "52px", sm: "60px" }}
                textAlign="center"
                fontSize="2xl"
                fontWeight="bold"
                maxLength={1}
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Dígito ${index + 1} do código`}
                value={codeForm.values.code[index] ?? ""}
                onChange={(event) =>
                  handleCodeDigitChange(index, event.target.value)
                }
                onKeyDown={(event) => handleCodeKeyDown(index, event)}
              />
            ))}
          </HStack>
          {codeForm.submitCount > 0 && codeForm.errors.code && (
            <Box textAlign="center">
              <AuthErro>{codeForm.errors.code}</AuthErro>
            </Box>
          )}

          <AuthBotao mt={8} isLoading={isLoading}>
            Verificar código
          </AuthBotao>

          <Flex justify="center" mt={4}>
            <Link
              fontSize="sm"
              fontWeight="semibold"
              color={AUTH_CORES.texto}
              onClick={handleSendEmail}
            >
              Não recebeu o código? Reenviar
            </Link>
          </Flex>
        </>
      )}

      {step === "newPassword" && (
        <>
          <AuthTitulo
            titulo="Crie uma nova senha"
            subtitulo="Sua nova senha precisa ser diferente da anterior"
          />

          <Stack mt={10} spacing={4}>
            <Box>
              <AuthInputSenha
                name="newPassword"
                autoComplete="new-password"
                aria-label="Nova senha"
                placeholder="Nova senha"
                value={passwordForm.values.newPassword}
                onChange={passwordForm.handleChange}
                onBlur={passwordForm.handleBlur}
                isInvalid={
                  !!(
                    passwordForm.touched.newPassword &&
                    passwordForm.errors.newPassword
                  )
                }
              />
              <AuthErro>
                {passwordForm.touched.newPassword &&
                  passwordForm.errors.newPassword}
              </AuthErro>
            </Box>

            <Box>
              <AuthInputSenha
                name="newPasswordRepeated"
                autoComplete="new-password"
                aria-label="Confirme a nova senha"
                placeholder="Confirme a nova senha"
                value={passwordForm.values.newPasswordRepeated}
                onChange={passwordForm.handleChange}
                onBlur={passwordForm.handleBlur}
                isInvalid={
                  !!(
                    passwordForm.touched.newPasswordRepeated &&
                    passwordForm.errors.newPasswordRepeated
                  )
                }
              />
              <AuthErro>
                {passwordForm.touched.newPasswordRepeated &&
                  passwordForm.errors.newPasswordRepeated}
              </AuthErro>
            </Box>
          </Stack>

          <AuthBotao mt={8} isLoading={isLoading}>
            Redefinir senha
          </AuthBotao>
        </>
      )}

      {step === "success" && (
        <>
          <Flex
            mx="auto"
            mb={6}
            w="64px"
            h="64px"
            borderRadius="full"
            bg="#B4ECFF"
            align="center"
            justify="center"
          >
            <Icon as={FiCheck} boxSize={8} color={AUTH_CORES.primaria} />
          </Flex>

          <AuthTitulo
            titulo="Senha redefinida!"
            subtitulo="Sua senha foi atualizada com sucesso. Você já pode fazer login com a nova senha."
          />

          <AuthBotao mt={10}>Ir para o login</AuthBotao>
        </>
      )}

      {step !== "success" && (
        <AuthRodape
          texto="Lembrou a senha?"
          link="Voltar para o login"
          onClick={() => router.push("/login")}
        />
      )}
    </AuthLayout>
  );
}
