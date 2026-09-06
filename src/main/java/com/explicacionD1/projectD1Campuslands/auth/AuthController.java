package com.explicacionD1.projectD1Campuslands.auth;

import com.explicacionD1.projectD1Campuslands.config.JwtService;
import com.explicacionD1.projectD1Campuslands.exception.BusinessRuleException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
@Tag(name = "Autenticación", description = "Generación de tokens de acceso")
public class AuthController {

    private final JwtService jwtService;


    @PostMapping("/login")
        @Operation(summary = "Iniciar sesión", description = "Valida las credenciales y devuelve un token JWT.")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Credenciales válidas y token generado"),
            @ApiResponse(responseCode = "400", description = "Credenciales inválidas")
        })
    public Map<String, String> login(@RequestBody LoginRequest request) {

        if (request.username().equals("admin") &&
                request.password().equals("1234")) {

            String token = jwtService.generateToken(request.username());
            /**
             * {
             *  "token": "212rwerewr.122343wrhbu43iu4.uiqg3v12yu4g27984y84y12guib4"
             * }
             * */
            return Map.of("token", token);
        }

        throw new BusinessRuleException("Credenciales inválidas");
    }
}
