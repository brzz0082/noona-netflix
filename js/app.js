const API_KEY = "deda2a7b12588bf70a83470dcaa1f728";
const API_BASE = "https://api.themoviedb.org/3/movie/now_playing";
const IMAGE_BASE = "https://image.tmdb.org/t/p";
const PAGES = [1, 2, 3];

const GENRES = {
  28: "액션",
  12: "모험",
  16: "애니메이션",
  35: "코미디",
  80: "범죄",
  99: "다큐멘터리",
  18: "드라마",
  10751: "가족",
  14: "판타지",
  36: "역사",
  27: "공포",
  10402: "음악",
  9648: "미스터리",
  10749: "로맨스",
  878: "SF",
  10770: "TV 영화",
  53: "스릴러",
  10752: "전쟁",
  37: "서부",
};

const header = document.getElementById("header");
const hero = document.getElementById("hero");
const heroTitle = document.getElementById("hero-title");
const heroMeta = document.getElementById("hero-meta");
const heroOverview = document.getElementById("hero-overview");
const heroDetail = document.getElementById("hero-detail");
const statusEl = document.getElementById("status");
const rowsEl = document.getElementById("rows");
const searchInput = document.getElementById("search-input");
const modal = document.getElementById("modal");
const modalBanner = document.getElementById("modal-banner");
const modalPoster = document.getElementById("modal-poster");
const modalTitle = document.getElementById("modal-title");
const modalOriginal = document.getElementById("modal-original");
const modalMeta = document.getElementById("modal-meta");
const modalGenres = document.getElementById("modal-genres");
const modalOverview = document.getElementById("modal-overview");

let movies = [];
let featured = null;

document.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 20);
});

searchInput.addEventListener("input", () => {
  renderRows(filterMovies(searchInput.value));
});

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
});

heroDetail.addEventListener("click", () => {
  if (featured) openModal(featured);
});

modal.addEventListener("click", (event) => {
  if (event.target.closest("[data-close]")) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

function imageUrl(path, size) {
  if (!path) return "";
  return `${IMAGE_BASE}/${size}${path}`;
}

function scoreLabel(movie) {
  const score = Number(movie.vote_average);
  if (!score) return "평점 없음";
  return `평점 ${score.toFixed(1)}`;
}

function genreNames(movie) {
  return (movie.genre_ids || [])
    .map((id) => GENRES[id])
    .filter(Boolean)
    .join(" · ");
}

function filterMovies(query) {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return movies;
  return movies.filter((movie) => {
    const title = (movie.title || "").toLowerCase();
    const original = (movie.original_title || "").toLowerCase();
    return title.includes(keyword) || original.includes(keyword);
  });
}

function showStatus(message, { loading = false, retry = false } = {}) {
  statusEl.hidden = false;
  statusEl.innerHTML = "";
  if (loading) {
    const spinner = document.createElement("div");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    statusEl.append(spinner);
  }
  const text = document.createElement("p");
  text.textContent = message;
  statusEl.append(text);
  if (retry) {
    const button = document.createElement("button");
    button.className = "btn btn-primary";
    button.type = "button";
    button.textContent = "다시 시도";
    button.addEventListener("click", loadMovies);
    statusEl.append(button);
  }
}

function renderHero(movie) {
  featured = movie;
  hero.hidden = false;
  const backdrop = imageUrl(movie.backdrop_path || movie.poster_path, "w1280");
  hero.style.backgroundImage = backdrop ? `url("${backdrop}")` : "none";
  heroTitle.textContent = movie.title || "제목 없음";
  heroMeta.textContent = `${scoreLabel(movie)} · ${movie.release_date || "개봉일 미정"}`;
  heroOverview.textContent = movie.overview || "줄거리 정보가 없습니다.";
}

function createCard(movie) {
  const button = document.createElement("button");
  button.className = "card";
  button.type = "button";

  const poster = document.createElement("div");
  poster.className = "poster";
  const src = imageUrl(movie.poster_path, "w342");
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = movie.title || "포스터";
    poster.append(img);
  } else {
    const fallback = document.createElement("span");
    fallback.textContent = movie.title || "포스터 없음";
    poster.append(fallback);
  }

  const info = document.createElement("div");
  info.className = "card-info";
  const title = document.createElement("strong");
  title.textContent = movie.title || "제목 없음";
  const score = document.createElement("span");
  score.textContent = scoreLabel(movie);
  info.append(title, score);
  button.append(poster, info);
  button.addEventListener("click", () => openModal(movie));
  return button;
}

function createRow(title, list) {
  const section = document.createElement("section");
  section.className = "row";
  const heading = document.createElement("h2");
  heading.textContent = title;

  const track = document.createElement("div");
  track.className = "row-track";
  list.forEach((movie) => track.append(createCard(movie)));

  const prev = document.createElement("button");
  prev.className = "scroll-btn prev";
  prev.type = "button";
  prev.setAttribute("aria-label", `${title} 이전`);
  prev.textContent = "‹";
  const next = document.createElement("button");
  next.className = "scroll-btn next";
  next.type = "button";
  next.setAttribute("aria-label", `${title} 다음`);
  next.textContent = "›";

  const step = () => Math.max(track.clientWidth * 0.8, 200);
  prev.addEventListener("click", () => {
    track.scrollBy({ left: -step(), behavior: "smooth" });
  });
  next.addEventListener("click", () => {
    track.scrollBy({ left: step(), behavior: "smooth" });
  });

  section.append(heading, prev, track, next);
  return section;
}

function renderRows(list) {
  rowsEl.innerHTML = "";
  if (!list.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "검색 결과가 없습니다.";
    rowsEl.append(empty);
    return;
  }

  const byScore = [...list].sort((a, b) => b.vote_average - a.vote_average);
  const byPopularity = [...list].sort((a, b) => b.popularity - a.popularity);
  rowsEl.append(
    createRow("현재 상영중", list),
    createRow("평점이 높은 작품", byScore),
    createRow("인기 작품", byPopularity)
  );
}

function openModal(movie) {
  const backdrop = imageUrl(movie.backdrop_path || movie.poster_path, "w1280");
  modalBanner.style.backgroundImage = backdrop ? `url("${backdrop}")` : "none";
  const poster = imageUrl(movie.poster_path, "w342");
  modalPoster.src = poster;
  modalPoster.alt = movie.title || "포스터";
  modalPoster.hidden = !poster;
  modalTitle.textContent = movie.title || "제목 없음";
  modalOriginal.textContent =
    movie.original_title && movie.original_title !== movie.title
      ? movie.original_title
      : "";
  modalMeta.textContent = `${scoreLabel(movie)} · ${movie.release_date || "개봉일 미정"}`;
  modalGenres.textContent = genreNames(movie);
  modalOverview.textContent = movie.overview || "줄거리 정보가 없습니다.";
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
}

async function loadMovies() {
  hero.hidden = true;
  rowsEl.innerHTML = "";
  showStatus("영화를 불러오는 중...", { loading: true });

  try {
    const pages = await Promise.all(
      PAGES.map(async (page) => {
        const url = `${API_BASE}?api_key=${API_KEY}&language=ko-KR&page=${page}`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`요청 실패 (${response.status})`);
        }
        return response.json();
      })
    );

    const seen = new Set();
    movies = pages
      .flatMap((page) => page.results || [])
      .filter((movie) => {
        if (seen.has(movie.id)) return false;
        seen.add(movie.id);
        return true;
      });

    if (!movies.length) {
      showStatus("표시할 영화가 없습니다.", { retry: true });
      return;
    }

    statusEl.hidden = true;
    const best = [...movies].sort((a, b) => b.vote_average - a.vote_average)[0];
    renderHero(best);
    renderRows(filterMovies(searchInput.value));
  } catch (error) {
    showStatus("영화 정보를 불러오지 못했습니다.", { retry: true });
  }
}

loadMovies();
