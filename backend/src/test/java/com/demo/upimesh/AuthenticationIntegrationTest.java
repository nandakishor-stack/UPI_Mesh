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

import com.demo.upimesh.model.Account;
import com.demo.upimesh.model.AccountRepository;

import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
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
    @Autowired private AccountRepository accounts;

    @Test
    void authenticatedPaymentFlowsThroughMeshAndSettlesOnce() throws Exception {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String email = "flow-" + suffix + "@example.test";
        String vpa = "flow-" + suffix + "@mesh";
        String registrationBody = """
                {
                  "email": "%s",
                  "fullName": "Flow Test",
                  "vpa": "%s",
                  "password": "a-Very-long-test-password"
                }
                """.formatted(email, vpa);

        MvcResult registration = mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType("application/json")
                        .content(registrationBody))
                .andExpect(status().isOk())
                .andReturn();
        MockHttpSession session =
                (MockHttpSession) registration.getRequest().getSession(false);
        assertNotNull(session);

        Account sender = accounts.findById(vpa).orElseThrow();
        sender.setBalance(new BigDecimal("500.00"));
        accounts.saveAndFlush(sender);
        BigDecimal receiverBalance =
                accounts.findById("bob@demo").orElseThrow().getBalance();

        mockMvc.perform(get("/api/server-key").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.algorithm").value("RSA-2048 / OAEP-SHA256"));

        mockMvc.perform(post("/api/demo/send")
                        .with(csrf())
                        .session(session)
                        .contentType("application/json")
                        .content("""
                                {
                                  "receiverVpa": "bob@demo",
                                  "amount": 100.00,
                                  "pin": "1234",
                                  "startDevice": "phone-alice"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.packetId").isNotEmpty());

        mockMvc.perform(post("/api/mesh/gossip")
                        .with(csrf())
                        .session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transfers").value(4));

        mockMvc.perform(post("/api/mesh/flush")
                        .with(csrf())
                        .session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.uploadsAttempted").value(1))
                .andExpect(jsonPath("$.results[0].outcome").value("SETTLED"));

        assertEquals(new BigDecimal("400.00"),
                accounts.findById(vpa).orElseThrow().getBalance());
        assertEquals(receiverBalance.add(new BigDecimal("100.00")),
                accounts.findById("bob@demo").orElseThrow().getBalance());

        mockMvc.perform(get("/api/accounts").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].vpa").value(vpa));

        mockMvc.perform(get("/api/transactions").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].status").value("SETTLED"));

        mockMvc.perform(post("/api/mesh/reset")
                        .with(csrf())
                        .session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("mesh and idempotency cache cleared"));
    }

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
