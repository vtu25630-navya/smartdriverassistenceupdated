package com.project.SmartDriver.Service.Impl;

import com.project.SmartDriver.Entity.Place;
import com.project.SmartDriver.Repository.PlaceRepository;
import com.project.SmartDriver.Service.IPlaceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PlaceService implements IPlaceService {

    @Autowired
    private PlaceRepository repo;

    @Override
    public Place addPlace(Place place) {
        // Validate place name
        if (place.getName() == null || place.getName().trim().isEmpty()) {
            throw new RuntimeException("Place name is required");
        }

        // Validate city
        if (place.getCity() == null || place.getCity().getId() == null) {
            throw new RuntimeException("City is required");
        }

        return repo.save(place);
    }

    @Override
    public Place updatePlace(Place place, Long placeId) {
        Optional<Place> existingPlace = repo.findById(placeId);
        if (existingPlace.isEmpty()) {
            throw new RuntimeException("Place not found with id: " + placeId);
        }
        Place toUpdate = existingPlace.get();
        toUpdate.setName(place.getName());
        toUpdate.setDescription(place.getDescription());
        toUpdate.setTimings(place.getTimings());
        toUpdate.setGoogleMapsLink(place.getGoogleMapsLink());
        toUpdate.setCity(place.getCity());
        return repo.save(toUpdate);
    }

    @Override
    public void deletePlace(Long placeId) {
        if (!repo.existsById(placeId)) {
            throw new RuntimeException("Place not found with id: " + placeId);
        }
        repo.deleteById(placeId);
    }

    @Override
    public List<Place> getPlacesByCityId(Long cityId) {
        return repo.findByCityId(cityId);
    }

    @Override
    public Place getPlaceById(Long placeId) {
        return repo.findById(placeId)
                .orElseThrow(() -> new RuntimeException("Place not found with id: " + placeId));
    }

    @Override
    public List<Place> getAllPlaces() {
        return repo.findAll();
    }
}