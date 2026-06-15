-- Primero, insertamos algunas categorías
INSERT INTO categorias (nombre, descripcion) VALUES ('Hamburguesas', 'Deliciosas hamburguesas a la parrilla');
INSERT INTO categorias (nombre, descripcion) VALUES ('Bebidas', 'Bebidas frías y refrescantes');
INSERT INTO categorias (nombre, descripcion) VALUES ('Postres', 'Postres dulces para el antojo');

-- Ahora insertamos productos (Asegúrate de que los IDs de categoría coincidan con los generados arriba)
-- Asumimos que los IDs de arriba son 1, 2, y 3.
INSERT INTO productos (nombre, descripcion, precio, stock, categoria_id) VALUES 
('Burger Clásica', 'Doble carne, queso cheddar, tomate y lechuga fresca.', 8.50, 50, 1),
('Burger BBQ Bacon', 'Carne premium, tocino crujiente, aros de cebolla y salsa BBQ.', 10.99, 30, 1),
('Coca Cola 500ml', 'Refresco helado en botella de vidrio.', 2.00, 100, 2),
('Jugo de Naranja', 'Jugo natural recién exprimido.', 3.50, 20, 2),
('Cheesecake de Fresa', 'Porción de tarta de queso con mermelada de fresas naturales.', 4.50, 15, 3),
('Helado de Vainilla', 'Helado artesanal con chispas de chocolate.', 3.00, 0, 3); -- Este sale como Agotado
