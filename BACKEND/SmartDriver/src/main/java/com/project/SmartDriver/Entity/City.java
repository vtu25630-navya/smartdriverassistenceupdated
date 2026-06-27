package com.project.SmartDriver.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "cities")
public class City {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "City name is required")
    @Column(nullable = false, unique = true)
    private String name;

    @Column(length = 2000)
    private String description;

    @OneToMany(mappedBy = "city", fetch = FetchType.LAZY)
    @JsonIgnoreProperties({"city"})  // prevents infinite loop if you ever serialize City → Places
    private List<Place> places = new ArrayList<>();

    @OneToMany(mappedBy = "city", fetch = FetchType.LAZY)
    @JsonIgnoreProperties({"city"})
    private List<Hotel> hotels = new ArrayList<>();

}