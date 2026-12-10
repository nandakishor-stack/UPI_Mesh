package com.demo.upimesh;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import jakarta.servlet.http.Cookie;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:upimesh-auth-test;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
@SuppressWarnings("null")
class AuthenticationIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void registrationCreatesAccountAndProtectsPrivateApi() throws Exception {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String email = "user-" + suffix + "@example.test";
        String vpa = "user" + suffix + "@mesh";
        String body = """
                {
                  "email": "%s",
                  "fullName": "Test User",
                  "vpa": "%s",
                  "password": "a-Very-long-test-password"
                }
                """.formatted(email, vpa);

        mockMvc.perform(get("/api/accounts"))
                .andExpect(status().isUnauthorized());

        MvcResult registration = mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType("application/json")
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.vpa").value(vpa))
                .andReturn();

        MockHttpSession session =
                (MockHttpSession) registration.getRequest().getSession(false);
        assertNotNull(session);

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));

        mockMvc.perform(get("/api/accounts").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].vpa").value(vpa))
                .andExpect(jsonPath("$[0].balance").value(0.0));

        mockMvc.perform(post("/api/auth/logout").with(csrf()).session(session))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/accounts"))
                .andExpect(status().isUnauthorized());

        String loginBody = """
                {"email": "%s", "password": "a-Very-long-test-password"}
                """.formatted(email);
        MvcResult login = mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType("application/json")
                        .content(loginBody))
                .andExpect(status().isOk())
                .andReturn();
        MockHttpSession loginSession = (MockHttpSession) login.getRequest().getSession(false);
        assertNotNull(loginSession);
        mockMvc.perform(get("/api/auth/me").session(loginSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vpa").value(vpa));

        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType("application/json")
                        .content("""
                                {"email": "%s", "password": "incorrect-password"}
                                """.formatted(email)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void unsafeRequestsRequireCsrfToken() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType("application/json")
                        .content("""
                                {
                                  "email": "csrf@example.test",
                                  "fullName": "CSRF User",
                                  "vpa": "csrfuser@mesh",
                                  "password": "a-very-long-test-password"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void csrfEndpointTokenIsAcceptedForRegistration() throws Exception {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String email = "csrf-" + suffix + "@example.test";
        String body = """
                {
                  "email": "%s",
                  "fullName": "CSRF User",
                  "vpa": "csrf%s@mesh",
                  "password": "a-very-long-test-password"
                }
                """.formatted(email, suffix);

        MvcResult tokenResponse = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        Cookie tokenCookie = tokenResponse.getResponse().getCookie("XSRF-TOKEN");
        assertNotNull(tokenCookie);
        JsonNode tokenJson = objectMapper.readTree(tokenResponse.getResponse().getContentAsString());

        mockMvc.perform(post("/api/auth/register")
                        .cookie(tokenCookie)
                        .header("X-XSRF-TOKEN", tokenJson.get("token").asText())
                        .contentType("application/json")
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
    }
}
