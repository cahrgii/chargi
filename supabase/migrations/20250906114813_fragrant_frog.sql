-- =====================================================
-- FIREBET365.SQL - Base de données synchronisée avec Chargi.com
-- Système de recharge sécurisée de cartes bancaires et postales
-- Synchronisé avec Firebet365 et système D17
-- =====================================================

-- Supprimer les tables existantes si elles existent
DROP TABLE IF EXISTS user_transactions;
DROP TABLE IF EXISTS admin_transactions;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS shops;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS super_admin;
DROP TABLE IF EXISTS system_logs;

-- =====================================================
-- TABLE: super_admin
-- Super administrateur unique du système
-- =====================================================
CREATE TABLE super_admin (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL DEFAULT 'super_admin',
    password_hash VARCHAR(255) NOT NULL,
    balance DECIMAL(10,2) DEFAULT 50000.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    status ENUM('active', 'inactive') DEFAULT 'active'
);

-- =====================================================
-- TABLE: admins
-- Administrateurs qui gèrent les boutiques
-- =====================================================
CREATE TABLE admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    card_number VARCHAR(19) NOT NULL, -- Format: 1234 5678 9123 4567
    balance DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_by INT DEFAULT 1, -- Référence au super_admin
    
    INDEX idx_username (username),
    INDEX idx_card_number (card_number),
    INDEX idx_status (status)
);

-- =====================================================
-- TABLE: shops
-- Boutiques gérées par les administrateurs
-- =====================================================
CREATE TABLE shops (
    id INT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT NOT NULL,
    shop_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    card_number VARCHAR(19) NOT NULL, -- Format: 1234 5678 9123 4567
    balance DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE,
    INDEX idx_admin_id (admin_id),
    INDEX idx_username (username),
    INDEX idx_card_number (card_number),
    INDEX idx_status (status)
);

-- =====================================================
-- TABLE: users
-- Utilisateurs finaux des boutiques
-- =====================================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shop_id INT NOT NULL,
    username VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    card_number VARCHAR(19) NOT NULL, -- Format: 1234 5678 9123 4567
    balance DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_per_shop (shop_id, username),
    UNIQUE KEY unique_card_per_shop (shop_id, card_number),
    INDEX idx_shop_id (shop_id),
    INDEX idx_username (username),
    INDEX idx_card_number (card_number),
    INDEX idx_status (status)
);

-- =====================================================
-- TABLE: admin_transactions
-- Transactions entre super admin et admins, et entre admins et boutiques
-- =====================================================
CREATE TABLE admin_transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    from_type ENUM('super_admin', 'admin') NOT NULL,
    from_id INT NOT NULL,
    to_type ENUM('admin', 'shop') NOT NULL,
    to_id INT NOT NULL,
    transaction_type ENUM('transfer_to_admin', 'transfer_from_admin', 'transfer_to_shop', 'transfer_from_shop') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    fee DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    
    INDEX idx_from_type_id (from_type, from_id),
    INDEX idx_to_type_id (to_type, to_id),
    INDEX idx_transaction_type (transaction_type),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- TABLE: user_transactions
-- Transactions entre boutiques et utilisateurs (dépôts/retraits)
-- =====================================================
CREATE TABLE user_transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    shop_id INT NOT NULL,
    transaction_type ENUM('deposit', 'withdraw') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    fee DECIMAL(10,2) DEFAULT 0.00,
    final_amount DECIMAL(10,2) NOT NULL, -- Montant après commission
    status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_shop_id (shop_id),
    INDEX idx_transaction_type (transaction_type),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- TABLE: system_logs
-- Logs de toutes les actions du système pour audit
-- =====================================================
CREATE TABLE system_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_type ENUM('super_admin', 'admin', 'shop', 'user') NOT NULL,
    user_id INT NOT NULL,
    action_type ENUM('login', 'logout', 'create_user', 'update_user', 'delete_user', 'transaction', 'balance_update', 'password_change') NOT NULL,
    description TEXT NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_user_type_id (user_type, user_id),
    INDEX idx_action_type (action_type),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- INSERTION DES DONNÉES INITIALES
-- =====================================================

-- Super Admin
INSERT INTO super_admin (username, password_hash, balance) VALUES 
('super_admin', SHA2('super123', 256), 50000.00);

-- Admins
INSERT INTO admins (name, username, password_hash, card_number, balance) VALUES 
('Admin Principal', 'admin_principal', SHA2('admin123', 256), '1111 1111 1111 1111', 5000.00),
('Admin Secondaire', 'admin_secondaire', SHA2('admin2123', 256), '2222 2222 2222 2222', 3500.00);

-- Boutiques
INSERT INTO shops (admin_id, shop_name, username, password_hash, card_number, balance) VALUES 
(1, 'Boutique Firebet365', 'firebet365', SHA2('123456', 256), '1111 2222 3333 4444', 2450.75),
(1, 'Boutique Demo', 'demo_shop', SHA2('demo123', 256), '5555 6666 7777 8888', 1800.50),
(2, 'Boutique Test', 'test_shop', SHA2('test123', 256), '9999 0000 1111 2222', 3200.25);

-- Utilisateurs
INSERT INTO users (shop_id, username, password_hash, card_number, balance) VALUES 
(1, 'mohamed', SHA2('mohamed123', 256), '1234 5678 9123 4567', 150.50),
(1, 'sarah', SHA2('sarah123', 256), '9876 5432 1098 7654', 75.25),
(2, 'ahmed', SHA2('ahmed123', 256), '4567 8912 3456 7890', 200.00),
(2, 'fatima', SHA2('fatima123', 256), '1111 2222 3333 4444', 320.75),
(3, 'karim', SHA2('karim123', 256), '5555 6666 7777 8888', 180.00);

-- Transactions Admin (Admin → Boutique)
INSERT INTO admin_transactions (from_type, from_id, to_type, to_id, transaction_type, amount, status, description, created_at, completed_at) VALUES 
('admin', 1, 'shop', 1, 'transfer_to_shop', 1000.00, 'completed', 'Transfert de solde vers Boutique Firebet365', '2025-01-19 09:00:00', '2025-01-19 09:00:30'),
('admin', 1, 'shop', 2, 'transfer_to_shop', 800.00, 'completed', 'Transfert de solde vers Boutique Demo', '2025-01-18 14:30:00', '2025-01-18 14:30:15'),
('admin', 2, 'shop', 3, 'transfer_to_shop', 1500.00, 'completed', 'Transfert de solde vers Boutique Test', '2025-01-17 11:15:00', '2025-01-17 11:15:45');

-- Transactions Utilisateurs (Boutique → Utilisateur)
INSERT INTO user_transactions (user_id, shop_id, transaction_type, amount, fee, final_amount, status, description, created_at, completed_at) VALUES 
(1, 1, 'deposit', 100.00, 0.00, 100.00, 'completed', 'Recharge compte mohamed', '2025-01-20 10:15:00', '2025-01-20 10:15:30'),
(2, 1, 'withdraw', 50.00, 5.00, 45.00, 'completed', 'Retrait compte sarah', '2025-01-19 14:30:00', '2025-01-19 14:30:45'),
(1, 1, 'deposit', 75.00, 0.00, 75.00, 'completed', 'Recharge compte mohamed', '2025-01-18 16:45:00', '2025-01-18 16:45:15'),
(3, 2, 'deposit', 200.00, 0.00, 200.00, 'completed', 'Recharge compte ahmed', '2025-01-17 13:20:00', '2025-01-17 13:20:30'),
(5, 3, 'withdraw', 100.00, 10.00, 90.00, 'completed', 'Retrait compte karim', '2025-01-16 11:30:00', '2025-01-16 11:30:45');

-- Logs système
INSERT INTO system_logs (user_type, user_id, action_type, description, ip_address) VALUES 
('super_admin', 1, 'login', 'Connexion Super Admin', '192.168.1.100'),
('admin', 1, 'login', 'Connexion Admin Principal', '192.168.1.101'),
('shop', 1, 'login', 'Connexion Boutique Firebet365', '192.168.1.102'),
('admin', 1, 'transaction', 'Transfert 1000.00 TND vers Boutique Firebet365', '192.168.1.101'),
('shop', 1, 'transaction', 'Dépôt 100.00 TND pour utilisateur mohamed', '192.168.1.102');

-- =====================================================
-- VUES POUR FACILITER LES REQUÊTES
-- =====================================================

-- Vue: Toutes les transactions avec détails
CREATE VIEW v_all_transactions AS
SELECT 
    'admin_transaction' as source_type,
    at.id,
    at.created_at,
    CASE 
        WHEN at.from_type = 'super_admin' THEN 'Super Admin'
        WHEN at.from_type = 'admin' THEN a1.name
    END as from_name,
    CASE 
        WHEN at.to_type = 'admin' THEN a2.name
        WHEN at.to_type = 'shop' THEN s.shop_name
    END as to_name,
    at.transaction_type as type,
    at.amount,
    at.fee,
    at.status,
    at.description
FROM admin_transactions at
LEFT JOIN admins a1 ON at.from_type = 'admin' AND at.from_id = a1.id
LEFT JOIN admins a2 ON at.to_type = 'admin' AND at.to_id = a2.id
LEFT JOIN shops s ON at.to_type = 'shop' AND at.to_id = s.id

UNION ALL

SELECT 
    'user_transaction' as source_type,
    ut.id,
    ut.created_at,
    s.shop_name as from_name,
    u.username as to_name,
    ut.transaction_type as type,
    ut.amount,
    ut.fee,
    ut.status,
    ut.description
FROM user_transactions ut
JOIN users u ON ut.user_id = u.id
JOIN shops s ON ut.shop_id = s.id
ORDER BY created_at DESC;

-- Vue: Statistiques par boutique
CREATE VIEW v_shop_stats AS
SELECT 
    s.id,
    s.shop_name,
    s.username,
    s.balance as shop_balance,
    a.name as admin_name,
    COUNT(DISTINCT u.id) as user_count,
    COUNT(DISTINCT ut.id) as transaction_count,
    COALESCE(SUM(CASE WHEN ut.transaction_type = 'deposit' THEN ut.amount ELSE 0 END), 0) as total_deposits,
    COALESCE(SUM(CASE WHEN ut.transaction_type = 'withdraw' THEN ut.amount ELSE 0 END), 0) as total_withdrawals,
    COALESCE(SUM(u.balance), 0) as users_total_balance
FROM shops s
JOIN admins a ON s.admin_id = a.id
LEFT JOIN users u ON s.id = u.shop_id
LEFT JOIN user_transactions ut ON s.id = ut.shop_id AND ut.status = 'completed'
GROUP BY s.id, s.shop_name, s.username, s.balance, a.name;

-- Vue: Statistiques par admin
CREATE VIEW v_admin_stats AS
SELECT 
    a.id,
    a.name,
    a.username,
    a.balance as admin_balance,
    COUNT(DISTINCT s.id) as shop_count,
    COUNT(DISTINCT u.id) as total_users,
    COALESCE(SUM(s.balance), 0) as shops_total_balance,
    COALESCE(SUM(ut.amount), 0) as total_transaction_volume
FROM admins a
LEFT JOIN shops s ON a.id = s.admin_id
LEFT JOIN users u ON s.id = u.shop_id
LEFT JOIN user_transactions ut ON s.id = ut.shop_id AND ut.status = 'completed'
GROUP BY a.id, a.name, a.username, a.balance;

-- =====================================================
-- PROCÉDURES STOCKÉES POUR LES OPÉRATIONS COURANTES
-- =====================================================

DELIMITER //

-- Procédure: Effectuer un dépôt
CREATE PROCEDURE sp_make_deposit(
    IN p_user_id INT,
    IN p_amount DECIMAL(10,2),
    IN p_description TEXT
)
BEGIN
    DECLARE v_shop_id INT;
    DECLARE v_shop_balance DECIMAL(10,2);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Récupérer l'ID de la boutique et vérifier le solde
    SELECT shop_id INTO v_shop_id FROM users WHERE id = p_user_id;
    SELECT balance INTO v_shop_balance FROM shops WHERE id = v_shop_id;
    
    -- Vérifier si la boutique a assez de solde
    IF v_shop_balance < p_amount THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Solde boutique insuffisant';
    END IF;
    
    -- Créer la transaction
    INSERT INTO user_transactions (user_id, shop_id, transaction_type, amount, fee, final_amount, status, description)
    VALUES (p_user_id, v_shop_id, 'deposit', p_amount, 0.00, p_amount, 'completed', p_description);
    
    -- Mettre à jour les soldes
    UPDATE users SET balance = balance + p_amount, updated_at = CURRENT_TIMESTAMP WHERE id = p_user_id;
    UPDATE shops SET balance = balance - p_amount, updated_at = CURRENT_TIMESTAMP WHERE id = v_shop_id;
    
    COMMIT;
END //

-- Procédure: Effectuer un retrait
CREATE PROCEDURE sp_make_withdrawal(
    IN p_user_id INT,
    IN p_amount DECIMAL(10,2),
    IN p_description TEXT
)
BEGIN
    DECLARE v_shop_id INT;
    DECLARE v_user_balance DECIMAL(10,2);
    DECLARE v_fee DECIMAL(10,2);
    DECLARE v_final_amount DECIMAL(10,2);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Récupérer les informations
    SELECT shop_id, balance INTO v_shop_id, v_user_balance FROM users WHERE id = p_user_id;
    
    -- Calculer la commission (10%)
    SET v_fee = p_amount * 0.10;
    SET v_final_amount = p_amount - v_fee;
    
    -- Vérifier si l'utilisateur a assez de solde
    IF v_user_balance < p_amount THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Solde utilisateur insuffisant';
    END IF;
    
    -- Créer la transaction
    INSERT INTO user_transactions (user_id, shop_id, transaction_type, amount, fee, final_amount, status, description)
    VALUES (p_user_id, v_shop_id, 'withdraw', p_amount, v_fee, v_final_amount, 'completed', p_description);
    
    -- Mettre à jour les soldes
    UPDATE users SET balance = balance - p_amount, updated_at = CURRENT_TIMESTAMP WHERE id = p_user_id;
    UPDATE shops SET balance = balance + v_final_amount, updated_at = CURRENT_TIMESTAMP WHERE id = v_shop_id;
    
    COMMIT;
END //

-- Procédure: Transfert admin vers boutique
CREATE PROCEDURE sp_admin_to_shop_transfer(
    IN p_admin_id INT,
    IN p_shop_id INT,
    IN p_amount DECIMAL(10,2),
    IN p_description TEXT
)
BEGIN
    DECLARE v_admin_balance DECIMAL(10,2);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Vérifier le solde admin
    SELECT balance INTO v_admin_balance FROM admins WHERE id = p_admin_id;
    
    IF v_admin_balance < p_amount THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Solde admin insuffisant';
    END IF;
    
    -- Créer la transaction
    INSERT INTO admin_transactions (from_type, from_id, to_type, to_id, transaction_type, amount, status, description)
    VALUES ('admin', p_admin_id, 'shop', p_shop_id, 'transfer_to_shop', p_amount, 'completed', p_description);
    
    -- Mettre à jour les soldes
    UPDATE admins SET balance = balance - p_amount, updated_at = CURRENT_TIMESTAMP WHERE id = p_admin_id;
    UPDATE shops SET balance = balance + p_amount, updated_at = CURRENT_TIMESTAMP WHERE id = p_shop_id;
    
    COMMIT;
END //

DELIMITER ;

-- =====================================================
-- TRIGGERS POUR L'AUDIT ET LA SYNCHRONISATION
-- =====================================================

DELIMITER //

-- Trigger: Log des connexions
CREATE TRIGGER tr_log_admin_login
AFTER UPDATE ON admins
FOR EACH ROW
BEGIN
    IF NEW.last_login != OLD.last_login THEN
        INSERT INTO system_logs (user_type, user_id, action_type, description)
        VALUES ('admin', NEW.id, 'login', CONCAT('Connexion admin: ', NEW.name));
    END IF;
END //

-- Trigger: Log des transactions utilisateurs
CREATE TRIGGER tr_log_user_transaction
AFTER INSERT ON user_transactions
FOR EACH ROW
BEGIN
    INSERT INTO system_logs (user_type, user_id, action_type, description)
    VALUES ('shop', NEW.shop_id, 'transaction', 
            CONCAT('Transaction ', NEW.transaction_type, ' de ', NEW.amount, ' TND pour utilisateur ID ', NEW.user_id));
END //

-- Trigger: Log des transactions admin
CREATE TRIGGER tr_log_admin_transaction
AFTER INSERT ON admin_transactions
FOR EACH ROW
BEGIN
    INSERT INTO system_logs (user_type, user_id, action_type, description)
    VALUES (NEW.from_type, NEW.from_id, 'transaction', 
            CONCAT('Transaction ', NEW.transaction_type, ' de ', NEW.amount, ' TND'));
END //

DELIMITER ;

-- =====================================================
-- INDEX POUR OPTIMISATION DES PERFORMANCES
-- =====================================================

-- Index composites pour les requêtes fréquentes
CREATE INDEX idx_user_transactions_user_date ON user_transactions(user_id, created_at DESC);
CREATE INDEX idx_user_transactions_shop_date ON user_transactions(shop_id, created_at DESC);
CREATE INDEX idx_admin_transactions_date ON admin_transactions(created_at DESC);
CREATE INDEX idx_system_logs_date ON system_logs(created_at DESC);

-- =====================================================
-- REQUÊTES D'EXEMPLE POUR SYNCHRONISATION
-- =====================================================

-- Récupérer toutes les transactions d'aujourd'hui
-- SELECT * FROM v_all_transactions WHERE DATE(created_at) = CURDATE();

-- Statistiques globales du système
-- SELECT 
--     (SELECT COUNT(*) FROM admins WHERE status = 'active') as active_admins,
--     (SELECT COUNT(*) FROM shops WHERE status = 'active') as active_shops,
--     (SELECT COUNT(*) FROM users WHERE status = 'active') as active_users,
--     (SELECT SUM(balance) FROM admins) as total_admin_balance,
--     (SELECT SUM(balance) FROM shops) as total_shop_balance,
--     (SELECT SUM(balance) FROM users) as total_user_balance;

-- Volume des transactions par jour
-- SELECT 
--     DATE(created_at) as transaction_date,
--     COUNT(*) as transaction_count,
--     SUM(amount) as total_volume
-- FROM v_all_transactions 
-- GROUP BY DATE(created_at) 
-- ORDER BY transaction_date DESC;

-- =====================================================
-- FIN DU FICHIER firebet365.sql
-- Dernière synchronisation: 2025-01-20 02:00:00
-- =====================================================