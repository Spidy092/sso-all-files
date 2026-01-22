'use strict';

/**
 * Initial Setup Seeder - Enterprise Ready
 * 
 * Seeds all required data for a fresh SSO deployment:
 * 1. Realms (required before clients)
 * 2. Clients (account-ui, admin-ui)
 * 
 * Environment Variables Required:
 * - GATEWAY_URL: Base URL for all callbacks (e.g., https://sso.company.com)
 * - KEYCLOAK_ACCOUNT_UI_CLIENT_SECRET: Secret from Keycloak for account-ui
 * - KEYCLOAK_ADMIN_UI_CLIENT_SECRET: Secret from Keycloak for admin-ui
 * 
 * Run: npx sequelize-cli db:seed --seed 00000000000001-initial-setup.js
 */

module.exports = {
    up: async (queryInterface, Sequelize) => {
        const gatewayUrl = process.env.GATEWAY_URL || 'https://localhost';

        console.log('🌱 Starting initial setup seed...');
        console.log(`📍 Gateway URL: ${gatewayUrl}`);

        // ========== 1. REALMS ==========
        console.log('📦 Seeding realms...');

        // Check if realm exists
        const [existingRealms] = await queryInterface.sequelize.query(
            `SELECT id FROM realms WHERE realm_name = 'my-projects' LIMIT 1`
        );

        let realmId;
        if (existingRealms && existingRealms.length > 0) {
            realmId = existingRealms[0].id;
            console.log(`   ⏭️  Realm 'my-projects' exists (id: ${realmId})`);
        } else {
            await queryInterface.bulkInsert('realms', [{
                realm_name: 'my-projects',
                display_name: 'My Projects',
                created_at: new Date(),
                updated_at: new Date()
            }]);

            const [newRealms] = await queryInterface.sequelize.query(
                `SELECT id FROM realms WHERE realm_name = 'my-projects' LIMIT 1`
            );
            realmId = newRealms[0].id;
            console.log(`   ✅ Created realm 'my-projects' (id: ${realmId})`);
        }

        // ========== 2. CLIENTS ==========
        console.log('📦 Seeding clients...');

        const clientsToInsert = [];

        // Check account-ui
        const [existingAccount] = await queryInterface.sequelize.query(
            `SELECT id FROM clients WHERE client_key = 'account-ui' LIMIT 1`
        );

        if (!existingAccount || existingAccount.length === 0) {
            const accountSecret = process.env.KEYCLOAK_ACCOUNT_UI_CLIENT_SECRET;
            if (!accountSecret) {
                console.warn('   ⚠️  KEYCLOAK_ACCOUNT_UI_CLIENT_SECRET not set, using placeholder');
            }

            clientsToInsert.push({
                client_key: 'account-ui',
                realm_id: realmId,
                client_id: 'account-ui',
                client_secret: accountSecret || 'CHANGE_ME_account_secret',
                callback_url: `${gatewayUrl}/auth/callback/account-ui`,
                redirect_url: `${gatewayUrl}/account/`,
                requires_tenant: false,
                requires_organization: false,
                description: 'Account Management Portal',
                icon: '👤',
                primary_color: '#3B82F6',
                display_name: 'Account Portal',
                created_at: new Date()
            });
            console.log('   ➕ Will create account-ui');
        } else {
            console.log('   ⏭️  account-ui already exists');
        }

        // Check admin-ui
        const [existingAdmin] = await queryInterface.sequelize.query(
            `SELECT id FROM clients WHERE client_key = 'admin-ui' LIMIT 1`
        );

        if (!existingAdmin || existingAdmin.length === 0) {
            const adminSecret = process.env.KEYCLOAK_ADMIN_UI_CLIENT_SECRET;
            if (!adminSecret) {
                console.warn('   ⚠️  KEYCLOAK_ADMIN_UI_CLIENT_SECRET not set, using placeholder');
            }

            clientsToInsert.push({
                client_key: 'admin-ui',
                realm_id: realmId,
                client_id: 'admin-ui',
                client_secret: adminSecret || 'CHANGE_ME_admin_secret',
                callback_url: `${gatewayUrl}/auth/callback/admin-ui`,
                redirect_url: `${gatewayUrl}/admin/`,
                requires_tenant: false,
                requires_organization: false,
                description: 'Admin Dashboard',
                icon: '🛡️',
                primary_color: '#10B981',
                display_name: 'Admin Dashboard',
                created_at: new Date()
            });
            console.log('   ➕ Will create admin-ui');
        } else {
            console.log('   ⏭️  admin-ui already exists');
        }

        // Insert clients
        if (clientsToInsert.length > 0) {
            await queryInterface.bulkInsert('clients', clientsToInsert);
            console.log(`   ✅ Created ${clientsToInsert.length} client(s)`);
        }

        console.log('🎉 Initial setup complete!');
    },

    down: async (queryInterface, Sequelize) => {
        console.log('🗑️  Rolling back initial setup...');

        await queryInterface.bulkDelete('clients', {
            client_key: ['account-ui', 'admin-ui']
        });

        await queryInterface.bulkDelete('realms', {
            realm_name: 'my-projects'
        });

        console.log('✅ Rollback complete');
    }
};
