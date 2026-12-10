package com.demo.upimesh.service;

import com.demo.upimesh.model.Account;
import com.demo.upimesh.model.AccountRepository;
import com.demo.upimesh.model.AppUser;
import com.demo.upimesh.model.AppUserRepository;
import com.demo.upimesh.security.AppUserDetails;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Objects;
import java.util.Locale;

@Service
public class AuthenticationService {

    private final AppUserRepository users;
    private final AccountRepository accounts;
    private final PasswordEncoder passwordEncoder;

    public AuthenticationService(
            AppUserRepository users,
            AccountRepository accounts,
            PasswordEncoder passwordEncoder) {
        this.users = users;
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AppUserDetails register(String email, String fullName, String vpa, String password) {
        String normalizedEmail = normalizeIdentity(email);
        String normalizedVpa = normalizeIdentity(vpa);
        String normalizedName = normalizeName(fullName);
        String safePassword = requireValue(password, "Password");
        if (safePassword.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Password must not exceed 72 UTF-8 bytes");
        }
        if (users.existsByEmailIgnoreCase(normalizedEmail) || accounts.existsById(normalizedVpa)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email or VPA is already registered");
        }

        try {
            Account account = accounts.saveAndFlush(
                    new Account(normalizedVpa, normalizedName, BigDecimal.ZERO.setScale(2)));
            AppUser user = users.saveAndFlush(new AppUser(
                    normalizedEmail,
                    normalizedName,
                    account.getVpa(),
                    passwordEncoder.encode(safePassword)));
            return new AppUserDetails(user);
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email or VPA is already registered", exception);
        }
    }

    @NonNull
    private String normalizeIdentity(@Nullable String value) {
        if (value == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Required registration field is missing");
        }
        return Objects.requireNonNull(value.trim().toLowerCase(Locale.ROOT));
    }

    @NonNull
    private String normalizeName(@Nullable String value) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name is required");
        }
        return Objects.requireNonNull(value.trim());
    }

    @NonNull
    private String requireValue(@Nullable String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, fieldName + " is required");
        }
        return Objects.requireNonNull(value);
    }
}
