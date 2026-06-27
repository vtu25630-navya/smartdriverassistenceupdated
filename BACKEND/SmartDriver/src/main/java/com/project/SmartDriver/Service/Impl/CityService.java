package com.project.SmartDriver.Service.Impl;

import com.project.SmartDriver.Entity.City;
import com.project.SmartDriver.Repository.CityRepository;
import com.project.SmartDriver.Service.ICityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CityService implements ICityService {

    @Autowired
    private CityRepository repo;

    @Override
    public City addCity(City city) {
        // Validate city name
        if (city.getName() == null || city.getName().trim().isEmpty()) {
            throw new RuntimeException("City name is required");
        }
        return repo.save(city);
    }

    @Override
    public City updateCity(City city, Long cityId) {
        Optional<City> existingCity = repo.findById(cityId);
        if (existingCity.isEmpty()) {
            throw new RuntimeException("City not found with id: " + cityId);
        }
        City toUpdate = existingCity.get();
        toUpdate.setName(city.getName());
        toUpdate.setDescription(city.getDescription());
        return repo.save(toUpdate);
    }

    @Override
    public void deleteCity(Long cityId) {
        if (!repo.existsById(cityId)) {
            throw new RuntimeException("City not found with id: " + cityId);
        }
        repo.deleteById(cityId);
    }

    @Override
    public List<City> getAllCities() {
        return repo.findAll();
    }

    @Override
    public City getCityById(Long cityId) {
        return repo.findById(cityId)
                .orElseThrow(() -> new RuntimeException("City not found with id: " + cityId));
    }

    @Override
    public long countByUser(Long userId) {
        return repo.countCitiesVisitedByUser(userId);
    }

    @Override
    public Double getAverageCityRating() {
        return repo.getAverageCityRating() != null ? repo.getAverageCityRating() : 0.0;
    }
}