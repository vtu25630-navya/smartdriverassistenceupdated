package com.project.SmartDriver.Service;

import com.project.SmartDriver.Entity.Feedback;

import java.util.List;

public interface IFeedbackService {
    Feedback addFeedback(Feedback feedback);
    List<Feedback> getFeedbackByHotelId(Long hotelId);
    List<Feedback> getAllFeedback();
    List<Feedback> getTripsByUser(String username);
    Double getAverageTripRating(Long userId);
}