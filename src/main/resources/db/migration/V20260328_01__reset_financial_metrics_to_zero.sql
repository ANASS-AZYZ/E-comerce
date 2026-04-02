-- Reset Store-y financial metrics to zero and enforce default values.
-- Authoritative financial columns are in store_subscriptions.

UPDATE store_subscriptions
SET balance = 0.00,
    due_amount = 0.00,
    ai_credit = 0;

ALTER TABLE store_subscriptions
    MODIFY COLUMN balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    MODIFY COLUMN due_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    MODIFY COLUMN ai_credit INT NOT NULL DEFAULT 0;

-- Compatibility block: if financial columns exist in stores, reset them too.
SET @schema_name := DATABASE();

SET @has_balance := (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @schema_name
      AND TABLE_NAME = 'stores'
      AND COLUMN_NAME = 'balance'
);

SET @has_due_amount := (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @schema_name
      AND TABLE_NAME = 'stores'
      AND COLUMN_NAME = 'due_amount'
);

SET @has_ai_credits := (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @schema_name
      AND TABLE_NAME = 'stores'
      AND COLUMN_NAME = 'ai_credits'
);

SET @can_update_stores := (@has_balance = 1 AND @has_due_amount = 1 AND @has_ai_credits = 1);
SET @sql := IF(
    @can_update_stores,
    'UPDATE stores SET balance = 0.00, due_amount = 0.00, ai_credits = 0',
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql := IF(
    @has_balance = 1,
    'ALTER TABLE stores MODIFY COLUMN balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00',
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql := IF(
    @has_due_amount = 1,
    'ALTER TABLE stores MODIFY COLUMN due_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00',
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql := IF(
    @has_ai_credits = 1,
    'ALTER TABLE stores MODIFY COLUMN ai_credits INT NOT NULL DEFAULT 0',
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
