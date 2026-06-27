package com.project.SmartDriver.Entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;  // ← Add this import
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "places")
public class Place {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Place name is required")
    @Column(nullable = false)
    private String name;

    @Size(max = 1000, message = "Description cannot exceed 1000 characters")
    @Column(length = 1000)
    private String description;

    @Column
    private String timings;

    @Size(max = 2500, message = "Google Maps link cannot exceed 2500 characters")
    @Column(length = 2500)
    private String googleMapsLink;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "city_id")  // Important! Otherwise Hibernate creates extra table
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private City city;
}