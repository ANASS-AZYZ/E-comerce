UPDATE stores
SET currency = 'MAD'
WHERE currency IS NULL OR TRIM(currency) = '';

ALTER TABLE stores
    MODIFY currency varchar(8) NOT NULL DEFAULT 'MAD';
