/**
 * Centralized Constants Configuration
 * 
 * This file contains all application-wide constants to avoid magic strings
 * and ensure consistency across the codebase.
 */

// User Roles
const ROLES = {
    SUPER_ADMIN: 'super_admin',
    ADMIN: 'admin',
    USER: 'user',
    SERVICE_ACCOUNT: 'service_account',
};

// Organization Membership Status
const MEMBER_STATUS = {
    ACTIVE: 'active',
    PENDING: 'pending',
    SUSPENDED: 'suspended',
    INVITED: 'invited',
    LEFT: 'left',
};

// Audit Log Actions (Standardized)
const AUDIT_ACTIONS = {
    // Auth
    USER_LOGIN: 'USER_LOGIN',
    USER_LOGOUT: 'USER_LOGOUT',
    LOGIN_FAILED: 'LOGIN_FAILED',

    // User Management
    USER_CREATE: 'USER_CREATE',
    USER_UPDATE: 'USER_UPDATE',
    USER_DELETE: 'USER_DELETE',

    // Organization
    ORG_CREATE: 'ORG_CREATE',
    ORG_UPDATE: 'ORG_UPDATE',
    ORG_DELETE: 'ORG_DELETE',
    ORG_JOIN: 'ORG_JOIN',

    // Security
    PASSWORD_CHANGE: 'PASSWORD_CHANGE',
    MFA_ENABLE: 'MFA_ENABLE',
    MFA_DISABLE: 'MFA_DISABLE',
};

// Resource Types for Authorization
const RESOURCE_TYPES = {
    USER: 'USER',
    ORGANIZATION: 'ORGANIZATION',
    ROLE: 'ROLE',
    PERMISSION: 'PERMISSION',
    CLIENT: 'CLIENT',
};

module.exports = {
    ROLES,
    MEMBER_STATUS,
    AUDIT_ACTIONS,
    RESOURCE_TYPES,
};
