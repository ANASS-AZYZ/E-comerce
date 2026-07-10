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
import com.example.demo.auth.security.JwtTokenService;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.jwk.source.RemoteJWKSet;
import com.nimbusds.jose.proc.JWSAlgorithmFamilyJWSKeySelector;
import com.nimbusds.jose.proc.JWSKeySelector;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.proc.ConfigurableJWTProcessor;
import com.nimbusds.jwt.proc.DefaultJWTProcessor;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.URLEncoder;
import java.net.URI;
import java.net.URL;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.SecureRandom;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private static final String GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
    private static final String GOOGLE_ISSUER = "https://accounts.google.com";
    private static final String GOOGLE_LEGACY_ISSUER = "accounts.google.com";
    private static final String GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
    private static final String APPLE_AUTHORIZATION_URL = "https://appleid.apple.com/auth/authorize";
    private static final String APPLE_TOKEN_URL = "https://appleid.apple.com/auth/token";
    private static final String APPLE_ISSUER = "https://appleid.apple.com";
    private static final String APPLE_JWKS_URL = "https://appleid.apple.com/auth/keys";
    private static final long OAUTH_STATE_TTL_SECONDS = 600;
    private static final String DEFAULT_PLAN = "Default";
    private static final List<String> VALID_PLANS = List.of(
            DEFAULT_PLAN,
            "Solopreneur",
            "Starter",
            "Entrepreneur",
            "Premium"
    );

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final SecureRandom secureRandom;
    private final String googleClientId;
    private final String googleClientSecret;
    private final String appleClientId;
    private final String appleTeamId;
    private final String appleKeyId;
    private final String applePrivateKey;
    private final String appleRedirectUri;
    private final String frontendOrigin;
    private final String stateSecret;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService,
            @Value("${oauth.google.client-id:}") String googleClientId,
            @Value("${oauth.google.client-secret:}") String googleClientSecret,
            @Value("${oauth.apple.client-id:}") String appleClientId,
            @Value("${oauth.apple.team-id:}") String appleTeamId,
            @Value("${oauth.apple.key-id:}") String appleKeyId,
            @Value("${oauth.apple.private-key:}") String applePrivateKey,
            @Value("${oauth.apple.redirect-uri:}") String appleRedirectUri,
            @Value("${app.frontend-origin:http://localhost:5173}") String frontendOrigin,
            @Value("${app.jwt.secret}") String stateSecret
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
        this.objectMapper = new ObjectMapper();
        this.httpClient = HttpClient.newHttpClient();
        this.secureRandom = new SecureRandom();
        this.googleClientId = googleClientId;
        this.googleClientSecret = googleClientSecret;
        this.appleClientId = appleClientId;
        this.appleTeamId = appleTeamId;
        this.appleKeyId = appleKeyId;
        this.applePrivateKey = applePrivateKey;
        this.appleRedirectUri = appleRedirectUri;
        this.frontendOrigin = frontendOrigin;
        this.stateSecret = stateSecret;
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
        user.setPlanType(DEFAULT_PLAN);
        user.setCreatedAt(LocalDateTime.now());

        User saved = userRepository.save(user);
        return authResponse(saved, "Registration successful");
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.getEmail());
        String password = requireText(request.getPassword(), "Password is required");

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        return authResponse(user, "Login successful");
    }

    public AuthResponse authenticateWithGoogle(OAuthCodeRequest request) {
        requireOAuthSetting(googleClientId, "Google Client ID is not configured");

        String identityToken = firstPresent(request.getCredential(), request.getIdToken(), request.getIdentityToken());
        OAuthUserInfo userInfo;
        if (identityToken != null) {
            userInfo = validateGoogleIdentityToken(identityToken);
        } else {
            requireOAuthSetting(googleClientSecret, "Google Client Secret is not configured");
            userInfo = exchangeGoogleCode(
                    requireText(request.getCode(), "Google authorization code is required"),
                    cleanOptionalText(request.getRedirectUri())
            );
        }

        User user = userRepository.findByEmail(userInfo.email())
                .orElseGet(() -> createOAuthUser(userInfo));

        return authResponse(user, "Google authentication successful");
    }

    public OAuthConfigResponse getOAuthConfig() {
        boolean googleEnabled = hasOAuthSetting(googleClientId);
        boolean appleEnabled = hasOAuthSetting(appleClientId)
                && hasOAuthSetting(appleTeamId)
                && hasOAuthSetting(appleKeyId)
                && hasOAuthSetting(applePrivateKey)
                && hasOAuthSetting(appleRedirectUri);

        return new OAuthConfigResponse(
                googleEnabled,
                googleEnabled ? googleClientId : null,
                appleEnabled,
                appleEnabled ? appleClientId : null
        );
    }

    public AuthResponse authenticateWithApple(OAuthCodeRequest request) {
        requireOAuthSetting(appleClientId, "Apple Client ID is not configured");

        String identityToken = firstPresent(request.getIdentityToken(), request.getIdToken(), request.getCredential());
        OAuthUserInfo userInfo;
        if (identityToken != null) {
            userInfo = validateAppleIdentityToken(identityToken, request.getUser());
        } else {
            userInfo = exchangeAppleCode(requireText(request.getCode(), "Apple authorization code is required"), request.getUser());
        }

        User user = userRepository.findByEmail(userInfo.email())
                .orElseGet(() -> createOAuthUser(userInfo));

        return authResponse(user, "Apple authentication successful");
    }

    public AppleAuthorizationUrlResponse createAppleAuthorizationUrl() {
        requireAppleSettings();
        String state = createState();
        String authorizationUrl = APPLE_AUTHORIZATION_URL
                + "?response_type=code"
                + "&response_mode=form_post"
                + "&scope=" + urlEncode("name email")
                + "&client_id=" + urlEncode(appleClientId)
                + "&redirect_uri=" + urlEncode(appleRedirectUri)
                + "&state=" + urlEncode(state);
        return new AppleAuthorizationUrlResponse(authorizationUrl, state);
    }

    public String handleAppleCallback(String code, String state, String userJson, String providerError) {
        try {
            if (providerError != null && !providerError.isBlank()) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Apple authentication failed: " + providerError);
            }
            requireValidState(state);
            OAuthUserInfo userInfo = exchangeAppleCode(requireText(code, "Apple authorization code is required"), userJson);
            User user = userRepository.findByEmail(userInfo.email())
                    .orElseGet(() -> createOAuthUser(userInfo));
            AuthResponse response = authResponse(user, "Apple authentication successful");
            return appleCallbackHtml(state, response, null);
        } catch (ResponseStatusException ex) {
            return appleCallbackHtml(state, null, ex.getReason());
        } catch (Exception ex) {
            return appleCallbackHtml(state, null, "Apple authentication failed. Please try again.");
        }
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

    public ProfileResponse getCurrentUser(String bearerToken) {
        User user = findUserFromBearerToken(bearerToken);
        return new ProfileResponse(
                null,
                "Current user loaded",
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                user.getCountry(),
                user.getCity(),
                user.getAddress()
        );
    }

    public PlanResponse getPlan(String bearerToken) {
        User user = findUserFromBearerToken(bearerToken);
        String planType = normalizePlanOrDefault(user.getPlanType());

        if (!planType.equals(user.getPlanType())) {
            user.setPlanType(planType);
            userRepository.save(user);
        }

        return new PlanResponse(planType, "Current plan loaded");
    }

    public PlanResponse upgradePlan(String bearerToken, UpgradePlanRequest request) {
        User user = findUserFromBearerToken(bearerToken);
        String planType = requireText(request.getPlanType(), "Plan type is required");

        if (!VALID_PLANS.contains(planType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown plan type");
        }

        user.setPlanType(planType);
        userRepository.save(user);

        return new PlanResponse(planType, "Plan upgraded successfully");
    }

    private User createOAuthUser(OAuthUserInfo userInfo) {
        User user = new User();
        user.setEmail(userInfo.email());
        user.setFirstName(userInfo.firstName());
        user.setLastName(userInfo.lastName());
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setPhone("+21200000000");
        user.setPlanType(DEFAULT_PLAN);
        user.setCreatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    private AuthResponse authResponse(User user, String message) {
        return new AuthResponse(
                jwtTokenService.generateToken(user),
                message,
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                normalizePlanOrDefault(user.getPlanType())
        );
    }

    private OAuthUserInfo exchangeGoogleCode(String code, String redirectUri) {
        JsonNode tokenResponse = postForm(
                GOOGLE_TOKEN_URL,
                Map.of(
                        "code", code,
                        "client_id", googleClientId,
                        "client_secret", googleClientSecret,
                        "redirect_uri", defaultText(redirectUri, "postmessage"),
                        "grant_type", "authorization_code"
                ),
                "Google authentication failed"
        );

        String idToken = requireText(text(tokenResponse, "id_token"), "Google did not return an identity token");
        return validateGoogleIdentityToken(idToken);
    }

    private OAuthUserInfo validateGoogleIdentityToken(String idToken) {
        JWTClaimsSet claims = validateJwt(idToken, GOOGLE_JWKS_URL);
        String issuer = claims.getIssuer();
        if (!GOOGLE_ISSUER.equals(issuer) && !GOOGLE_LEGACY_ISSUER.equals(issuer)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google identity token issuer is invalid");
        }
        requireAudience(claims, googleClientId, "Google identity token audience is invalid");
        requireNotExpired(claims, "Google identity token has expired");

        Boolean emailVerified = booleanClaim(claims, "email_verified");
        String email = stringClaim(claims, "email");
        if (!Boolean.TRUE.equals(emailVerified) || email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google account email is not verified");
        }

        String firstName = defaultText(stringClaim(claims, "given_name"), firstPart(stringClaim(claims, "name")));
        String lastName = defaultText(stringClaim(claims, "family_name"), secondPart(stringClaim(claims, "name")));
        return new OAuthUserInfo(normalizeEmail(email), defaultText(firstName, "Google"), defaultText(lastName, "User"));
    }

    private OAuthUserInfo exchangeAppleCode(String code, String userJson) {
        requireAppleSettings();
        JsonNode tokenResponse = postForm(
                APPLE_TOKEN_URL,
                Map.of(
                        "code", code,
                        "client_id", appleClientId,
                        "client_secret", createAppleClientSecret(),
                        "redirect_uri", appleRedirectUri,
                        "grant_type", "authorization_code"
                ),
                "Apple authentication failed"
        );

        String idToken = requireText(text(tokenResponse, "id_token"), "Apple did not return an identity token");
        return validateAppleIdentityToken(idToken, userJson);
    }

    private OAuthUserInfo validateAppleIdentityToken(String idToken, String userJson) {
        JWTClaimsSet claims = validateJwt(idToken, APPLE_JWKS_URL);
        if (!APPLE_ISSUER.equals(claims.getIssuer())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Apple identity token issuer is invalid");
        }
        requireAudience(claims, appleClientId, "Apple identity token audience is invalid");
        requireNotExpired(claims, "Apple identity token has expired");

        String email = stringClaim(claims, "email");
        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Apple did not provide an email address");
        }
        Boolean emailVerified = booleanClaim(claims, "email_verified");
        if (Boolean.FALSE.equals(emailVerified)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Apple account email is not verified");
        }

        NameParts nameParts = parseAppleName(userJson);
        return new OAuthUserInfo(
                normalizeEmail(email),
                defaultText(nameParts.firstName(), "Apple"),
                defaultText(nameParts.lastName(), "User")
        );
    }

    private JsonNode postForm(String url, Map<String, String> form, String failureMessage) {
        String body = form.entrySet().stream()
                .map(entry -> urlEncode(entry.getKey()) + "=" + urlEncode(entry.getValue()))
                .collect(Collectors.joining("&"));

        HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            JsonNode root = response.body() == null || response.body().isBlank()
                    ? objectMapper.createObjectNode()
                    : objectMapper.readTree(response.body());
            if (response.statusCode() >= 400) {
                String providerMessage = defaultText(text(root, "error_description"), text(root, "error"));
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, failureMessage + ": " + providerMessage);
            }
            return root;
        } catch (IOException | InterruptedException ex) {
            if (ex instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, failureMessage + ". Provider service unavailable");
        }
    }

    private JWTClaimsSet validateJwt(String token, String jwksUrl) {
        try {
            ConfigurableJWTProcessor<SecurityContext> jwtProcessor = new DefaultJWTProcessor<>();
            JWKSource<SecurityContext> keySource = new RemoteJWKSet<>(new URL(jwksUrl));
            JWSKeySelector<SecurityContext> keySelector =
                    new JWSAlgorithmFamilyJWSKeySelector<>(JWSAlgorithm.Family.RSA, keySource);
            jwtProcessor.setJWSKeySelector(keySelector);
            return jwtProcessor.process(token, null);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Identity token signature is invalid");
        }
    }

    private String createAppleClientSecret() {
        try {
            Instant now = Instant.now();
            return Jwts.builder()
                    .header()
                    .keyId(appleKeyId)
                    .and()
                    .issuer(appleTeamId)
                    .subject(appleClientId)
                    .audience()
                    .add(APPLE_ISSUER)
                    .and()
                    .issuedAt(Date.from(now))
                    .expiration(Date.from(now.plusSeconds(300)))
                    .signWith(parseApplePrivateKey(), Jwts.SIG.ES256)
                    .compact();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Apple private key is invalid");
        }
    }

    private PrivateKey parseApplePrivateKey() throws Exception {
        String normalized = applePrivateKey
                .replace("\\n", "\n")
                .replace("-----BEGIN PRIVATE KEY-----", "")
                .replace("-----END PRIVATE KEY-----", "")
                .replaceAll("\\s", "");
        byte[] keyBytes = Base64.getDecoder().decode(normalized);
        PKCS8EncodedKeySpec keySpec = new PKCS8EncodedKeySpec(keyBytes);
        return KeyFactory.getInstance("EC").generatePrivate(keySpec);
    }

    private String createState() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        String nonce = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        String issuedAt = Long.toString(Instant.now().getEpochSecond());
        String unsignedState = nonce + "." + issuedAt;
        return unsignedState + "." + signState(unsignedState);
    }

    private void requireValidState(String state) {
        String cleaned = requireText(state, "OAuth state is required");
        String[] parts = cleaned.split("\\.");
        if (parts.length != 3 || !parts[0].matches("^[A-Za-z0-9_-]{32,128}$") || !parts[1].matches("^\\d{10,}$")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "OAuth state is invalid");
        }
        long issuedAt = Long.parseLong(parts[1]);
        long now = Instant.now().getEpochSecond();
        if (issuedAt > now || now - issuedAt > OAUTH_STATE_TTL_SECONDS) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "OAuth state has expired");
        }
        String unsignedState = parts[0] + "." + parts[1];
        if (!MessageDigest.isEqual(parts[2].getBytes(StandardCharsets.UTF_8), signState(unsignedState).getBytes(StandardCharsets.UTF_8))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "OAuth state is invalid");
        }
    }

    private String signState(String unsignedState) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(stateSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(unsignedState.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "OAuth state signing failed");
        }
    }

    private void requireAppleSettings() {
        requireOAuthSetting(appleClientId, "Apple Client ID is not configured");
        requireOAuthSetting(appleTeamId, "Apple Team ID is not configured");
        requireOAuthSetting(appleKeyId, "Apple Key ID is not configured");
        requireOAuthSetting(applePrivateKey, "Apple Private Key is not configured");
        requireOAuthSetting(appleRedirectUri, "Apple redirect URI is not configured");
    }

    private void requireOAuthSetting(String value, String message) {
        if (!hasOAuthSetting(value)) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, message);
        }
    }

    private boolean hasOAuthSetting(String value) {
        return value != null
                && !value.isBlank()
                && !value.startsWith("YOUR_")
                && !value.startsWith("replace-")
                && !value.contains("<")
                && !value.contains(">");
    }

    private void requireAudience(JWTClaimsSet claims, String expectedAudience, String message) {
        if (claims.getAudience() == null || !claims.getAudience().contains(expectedAudience)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, message);
        }
    }

    private void requireNotExpired(JWTClaimsSet claims, String message) {
        if (claims.getExpirationTime() == null || claims.getExpirationTime().before(new Date())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, message);
        }
    }

    private User findUserFromBearerToken(String bearerToken) {
        String token = sanitizeBearerToken(bearerToken);
        String currentEmail = jwtTokenService.extractEmail(token);

        return userRepository.findByEmail(currentEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private String normalizePlanOrDefault(String planType) {
        if (planType == null || planType.isBlank() || !VALID_PLANS.contains(planType)) {
            return DEFAULT_PLAN;
        }

        return planType;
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

    private String stringClaim(JWTClaimsSet claims, String name) {
        Object value = claims.getClaim(name);
        return value == null ? null : value.toString();
    }

    private Boolean booleanClaim(JWTClaimsSet claims, String name) {
        Object value = claims.getClaim(name);
        if (value instanceof Boolean booleanValue) {
            return booleanValue;
        }
        if (value instanceof String stringValue) {
            return Boolean.parseBoolean(stringValue);
        }
        return null;
    }

    private NameParts parseAppleName(String userJson) {
        if (userJson == null || userJson.isBlank()) {
            return new NameParts(null, null);
        }

        try {
            JsonNode root = objectMapper.readTree(userJson);
            JsonNode name = root.path("name");
            return new NameParts(text(name, "firstName"), text(name, "lastName"));
        } catch (IOException ex) {
            return new NameParts(null, null);
        }
    }

    private String appleCallbackHtml(String state, AuthResponse response, String error) {
        String payload = error == null
                ? "{ type: 'storey:apple-auth', state: '" + jsEscape(state)
                + "', token: '" + jsEscape(response.token())
                + "', email: '" + jsEscape(response.email())
                + "', firstName: '" + jsEscape(response.firstName())
                + "', lastName: '" + jsEscape(response.lastName())
                + "', planType: '" + jsEscape(response.planType())
                + "', message: '" + jsEscape(response.message()) + "' }"
                : "{ type: 'storey:apple-auth', state: '" + jsEscape(state) + "', error: '" + jsEscape(error) + "' }";

        return "<!doctype html><html><head><meta charset=\"utf-8\"><title>Apple Sign-In</title></head>"
                + "<body><script>"
                + "if (window.opener) { window.opener.postMessage(" + payload + ", '" + jsEscape(frontendOrigin) + "'); }"
                + "window.close();"
                + "</script><p>You can close this window.</p></body></html>";
    }

    private String urlEncode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private String jsEscape(String value) {
        if (value == null) {
            return "";
        }
        return value
                .replace("\\", "\\\\")
                .replace("'", "\\'")
                .replace("\r", "")
                .replace("\n", "\\n")
                .replace("</", "<\\/");
    }

    private String defaultText(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }

    private String firstPresent(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                return value.trim();
            }
        }
        return null;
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

    private record OAuthUserInfo(String email, String firstName, String lastName) {
    }

    private record NameParts(String firstName, String lastName) {
    }
}
