package com.project.SmartDriver.Service.Impl;

import com.project.SmartDriver.Entity.Feedback;
import com.project.SmartDriver.Repository.FeedbackRepository;
import com.project.SmartDriver.Service.IFeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FeedbackService implements IFeedbackService {

    @Autowired
    private FeedbackRepository repo;

    @Override
    public Feedback addFeedback(Feedback feedback) {
        // Validate rating
        if (feedback.getRating() == null || feedback.getRating() < 1 || feedback.getRating() > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        // Validate user
        if (feedback.getUser() == null || feedback.getUser().getId() == null) {
            throw new RuntimeException("User is required");
        }

        // Validate hotel
        if (feedback.getHotel() == null || feedback.getHotel().getId() == null) {
            throw new RuntimeException("Hotel is required");
        }

        return repo.save(feedback);
    }

    @Override
    public List<Feedback> getFeedbackByHotelId(Long hotelId) {
        return repo.findByHotelId(hotelId);
    }

    @Override
    public List<Feedback> getAllFeedback() {
        return repo.findAll();
    }

    @Override
    public List<Feedback> getTripsByUser(String username) {
        return repo.findByUserUsername(username);
    }

    @Override
    public Double getAverageTripRating(Long userId) {
        return repo.averageRatingByUser(userId) != null ? repo.averageRatingByUser(userId) : 0.0;
    }
}