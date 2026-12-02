import { api } from "@/services/api";
import { useQueryClient } from "react-query";
import { FiltrosMovementsType } from "@/componnents/financial/filtros";
import {
  ExpensesByMonthType,
  MovementsByCategoryType,
  MovementsPaginaionType,
  MovementsType,
} from "@/types/financial-types";
import { parseCurrencyInput } from "@/utils/convert-to-real";

export function useMovements() {
  const queryClient = useQueryClient();

  function refreshGraphics() {
    queryClient.invalidateQueries("graphics");
    queryClient.invalidateQueries("salary");
  }

  async function listMovements(
    id_panel: string,
    filtros: FiltrosMovementsType | null,
    page: number,
  ) {
    const result = await api.get<MovementsPaginaionType>(
      `financial-movement/list/${id_panel}`,
      {
        params: { ...filtros, page },
      },
    );

    return result;
  }

  async function createMovement(body: MovementsType) {
    const bodyUpdated = {
      ...body,
      category_id: Number(body.category_id),
      value: parseCurrencyInput(String(body.value)),
      date: new Date(body.date),
    };

    const result = await api.post("financial-movement/create", bodyUpdated);
    refreshGraphics();

    return result;
  }

  async function deleteMovement(
    id: number,
    panel_id: number,
    movement_value: number,
  ) {
    const body = { panel_id: panel_id, movement_value: movement_value };
    const result = await api.delete(`financial-movement/delete/${id}`, {
      data: body,
    });
    refreshGraphics();

    return result;
  }

  async function updateMovement(id: number, body: Partial<MovementsType>) {
    const bodyUpdated = {
      ...body,
      ...(body.category_id !== undefined && {
        category_id: Number(body.category_id),
      }),
      ...(body.value !== undefined && {
        value: parseCurrencyInput(String(body.value)),
      }),
      ...(body.date !== undefined && { date: new Date(body.date) }),
    };

    const result = await api.patch(
      `financial-movement/update/${id}`,
      bodyUpdated,
    );
    refreshGraphics();

    return result;
  }

  async function listExpensesByMonth(panel_id: number, month: number) {
    const result = await api.get<ExpensesByMonthType>(
      `financial-movement/expenses/${panel_id}`,
      {
        params: { month: month },
      },
    );

    return result;
  }

  async function listMovementsByCategory(
    panel_id: number,
    category_id: number,
    month: number,
    year: number,
  ) {
    const result = await api.get<MovementsByCategoryType>(
      `financial-movement/by-category/${panel_id}`,
      {
        params: { category_id, month, year },
      },
    );

    return result.data;
  }

  return {
    createMovement,
    deleteMovement,
    listMovements,
    listExpensesByMonth,
    listMovementsByCategory,
    updateMovement,
  };
}
