ALTER TABLE stores ADD COLUMN IF NOT EXISTS name varchar(160);
ALTER TABLE stores ADD COLUMN IF NOT EXISTS logo varchar(500);
ALTER TABLE stores ADD COLUMN IF NOT EXISTS primary_color varchar(20) DEFAULT '#f97316';
ALTER TABLE stores ADD COLUMN IF NOT EXISTS status varchar(30) DEFAULT 'ACTIVE';

UPDATE stores
SET name = slug
WHERE name IS NULL OR TRIM(name) = '';

UPDATE stores
SET primary_color = '#f97316'
WHERE primary_color IS NULL OR TRIM(primary_color) = '';

UPDATE stores
SET status = 'ACTIVE'
WHERE status IS NULL OR TRIM(status) = '';

ALTER TABLE stores ALTER COLUMN name SET NOT NULL;
ALTER TABLE stores ALTER COLUMN primary_color SET NOT NULL;
ALTER TABLE stores ALTER COLUMN status SET NOT NULL;
