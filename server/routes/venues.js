const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const pool = require("../config");

const MOCK_VENUES = [
  {
    name: "The Spice Room",
    category: "dining",
    area: "Connaught Place",
    lat: 28.6289,
    lng: 77.2185,
    price_range: "medium",
    rating: 4.2,
    booking_url: "https://example.com/book/spice-room",
    booking_provider: "zomato",
  },
  {
    name: "PVR Cinemas",
    category: "movie",
    area: "Saket",
    lat: 28.5245,
    lng: 77.2137,
    price_range: "medium",
    rating: 4.0,
    booking_url: "https://example.com/book/pvr-saket",
    booking_provider: "bookmyshow",
  },
  {
    name: "Lodhi Garden Yoga",
    category: "activity",
    area: "Lodhi Estate",
    lat: 28.5912,
    lng: 77.2226,
    price_range: "low",
    rating: 4.5,
    booking_url: "https://example.com/book/lodhi-yoga",
    booking_provider: "insider",
  },
  {
    name: "Delivery Badminton Court",
    category: "play",
    area: "Dwarka",
    lat: 28.5941,
    lng: 77.0397,
    price_range: "medium",
    rating: 4.3,
    booking_url: "https://example.com/book/delivery-badminton",
    booking_provider: "playo",
  },
  {
    name: "Jazz Night at Hauz Khas",
    category: "event",
    area: "Hauz Khas Village",
    lat: 28.5535,
    lng: 77.1944,
    price_range: "high",
    rating: 4.4,
    booking_url: "https://example.com/book/jazz-night",
    booking_provider: "eventbrite",
  },
];

router.get("/", auth, async (_req, res) => {
  try {
    const { category, area } = _req.query;
    let venues = MOCK_VENUES;
    if (category) venues = venues.filter((v) => v.category === category);
    if (area) venues = venues.filter((v) => v.area === area);
    res.json(venues);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", auth, async (_req, res) => {
  try {
    const venue = MOCK_VENUES.find((v) => v.name === decodeURIComponent(_req.params.id));
    if (!venue) {
      return res.status(404).json({ error: "Venue not found" });
    }
    res.json(venue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/areas", auth, async (_req, res) => {
  try {
    const areas = [...new Set(MOCK_VENUES.map((v) => v.area))];
    res.json(areas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
