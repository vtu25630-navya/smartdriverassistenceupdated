package com.project.SmartDriver.Service.Impl;

import com.project.SmartDriver.Entity.Trip;
import com.project.SmartDriver.Repository.ITripRepository;
import com.project.SmartDriver.Service.ITripService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TripService implements ITripService {

    @Autowired
    private ITripRepository tripRepository;

    @Override
    public List<Trip> getTripsByUser(Long userId) {
        return tripRepository.findByUserId(userId);
    }

    @Override
    public Double getAverageTripRating(Long userId) {
        return tripRepository.averageTripRatingByUser(userId) != null ?
                tripRepository.averageTripRatingByUser(userId) : 0.0;
    }
}