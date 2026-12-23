export type ModuleKey = "financeiro" | "tarefas" | "notificacoes" | "admin";

type UserRole = { id: number; name: string };
type UserWithRoles = { roles: UserRole[] } | null | undefined;

const ADMIN_ROLE = "ADMIN";

export const MODULE_ROLES: Record<ModuleKey, string[]> = {
  financeiro: ["FINANCEIRO"],
  tarefas: ["TAREFAS"],
  notificacoes: ["NOTIFICACOES"],
  admin: [ADMIN_ROLE],
};

function normalizeRoleName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

/** Módulo que um papel libera, ou null para papéis sem módulo próprio. */
export function moduloDoPapel(nome: string): ModuleKey | null {
  const normalizado = normalizeRoleName(nome);
  const entrada = (Object.entries(MODULE_ROLES) as [ModuleKey, string[]][]).find(
    ([, roles]) => roles.includes(normalizado),
  );
  return entrada ? entrada[0] : null;
}

export function hasModuleAccess(user: UserWithRoles, moduleKey: ModuleKey) {
  const roleNames = user?.roles?.map((role) => normalizeRoleName(role.name)) ?? [];

  if (roleNames.includes(ADMIN_ROLE)) return true;

  return MODULE_ROLES[moduleKey].some((role) => roleNames.includes(role));
}
