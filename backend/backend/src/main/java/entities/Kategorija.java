package entities;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public class Kategorija {

    private Integer id;

    @NotNull(message = "Name is required")
    @NotEmpty(message = "Name is required")
    private String naziv;

    @NotNull(message = "Opis is required")
    @NotEmpty(message = "Opis is required")
    private String opis;

    public Kategorija() {
    }

    public Kategorija(Integer id, String naziv, String opis) {
        this.id = id;
        this.naziv = naziv;
        this.opis = opis;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getNaziv() {
        return naziv;
    }

    public void setNaziv(String naziv) {
        this.naziv = naziv;
    }

    public String getOpis() {
        return opis;
    }

    public void setOpis(String opis) {
        this.opis = opis;
    }
}
