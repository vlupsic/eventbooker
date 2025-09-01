package entities;

import entities.Utils.Role;
import entities.Utils.Status;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;


public class Korisnik {

    private Integer id;

    @NotNull(message = "Name is required")
    @NotEmpty(message = "Name is required")
    private String name;

    @NotNull(message = "Surname is required")
    @NotEmpty(message = "Surname is required")
    private String surname;

    @NotNull(message = "Email is required")
    @NotEmpty(message = "Email is required")
    private String email;

    @NotNull(message = "Password is required")
    @NotEmpty(message = "Password is required")
    private String password;

    private Role role;
    private Status status;

    public Korisnik(String name, String surname, String email, String password) {
        this.name = name;
        this.surname = surname;
        this.email = email;
        this.password = password;
        try{
            this.role = Role.valueOf(name.toUpperCase());
        }catch (IllegalArgumentException e){
            e.printStackTrace();
        }
        if(this.role == Role.ROLE_ADMIN){
            this.status = Status.ACTIVE;
        }
        if(this.role == Role.ROLE_CREATOR){
            this.status = Status.INACTIVE;
        }
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSurname() {
        return surname;
    }

    public void setSurname(String surname) {
        this.surname = surname;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public Boolean isActive(){
        return this.status == Status.ACTIVE;
    }
}
