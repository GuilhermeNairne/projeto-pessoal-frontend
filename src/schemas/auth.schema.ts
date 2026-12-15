import * as Yup from "yup";

// Mesma política aplicada no backend (PasswordPolicy)
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

export const passwordPolicySchema = Yup.string()
  .required("Senha é obrigatória")
  .min(
    PASSWORD_MIN_LENGTH,
    `A senha precisa ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres`,
  )
  .max(
    PASSWORD_MAX_LENGTH,
    `A senha precisa ter no máximo ${PASSWORD_MAX_LENGTH} caracteres`,
  )
  .matches(/\p{L}/u, "A senha precisa conter ao menos uma letra")
  .matches(/\p{N}/u, "A senha precisa conter ao menos um número")
  .matches(
    /[^\p{L}\p{N}\s]/u,
    "A senha precisa conter ao menos um caractere especial",
  );

export const registerSchema = Yup.object({
  password: passwordPolicySchema,

  password_repetead: Yup.string()
    .oneOf([Yup.ref("password")], "As senhas precisam ser iguais")
    .required("Confirmação de senha é obrigatória"),

  email: Yup.string()
    .matches(/@/, "Email inválido")
    .required("Email é obrigatório"),
});

export const recoveryEmailSchema = Yup.object({
  email: Yup.string()
    .matches(/@/, "Email inválido")
    .required("Email é obrigatório"),
});

export const recoveryCodeSchema = Yup.object({
  code: Yup.string()
    .length(6, "O código precisa ter 6 dígitos")
    .required("Código é obrigatório"),
});

export const recoveryNewPasswordSchema = Yup.object({
  newPassword: passwordPolicySchema,

  newPasswordRepeated: Yup.string()
    .oneOf([Yup.ref("newPassword")], "As senhas precisam ser iguais")
    .required("Confirmação de senha é obrigatória"),
});
