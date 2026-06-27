package com.project.SmartDriver.Service;

import com.project.SmartDriver.Entity.Place;

import java.util.List;

public interface IPlaceService {
    Place addPlace(Place place);
    Place updatePlace(Place place, Long placeId);
    void deletePlace(Long placeId);
    List<Place> getPlacesByCityId(Long cityId);
    Place getPlaceById(Long placeId);
    List<Place> getAllPlaces();
}