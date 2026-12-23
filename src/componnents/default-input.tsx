import { useId } from "react";
import { HStack, Input, Stack } from "@chakra-ui/react";
import { RotuloCampo, useEstiloCampo } from "./glass-ui";

type Props = {
  position: "cima" | "lado";
  placeholder: string;
  title: string;
  w?: string;
  mt?: string;
  value?: string;
  type?: string;
  min?: string;
  isDisabled?: boolean;
  // Fonte mono, para valores e datas
  mono?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export function DefaultInput({
  placeholder,
  position,
  title,
  w,
  mt,
  type,
  min,
  value,
  isDisabled,
  mono,
  onChange,
}: Props) {
  const id = useId();
  const estiloCampo = useEstiloCampo();

  const campo = (
    <Input
      id={id}
      h={"42px"}
      w={w ?? "100%"}
      placeholder={placeholder}
      onChange={onChange}
      value={value}
      isDisabled={isDisabled}
      type={type ?? "string"}
      min={min}
      fontFamily={mono ? "var(--font-geist-mono)" : undefined}
      {...estiloCampo}
    />
  );

  return position === "cima" ? (
    <Stack mt={mt ?? ""} spacing={2}>
      {title && <RotuloCampo htmlFor={id}>{title}</RotuloCampo>}
      {campo}
    </Stack>
  ) : (
    <HStack mt={mt ?? ""} spacing={3}>
      {title && (
        <RotuloCampo htmlFor={id} flexShrink={0}>
          {title}
        </RotuloCampo>
      )}
      {campo}
    </HStack>
  );
}
