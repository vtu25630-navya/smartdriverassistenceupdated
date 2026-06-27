package com.project.SmartDriver.dto;

import lombok.Data;

@Data
public class UserStatsDTO {
    private long citiesVisited;
    private long hotelsBooked;
    private long placesExplored;
    private double tripRating;
}
