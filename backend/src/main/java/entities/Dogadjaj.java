package entities;

import entities.Utils.Author;
import entities.Utils.Date_Time;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.Date;

public class Dogadjaj {

    @NotNull(message = "Name is required")
    @NotEmpty(message = "Name is required")
    private String name;

    @NotNull(message = "Opis is required")
    @NotEmpty(message = "Opis is required")
    private String opis;

    @NotNull(message = "Vreme kreiranja is required")
    @NotEmpty(message = "Vreme kreiranja is required")
    private Date_Time vreme_kreiranja;

    @NotNull(message = "Vreme odrzavanja is required")
    @NotEmpty(message = "Vreme odrzavanja is required")
    private Date_Time vreme_odrzavanja;

    @NotNull(message = "Lokacija is required")
    @NotEmpty(message = "Lokacija is required")
    private String lokacija;

    private Integer viewCount;

    private Author author;

    private List
}
