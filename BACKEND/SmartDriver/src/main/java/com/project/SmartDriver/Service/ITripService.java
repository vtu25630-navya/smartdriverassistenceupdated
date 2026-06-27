package com.project.SmartDriver.Service;

import com.project.SmartDriver.Entity.Trip;

import java.util.List;

public interface ITripService {
    List<Trip> getTripsByUser(Long userId);
    Double getAverageTripRating(Long userId);
}