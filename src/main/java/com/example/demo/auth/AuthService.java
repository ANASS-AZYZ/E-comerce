package com.example.demo.auth;

import com.example.demo.auth.dto.AuthResponse;
import com.example.demo.auth.dto.GoogleAuthRequest;
import com.example.demo.auth.dto.LoginRequest;
import com.example.demo.auth.dto.ProfileResponse;
import com.example.demo.auth.dto.ProfileUpdateRequest;
import com.example.demo.auth.dto.RegisterRequest;
import com.example.demo.auth.security.JwtTokenService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.Objects;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private static final String GOOGLE_USER_INFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
        this.objectMapper = new ObjectMapper();
        this.httpClient = HttpClient.newHttpClient();
    }

    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.getEmail());

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already in use");
        }

        String firstName = requireText(request.getFirstName(), "First name is required");
        String lastName = requireText(request.getLastName(), "Last name is required");
        String rawPassword = requireText(request.getPassword(), "Password is required");

        if (!isStrongPassword(rawPassword)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must be 8+ chars with upper, lower, number, and symbol"
            );
        }

        String phone = normalizePhone(request);

        User user = new User();
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setPhone(phone);
        user.setCreatedAt(LocalDateTime.now());

        User saved = userRepository.save(user);
        String token = jwtTokenService.generateToken(saved);

        return new AuthResponse(token, "Registration successful", saved.getEmail());
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.getEmail());
        String password = requireText(request.getPassword(), "Password is required");

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = jwtTokenService.generateToken(user);
        return new AuthResponse(token, "Login successful", user.getEmail());
    }

    public AuthResponse authenticateWithGoogle(GoogleAuthRequest request) {
        String accessToken = requireText(request.getAccessToken(), "Google access token is required");
        GoogleUserInfo userInfo = fetchGoogleUserInfo(accessToken);

        User user = userRepository.findByEmail(userInfo.email())
                .orElseGet(() -> createUserFromGoogle(userInfo));

        String token = jwtTokenService.generateToken(user);
        return new AuthResponse(token, "Google authentication successful", user.getEmail());
    }

    public ProfileResponse updateProfile(String bearerToken, ProfileUpdateRequest request) {
        String token = sanitizeBearerToken(bearerToken);
        String currentEmail = jwtTokenService.extractEmail(token);

        User user = userRepository.findByEmail(currentEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        String newEmail = normalizeEmail(request.getEmail());
        if (!newEmail.equalsIgnoreCase(user.getEmail()) && userRepository.existsByEmail(newEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already in use");
        }

        user.setEmail(newEmail);
        user.setFirstName(requireText(request.getFirstName(), "First name is required"));
        user.setLastName(requireText(request.getLastName(), "Last name is required"));

        String normalizedPhone = normalizeProfilePhone(request.getPhone());
        user.setPhone(normalizedPhone);

        user.setCountry(cleanOptionalText(request.getCountry()));
        user.setCity(cleanOptionalText(request.getCity()));
        user.setAddress(cleanOptionalText(request.getAddress()));

        String newPassword = cleanOptionalText(request.getNewPassword());
        if (newPassword != null) {
            if (!isStrongPassword(newPassword)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Password must be 8+ chars with upper, lower, number, and symbol"
                );
            }
            user.setPassword(passwordEncoder.encode(newPassword));
        }

        User saved = userRepository.save(user);
        String refreshedToken = jwtTokenService.generateToken(saved);

        return new ProfileResponse(
                refreshedToken,
                "Profile updated successfully",
                saved.getEmail(),
                saved.getFirstName(),
                saved.getLastName(),
                saved.getPhone(),
                saved.getCountry(),
                saved.getCity(),
                saved.getAddress()
        );
    }

    private User createUserFromGoogle(GoogleUserInfo userInfo) {
        User user = new User();
        user.setEmail(userInfo.email());
        user.setFirstName(userInfo.firstName());
        user.setLastName(userInfo.lastName());
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setPhone("+21200000000");
        user.setCreatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    private GoogleUserInfo fetchGoogleUserInfo(String accessToken) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(GOOGLE_USER_INFO_URL))
                .header("Authorization", "Bearer " + accessToken)
                .GET()
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google token is invalid or expired");
            }

            JsonNode root = objectMapper.readTree(response.body());
            String email = text(root, "email");
            String givenName = text(root, "given_name");
            String familyName = text(root, "family_name");
            String fullName = text(root, "name");
            boolean emailVerified = root.path("email_verified").asBoolean(false);

            if (!emailVerified || email == null || email.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Google account email is not verified");
            }

            String firstName = givenName != null && !givenName.isBlank() ? givenName : firstPart(fullName);
            String lastName = familyName != null && !familyName.isBlank() ? familyName : secondPart(fullName);

            return new GoogleUserInfo(
                    normalizeEmail(email),
                    firstName.isBlank() ? "Google" : firstName,
                    lastName.isBlank() ? "User" : lastName
            );
        } catch (IOException | InterruptedException ex) {
            if (ex instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Google authentication service unavailable");
        }
    }

    private String normalizeEmail(String email) {
        String normalized = requireText(email, "Email is required").toLowerCase();
        if (!normalized.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please provide a valid email address");
        }
        return normalized;
    }

    private String normalizePhone(RegisterRequest request) {
        String basePhone = request.getPhone();
        if (basePhone == null || basePhone.isBlank()) {
            basePhone = request.getMobilePhone();
        }

        String digitsOnly = requireText(basePhone, "Phone number is required").replaceAll("\\D", "");
        if (digitsOnly.length() < 8 || digitsOnly.length() > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phone number must contain 8 to 12 digits");
        }

        String countryCode = request.getCountryCode();
        if (countryCode == null || countryCode.isBlank()) {
            countryCode = "+212";
        }

        return countryCode + digitsOnly;
    }

    private String normalizeProfilePhone(String phone) {
        String digitsOnly = requireText(phone, "Phone number is required").replaceAll("\\D", "");
        if (digitsOnly.length() < 8 || digitsOnly.length() > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phone number must contain 8 to 12 digits");
        }
        return digitsOnly;
    }

    private String sanitizeBearerToken(String bearerToken) {
        String rawToken = requireText(bearerToken, "Authorization token is required");
        if (!rawToken.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authorization token format");
        }
        return rawToken.substring(7);
    }

    private String cleanOptionalText(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = value.trim();
        return cleaned.isEmpty() ? null : cleaned;
    }

    private String requireText(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return value.trim();
    }

    private boolean isStrongPassword(String password) {
        return password.matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z\\d]).{8,}$");
    }

    private String text(JsonNode root, String field) {
        JsonNode node = root.get(field);
        return Objects.nonNull(node) && !node.isNull() ? node.asText() : null;
    }

    private String firstPart(String fullName) {
        if (fullName == null || fullName.isBlank()) {
            return "";
        }
        String[] parts = fullName.trim().split("\\s+");
        return parts[0];
    }

    private String secondPart(String fullName) {
        if (fullName == null || fullName.isBlank()) {
            return "";
        }
        String[] parts = fullName.trim().split("\\s+");
        return parts.length > 1 ? parts[parts.length - 1] : "";
    }

    private record GoogleUserInfo(String email, String firstName, String lastName) {
    }
}
