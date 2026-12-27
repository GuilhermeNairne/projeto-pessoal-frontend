import { IconType } from "react-icons";
import { MdOutlineAttachMoney } from "react-icons/md";
import { FaBook, FaBell, FaLightbulb, FaUserShield } from "react-icons/fa";
import { ModuleKey } from "@/config/module-access";

export const modulesNav: {
  nome: string;
  descricao: string;
  icon: IconType;
  iconSize?: number;
  moduleKey: ModuleKey;
  rota: string;
  // Card que o admin vê na home no lugar deste (ex.: gerenciar em vez de usar)
  versaoAdmin?: { nome: string; descricao: string; rota: string };
}[] = [
  {
    nome: "Financeiro",
    descricao: "Contas, lançamentos e gráficos",
    icon: MdOutlineAttachMoney,
    iconSize: 8,
    moduleKey: "financeiro",
    rota: "modules/financeiro",
  },
  {
    nome: "Tarefas",
    descricao: "Calendário, categorias e acompanhamento",
    icon: FaBook,
    moduleKey: "tarefas",
    rota: "modules/tarefas/calendario",
  },
  {
    nome: "Notificações",
    descricao: "Avisos por e-mail e WhatsApp",
    icon: FaBell,
    moduleKey: "notificacoes",
    rota: "modules/notificacoes",
  },
  {
    nome: "Melhorias",
    descricao: "Sugira melhorias para o painel",
    icon: FaLightbulb,
    moduleKey: "melhorias",
    rota: "modules/melhorias",
    versaoAdmin: {
      nome: "Chamados",
      descricao: "Melhorias sugeridas pelos usuários",
      rota: "modules/admin/chamados",
    },
  },
  {
    nome: "Admin",
    descricao: "Usuários e papéis de acesso",
    icon: FaUserShield,
    moduleKey: "admin",
    rota: "modules/admin/usuarios",
  },
];
