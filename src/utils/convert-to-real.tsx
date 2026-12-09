export function formatarValorBR(valor: number | string | undefined) {
  const numero = typeof valor === "string" ? Number(valor) : valor;
  return valor === undefined
    ? null
    : numero?.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
}

export function maskCurrencyInput(valor: string, permiteNegativo = false) {
  const numero = parseCurrencyInput(valor, permiteNegativo);

  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function parseCurrencyInput(valor: string, permiteNegativo = false) {
  const digitos = valor.replace(/\D/g, "");
  const numero = Number(digitos) / 100;

  return permiteNegativo && valor.includes("-") ? -numero : numero;
}
