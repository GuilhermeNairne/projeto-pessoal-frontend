import { api } from "@/services/api";
import {
  AnswerTicketType,
  CreateTicketType,
  TicketDetailType,
  TicketsFilterType,
  TicketsPaginationType,
} from "@/types/ticket-types";

export function useTickets() {
  // Chamados do usuário logado
  async function listMyTickets(filtros: TicketsFilterType, page: number) {
    const result = await api.get<TicketsPaginationType>("tickets", {
      params: { ...filtros, page },
    });

    return result;
  }

  async function getMyTicket(id: number) {
    const result = await api.get<TicketDetailType>(`tickets/${id}`);

    return result;
  }

  async function createTicket(body: CreateTicketType) {
    const result = await api.post<TicketDetailType>("tickets", body);

    return result;
  }

  // Admin: todos os chamados
  async function listAllTickets(filtros: TicketsFilterType, page: number) {
    const result = await api.get<TicketsPaginationType>("admin/tickets", {
      params: { ...filtros, page },
    });

    return result;
  }

  async function getTicket(id: number) {
    const result = await api.get<TicketDetailType>(`admin/tickets/${id}`);

    return result;
  }

  async function answerTicket(id: number, body: AnswerTicketType) {
    const result = await api.patch<TicketDetailType>(
      `admin/tickets/${id}`,
      body,
    );

    return result;
  }

  return {
    listMyTickets,
    getMyTicket,
    createTicket,
    listAllTickets,
    getTicket,
    answerTicket,
  };
}
