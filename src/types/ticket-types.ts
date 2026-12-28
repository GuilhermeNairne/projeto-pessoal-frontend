export type TicketStatus = "ABERTO" | "EM_ANDAMENTO" | "CONCLUIDO" | "RECUSADO";

export type TicketArea = "GERAL" | "FINANCEIRO" | "TAREFAS" | "NOTIFICACOES";

type TicketAuthorType = { id: string; name: string; email: string };

// Item da lista de chamados (o admin também recebe o autor)
export type TicketType = {
  id: number;
  title: string;
  area: TicketArea;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  _count: { messages: number };
  user?: TicketAuthorType | null;
};

// Entrada da linha do tempo: resposta do admin e/ou troca de status
export type TicketMessageType = {
  id: number;
  message: string | null;
  statusChange: TicketStatus | null;
  createdAt: string;
  author: { id: string; name: string } | null;
};

export type TicketDetailType = {
  id: number;
  userId: string | null;
  title: string;
  description: string;
  area: TicketArea;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  messages: TicketMessageType[];
  user?: TicketAuthorType | null;
};

export type TicketsPaginationType = {
  tickets: TicketType[];
  pagination: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
};

export type TicketsFilterType = {
  status?: TicketStatus;
  area?: TicketArea;
};

export type CreateTicketType = {
  title: string;
  description: string;
  area: TicketArea;
};

export type AnswerTicketType = {
  status?: TicketStatus;
  message?: string;
};
