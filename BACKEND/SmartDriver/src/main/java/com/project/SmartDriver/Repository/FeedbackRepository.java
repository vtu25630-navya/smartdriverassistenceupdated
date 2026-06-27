package com.project.SmartDriver.Repository;

import com.project.SmartDriver.Entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    List<Feedback> findByHotelId(Long hotelId);

    List<Feedback> findByUserUsername(String username);

    @Query(value = "SELECT AVG(t.rating) FROM trips t WHERE t.user_id = :userId AND t.rating IS NOT NULL",nativeQuery = true)
    Double averageRatingByUser(Long userId);
}