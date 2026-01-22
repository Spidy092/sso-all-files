'use strict';

/**
 * Seeder: Add account-ui and admin-ui clients to database
 * 
 * This seeder inserts the clients that exist in Keycloak into the auth-db.
 * Run with: npx sequelize-cli db:seed --seed 20260120-add-ui-clients.js
 * 
 * IMPORTANT: 
 * - Set GATEWAY_URL environment variable to your nginx gateway URL
 * - Set client secrets via environment variables
 */

module.exports = {
    up: async (queryInterface, Sequelize) => {
        const gatewayUrl = process.env.GATEWAY_URL || 'https://localhost';

        // Get realm_id for 'my-projects' realm
        const [realms] = await queryInterface.sequelize.query(
            `SELECT id FROM realms WHERE realm_name = 'my-projects' LIMIT 1`
        );

        if (!realms || realms.length === 0) {
            console.error('❌ Realm "my-projects" not found! Please create the realm first.');
            console.log('   Run: INSERT INTO realms (realm_name, display_name) VALUES (\'my-projects\', \'My Projects\');');
            throw new Error('Realm not found');
        }

        const realmId = realms[0].id;
        console.log(`📌 Using realm_id: ${realmId}`);
        console.log(`🌐 Using gateway URL: ${gatewayUrl}`);

        const clientsToInsert = [];

        // Check if account-ui exists
        const [existingAccount] = await queryInterface.sequelize.query(
            `SELECT id FROM clients WHERE client_key = 'account-ui' LIMIT 1`
        );

        if (!existingAccount || existingAccount.length === 0) {
            clientsToInsert.push({
                client_key: 'account-ui',
                realm_id: realmId,
                client_id: 'account-ui',
                client_secret: process.env.KEYCLOAK_ACCOUNT_UI_CLIENT_SECRET || 'CHANGE_ME_account_ui_secret',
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
            console.log('➕ Will insert account-ui');
        } else {
            console.log('⏭️  account-ui already exists, skipping');
        }

        // Check if admin-ui exists
        const [existingAdmin] = await queryInterface.sequelize.query(
            `SELECT id FROM clients WHERE client_key = 'admin-ui' LIMIT 1`
        );

        if (!existingAdmin || existingAdmin.length === 0) {
            clientsToInsert.push({
                client_key: 'admin-ui',
                realm_id: realmId,
                client_id: 'admin-ui',
                client_secret: process.env.KEYCLOAK_ADMIN_UI_CLIENT_SECRET || 'CHANGE_ME_admin_ui_secret',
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
            console.log('➕ Will insert admin-ui');
        } else {
            console.log('⏭️  admin-ui already exists, skipping');
        }

        if (clientsToInsert.length > 0) {
            await queryInterface.bulkInsert('clients', clientsToInsert);
            console.log(`✅ Inserted ${clientsToInsert.length} client(s)`);
        } else {
            console.log('ℹ️  No clients to insert');
        }
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.bulkDelete('clients', {
            client_key: ['account-ui', 'admin-ui']
        });
        console.log('✅ Removed account-ui and admin-ui clients');
    }
};
