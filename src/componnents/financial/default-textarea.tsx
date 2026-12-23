import { useId } from "react";
import { Stack, Textarea } from "@chakra-ui/react";
import { RotuloCampo, useEstiloCampo } from "../glass-ui";

type Props = {
  position: "cima" | "lado";
  placeholder: string;
  title: string;
  w?: string;
  mt?: string;
  value?: string;
  type?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
};

export function DefatultTextarea({
  placeholder,
  title,
  w,
  mt,
  value,
  onChange,
}: Props) {
  const id = useId();
  const estiloCampo = useEstiloCampo();

  return (
    <Stack mt={mt ?? ""} spacing={2}>
      <RotuloCampo htmlFor={id}>{title}</RotuloCampo>
      <Textarea
        id={id}
        minH={"90px"}
        placeholder={placeholder}
        w={w ?? "100%"}
        onChange={onChange}
        value={value}
        {...estiloCampo}
      />
    </Stack>
  );
}
