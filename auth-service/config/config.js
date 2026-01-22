// ════════════════════════════════════════════════════════════════════════════
// Sequelize CLI Configuration (config.js)
// ════════════════════════════════════════════════════════════════════════════
// This file is used by Sequelize CLI for migrations and seeds.
// It reads from environment variables for Docker compatibility.
// ════════════════════════════════════════════════════════════════════════════

module.exports = {
    development: {
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '1234',
        database: process.env.DB_NAME || 'authzotion_db',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        dialect: 'postgres',
        logging: console.log,
    },
    test: {
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_NAME || 'authzotion_db_test',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        dialect: 'postgres',
        logging: false,
    },
    production: {
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_NAME || 'authzotion_db',
        host: process.env.DB_HOST || 'postgres-auth',
        port: parseInt(process.env.DB_PORT || '5432'),
        dialect: 'postgres',
        logging: false,
    },
};
