
import { useState } from "react";

import {
  Search,
  MapPin,
  ArrowUpRight,
  Compass
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function Explore() {

  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Sample destinations
  const destinations = [
    {
      id: 1,
      name: "Paris",
      country: "France",
      category: "Romantic",
      description: "Experience beautiful streets and iconic landmarks.",
      image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800"
    },
    {
      id: 2,
      name: "Bali",
      country: "Indonesia",
      category: "Adventure",
      description: "Discover tropical beaches and peaceful temples.",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800"
    },
    {
      id: 3,
      name: "Interlaken",
      country: "Switzerland",
      category: "Nature",
      description: "Explore beautiful mountains and scenic lakes.",
      image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800"
    },
    {
      id: 4,
      name: "Dubai",
      country: "UAE",
      category: "City",
      description: "Enjoy modern architecture and exciting attractions.",
      image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800"
    },
    {
      id: 5,
      name: "Tokyo",
      country: "Japan",
      category: "City",
      description: "Experience Japanese culture and vibrant city life.",
      image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800"
    },
    {
      id: 6,
      name: "Maldives",
      country: "Maldives",
      category: "Romantic",
      description: "Relax beside crystal-clear water and white beaches.",
      image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800"
    }
  ];

  // Search and category filtering
  const filteredDestinations = destinations.filter((destination) => {

    const matchesSearch =
      destination.name.toLowerCase().includes(search.toLowerCase()) ||
      destination.country.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || destination.category === category;

    return matchesSearch && matchesCategory;
  });

  // Open Create Trip with selected destination
  function handleExplore(destination) {

    navigate("/create-trip", {
      state: {
        destination: destination.name + ", " + destination.country
      }
    });

  }

  return (
    <div className="explore-page">

      {/* Page Heading */}
      <div className="explore-heading">

        <div>
          <p className="welcome-label">DISCOVER THE WORLD</p>

          <h1>Explore Destinations 🌍</h1>

          <p>Find your next favourite place and start planning.</p>
        </div>

        <div className="explore-heading-icon">
          <Compass size={38} />
        </div>

      </div>

      {/* Search */}
      <div className="explore-search">

        <Search size={20} />

        <input
          type="text"
          placeholder="Search cities or countries..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

      </div>

      {/* Categories */}
      <div className="destination-categories">

        {["All", "Adventure", "Nature", "Romantic", "City"].map((item) => (

          <button
            key={item}
            className={
              category === item
                ? "category-btn active"
                : "category-btn"
            }
            onClick={() => setCategory(item)}
          >
            {item}
          </button>

        ))}

      </div>

      {/* Destination Heading */}
      <div className="explore-section-heading">

        <div>
          <h2>Popular Destinations</h2>
          <p>Beautiful places waiting for your next adventure.</p>
        </div>

        <span>{filteredDestinations.length} destinations</span>

      </div>

      {/* Destination Cards */}
      <div className="destinations-grid">

        {filteredDestinations.map((destination) => (

          <div className="destination-card" key={destination.id}>

            <div className="destination-image">

              <img
                src={destination.image}
                alt={destination.name}
              />

              <span className="destination-category">
                {destination.category}
              </span>

            </div>

            <div className="destination-content">

              <div className="destination-location">
                <MapPin size={15} />
                <span>{destination.country}</span>
              </div>

              <h3>{destination.name}</h3>

              <p>{destination.description}</p>

              <button
                className="destination-explore-btn"
                onClick={() => handleExplore(destination)}
              >
                Explore
                <ArrowUpRight size={17} />
              </button>

            </div>

          </div>

        ))}

      </div>

      {/* Empty Search Result */}
      {filteredDestinations.length === 0 && (
        <div className="empty-trip-card">
          <h3>No destinations found</h3>
          <p>Try searching for another city or country.</p>
        </div>
      )}

    </div>
  );
}

export default Explore;
