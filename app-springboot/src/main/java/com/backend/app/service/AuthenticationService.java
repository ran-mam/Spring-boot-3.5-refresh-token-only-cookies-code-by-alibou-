package com.backend.app.service;

import java.io.IOException;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.backend.app.dto.AuthenticationRequest;
import com.backend.app.dto.AuthenticationResponse;
import com.backend.app.dto.RegisterRequest;
import com.backend.app.modal.Token;
import com.backend.app.modal.TokenType;
import com.backend.app.modal.User;
import com.backend.app.repo.TokenRepository;
import com.backend.app.repo.UserRepository;
import com.backend.app.security.JwtService;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthenticationService {
	private final UserRepository repository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;
	private final AuthenticationManager authenticationManager;
	private final TokenRepository tokenRepository;

	private void saveUserToken(User user, String jwtToken) {
		var token = Token.builder()
				.user(user)
				.token(jwtToken)
				.tokenType(TokenType.BEARER)
				.expired(false)
				.revoked(false)
				.build();
		tokenRepository.save(token);
	}

	private void revokeAllUserTokens(User user) {
		var validUserTokens = tokenRepository.findAllValidTokenByUser(user.getId());
		if (validUserTokens.isEmpty())
			return;
		validUserTokens.forEach(token -> {
			token.setExpired(true);
			token.setRevoked(true);
		});
		tokenRepository.saveAll(validUserTokens);
	}

	public AuthenticationResponse register(RegisterRequest request) {
		var user = User.builder().firstname(request.getFirstname()).lastname(request.getLastname())
				.email(request.getEmail()).password(passwordEncoder.encode(request.getPassword()))
				.role(request.getRole()).build();
		var savedUser = repository.save(user);
		var jwtToken = jwtService.generateAccessToken(user);
		var refreshToken = jwtService.generateRefreshToken(user);
		saveUserToken(savedUser, jwtToken);
		return AuthenticationResponse.builder().accessToken(jwtToken).refreshToken(refreshToken).build();

	}

	public AuthenticationResponse authenticate(AuthenticationRequest request) {
		authenticationManager
				.authenticate(new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
		var user = repository.findByEmail(request.getEmail()).orElseThrow();
		var jwtToken = jwtService.generateAccessToken(user);
		var refreshToken = jwtService.generateRefreshToken(user);
		revokeAllUserTokens(user);
		saveUserToken(user, jwtToken);

		return AuthenticationResponse.builder().accessToken(jwtToken).refreshToken(refreshToken).build();
	}

	public AuthenticationResponse refreshToken(HttpServletRequest request) throws IOException {
		// final String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
		final String refreshToken;
		final String userEmail;
		// if (authHeader == null || !authHeader.startsWith("Bearer ")) {
		// return;
		// }
		// refreshToken = authHeader.substring(7);

		refreshToken = extractRefreshTokenFromCookie(request);

		if (refreshToken == null)
			return null;

		userEmail = jwtService.extractUsername(refreshToken);
		if (userEmail != null) {

			var user = this.repository.findByEmail(userEmail).orElseThrow();
			if (jwtService.isTokenValid(refreshToken, user)) {
				var accessToken = jwtService.generateAccessToken(user);

				revokeAllUserTokens(user);
				saveUserToken(user, accessToken);
				return AuthenticationResponse.builder().accessToken(accessToken).refreshToken(refreshToken).build();
			}
		}
		return null;
	}

	private String extractRefreshTokenFromCookie(HttpServletRequest request) {

		if (request.getCookies() == null)
			return null;

		for (Cookie cookie : request.getCookies())
			if ("refresh_token".equals(cookie.getName()))
				return cookie.getValue();

		return null;
	}

}
