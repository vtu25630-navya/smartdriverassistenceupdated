package com.project.SmartDriver.Service.Impl;

import com.project.SmartDriver.Entity.Booking;
import com.project.SmartDriver.Entity.Hotel;
import com.project.SmartDriver.Entity.User;
import com.project.SmartDriver.Repository.BookingRepository;
import com.project.SmartDriver.Repository.HotelRepository;
import com.project.SmartDriver.Repository.UserRepository;
import com.project.SmartDriver.Service.IBookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService implements IBookingService {

    @Autowired
    private BookingRepository repo;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Override
    public Booking bookHotel(Booking booking) {
        // Validate user exists
        if (booking.getUser() == null || booking.getUser().getId() == null) {
            throw new RuntimeException("User ID is required");
        }

        User user = userRepository.findById(booking.getUser().getId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + booking.getUser().getId()));

        // Validate hotel exists
        if (booking.getHotel() == null || booking.getHotel().getId() == null) {
            throw new RuntimeException("Hotel ID is required");
        }

        Hotel hotel = hotelRepository.findById(booking.getHotel().getId())
                .orElseThrow(() -> new RuntimeException("Hotel not found with id: " + booking.getHotel().getId()));

        // Set the booking date to now if not set
        if (booking.getBookingDate() == null) {
            booking.setBookingDate(LocalDateTime.now());
        }

        // Validate dates
        if (booking.getCheckInDate() == null) {
            throw new RuntimeException("Check-in date is required");
        }

        if (booking.getCheckOutDate() == null) {
            throw new RuntimeException("Check-out date is required");
        }

        if (booking.getCheckInDate().isAfter(booking.getCheckOutDate())) {
            throw new IllegalArgumentException("Check-in date must be before check-out date");
        }

        // Validate total price
        if (booking.getTotalPrice() == null || booking.getTotalPrice() <= 0) {
            throw new RuntimeException("Total price must be positive");
        }

        booking.setUser(user);
        booking.setHotel(hotel);

        return repo.save(booking);
    }

    @Override
    public List<Booking> getBookingsByUserId(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found with id: " + userId);
        }
        return repo.findByUserId(userId);
    }

    @Override
    public List<Booking> getAllBookings() {
        return repo.findAll();
    }
}