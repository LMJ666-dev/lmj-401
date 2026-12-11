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
  lmj_favorites,
  lmj_banners,
  lmj_matches,
  lmj_runes,
  lmj_esports_items,
  lmj_messages,
  lmj_friends,
  lmj_shop_items,
  lmj_dynamics,
  lmj_profile_data,
  lmj_mate_requests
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_banners (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_title VARCHAR(80) NOT NULL,
    lmj_subtitle VARCHAR(160) NOT NULL,
    lmj_button_text VARCHAR(40) NOT NULL DEFAULT '立即参与',
    lmj_image VARCHAR(255) NOT NULL,
    lmj_link VARCHAR(255) NOT NULL DEFAULT '#',
    lmj_sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY lmj_idx_banners_sort (lmj_sort)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_matches (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_event VARCHAR(80) NOT NULL,
    lmj_team_a VARCHAR(40) NOT NULL,
    lmj_logo_a VARCHAR(255) NOT NULL,
    lmj_score_a INT NOT NULL DEFAULT 0,
    lmj_team_b VARCHAR(40) NOT NULL,
    lmj_logo_b VARCHAR(255) NOT NULL,
    lmj_score_b INT NOT NULL DEFAULT 0,
    lmj_status VARCHAR(20) NOT NULL DEFAULT '未开始',
    lmj_time_text VARCHAR(40) NOT NULL,
    lmj_sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY lmj_idx_matches_sort (lmj_sort)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_runes (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_tier VARCHAR(20) NOT NULL DEFAULT '综合',
    lmj_rank_no INT NOT NULL,
    lmj_name VARCHAR(60) NOT NULL,
    lmj_score DECIMAL(3,1) NOT NULL DEFAULT 0.0,
    lmj_win_rate DECIMAL(5,2) NOT NULL DEFAULT 0.0,
    lmj_icon VARCHAR(255) NOT NULL,
    lmj_heroes TEXT NOT NULL,
    lmj_update_text VARCHAR(20) NOT NULL DEFAULT '12-09',
    PRIMARY KEY (id),
    KEY lmj_idx_runes_tier_rank (lmj_tier, lmj_rank_no)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_esports_items (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_type VARCHAR(20) NOT NULL,
    lmj_title VARCHAR(160) NOT NULL,
    lmj_content TEXT NOT NULL,
    lmj_author VARCHAR(60) NOT NULL,
    lmj_likes INT UNSIGNED NOT NULL DEFAULT 0,
    lmj_image VARCHAR(255) NOT NULL DEFAULT '',
    lmj_date_text VARCHAR(20) NOT NULL DEFAULT '',
    lmj_sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY lmj_idx_esports_type_sort (lmj_type, lmj_sort)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_messages (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_name VARCHAR(60) NOT NULL,
    lmj_avatar VARCHAR(255) NOT NULL,
    lmj_preview VARCHAR(300) NOT NULL,
    lmj_time_text VARCHAR(30) NOT NULL,
    lmj_badge INT NOT NULL DEFAULT 0,
    lmj_is_ai TINYINT(1) NOT NULL DEFAULT 0,
    lmj_sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY lmj_idx_messages_sort (lmj_sort)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_friends (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_name VARCHAR(60) NOT NULL,
    lmj_avatar VARCHAR(255) NOT NULL,
    lmj_level INT NOT NULL DEFAULT 1,
    lmj_tier VARCHAR(30) NOT NULL DEFAULT '未定级',
    lmj_status_text VARCHAR(20) NOT NULL DEFAULT '游戏离线',
    lmj_status_color VARCHAR(20) NOT NULL DEFAULT 'offline',
    lmj_sub_text VARCHAR(100) NOT NULL DEFAULT '',
    lmj_team_tag VARCHAR(60) NOT NULL DEFAULT '',
    lmj_sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY lmj_idx_friends_sort (lmj_sort)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_shop_items (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_category VARCHAR(40) NOT NULL,
    lmj_name VARCHAR(120) NOT NULL,
    lmj_champion VARCHAR(60) NOT NULL DEFAULT '',
    lmj_price INT NOT NULL DEFAULT 0,
    lmj_price_unit VARCHAR(10) NOT NULL DEFAULT 'Q币',
    lmj_image VARCHAR(255) NOT NULL,
    lmj_tag VARCHAR(30) NOT NULL DEFAULT '',
    lmj_sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY lmj_idx_shop_category_sort (lmj_category, lmj_sort)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_dynamics (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_game VARCHAR(40) NOT NULL,
    lmj_time_text VARCHAR(30) NOT NULL,
    lmj_title VARCHAR(120) NOT NULL,
    lmj_detail VARCHAR(200) NOT NULL DEFAULT '',
    lmj_image VARCHAR(255) NOT NULL,
    lmj_type VARCHAR(20) NOT NULL DEFAULT 'game',
    lmj_sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY lmj_idx_dynamics_type_sort (lmj_type, lmj_sort)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_profile_data (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_key VARCHAR(40) NOT NULL,
    lmj_data MEDIUMTEXT NOT NULL,
    lmj_sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY lmj_uq_profile_data_key (lmj_key)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS lmj_mate_requests (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    lmj_username VARCHAR(30) NOT NULL,
    lmj_option VARCHAR(60) NOT NULL,
    lmj_agreed TINYINT(1) NOT NULL DEFAULT 0,
    lmj_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY lmj_idx_mate_created (lmj_created_at)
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
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_banners (id,lmj_title,lmj_subtitle,lmj_button_text,lmj_image,lmj_link,lmj_sort) VALUES ?',
    [lmj_banners]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_matches (id,lmj_event,lmj_team_a,lmj_logo_a,lmj_score_a,lmj_team_b,lmj_logo_b,lmj_score_b,lmj_status,lmj_time_text,lmj_sort) VALUES ?',
    [lmj_matches]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_runes (id,lmj_tier,lmj_rank_no,lmj_name,lmj_score,lmj_win_rate,lmj_icon,lmj_heroes,lmj_update_text) VALUES ?',
    [lmj_runes]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_esports_items (id,lmj_type,lmj_title,lmj_content,lmj_author,lmj_likes,lmj_image,lmj_date_text,lmj_sort) VALUES ?',
    [lmj_esports_items]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_messages (id,lmj_name,lmj_avatar,lmj_preview,lmj_time_text,lmj_badge,lmj_is_ai,lmj_sort) VALUES ?',
    [lmj_messages]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_friends (id,lmj_name,lmj_avatar,lmj_level,lmj_tier,lmj_status_text,lmj_status_color,lmj_sub_text,lmj_team_tag,lmj_sort) VALUES ?',
    [lmj_friends]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_shop_items (id,lmj_category,lmj_name,lmj_champion,lmj_price,lmj_price_unit,lmj_image,lmj_tag,lmj_sort) VALUES ?',
    [lmj_shop_items]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_dynamics (id,lmj_game,lmj_time_text,lmj_title,lmj_detail,lmj_image,lmj_type,lmj_sort) VALUES ?',
    [lmj_dynamics]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_profile_data (id,lmj_key,lmj_data,lmj_sort) VALUES ?',
    [lmj_profile_data]
  );
  await lmj_pool.query(
    'INSERT IGNORE INTO lmj_mate_requests (id,lmj_username,lmj_option,lmj_agreed,lmj_created_at) VALUES ?',
    [lmj_mate_requests]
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
