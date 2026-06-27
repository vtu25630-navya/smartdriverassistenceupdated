package com.project.SmartDriver.Controller;

import com.project.SmartDriver.Entity.*;
import com.project.SmartDriver.Service.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin("*")
public class AdminController {

    private static final String DEFAULT_EMAIL = "admin@gmail.com";
    private static final String DEFAULT_PASSWORD = "Admin123";

    @Autowired
    private ICityService cityService;

    @Autowired
    private IUserService userService;

    @Autowired
    private IPlaceService placeService;

    @Autowired
    private IHotelService hotelService;

    @Autowired
    private IBookingService bookingService;

    @Autowired
    private IFeedbackService feedbackService;

    @PostMapping("/login")
    public ResponseEntity<?> adminLogin(@RequestParam String email, @RequestParam String password) {
        HashMap<String, Object> response = new HashMap<>();
        if (DEFAULT_EMAIL.equals(email) && DEFAULT_PASSWORD.equals(password)) {
            response.put("message", "Admin login successful");
            return ResponseEntity.ok(response);
        }
        response.put("error", "Invalid admin credentials");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }

    @PostMapping("/city")
    public ResponseEntity<?> addCity(@Valid @RequestBody City city) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            City addedCity = cityService.addCity(city);
            response.put("message", "City added successfully");
            response.put("city", addedCity);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to add city: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/places")
    public ResponseEntity<?> getAllPlaces(){
        HashMap<String,Object> res = new HashMap<>();
        try{
            List<Place> places = placeService.getAllPlaces();
            res.put("success",true);
            res.put("places",places);
            return ResponseEntity.ok(res);
        }
        catch (Exception e){
            res.put("success",false);
            res.put("error","Failed to fetch the places");
            return ResponseEntity.status(500).body(res);
        }
    }

    @PutMapping("/city/{cityId}")
    public ResponseEntity<?> updateCity(@Valid @RequestBody City city, @PathVariable Long cityId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            City updatedCity = cityService.updateCity(city, cityId);
            response.put("message", "City updated successfully");
            response.put("city", updatedCity);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to update city: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @DeleteMapping("/city/{cityId}")
    public ResponseEntity<?> deleteCity(@PathVariable Long cityId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            cityService.deleteCity(cityId);
            response.put("message", "City deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to delete city: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PostMapping("/place")
    public ResponseEntity<?> addPlace(@Valid @RequestBody Place place) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            Place addedPlace = placeService.addPlace(place);
            response.put("message", "Place added successfully");
            response.put("place", addedPlace);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to add place: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PutMapping("/place/{placeId}")
    public ResponseEntity<?> updatePlace(@Valid @RequestBody Place place, @PathVariable Long placeId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            Place updatedPlace = placeService.updatePlace(place, placeId);
            response.put("message", "Place updated successfully");
            response.put("place", updatedPlace);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to update place: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @DeleteMapping("/place/{placeId}")
    public ResponseEntity<?> deletePlace(@PathVariable Long placeId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            placeService.deletePlace(placeId);
            response.put("message", "Place deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to delete place: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PostMapping("/hotel")
    public ResponseEntity<?> addHotel(@Valid @RequestBody Hotel hotel) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            Hotel addedHotel = hotelService.addHotel(hotel);
            response.put("message", "Hotel added successfully");
            response.put("hotel", addedHotel);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to add hotel: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PutMapping("/hotel/{hotelId}")
    public ResponseEntity<?> updateHotel(@Valid @RequestBody Hotel hotel, @PathVariable Long hotelId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            Hotel updatedHotel = hotelService.updateHotel(hotel, hotelId);
            response.put("message", "Hotel updated successfully");
            response.put("hotel", updatedHotel);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to update hotel: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @DeleteMapping("/hotel/{hotelId}")
    public ResponseEntity<?> deleteHotel(@PathVariable Long hotelId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            hotelService.deleteHotel(hotelId);
            response.put("message", "Hotel deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to delete hotel: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/bookings")
    public ResponseEntity<?> getAllBookings() {
        HashMap<String, Object> response = new HashMap<>();
        try {
            List<Booking> bookings = bookingService.getAllBookings();
            response.put("message", "Bookings retrieved successfully");
            response.put("bookings", bookings);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve bookings: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/feedback")
    public ResponseEntity<?> getAllFeedback() {
        HashMap<String, Object> response = new HashMap<>();
        try {
            List<Feedback> feedbacks = feedbackService.getAllFeedback();
            response.put("message", "Feedback retrieved successfully");
            response.put("feedbacks", feedbacks);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve feedback: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        HashMap<String, Object> response = new HashMap<>();
        try {
            List<User> users = userService.getAllUsers();
            response.put("message", "users retrieved successfully");
            response.put("users",users);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve users: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/hotels")
    public ResponseEntity<?> getAllHotels() {
        HashMap<String, Object> response = new HashMap<>();
        try {
            List<Hotel> hotels = hotelService.getAllHotels();
            response.put("message", "Hotels retrieved successfully");
            response.put("hotels", hotels);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve hotels: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
}
