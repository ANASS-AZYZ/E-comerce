ALTER TABLE products
    ADD COLUMN category varchar(100) NOT NULL DEFAULT 'Featured',
    ADD COLUMN stock int NOT NULL DEFAULT 0;
