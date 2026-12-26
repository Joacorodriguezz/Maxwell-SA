-- Noticias, trabajos y consultas: una fila por registro, con su contenido en JSON.
CREATE TABLE registros (lista TEXT NOT NULL, id TEXT NOT NULL, orden REAL NOT NULL, dato TEXT NOT NULL, PRIMARY KEY (lista, id));
CREATE INDEX registros_orden ON registros (lista, orden);
-- Marca del último guardado de cada lista, para que dos personas no se pisen.
CREATE TABLE versiones (lista TEXT PRIMARY KEY, marca TEXT NOT NULL);
-- Envíos recientes del formulario, para limitar los seguidos. Guarda una huella de la dirección, no la dirección.
CREATE TABLE envios (quien TEXT NOT NULL, cuando INTEGER NOT NULL);
CREATE INDEX envios_quien ON envios (quien, cuando);
CREATE INDEX envios_cuando ON envios (cuando);
