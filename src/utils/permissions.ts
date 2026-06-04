import { Role } from '@prisma/client';

export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  [Role.USER]: [
    'READ_WEATHER',
    'READ_AQI',
    'READ_FORECAST',
    'WRITE_FAVORITES',
    'DELETE_FAVORITES',
    'READ_ALERTS',
    'WRITE_ALERTS',
    'DELETE_ALERTS',
    'READ_NOTIFICATIONS',
    'WRITE_NOTIFICATIONS',
  ],
  [Role.ADMIN]: [
    'READ_WEATHER',
    'READ_AQI',
    'READ_FORECAST',
    'WRITE_FAVORITES',
    'DELETE_FAVORITES',
    'READ_ALERTS',
    'WRITE_ALERTS',
    'DELETE_ALERTS',
    'READ_NOTIFICATIONS',
    'WRITE_NOTIFICATIONS',
    'READ_USER',
    'WRITE_USER',
    'DELETE_USER',
    'VIEW_AUDIT_LOGS',
    'ADMIN_ACCESS',
  ],
  [Role.SUPER_ADMIN]: [
    'READ_WEATHER',
    'READ_AQI',
    'READ_FORECAST',
    'WRITE_FAVORITES',
    'DELETE_FAVORITES',
    'READ_ALERTS',
    'WRITE_ALERTS',
    'DELETE_ALERTS',
    'READ_NOTIFICATIONS',
    'WRITE_NOTIFICATIONS',
    'READ_USER',
    'WRITE_USER',
    'DELETE_USER',
    'VIEW_AUDIT_LOGS',
    'ADMIN_ACCESS',
    'MANAGE_ROLES',
    'MANAGE_PERMISSIONS',
  ],
};

export function getRolePermissions(role: Role): string[] {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[Role.USER];
}
