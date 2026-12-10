package com.demo.upimesh.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "app_users")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 40)
    private String vpa;

    @Column(nullable = false)
    private String passwordHash;

    protected AppUser() {}

    public AppUser(String email, String fullName, String vpa, String passwordHash) {
        this.email = email;
        this.fullName = fullName;
        this.vpa = vpa;
        this.passwordHash = passwordHash;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getFullName() { return fullName; }
    public String getVpa() { return vpa; }
    public String getPasswordHash() { return passwordHash; }
}
