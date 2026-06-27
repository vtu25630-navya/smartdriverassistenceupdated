package com.project.SmartDriver.Controller;

import com.project.SmartDriver.Entity.*;
import com.project.SmartDriver.Service.*;
import com.project.SmartDriver.dto.BookingRequest;
import com.project.SmartDriver.dto.FeedbackRequest;
import com.project.SmartDriver.dto.TripDTO;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/user")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private IUserService userService;

    @Autowired
    private ICityService cityService;

    @Autowired
    private IPlaceService placeService;

    @Autowired
    private IHotelService hotelService;

    @Autowired
    private IBookingService bookingService;

    @Autowired
    private IFeedbackService feedbackService;

    @Autowired
    private ITripService tripService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody User user) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            // Password will be encoded in UserService
            User registeredUser = userService.registerTheUser(user);
            response.put("message", "User registered successfully");
            response.put("user", registeredUser);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to register user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestParam String email, @RequestParam String password) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            Optional<User> loggedUser = userService.loginTheUser(email, password);
            if (loggedUser.isPresent()) {
                response.put("message", "User logged in successfully");
                response.put("user", loggedUser.get());
                return ResponseEntity.ok(response);
            }
            response.put("error", "Invalid email or password");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        } catch (Exception e) {
            response.put("error", "Login failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestParam String email, @RequestParam String password) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            // Password will be encoded in UserService
            User updatedUser = userService.changeThePassword(email, password);
            response.put("message", "Password updated successfully");
            response.put("user", updatedUser);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to update password: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PutMapping("/update-profile/{userId}")
    public ResponseEntity<?> updateProfile(@Valid @RequestBody User user, @PathVariable Long userId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            // Password will be encoded in UserService if provided
            User updatedUser = userService.updateUserProfile(user, userId);
            response.put("message", "User profile updated successfully");
            response.put("user", updatedUser);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to update profile: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/cities")
    public ResponseEntity<?> getAllCities() {
        HashMap<String, Object> response = new HashMap<>();
        try {
            List<City> cities = cityService.getAllCities();
            response.put("message", "Cities retrieved successfully");
            response.put("cities", cities);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve cities: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/city/{cityId}")
    public ResponseEntity<?> getCityById(@PathVariable Long cityId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            City city = cityService.getCityById(cityId);
            response.put("message", "City retrieved successfully");
            response.put("city", city);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve city: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/places/{cityId}")
    public ResponseEntity<?> getPlacesByCityId(@PathVariable Long cityId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            List<Place> places = placeService.getPlacesByCityId(cityId);
            response.put("message", "Places retrieved successfully");
            response.put("places", places);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve places: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/hotels/{cityId}")
    public ResponseEntity<?> getHotelsByCityId(@PathVariable Long cityId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            List<Hotel> hotels = hotelService.getHotelsByCityId(cityId);
            response.put("message", "Hotels retrieved successfully");
            response.put("hotels", hotels);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve hotels: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PostMapping("/book-hotel")
    public ResponseEntity<?> bookHotel(@Valid @RequestBody Booking booking) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            Booking newBooking = bookingService.bookHotel(booking);
            response.put("message", "Hotel booked successfully");
            response.put("booking", newBooking);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to book hotel: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PostMapping("/book-hotel-request")
    public ResponseEntity<?> bookHotelWithRequest(@Valid @RequestBody BookingRequest bookingRequest) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            // Get user
            User user = userService.getUserById(bookingRequest.getUserId());
            if (user == null) {
                response.put("error", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            // Get hotel
            Hotel hotel = hotelService.getHotelById(bookingRequest.getHotelId());
            if (hotel == null) {
                response.put("error", "Hotel not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            // Create booking
            Booking booking = new Booking();
            booking.setUser(user);
            booking.setHotel(hotel);
            booking.setCheckInDate(bookingRequest.getCheckInDate());
            booking.setCheckOutDate(bookingRequest.getCheckOutDate());
            booking.setTotalPrice(bookingRequest.getTotalPrice());
            booking.setBookingDate(LocalDateTime.now());

            Booking newBooking = bookingService.bookHotel(booking);
            response.put("message", "Hotel booked successfully");
            response.put("booking", newBooking);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to book hotel: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/bookings/{userId}")
    public ResponseEntity<?> getBookingHistory(@PathVariable Long userId) {
        HashMap<String, Object> response = new HashMap<>();
        try {
            List<Booking> bookings = bookingService.getBookingsByUserId(userId);
            response.put("message", "Booking history retrieved successfully");
            response.put("bookings", bookings);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to retrieve booking history: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PostMapping("/feedback")
    public ResponseEntity<Map<String, Object>> submitFeedback(@Valid @RequestBody FeedbackRequest request) {
        Map<String, Object> response = new HashMap<>();
        try {
            User user = userService.getUserById(request.getUserId());
            if (user == null) {
                response.put("error", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Hotel hotel = hotelService.getHotelById(request.getHotelId());
            if (hotel == null) {
                response.put("error", "Hotel not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Feedback feedback = Feedback.builder()
                    .user(user)
                    .hotel(hotel)
                    .rating(request.getRating())
                    .comment(request.getComment())
                    .feedbackDate(LocalDateTime.now())
                    .build();

            feedbackService.addFeedback(feedback);
            response.put("message", "Feedback submitted successfully");
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            response.put("error", "Invalid input: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            response.put("error", "Failed to submit feedback: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getUserStats(@RequestParam Long userId) {
        HashMap<String, Object> res = new HashMap<>();

        User user = userService.getUserById(userId);
        if (user == null) {
            res.put("success", false);
            res.put("error", "User not found");
            return ResponseEntity.status(404).body(res);
        }

        long citiesVisited = cityService.countByUser(userId);
        long hotelsBooked = hotelService.countHotelsBookedByUser(userId);
        double tripRating = feedbackService.getAverageTripRating(userId);

        Map<String, Object> stats = new HashMap<>();
        stats.put("citiesVisited", citiesVisited);
        stats.put("hotelsBooked", hotelsBooked);
        stats.put("tripRating", tripRating);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/trips")
    public ResponseEntity<Map<String, Object>> getUserTrips(@RequestParam Long userId) {
        HashMap<String, Object> res = new HashMap<>();
        User user = userService.getUserById(userId);
        if (user == null) {
            res.put("success", false);
            res.put("error", "User not found");
            return ResponseEntity.status(404).body(res);
        }

        List<Trip> trips = tripService.getTripsByUser(userId);
        List<TripDTO> tripDTOs = trips.stream()
                .map(trip -> new TripDTO(
                        trip.getId(),
                        trip.getDestination(),
                        trip.getTripDate(),
                        trip.getHotel() != null ? trip.getHotel().getName() : null,
                        trip.getStatus()
                ))
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Trips retrieved successfully");
        response.put("trips", tripDTOs);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/profile/{userId}")
    public ResponseEntity<?> getUserProfile(@PathVariable Long userId) {
        HashMap<String, Object> res = new HashMap<>();
        try {
            User user = userService.getUserById(userId);
            res.put("success", true);
            res.put("user", user);
            return ResponseEntity.status(200).body(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("error", "Failed to fetch the user for provided id: " + userId);
            return ResponseEntity.status(404).body(res);
        }
    }
}