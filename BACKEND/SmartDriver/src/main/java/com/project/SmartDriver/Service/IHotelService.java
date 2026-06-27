package com.project.SmartDriver.Service;

import com.project.SmartDriver.Entity.Hotel;

import java.util.List;

public interface IHotelService {
    Hotel addHotel(Hotel hotel);
    Hotel updateHotel(Hotel hotel, Long hotelId);
    void deleteHotel(Long hotelId);
    List<Hotel> getHotelsByCityId(Long cityId);
    Hotel getHotelById(Long hotelId);
    List<Hotel> getAllHotels();
    long countHotelsBookedByUser(Long userId);
}