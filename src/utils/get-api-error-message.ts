import { isAxiosError } from "axios";

// O ValidationPipe do backend devolve `message` como lista quando há
// mais de um erro de validação; mostramos só o primeiro.
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!isAxiosError<{ message?: string | string[] }>(error)) return fallback;

  const message = error.response?.data?.message;

  if (Array.isArray(message)) return message[0] ?? fallback;

  return message || fallback;
}
