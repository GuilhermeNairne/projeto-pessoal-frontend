import { CategoriesType } from "@/types/financial-types";
import { DialogoExcluir } from "../glass-ui";

type Props = {
  categoria: CategoriesType | null;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ModalConfirmarExclusaoCategoria({
  categoria,
  isLoading,
  onClose,
  onConfirm,
}: Props) {
  return (
    <DialogoExcluir
      titulo={"Excluir categoria"}
      isOpen={!!categoria}
      onClose={onClose}
      onConfirm={onConfirm}
      isLoading={isLoading}
    >
      Deseja excluir a categoria <b>{categoria?.name}</b>? Esta ação não pode
      ser desfeita.
    </DialogoExcluir>
  );
}
