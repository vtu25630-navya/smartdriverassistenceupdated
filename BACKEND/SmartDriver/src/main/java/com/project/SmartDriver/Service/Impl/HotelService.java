package com.project.SmartDriver.Service.Impl;

import com.project.SmartDriver.Entity.City;
import com.project.SmartDriver.Entity.Hotel;
import com.project.SmartDriver.Repository.CityRepository;
import com.project.SmartDriver.Repository.HotelRepository;
import com.project.SmartDriver.Service.IHotelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class HotelService implements IHotelService {

    @Autowired
    private HotelRepository repo;

    @Autowired
    private CityRepository cityRepository;

    @Override
    public Hotel addHotel(Hotel hotel) {
        // Validate city exists
        if (hotel.getCity() == null || hotel.getCity().getId() == null) {
            throw new RuntimeException("City ID is required");
        }

        City city = cityRepository.findById(hotel.getCity().getId())
                .orElseThrow(() -> new RuntimeException("City not found with id: " + hotel.getCity().getId()));

        hotel.setCity(city);
        return repo.save(hotel);
    }

    @Override
    public Hotel updateHotel(Hotel hotel, Long hotelId) {
        Optional<Hotel> existingHotel = repo.findById(hotelId);
        if (existingHotel.isEmpty()) {
            throw new RuntimeException("Hotel not found with id: " + hotelId);
        }

        Hotel toUpdate = existingHotel.get();
        toUpdate.setName(hotel.getName());
        toUpdate.setDescription(hotel.getDescription());
        toUpdate.setExpectedPrice(hotel.getExpectedPrice());
        toUpdate.setGoogleMapsLink(hotel.getGoogleMapsLink());

        // Update city if provided
        if (hotel.getCity() != null && hotel.getCity().getId() != null) {
            City city = cityRepository.findById(hotel.getCity().getId())
                    .orElseThrow(() -> new RuntimeException("City not found with id: " + hotel.getCity().getId()));
            toUpdate.setCity(city);
        }

        return repo.save(toUpdate);
    }

    @Override
    public void deleteHotel(Long hotelId) {
        if (!repo.existsById(hotelId)) {
            throw new RuntimeException("Hotel not found with id: " + hotelId);
        }
        repo.deleteById(hotelId);
    }

    @Override
    public List<Hotel> getHotelsByCityId(Long cityId) {
        if (!cityRepository.existsById(cityId)) {
            throw new RuntimeException("City not found with id: " + cityId);
        }
        return repo.findByCityId(cityId);
    }

    @Override
    public Hotel getHotelById(Long hotelId) {
        return repo.findById(hotelId)
                .orElseThrow(() -> new RuntimeException("Hotel not found with id: " + hotelId));
    }

    @Override
    public List<Hotel> getAllHotels() {
        return repo.findAll();
    }

    @Override
    public long countHotelsBookedByUser(Long userId) {
        return repo.countByUser(userId);
    }
}