package com.example.demo.auth;

import com.example.demo.auth.dto.AuthResponse;
import com.example.demo.auth.dto.AppleAuthorizationUrlResponse;
import com.example.demo.auth.dto.LoginRequest;
import com.example.demo.auth.dto.OAuthCodeRequest;
import com.example.demo.auth.dto.OAuthConfigResponse;
import com.example.demo.auth.dto.PlanResponse;
import com.example.demo.auth.dto.ProfileResponse;
import com.example.demo.auth.dto.ProfileUpdateRequest;
import com.example.demo.auth.dto.RegisterRequest;
import com.example.demo.auth.dto.UpgradePlanRequest;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> googleAuth(@RequestBody OAuthCodeRequest request) {
        AuthResponse response = authService.authenticateWithGoogle(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/oauth-config")
    public ResponseEntity<OAuthConfigResponse> oauthConfig() {
        return ResponseEntity.ok(authService.getOAuthConfig());
    }

    @PostMapping("/apple")
    public ResponseEntity<AuthResponse> appleAuth(@RequestBody OAuthCodeRequest request) {
        AuthResponse response = authService.authenticateWithApple(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/apple/authorize-url")
    public ResponseEntity<AppleAuthorizationUrlResponse> appleAuthorizationUrl() {
        return ResponseEntity.ok(authService.createAppleAuthorizationUrl());
    }

    @PostMapping(
            value = "/apple/callback",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE,
            produces = MediaType.TEXT_HTML_VALUE
    )
    public ResponseEntity<String> appleFormPostCallback(
            @RequestParam(value = "code", required = false) String code,
            @RequestParam(value = "state", required = false) String state,
            @RequestParam(value = "user", required = false) String user,
            @RequestParam(value = "error", required = false) String error
    ) {
        return ResponseEntity.ok(authService.handleAppleCallback(code, state, user, error));
    }

    @GetMapping(value = "/apple/callback", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> appleQueryCallback(
            @RequestParam(value = "code", required = false) String code,
            @RequestParam(value = "state", required = false) String state,
            @RequestParam(value = "user", required = false) String user,
            @RequestParam(value = "error", required = false) String error
    ) {
        return ResponseEntity.ok(authService.handleAppleCallback(code, state, user, error));
    }

    @PutMapping("/profile")
    public ResponseEntity<ProfileResponse> updateProfile(
            @RequestHeader("Authorization") String authorizationHeader,
            @RequestBody ProfileUpdateRequest request
    ) {
        ProfileResponse response = authService.updateProfile(authorizationHeader, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> getCurrentUser(@RequestHeader("Authorization") String authorizationHeader) {
        ProfileResponse response = authService.getCurrentUser(authorizationHeader);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/plan")
    public ResponseEntity<PlanResponse> getPlan(@RequestHeader("Authorization") String authorizationHeader) {
        PlanResponse response = authService.getPlan(authorizationHeader);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/upgrade")
    public ResponseEntity<PlanResponse> upgradePlan(
            @RequestHeader("Authorization") String authorizationHeader,
            @RequestBody UpgradePlanRequest request
    ) {
        PlanResponse response = authService.upgradePlan(authorizationHeader, request);
        return ResponseEntity.ok(response);
    }
}
