package com.project.SmartDriver.Repository;

import com.project.SmartDriver.Entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ITripRepository extends JpaRepository<Trip, Long> {
    List<Trip> findByUser_Id(Long userId);

    @Query(value = "SELECT AVG(t.rating) FROM trips t WHERE t.user_id = :userId AND t.rating IS NOT NULL", nativeQuery = true)
    Double averageTripRatingByUser(Long userId);

    @Query(value = "SELECT COUNT(DISTINCT t.destination) FROM trips t WHERE t.user_id = :userId",nativeQuery = true)
    Long countCitiesVisitedByUser(Long userId);

    @Query(value = "SELECT COUNT(DISTINCT t.hotel_id) FROM trips t WHERE t.user_id = :userId AND t.hotel_id IS NOT NULL",nativeQuery = true)
    Long countHotelsBookedByUser(Long userId);

    List<Trip> findByUserId(Long userId);
}
