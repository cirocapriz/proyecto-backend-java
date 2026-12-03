package com.techlab.libreria_api.pedidos;

import com.techlab.libreria_api.excepciones.StockInsuficienteException;
import com.techlab.libreria_api.pedidos.PedidoRequest.ItemPedidoRequest;
import com.techlab.libreria_api.productos.Libro;
import com.techlab.libreria_api.productos.LibroRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final LibroRepository libroRepository;

    public PedidoService(PedidoRepository pedidoRepository, LibroRepository libroRepository) {
        this.pedidoRepository = pedidoRepository;
        this.libroRepository = libroRepository;
    }

    @Transactional
    public Pedido crearPedido(PedidoRequest request) {
        if (request.getUsuarioId() == null) {
            throw new IllegalArgumentException("El usuarioId es obligatorio.");
        }
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("El pedido debe incluir al menos un libro.");
        }

        Pedido pedido = new Pedido();
        pedido.setUsuarioId(request.getUsuarioId());
        pedido.setFecha(LocalDateTime.now());
        pedido.setEstado("PENDIENTE");

        double totalPedido = 0.0;

        for (ItemPedidoRequest itemReq : request.getItems()) {
            if (itemReq.getCantidad() == null || itemReq.getCantidad() <= 0) {
                throw new IllegalArgumentException("La cantidad debe ser mayor a 0.");
            }

            Libro libro = libroRepository.findById(itemReq.getProductoId())
                    .orElseThrow(() -> new RuntimeException("No se encontró el libro con ID: " + itemReq.getProductoId()));

            if (libro.getStock() < itemReq.getCantidad()) {
                throw new StockInsuficienteException(
                        "Stock insuficiente para '" + libro.getTitulo() + "'. Disponible: " + libro.getStock()
                );
            }

            libro.setStock(libro.getStock() - itemReq.getCantidad());
            libroRepository.save(libro);

            double subtotal = libro.getPrecio() * itemReq.getCantidad();
            totalPedido += subtotal;

            LineaPedido linea = new LineaPedido(libro, itemReq.getCantidad(), subtotal, pedido);
            pedido.getItems().add(linea);
        }

        pedido.setTotal(totalPedido);
        return pedidoRepository.save(pedido);
    }

    public List<Pedido> listarPedidos() {
        return pedidoRepository.findAll();
    }

    public List<Pedido> listarPedidosPorUsuario(Long usuarioId) {
        return pedidoRepository.findByUsuarioIdOrderByFechaDesc(usuarioId);
    }
}