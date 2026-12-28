export type ModuleKey =
  | "financeiro"
  | "tarefas"
  | "notificacoes"
  | "melhorias"
  | "admin";

type UserRole = { id: number; name: string };
type UserWithRoles = { roles: UserRole[] } | null | undefined;

const ADMIN_ROLE = "ADMIN";

export const MODULE_ROLES: Record<ModuleKey, string[]> = {
  financeiro: ["FINANCEIRO"],
  tarefas: ["TAREFAS"],
  notificacoes: ["NOTIFICACOES"],
  // Liberado para todo usuário logado (ver MODULOS_LIVRES)
  melhorias: [],
  admin: [ADMIN_ROLE],
};

// Módulos que não dependem de papel: qualquer usuário logado acessa
export const MODULOS_LIVRES: ModuleKey[] = ["melhorias"];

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
  if (MODULOS_LIVRES.includes(moduleKey)) return !!user;

  const roleNames = user?.roles?.map((role) => normalizeRoleName(role.name)) ?? [];

  if (roleNames.includes(ADMIN_ROLE)) return true;

  return MODULE_ROLES[moduleKey].some((role) => roleNames.includes(role));
}

// Módulos que o admin acessa por outro caminho (ex.: chamados em Admin → Chamados)
const MODULOS_OCULTOS_PARA_ADMIN: ModuleKey[] = ["melhorias"];

/** Se o grupo do módulo aparece no menu para o usuário. */
export function showModule(user: UserWithRoles, moduleKey: ModuleKey) {
  if (!hasModuleAccess(user, moduleKey)) return false;

  return !(
    MODULOS_OCULTOS_PARA_ADMIN.includes(moduleKey) &&
    hasModuleAccess(user, "admin")
  );
}
