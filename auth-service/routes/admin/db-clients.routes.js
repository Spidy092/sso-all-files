/**
 * routes/admin/db-clients.routes.js - Database Client Management API
 * 
 * CRUD operations for clients stored in auth-db (NOT Keycloak).
 * Use this to:
 * - Add new clients to the database
 * - Update client URLs (e.g., after nginx migration)
 * - Sync clients from Keycloak to database
 * 
 * Mount point: /api/admin/db-clients
 */

const express = require('express');
const Joi = require('joi');
const asyncHandler = require('../../middleware/asyncHandler');
const { authMiddleware, requireSuperAdmin } = require('../../middleware/authMiddleware');
const { AppError } = require('../../middleware/errorHandler');
const ResponseHandler = require('../../utils/responseHandler');
const { Client, Realm } = require('../../config/database');
const AuditService = require('../../services/audit.service');
const logger = require('../../utils/logger');

const router = express.Router();

/* --------- Validation Schemas --------- */
const createClientSchema = Joi.object({
    client_key: Joi.string().min(2).max(50).required()
        .pattern(/^[a-z0-9-_]+$/)
        .messages({ 'string.pattern.base': 'client_key must be lowercase alphanumeric with hyphens or underscores' }),
    realm_id: Joi.number().integer().positive().required(),
    client_id: Joi.string().min(2).max(100).required(),
    client_secret: Joi.string().min(10).max(255).required(),
    callback_url: Joi.string().uri().required(),
    redirect_url: Joi.string().uri().optional(),
    requires_tenant: Joi.boolean().optional().default(false),
    requires_organization: Joi.boolean().optional().default(false),
    organization_model: Joi.string().valid('single', 'multi', 'workspace', 'enterprise').optional().allow(null),
    onboarding_flow: Joi.string().valid('create_org', 'invitation_only', 'domain_matching', 'flexible').optional().allow(null),
    organization_features: Joi.object().optional().allow(null),
    allow_primary_org_change: Joi.boolean().optional().default(false),
    description: Joi.string().max(255).optional(),
    icon: Joi.string().max(10).optional().default('🔗'),
    primary_color: Joi.string().max(20).optional().default('#3B82F6'),
    display_name: Joi.string().max(100).optional(),
    tenant_id: Joi.string().max(50).optional().allow(null)
});

const updateClientSchema = Joi.object({
    client_id: Joi.string().min(2).max(100).optional(),
    client_secret: Joi.string().min(10).max(255).optional(),
    callback_url: Joi.string().uri().optional(),
    redirect_url: Joi.string().uri().optional().allow(null, ''),
    requires_tenant: Joi.boolean().optional(),
    requires_organization: Joi.boolean().optional(),
    organization_model: Joi.string().valid('single', 'multi', 'workspace', 'enterprise').optional().allow(null),
    onboarding_flow: Joi.string().valid('create_org', 'invitation_only', 'domain_matching', 'flexible').optional().allow(null),
    organization_features: Joi.object().optional().allow(null),
    allow_primary_org_change: Joi.boolean().optional(),
    description: Joi.string().max(255).optional(),
    icon: Joi.string().max(10).optional(),
    primary_color: Joi.string().max(20).optional(),
    display_name: Joi.string().max(100).optional().allow(null, ''),
    tenant_id: Joi.string().max(50).optional().allow(null)
}).min(1);

/* --------- Apply Middleware --------- */
router.use(authMiddleware);
router.use(requireSuperAdmin());

/* --------- Routes --------- */

/**
 * GET /api/admin/db-clients
 * List all clients from database with optional filtering
 */
router.get('/', asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, search = '' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const whereClause = search ? {
        [require('sequelize').Op.or]: [
            { client_key: { [require('sequelize').Op.iLike]: `%${search}%` } },
            { client_id: { [require('sequelize').Op.iLike]: `%${search}%` } },
            { display_name: { [require('sequelize').Op.iLike]: `%${search}%` } }
        ]
    } : {};

    const { count, rows: clients } = await Client.findAndCountAll({
        where: whereClause,
        include: [{
            model: Realm,
            attributes: ['id', 'realm_name', 'display_name']
        }],
        limit: parseInt(limit),
        offset,
        order: [['client_key', 'ASC']]
    });

    // Sanitize output - don't expose full secrets
    const sanitizedClients = clients.map(c => ({
        id: c.id,
        client_key: c.client_key,
        client_id: c.client_id,
        client_secret_preview: c.client_secret ? `${c.client_secret.substring(0, 4)}****` : null,
        callback_url: c.callback_url,
        redirect_url: c.redirect_url,
        requires_tenant: c.requires_tenant,
        requires_organization: c.requires_organization,
        organization_model: c.organization_model,
        onboarding_flow: c.onboarding_flow,
        allow_primary_org_change: c.allow_primary_org_change,
        description: c.description,
        icon: c.icon,
        primary_color: c.primary_color,
        display_name: c.display_name,
        realm: c.Realm ? {
            id: c.Realm.id,
            name: c.Realm.realm_name,
            display_name: c.Realm.display_name
        } : null,
        created_at: c.created_at
    }));

    return ResponseHandler.paginated(res, sanitizedClients, page, limit, count, 'Database clients retrieved');
}));

/**
 * GET /api/admin/db-clients/:clientKey
 * Get a single client by client_key
 */
router.get('/:clientKey', asyncHandler(async (req, res) => {
    const client = await Client.findOne({
        where: { client_key: req.params.clientKey },
        include: [{
            model: Realm,
            attributes: ['id', 'realm_name', 'display_name']
        }]
    });

    if (!client) {
        throw new AppError(`Client ${req.params.clientKey} not found in database`, 404, 'CLIENT_NOT_FOUND');
    }

    // Full details for single client view (still hide part of secret)
    const clientData = {
        ...client.toJSON(),
        client_secret_preview: client.client_secret ? `${client.client_secret.substring(0, 6)}****` : null,
        realm: client.Realm ? {
            id: client.Realm.id,
            name: client.Realm.realm_name,
            display_name: client.Realm.display_name
        } : null
    };
    delete clientData.Realm;

    return ResponseHandler.success(res, clientData, 'Client retrieved');
}));

/**
 * POST /api/admin/db-clients
 * Create a new client in the database
 */
router.post('/', asyncHandler(async (req, res) => {
    const { error, value } = createClientSchema.validate(req.body);
    if (error) throw new AppError(error.message, 400, 'VALIDATION_ERROR');

    // Check if client_key already exists
    const existing = await Client.findOne({ where: { client_key: value.client_key } });
    if (existing) {
        throw new AppError(`Client with key "${value.client_key}" already exists`, 409, 'CLIENT_EXISTS');
    }

    // Verify realm exists
    const realm = await Realm.findByPk(value.realm_id);
    if (!realm) {
        throw new AppError(`Realm with id ${value.realm_id} not found`, 404, 'REALM_NOT_FOUND');
    }

    const client = await Client.create(value);

    await AuditService.log({
        action: 'DB_CLIENT_CREATED',
        userId: req.user?.id,
        clientId: value.client_id,
        status: 'SUCCESS',
        metadata: {
            client_key: value.client_key,
            realm_id: value.realm_id,
            callback_url: value.callback_url
        }
    });

    logger.info('Database client created', { client_key: value.client_key, realm_id: value.realm_id });

    return ResponseHandler.created(res, {
        id: client.id,
        client_key: client.client_key,
        client_id: client.client_id
    }, 'Client created successfully');
}));

/**
 * PATCH /api/admin/db-clients/:clientKey
 * Update an existing client
 */
router.patch('/:clientKey', asyncHandler(async (req, res) => {
    const { error, value } = updateClientSchema.validate(req.body);
    if (error) throw new AppError(error.message, 400, 'VALIDATION_ERROR');

    const client = await Client.findOne({ where: { client_key: req.params.clientKey } });
    if (!client) {
        throw new AppError(`Client ${req.params.clientKey} not found`, 404, 'CLIENT_NOT_FOUND');
    }

    await client.update(value);

    await AuditService.log({
        action: 'DB_CLIENT_UPDATED',
        userId: req.user?.id,
        clientId: client.client_id,
        status: 'SUCCESS',
        metadata: {
            client_key: req.params.clientKey,
            updated_fields: Object.keys(value)
        }
    });

    logger.info('Database client updated', { client_key: req.params.clientKey, fields: Object.keys(value) });

    return ResponseHandler.success(res, {
        client_key: client.client_key,
        updated_fields: Object.keys(value)
    }, 'Client updated successfully');
}));

/**
 * DELETE /api/admin/db-clients/:clientKey
 * Delete a client from the database
 */
router.delete('/:clientKey', asyncHandler(async (req, res) => {
    const client = await Client.findOne({ where: { client_key: req.params.clientKey } });
    if (!client) {
        throw new AppError(`Client ${req.params.clientKey} not found`, 404, 'CLIENT_NOT_FOUND');
    }

    await client.destroy();

    await AuditService.log({
        action: 'DB_CLIENT_DELETED',
        userId: req.user?.id,
        clientId: client.client_id,
        status: 'SUCCESS',
        metadata: { client_key: req.params.clientKey }
    });

    logger.info('Database client deleted', { client_key: req.params.clientKey });

    return ResponseHandler.noContent(res, 'Client deleted successfully');
}));

/**
 * GET /api/admin/db-clients/realms/list
 * Helper: Get all realms for dropdown selection
 */
router.get('/realms/list', asyncHandler(async (req, res) => {
    const realms = await Realm.findAll({
        attributes: ['id', 'realm_name', 'display_name'],
        order: [['realm_name', 'ASC']]
    });

    return ResponseHandler.success(res, realms, 'Realms retrieved');
}));

module.exports = router;
