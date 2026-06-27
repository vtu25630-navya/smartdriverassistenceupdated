package com.project.SmartDriver.Service;

import com.project.SmartDriver.Entity.Booking;

import java.util.List;

public interface IBookingService {
    Booking bookHotel(Booking booking);
    List<Booking> getBookingsByUserId(Long userId);
    List<Booking> getAllBookings();
}
