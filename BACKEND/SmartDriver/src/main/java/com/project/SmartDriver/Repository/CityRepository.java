package com.project.SmartDriver.Repository;

import com.project.SmartDriver.Entity.City;
import com.project.SmartDriver.Entity.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CityRepository extends JpaRepository<City, Long>
{
    @Query(value = "SELECT COUNT(DISTINCT t.hotel_id) FROM trips t WHERE t.user_id = :userId",nativeQuery = true)
    long countCitiesVisitedByUser(Long userId);

    // Calculate average city rating
    @Query(value = "SELECT AVG(f.rating) FROM feedback f WHERE f.rating IS NOT NULL",nativeQuery = true)
    Double getAverageCityRating();
}