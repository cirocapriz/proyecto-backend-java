package com.techlab.libreria_api.productos;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class LibroService {

    private final LibroRepository libroRepository;

    public LibroService(LibroRepository libroRepository) {
        this.libroRepository = libroRepository;
    }

    public List<Libro> listarLibros(String buscar) {
        if (buscar != null && !buscar.isBlank()) {
            return libroRepository.findByTituloContainingIgnoreCaseOrAutorContainingIgnoreCase(buscar, buscar);
        }
        return libroRepository.findAll();
    }

    public Libro buscarPorId(Long id) {
        return libroRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No se encontró un libro con ID: " + id));
    }

    public Libro crearLibro(Libro libro) {
        validarDatosLibro(libro);
        return libroRepository.save(libro);
    }

    public Libro actualizarLibro(Long id, Libro datosActualizados) {
        validarDatosLibro(datosActualizados);
        Libro existente = buscarPorId(id);

        existente.setTitulo(datosActualizados.getTitulo());
        existente.setAutor(datosActualizados.getAutor());
        existente.setCategoria(datosActualizados.getCategoria());
        existente.setImagenUrl(datosActualizados.getImagenUrl());
        existente.setDescripcion(datosActualizados.getDescripcion());
        existente.setPrecio(datosActualizados.getPrecio());
        existente.setStock(datosActualizados.getStock());

        return libroRepository.save(existente);
    }

    public void eliminarLibro(Long id) {
        Libro existente = buscarPorId(id);
        libroRepository.delete(existente);
    }

    private void validarDatosLibro(Libro libro) {
        if (libro.getPrecio() == null || libro.getPrecio() < 0) {
            throw new IllegalArgumentException("El precio no puede ser negativo.");
        }
        if (libro.getStock() == null || libro.getStock() < 0) {
            throw new IllegalArgumentException("El stock no puede ser negativo.");
        }
    }
}