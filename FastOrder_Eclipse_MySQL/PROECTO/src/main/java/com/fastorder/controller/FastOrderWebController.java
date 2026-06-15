package com.fastorder.controller;

import com.fastorder.service.CategoriaService;
import com.fastorder.service.ProductoService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FastOrderWebController {

    private final ProductoService productoService;
    private final CategoriaService categoriaService;

    // Inyección de dependencias por constructor
    public FastOrderWebController(ProductoService productoService, CategoriaService categoriaService) {
        this.productoService = productoService;
        this.categoriaService = categoriaService;
    }

    /**
     * Mapeo para la página principal del menú.
     * Retorna la vista "index" y le envía la lista de productos y categorías.
     */
    @GetMapping("/")
    public String mostrarPaginaPrincipal(Model model) {
        // Obtenemos los datos desde nuestros servicios Java directamente (sin pasar por HTTP)
        model.addAttribute("productos", productoService.listar());
        model.addAttribute("categorias", categoriaService.listar());
        
        // Retorna "index", que Spring Boot buscará en src/main/resources/templates/index.html
        return "index";
    }
}
