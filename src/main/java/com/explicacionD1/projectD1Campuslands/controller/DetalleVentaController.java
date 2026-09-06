package com.explicacionD1.projectD1Campuslands.controller;

import com.explicacionD1.projectD1Campuslands.dto.request.DetalleVentaRequest;
import com.explicacionD1.projectD1Campuslands.dto.response.DetalleVentaResponse;
import com.explicacionD1.projectD1Campuslands.service.DetalleVentaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
//http:localhost/api/detalle
@RequestMapping("/api/detalle")
@RequiredArgsConstructor
@Validated
@Tag(name = "Detalle de venta", description = "Gestiona los detalles asociados a las ventas")
public class DetalleVentaController {
    private final DetalleVentaService detalleVentaService;

    @PostMapping
    @Operation(summary = "Crear detalle de venta")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Detalle creado exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos")
    })
    public ResponseEntity<DetalleVentaResponse> crear(@Valid @RequestBody DetalleVentaRequest dto){
        System.out.println("ENTRA");
        return ResponseEntity.status(HttpStatus.CREATED).body(detalleVentaService.crear(dto));
    }

    @GetMapping
    @Operation(summary = "Listar detalles de venta")
    @ApiResponse(responseCode = "200", description = "Detalles consultados exitosamente")
    public ResponseEntity<List<DetalleVentaResponse>> listar(){
        return ResponseEntity.ok(detalleVentaService.listarTodos());
    }
    //http://localhost:8080/api/detalle/2
    @GetMapping("/{id}")
        @Operation(summary = "Consultar detalle por ID")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Detalle encontrado"),
            @ApiResponse(responseCode = "404", description = "Detalle no encontrado")
        })
        public ResponseEntity<DetalleVentaResponse> obtenerPorId(
            @Parameter(description = "ID del detalle", example = "1")
            @PathVariable Long id){
        return ResponseEntity.ok(detalleVentaService.buscarPorId(id));
    }
    //http://localhost:8080/api/detalle/2
    @PutMapping("/{id}")
        @Operation(summary = "Actualizar detalle de venta")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Detalle actualizado exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "404", description = "Detalle no encontrado")
        })
    public ResponseEntity<DetalleVentaResponse> actualizar(@PathVariable Long id,@Valid @RequestBody DetalleVentaRequest dto){
        return ResponseEntity.ok(detalleVentaService.actualizar(id, dto));
    }
    @DeleteMapping("/{id}")
        @Operation(summary = "Eliminar detalle de venta")
        @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Detalle eliminado exitosamente"),
            @ApiResponse(responseCode = "404", description = "Detalle no encontrado")
        })
    public ResponseEntity<Void> eliminar(@PathVariable Long id){
        detalleVentaService.eliminar(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
    //http://localhost:8080/api/detalle/producto/2
    @GetMapping("/producto/{id}")
        @Operation(summary = "Listar detalles por producto")
        @ApiResponse(responseCode = "200", description = "Detalles del producto consultados exitosamente")
        public ResponseEntity<List<DetalleVentaResponse>> listarPorIdProducto(
            @Parameter(description = "ID del producto", example = "1")
            @PathVariable Long id){
        return ResponseEntity.ok(detalleVentaService.buscarPorIdProducto(id));
    }

    @GetMapping("/venta/{id}")
        @Operation(summary = "Listar detalles por venta")
        @ApiResponse(responseCode = "200", description = "Detalles de la venta consultados exitosamente")
        public ResponseEntity<List<DetalleVentaResponse>> listarPorIdVenta(
            @Parameter(description = "ID de la venta", example = "1")
            @PathVariable Long id){
        return ResponseEntity.ok(detalleVentaService.buscarPorIdVenta(id));
    }

    //http://localhost:8080/api/detalle/filtro?cantidades=3&stock=5
    @GetMapping("/filtro")
        @Operation(summary = "Filtrar detalles por cantidad")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Detalles filtrados exitosamente"),
            @ApiResponse(responseCode = "400", description = "La cantidad indicada es inválida")
        })
        public ResponseEntity<List<DetalleVentaResponse>> listarPorCantidadesMenorQue(
            @Parameter(description = "Cantidad máxima permitida", example = "3")
            @RequestParam Double cantidades){
        return ResponseEntity.ok(detalleVentaService.filtrarPorCantidadesMenorOIgualQue(cantidades));
    }
}