const API_KEY = "f910df6e";
const YOUTUBE_API_KEY = "AIzaSyD_tHuZZMqkiMdpvf_5QEF3sNFEufGGNQI";

// ============ STORAGE ============
let currentMovieId = null;
let currentWatchlist = [];
let searchHistory = [];
let darkMode = localStorage.getItem("darkMode") === "true";
let loginTime = new Date();

// Initialize dark mode
if (darkMode) document.body.classList.add("light-mode");

// ============ INITIALIZATION ============
function initHomePage() {
  loadWatchlist();
  loadSearchHistory();
  loadTrendingMovies();
  updateDarkModeButton();
}

function initAdminDash() {
  loadWatchlist();
  loadSearchHistory();
  updateAdminStats();
  displaySearchHistory();
  displayWatchlist();
  displayUserInfo();
}

// ============ MOVIES LOADING ============
const trendingMovies = [
  "The Dark Knight",
  "Inception",
  "Interstellar",
  "Parasite",
  "The Shawshank Redemption",
  "Pulp Fiction",
  "The Matrix",
  "Fight Club",
  "Forrest Gump",
  "Gladiator",
  "The Avengers",
  "Avatar",
  "Titanic",
  "The Godfather",
  "Oppenheimer"
];

const topRatedMovies = [
  "The Godfather",
  "The Godfather Part II",
  "The Dark Knight Rises",
  "12 Angry Men",
  "Schindler's List",
  "Pulp Fiction",
  "The Lord of the Rings",
  "Fight Club",
  "Goodfellas",
  "The Silence of the Lambs"
];

const popularMovies = [
  "Barbie",
  "Oppenheimer",
  "Dune",
  "Spider-Man",
  "Doctor Strange",
  "The Marvels",
  "Fast X",
  "Mission Impossible",
  "Indiana Jones",
  "Killers of the Flower Moon"
];

async function loadTrendingMovies() {
  showSkeleton();
  const heroDiv = document.getElementById("heroBanner");
  const trendingRow = document.getElementById("trendingRow");
  const topRatedRow = document.getElementById("topRatedRow");
  const popularRow = document.getElementById("popularRow");

  if (!trendingRow) return;

  trendingRow.innerHTML = "";
  topRatedRow.innerHTML = "";
  popularRow.innerHTML = "";

  // Load Trending
  loadMovieRow(trendingMovies.slice(0, 8), trendingRow);

  // Load Top Rated
  loadMovieRow(topRatedMovies.slice(0, 8), topRatedRow);

  // Load Popular
  loadMovieRow(popularMovies.slice(0, 8), popularRow);

  // Set hero banner to first movie
  if (trendingMovies.length > 0) {
    const heroMovie = await fetch(
      `https://www.omdbapi.com/?t=${encodeURIComponent(trendingMovies[0])}&apikey=${API_KEY}`
    ).then(r => r.json());

    if (heroMovie.Response === "True") {
      document.getElementById("heroImg").src = heroMovie.Poster !== "N/A" ? heroMovie.Poster : "https://via.placeholder.com/400x600";
      document.getElementById("heroTitle").textContent = heroMovie.Title;
      document.getElementById("heroPlot").textContent = heroMovie.Plot;
      currentMovieId = heroMovie.imdbID;
    }
  }

  hideSkeleton();
}

async function loadMovieRow(movieList, container) {
  for (const movieTitle of movieList) {
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?t=${encodeURIComponent(movieTitle)}&apikey=${API_KEY}`
      );
      const movie = await response.json();

      if (movie.Response === "True" && movie.Poster !== "N/A") {
        const movieCard = document.createElement("div");
        movieCard.className = "movie-card";
        movieCard.onclick = () => showMovieDetails(movie.imdbID);
        movieCard.innerHTML = `
          <img src="${movie.Poster}" alt="${movie.Title}">
          <h4>${movie.Title}</h4>
          <p>${movie.Year}</p>
        `;
        container.appendChild(movieCard);
      }
    } catch (error) {
      console.log(`Error loading ${movieTitle}:`, error);
    }
  }
}

// ============ SEARCH ============
function handleSearchEnter(event) {
  if (event.key === "Enter") {
    searchMovies();
  }
}

async function searchMovies() {
  const query = document.getElementById("searchInput").value;

  if (!query) {
    alert("Please enter a movie name");
    return;
  }

  // Track search
  addSearchHistory(query);

  const response = await fetch(
    `https://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=${API_KEY}`
  );

  const data = await response.json();
  const movieContainer = document.getElementById("searchMoviesContainer");
  const searchResults = document.getElementById("searchResults");

  movieContainer.innerHTML = "";

  if (data.Search) {
    searchResults.classList.remove("hidden");
    const trendSection = document.querySelector(".trending-section");
    const content = document.querySelector(".content");
    if (trendSection) trendSection.style.display = "none";
    if (content) content.style.display = "none";

    data.Search.forEach(movie => {
      const movieCard = document.createElement("div");
      movieCard.className = "movie-card";
      movieCard.onclick = () => showMovieDetails(movie.imdbID);
      movieCard.innerHTML = `
        <img src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/160x240"}" alt="${movie.Title}">
        <h4>${movie.Title}</h4>
        <p>${movie.Year}</p>
      `;
      movieContainer.appendChild(movieCard);
    });
  } else {
    movieContainer.innerHTML = "<p>No movies found</p>";
  }
}

function clearSearch() {
  document.getElementById("searchInput").value = "";
  document.getElementById("searchResults").classList.add("hidden");
  const trendSection = document.querySelector(".trending-section");
  const content = document.querySelector(".content");
  if (trendSection) trendSection.style.display = "block";
  if (content) content.style.display = "block";
}

// ============ SEARCH HISTORY ============
function addSearchHistory(query) {
  const entry = {
    query,
    timestamp: new Date().toLocaleString()
  };

  searchHistory.unshift(entry);
  if (searchHistory.length > 20) searchHistory.pop();

  localStorage.setItem("searchHistory", JSON.stringify(searchHistory));
}

function loadSearchHistory() {
  const saved = localStorage.getItem("searchHistory");
  searchHistory = saved ? JSON.parse(saved) : [];
}

function clearSearchHistory() {
  if (confirm("Clear all search history?")) {
    searchHistory = [];
    localStorage.removeItem("searchHistory");
    displaySearchHistory();
    alert("Search history cleared");
  }
}

function exportSearchHistory() {
  const data = JSON.stringify(searchHistory, null, 2);
  downloadJSON(data, "search-history.json");
}

function displaySearchHistory() {
  const container = document.getElementById("searchHistoryContainer");
  if (!container) return;

  if (searchHistory.length === 0) {
    container.innerHTML = "<p>No search history</p>";
    return;
  }

  container.innerHTML = searchHistory.map(entry => `
    <div class="history-item">
      <strong>${entry.query}</strong>
      <small>${entry.timestamp}</small>
    </div>
  `).join("");
}

// ============ WATCHLIST ============
function loadWatchlist() {
  const saved = localStorage.getItem("watchlist");
  currentWatchlist = saved ? JSON.parse(saved) : [];
}

function saveWatchlist() {
  localStorage.setItem("watchlist", JSON.stringify(currentWatchlist));
}

async function toggleWatchlist() {
  if (!currentMovieId) return;

  const existsIndex = currentWatchlist.findIndex(m => m.movieId === currentMovieId);

  if (existsIndex > -1) {
    currentWatchlist.splice(existsIndex, 1);
  } else {
    const movieData = await getMovieDetails(currentMovieId);
    currentWatchlist.push({
      movieId: currentMovieId,
      title: movieData.Title,
      poster: movieData.Poster,
      addedDate: new Date().toLocaleString()
    });
  }

  saveWatchlist();
  updateWatchlistButton();
}

async function toggleWatchlistFromDetails() {
  await toggleWatchlist();
  const button = document.getElementById("watchlistBtnDetails");
  const status = document.getElementById("watchlistStatus");

  if (currentWatchlist.find(m => m.movieId === currentMovieId)) {
    status.textContent = "✓ Added to Watchlist";
    status.classList.add("visible", "added");
    status.classList.remove("removed");
    button.textContent = "✓ In Watchlist";
  } else {
    status.textContent = "✗ Removed from Watchlist";
    status.classList.add("visible", "removed");
    status.classList.remove("added");
    button.textContent = "+ Add to Watchlist";
  }
}

function updateWatchlistButton() {
  const btn = document.getElementById("watchlistBtn");
  if (!btn) return;

  if (currentWatchlist.find(m => m.movieId === currentMovieId)) {
    btn.textContent = "✓ In Watchlist";
  } else {
    btn.textContent = "+ Add to Watchlist";
  }
}

function displayWatchlist() {
  const container = document.getElementById("watchlistContainer");
  if (!container) return;

  if (currentWatchlist.length === 0) {
    container.innerHTML = "<p>No items in watchlist</p>";
    return;
  }

  container.innerHTML = currentWatchlist.map(movie => `
    <div class="history-item">
      <strong>${movie.title}</strong>
      <small>Added: ${movie.addedDate}</small>
      <button onclick="removeFromWatchlist('${movie.movieId}')" style="margin-top: 5px; padding: 5px; background: #e50914; color: white; border: none; border-radius: 3px; cursor: pointer;">Remove</button>
    </div>
  `).join("");
}

function removeFromWatchlist(movieId) {
  currentWatchlist = currentWatchlist.filter(m => m.movieId !== movieId);
  saveWatchlist();
  displayWatchlist();
}

function clearWatchlist() {
  if (confirm("Clear entire watchlist?")) {
    currentWatchlist = [];
    saveWatchlist();
    displayWatchlist();
    alert("Watchlist cleared");
  }
}

function exportWatchlist() {
  const data = JSON.stringify(currentWatchlist, null, 2);
  downloadJSON(data, "watchlist.json");
}

function goWatchlist() {
  window.location.href = "watchlist.html";
}

// ============ MOVIE DETAILS ============
async function getMovieDetails(imdbID) {
  const response = await fetch(
    `https://www.omdbapi.com/?i=${imdbID}&plot=full&apikey=${API_KEY}`
  );
  return await response.json();
}

async function showMovieDetails(imdbID) {
  const movie = await getMovieDetails(imdbID);
  const modal = document.getElementById("movieModal");

  if (movie.Response === "True") {
    currentMovieId = imdbID;

    document.getElementById("modalPoster").src = movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/250x375";
    document.getElementById("modalTitle").textContent = movie.Title;
    document.getElementById("modalRating").textContent = movie.imdbRating;
    document.getElementById("modalType").textContent = movie.Type.toUpperCase();
    document.getElementById("modalPlot").textContent = movie.Plot;
    document.getElementById("modalActors").textContent = movie.Actors;
    document.getElementById("modalDirector").textContent = movie.Director;
    document.getElementById("modalRuntime").textContent = movie.Runtime;
    document.getElementById("modalGenre").textContent = movie.Genre;

    updateWatchlistButton();
    modal.style.display = "block";
  }
}

function closeModal() {
  document.getElementById("movieModal").style.display = "none";
}

// ============ DETAILS PAGE ============
async function loadMovieDetails() {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get('id');

  if (!movieId) {
    alert("No movie selected");
    window.location.href = "home.html";
    return;
  }

  const movie = await getMovieDetails(movieId);
  currentMovieId = movieId;

  if (movie.Response === "True") {
    document.getElementById("detailsTitle").textContent = movie.Title;
    document.getElementById("detailsHeroImg").src = movie.Poster;
    document.getElementById("detailsPoster").src = movie.Poster;
    document.getElementById("detailsRating").textContent = movie.imdbRating;
    document.getElementById("detailsYear").textContent = movie.Year;
    document.getElementById("detailsGenre").textContent = movie.Genre;
    document.getElementById("detailsRuntime").textContent = movie.Runtime;
    document.getElementById("detailsPlot").textContent = movie.Plot;
    document.getElementById("detailsActors").textContent = movie.Actors;
    document.getElementById("detailsDirector").textContent = movie.Director;
    document.getElementById("detailsWriter").textContent = movie.Writer || "N/A";
    document.getElementById("detailsProduction").textContent = movie.Production || "N/A";
    document.getElementById("detailsAwards").textContent = movie.Awards || "N/A";
    document.getElementById("detailsImdbId").textContent = movie.imdbID;

    updateDetailsWatchlistButton();
  }
}

function updateDetailsWatchlistButton() {
  const btn = document.getElementById("watchlistBtnDetails");
  if (currentWatchlist.find(m => m.movieId === currentMovieId)) {
    btn.textContent = "✓ In Watchlist";
  } else {
    btn.textContent = "+ Add to Watchlist";
  }
}

// ============ TRAILER ============
async function playTrailer() {
  await openTrailerModal(currentMovieId);
}

async function playTrailerFromModal() {
  await openTrailerModal(currentMovieId);
}

async function playTrailerDetails() {
  await openTrailerModal(currentMovieId);
}

async function openTrailerModal(imdbID) {
  const modal = document.getElementById("trailerModal");
  const container = document.getElementById("trailerContainer");

  try {
    container.innerHTML = `<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" allowfullscreen></iframe>`;
    modal.style.display = "block";
  } catch (error) {
    alert("Trailer not available");
  }
}

function closeTrailerModal() {
  document.getElementById("trailerModal").style.display = "none";
  document.getElementById("trailerContainer").innerHTML = "";
}

// ============ DARK MODE ============
function toggleDarkMode() {
  darkMode = !darkMode;
  document.body.classList.toggle("light-mode");
  localStorage.setItem("darkMode", darkMode);
  updateDarkModeButton();
}

function updateDarkModeButton() {
  const btn = document.getElementById("darkModeToggle");
  if (btn) {
    btn.textContent = darkMode ? "☀️" : "🌙";
  }
}

// ============ NAVIGATION ============
function goHome() {
  window.location.href = "home.html";
}

function openAdminDash() {
  window.location.href = "watchlist.html";
}

function heroDetails() {
  if (currentMovieId) {
    showMovieDetails(currentMovieId);
  }
}

// ============ ADMIN DASHBOARD ============
function updateAdminStats() {
  document.getElementById("totalSearches").textContent = searchHistory.length;
  document.getElementById("watchlistCount").textContent = currentWatchlist.length;

  const uniqueMovies = new Set(currentWatchlist.map(m => m.movieId)).size;
  document.getElementById("uniqueMovies").textContent = uniqueMovies;

  if (searchHistory.length > 0) {
    const queries = {};
    searchHistory.forEach(entry => {
      queries[entry.query] = (queries[entry.query] || 0) + 1;
    });
    const mostSearched = Object.keys(queries).sort((a, b) => queries[b] - queries[a])[0];
    document.getElementById("mostSearched").textContent = mostSearched || "-";
  }
}

function displayUserInfo() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  document.getElementById("userEmail").textContent = user.email || "Not logged in";
  document.getElementById("lastLogin").textContent = new Date().toLocaleString();
  document.getElementById("darkModeStatus").textContent = darkMode ? "Light Mode" : "Dark Mode";

  const sessionMinutes = Math.floor((new Date() - loginTime) / 60000);
  document.getElementById("sessionDuration").textContent = `${sessionMinutes} minutes`;

  const storageSize = (JSON.stringify(localStorage).length / 1024).toFixed(2);
  document.getElementById("storageUsed").textContent = `${storageSize} KB`;

  document.getElementById("browserInfo").textContent = navigator.userAgent.split(" ").slice(-2).join(" ");
}

// ============ UTILITIES ============
function downloadJSON(data, filename) {
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function showSkeleton() {
  const loader = document.getElementById("skeletonLoader");
  if (loader) loader.classList.add("visible");
}

function hideSkeleton() {
  const loader = document.getElementById("skeletonLoader");
  if (loader) loader.classList.remove("visible");
}

// ============ AUTHENTICATION ============
function signup() {
  const email = document.getElementById("newEmail").value;
  const password = document.getElementById("newPassword").value;

  if (!email || !password) {
    alert("Please fill all fields");
    return;
  }

  localStorage.setItem("user", JSON.stringify({ email, password }));
  alert("Signup successful!");
  window.location.href = "login.html";
}

function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const user = JSON.parse(localStorage.getItem("user"));

  if (user && user.email === email && user.password === password) {
    alert("Login successful!");
    loginTime = new Date();
    window.location.href = "home.html";
  } else {
    alert("Invalid credentials");
  }
}

function logout() {
  if (confirm("Are you sure you want to logout?")) {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  }
}

// ============ MODAL CLOSE ============
window.onclick = function(event) {
  const movieModal = document.getElementById("movieModal");
  const trailerModal = document.getElementById("trailerModal");

  if (event.target == movieModal) {
    movieModal.style.display = "none";
  }
  if (event.target == trailerModal) {
    trailerModal.style.display = "none";
  }
};
