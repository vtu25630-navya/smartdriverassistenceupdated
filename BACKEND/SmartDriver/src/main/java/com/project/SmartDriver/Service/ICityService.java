package com.project.SmartDriver.Service;

import com.project.SmartDriver.Entity.City;

import java.util.List;

public interface ICityService {
    City addCity(City city);
    City updateCity(City city, Long cityId);
    void deleteCity(Long cityId);
    List<City> getAllCities();
    City getCityById(Long cityId);
    long countByUser(Long userId);
    Double getAverageCityRating();
}