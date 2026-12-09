/*
  作者：梁铭巨
  学号：24002120401
  建立时间：2026-12-09
  使用大模型：Kimi-K3.1-Pro
  功能名称：MySQL 连接、自动建表与种子初始化
*/

const lmj_path = require('node:path');
const lmj_dotenv = require('dotenv');
const lmj_mysql = require('mysql2/promise');
const {
  lmj_categories,
  lmj_users,
  lmj_articles,
  lmj_news,
  lmj_gallery,
  lmj_favorites
} = require('./seed-data');

lmj_dotenv.config({ path: lmj_path.join(__dirname, '.env'), quiet: true });

const lmj_databaseName = process.env.DB_NAME || 'lmj_fullstack';
const lmj_dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: lmj_databaseName,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
  dateStrings: true
};
const lmj_dbState = {
  connected: false,
  databaseVersion: null,
  initialized: false
};
let lmj_pool = null;

const lmj_createTableStatements = [
  `CREATE TABLE IF NOT EXISTS lmj_categories (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_name VARCHAR(50) NOT NULL,
    lmj_slug VARCHAR(60) NOT NULL,
    lmj_sort INT NOT NULL DEFAULT 0,
    lmj_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY lmj_uq_categories_name (lmj_name),
    UNIQUE KEY lmj_uq_categories_slug (lmj_slug),
    KEY lmj_idx_categories_sort (lmj_sort)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_username VARCHAR(30) NOT NULL,
    lmj_password CHAR(64) NOT NULL,
    lmj_salt CHAR(32) NOT NULL,
    lmj_email VARCHAR(120) NOT NULL,
    lmj_avatar VARCHAR(255) NOT NULL DEFAULT 'images/ahri.jpg',
    lmj_role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
    lmj_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY lmj_uq_users_username (lmj_username),
    UNIQUE KEY lmj_uq_users_email (lmj_email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_articles (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_title VARCHAR(160) NOT NULL,
    lmj_category_id INT UNSIGNED NOT NULL,
    lmj_summary VARCHAR(500) NOT NULL,
    lmj_content MEDIUMTEXT NOT NULL,
    lmj_cover VARCHAR(255) NOT NULL DEFAULT 'images/ahri.jpg',
    lmj_author VARCHAR(60) NOT NULL,
    lmj_views INT UNSIGNED NOT NULL DEFAULT 0,
    lmj_likes INT UNSIGNED NOT NULL DEFAULT 0,
    lmj_is_top TINYINT(1) NOT NULL DEFAULT 0,
    lmj_status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
    lmj_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY lmj_idx_articles_category (lmj_category_id),
    KEY lmj_idx_articles_status_created (lmj_status, lmj_created_at),
    KEY lmj_idx_articles_views (lmj_views),
    KEY lmj_idx_articles_likes (lmj_likes),
    CONSTRAINT lmj_fk_articles_category FOREIGN KEY (lmj_category_id)
      REFERENCES lmj_categories (id) ON UPDATE CASCADE ON DELETE RESTRICT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_news (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_title VARCHAR(180) NOT NULL,
    lmj_summary VARCHAR(500) NOT NULL,
    lmj_content TEXT NOT NULL,
    lmj_source VARCHAR(100) NOT NULL,
    lmj_publish_time DATETIME NOT NULL,
    lmj_cover_img VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    KEY lmj_idx_news_publish_time (lmj_publish_time)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_gallery (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_title VARCHAR(160) NOT NULL,
    lmj_description VARCHAR(500) NOT NULL,
    lmj_img_url VARCHAR(255) NOT NULL,
    lmj_category VARCHAR(60) NOT NULL,
    lmj_create_time DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY lmj_idx_gallery_create_time (lmj_create_time),
    KEY lmj_idx_gallery_category (lmj_category)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_favorites (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_user_id INT UNSIGNED NOT NULL,
    lmj_article_id INT UNSIGNED NOT NULL,
    lmj_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY lmj_uq_favorites_user_article (lmj_user_id, lmj_article_id),
    KEY lmj_idx_favorites_article (lmj_article_id),
    CONSTRAINT lmj_fk_favorites_user FOREIGN KEY (lmj_user_id)
      REFERENCES lmj_users (id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT lmj_fk_favorites_article FOREIGN KEY (lmj_article_id)
      REFERENCES lmj_articles (id) ON UPDATE CASCADE ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

// 函数功能：校验数据库名称只能包含安全的字母、数字和下划线
function lmj_assertDatabaseName(lmj_name) {
  if (!/^[A-Za-z0-9_]+$/.test(lmj_name)) {
    throw new Error('DB_NAME 仅允许字母、数字和下划线');
  }
}

// 函数功能：创建数据库、业务表并以 INSERT IGNORE 写入完整种子数据
async function lmj_initDatabase() {
  lmj_assertDatabaseName(lmj_databaseName);
  const lmj_serverConnection = await lmj_mysql.createConnection({
    host: lmj_dbConfig.host,
    port: lmj_dbConfig.port,
    user: lmj_dbConfig.user,
    password: lmj_dbConfig.password,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: lmj_dbConfig.allowPublicKeyRetrieval
  });
  try {
    await lmj_serverConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${lmj_databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await lmj_serverConnection.end();
  }

  if (!lmj_pool) {
    lmj_pool = lmj_mysql.createPool({
      ...lmj_dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true
    });
  }

  const lmj_versionRows = await lmj_pool.query('SELECT VERSION() AS version');
  lmj_dbState.databaseVersion = lmj_versionRows[0][0].version;
  for (const lmj_statement of lmj_createTableStatements) {
    await lmj_pool.query(lmj_statement);
  }

  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_categories (id,lmj_name,lmj_slug,lmj_sort,lmj_created_at) VALUES ?',
    [lmj_categories]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_users (id,lmj_username,lmj_password,lmj_salt,lmj_email,lmj_avatar,lmj_role,lmj_created_at) VALUES ?',
    [lmj_users]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_articles (id,lmj_title,lmj_category_id,lmj_summary,lmj_content,lmj_cover,lmj_author,lmj_views,lmj_likes,lmj_is_top,lmj_status,lmj_created_at) VALUES ?',
    [lmj_articles]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_news (id,lmj_title,lmj_summary,lmj_content,lmj_source,lmj_publish_time,lmj_cover_img) VALUES ?',
    [lmj_news]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_gallery (id,lmj_title,lmj_description,lmj_img_url,lmj_category,lmj_create_time) VALUES ?',
    [lmj_gallery]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_favorites (id,lmj_user_id,lmj_article_id,lmj_created_at) VALUES ?',
    [lmj_favorites]
  );
  lmj_dbState.connected = true;
  lmj_dbState.initialized = true;
}

// 函数功能：获取已初始化的数据库连接池，未初始化时给出明确错误
function lmj_getPool() {
  if (!lmj_pool) {
    throw new Error('数据库连接池尚未就绪，请检查数据库配置');
  }
  return lmj_pool;
}

// 函数功能：实际探测数据库连接与版本，连接失败时保持接口可访问
async function lmj_checkDatabase() {
  if (!lmj_pool) {
    lmj_dbState.connected = false;
    return { connected: false, databaseVersion: lmj_dbState.databaseVersion };
  }
  try {
    const lmj_rows = await lmj_pool.query('SELECT VERSION() AS version');
    lmj_dbState.connected = true;
    lmj_dbState.databaseVersion = lmj_rows[0][0].version;
  } catch (lmj_error) {
    lmj_dbState.connected = false;
    console.error('[数据库健康检查失败]', lmj_error.code || 'UNKNOWN', lmj_error.message);
  }
  return {
    connected: lmj_dbState.connected,
    databaseVersion: lmj_dbState.databaseVersion
  };
}

// 函数功能：使用指定账号执行真实 MySQL 连接测试并返回非敏感连接信息
async function lmj_testDatabase(lmj_username, lmj_password) {
  const lmj_actualUsername = String(lmj_username || '').trim() || 'root';
  const lmj_actualPassword = lmj_password === '' || lmj_password === undefined
    ? lmj_dbConfig.password
    : String(lmj_password);
  let lmj_connection = null;
  try {
    lmj_connection = await lmj_mysql.createConnection({
      host: lmj_dbConfig.host,
      port: lmj_dbConfig.port,
      user: lmj_actualUsername,
      password: lmj_actualPassword,
      database: lmj_databaseName,
      charset: 'utf8mb4',
      allowPublicKeyRetrieval: lmj_dbConfig.allowPublicKeyRetrieval,
      connectTimeout: 8000
    });
    const lmj_versionResult = await lmj_connection.execute('SELECT VERSION() AS version');
    const lmj_tableResult = await lmj_connection.execute(
      'SELECT COUNT(*) AS tableCount FROM information_schema.tables WHERE table_schema = ?',
      [lmj_databaseName]
    );
    return {
      version: lmj_versionResult[0][0].version,
      host: lmj_dbConfig.host,
      database: lmj_databaseName,
      tableCount: Number(lmj_tableResult[0][0].tableCount)
    };
  } finally {
    if (lmj_connection) {
      await lmj_connection.end();
    }
  }
}

// 函数功能：返回不含用户名和密码的数据库公开配置
function lmj_getPublicDatabaseInfo() {
  return {
    host: lmj_dbConfig.host,
    database: lmj_databaseName,
    port: lmj_dbConfig.port
  };
}

// 函数功能：获取数据库初始化状态副本，避免外部直接修改内部状态
function lmj_getDatabaseStatus() {
  return { ...lmj_dbState };
}

module.exports = {
  lmj_initDatabase,
  lmj_getPool,
  lmj_checkDatabase,
  lmj_testDatabase,
  lmj_getPublicDatabaseInfo,
  lmj_getDatabaseStatus
};
