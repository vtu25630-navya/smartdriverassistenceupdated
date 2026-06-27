package com.project.SmartDriver.Repository;

import com.project.SmartDriver.Entity.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HotelRepository extends JpaRepository<Hotel, Long> {
    List<Hotel> findByCityId(Long cityId);

    @Query(value = "SELECT COUNT(b.hotel_id) FROM bookings b join users u on u.id = b.user_id where user_id = :userId",nativeQuery = true)
    long countByUser(Long userId);
}
