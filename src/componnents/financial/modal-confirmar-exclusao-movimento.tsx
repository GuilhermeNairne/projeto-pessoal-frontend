import { MovementsType } from "@/types/financial-types";
import { formatarValorBR } from "@/utils/convert-to-real";
import { DialogoExcluir } from "../glass-ui";

type Props = {
  movement: MovementsType | null;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ModalConfirmarExclusaoMovimento({
  movement,
  isLoading,
  onClose,
  onConfirm,
}: Props) {
  return (
    <DialogoExcluir
      titulo={"Excluir movimentação"}
      isOpen={!!movement}
      onClose={onClose}
      onConfirm={onConfirm}
      isLoading={isLoading}
    >
      Deseja excluir a movimentação <b>{movement?.name}</b> no valor de{" "}
      <b>R$ {formatarValorBR(movement?.value ?? 0)}</b>? Esta ação não pode ser
      desfeita.
    </DialogoExcluir>
  );
}
