/**
 * Sistema de Permissões Granulares
 * Define quais ações cada papel pode executar
 */

export type UserRole = 'user' | 'manager' | 'supervisor' | 'admin';

export type Permission =
  | 'view_dashboard'
  | 'view_customers'
  | 'create_customer'
  | 'edit_customer'
  | 'delete_customer'
  | 'view_debts'
  | 'create_debt'
  | 'edit_debt'
  | 'delete_debt'
  | 'send_messages'
  | 'view_messages'
  | 'view_reports'
  | 'export_reports'
  | 'view_payments'
  | 'process_payment'
  | 'view_templates'
  | 'create_template'
  | 'edit_template'
  | 'delete_template'
  | 'view_users'
  | 'create_user'
  | 'edit_user'
  | 'delete_user'
  | 'view_settings'
  | 'edit_settings'
  | 'view_audit_logs'
  | 'send_email'
  | 'send_whatsapp';

/**
 * Matriz de permissões por papel
 */
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  // Usuário padrão - Acesso básico
  user: [
    'view_dashboard',
    'view_customers',
    'view_debts',
    'view_messages',
    'view_reports',
    'view_payments'
  ],

  // Gerente - Acesso intermediário
  manager: [
    'view_dashboard',
    'view_customers',
    'create_customer',
    'edit_customer',
    'view_debts',
    'create_debt',
    'edit_debt',
    'send_messages',
    'view_messages',
    'view_reports',
    'export_reports',
    'view_payments',
    'process_payment',
    'view_templates',
    'create_template',
    'edit_template',
    'send_email',
    'send_whatsapp'
  ],

  // Supervisor - Acesso avançado
  supervisor: [
    'view_dashboard',
    'view_customers',
    'create_customer',
    'edit_customer',
    'delete_customer',
    'view_debts',
    'create_debt',
    'edit_debt',
    'delete_debt',
    'send_messages',
    'view_messages',
    'view_reports',
    'export_reports',
    'view_payments',
    'process_payment',
    'view_templates',
    'create_template',
    'edit_template',
    'delete_template',
    'view_users',
    'view_settings',
    'view_audit_logs',
    'send_email',
    'send_whatsapp'
  ],

  // Admin - Acesso total
  admin: [
    'view_dashboard',
    'view_customers',
    'create_customer',
    'edit_customer',
    'delete_customer',
    'view_debts',
    'create_debt',
    'edit_debt',
    'delete_debt',
    'send_messages',
    'view_messages',
    'view_reports',
    'export_reports',
    'view_payments',
    'process_payment',
    'view_templates',
    'create_template',
    'edit_template',
    'delete_template',
    'view_users',
    'create_user',
    'edit_user',
    'delete_user',
    'view_settings',
    'edit_settings',
    'view_audit_logs',
    'send_email',
    'send_whatsapp'
  ]
};

/**
 * Verificar se um papel tem uma permissão
 */
export function hasPermission(role: UserRole, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role] || [];
  return permissions.includes(permission);
}

/**
 * Verificar se um papel tem todas as permissões
 */
export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}

/**
 * Verificar se um papel tem alguma das permissões
 */
export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

/**
 * Obter todas as permissões de um papel
 */
export function getPermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * Descrição amigável de cada papel
 */
export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  user: 'Usuário padrão - Acesso apenas leitura',
  manager: 'Gerente - Pode gerenciar clientes e cobranças',
  supervisor: 'Supervisor - Acesso avançado com gerenciamento de usuários',
  admin: 'Administrador - Acesso total ao sistema'
};

/**
 * Descrição amigável de cada permissão
 */
export const PERMISSION_DESCRIPTIONS: Record<Permission, string> = {
  view_dashboard: 'Visualizar dashboard',
  view_customers: 'Visualizar clientes',
  create_customer: 'Criar clientes',
  edit_customer: 'Editar clientes',
  delete_customer: 'Deletar clientes',
  view_debts: 'Visualizar cobranças',
  create_debt: 'Criar cobranças',
  edit_debt: 'Editar cobranças',
  delete_debt: 'Deletar cobranças',
  send_messages: 'Enviar mensagens',
  view_messages: 'Visualizar mensagens',
  view_reports: 'Visualizar relatórios',
  export_reports: 'Exportar relatórios',
  view_payments: 'Visualizar pagamentos',
  process_payment: 'Processar pagamentos',
  view_templates: 'Visualizar templates',
  create_template: 'Criar templates',
  edit_template: 'Editar templates',
  delete_template: 'Deletar templates',
  view_users: 'Visualizar usuários',
  create_user: 'Criar usuários',
  edit_user: 'Editar usuários',
  delete_user: 'Deletar usuários',
  view_settings: 'Visualizar configurações',
  edit_settings: 'Editar configurações',
  view_audit_logs: 'Visualizar logs de auditoria',
  send_email: 'Enviar emails',
  send_whatsapp: 'Enviar mensagens WhatsApp'
};

/**
 * Obter todos os papéis disponíveis
 */
export function getAllRoles(): UserRole[] {
  return ['user', 'manager', 'supervisor', 'admin'];
}

/**
 * Verificar se um papel pode gerenciar outro papel
 */
export function canManageRole(managerRole: UserRole, targetRole: UserRole): boolean {
  const roleHierarchy: Record<UserRole, number> = {
    user: 0,
    manager: 1,
    supervisor: 2,
    admin: 3
  };

  return roleHierarchy[managerRole] > roleHierarchy[targetRole];
}
