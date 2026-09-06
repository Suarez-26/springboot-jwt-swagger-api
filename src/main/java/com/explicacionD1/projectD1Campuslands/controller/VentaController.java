package com.explicacionD1.projectD1Campuslands.controller;

import com.explicacionD1.projectD1Campuslands.dto.request.VentaRequest;
import com.explicacionD1.projectD1Campuslands.dto.response.VentaResponse;
import com.explicacionD1.projectD1Campuslands.service.VentaService;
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

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/venta")
@RequiredArgsConstructor
@Validated
@Tag(name = "Venta", description = "Gestiona las ventas realizadas")
public class VentaController {
    private final VentaService ventaService;

    @PostMapping
    @Operation(summary = "Crear venta", description = "Registra una venta nueva.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Venta creada exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos")
    })
    public ResponseEntity<VentaResponse> crear(@Valid @RequestBody VentaRequest dto){
        return ResponseEntity.status(HttpStatus.CREATED).body(ventaService.guardar(dto));
    }

    @GetMapping
    @Operation(summary = "Listar ventas")
    @ApiResponse(responseCode = "200", description = "Ventas consultadas exitosamente")
    public ResponseEntity<List<VentaResponse>> listar(){
        return ResponseEntity.ok(ventaService.obtenerTodas());
    }

    @GetMapping("/mayorOIgualQue")
        @Operation(summary = "Filtrar ventas por total mínimo")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Ventas filtradas exitosamente"),
            @ApiResponse(responseCode = "400", description = "El total indicado es inválido")
        })
        public ResponseEntity<List<VentaResponse>> filtrarPorTotalMayorOIgualQue(
            @Parameter(description = "Total mínimo de la venta", example = "100000")
            @RequestParam BigDecimal total){
        return ResponseEntity.ok(ventaService.buscarPorTotalMayorQue(total));
    }
    @GetMapping("/filtroEntreFechas")
        @Operation(summary = "Filtrar ventas entre fechas")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Ventas filtradas exitosamente"),
            @ApiResponse(responseCode = "400", description = "Formato de fecha inválido")
        })
        public ResponseEntity<List<VentaResponse>> filtrarEntreFechas(
            @Parameter(description = "Fecha inicial", example = "2026-01-01")
            @RequestParam String fechaInicio,
            @Parameter(description = "Fecha final", example = "2026-01-31")
            @RequestParam String fechaFin){
        return ResponseEntity.ok(ventaService.filtrarEntreFechas(fechaInicio, fechaFin));
    }
    //http://localhost:8080/api/productos/2
    @GetMapping("/{id}")
        @Operation(summary = "Consultar venta por ID")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Venta encontrada"),
            @ApiResponse(responseCode = "404", description = "Venta no encontrada")
        })
        public ResponseEntity<VentaResponse> obtenerPorId(
            @Parameter(description = "ID de la venta", example = "1")
            @PathVariable Long id){
        return ResponseEntity.ok(ventaService.obtenerPorId(id));
    }
    //http://localhost:8080/api/productos/2
    @PutMapping("/{id}")
        @Operation(summary = "Actualizar venta")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Venta actualizada exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "404", description = "Venta no encontrada")
        })
    public ResponseEntity<VentaResponse> actualizar(@PathVariable Long id, @Valid @RequestBody VentaRequest dto){
        return ResponseEntity.ok(ventaService.actualizar(id, dto));
    }
    @DeleteMapping("/{id}")
        @Operation(summary = "Eliminar venta")
        @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Venta eliminada exitosamente"),
            @ApiResponse(responseCode = "404", description = "Venta no encontrada")
        })
    public ResponseEntity<Void> eliminarProducto(@PathVariable Long id){
        ventaService.eliminar(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}
