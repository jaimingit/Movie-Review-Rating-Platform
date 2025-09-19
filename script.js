
const apiKey = 'abcd1234';
const movieForm = document.getElementById('movie-form');
const movieInput = document.getElementById('movie-input');
const movieInfo = document.getElementById('movie-info');
const reviewsSection = document.getElementById('reviews-section');
const reviewForm = document.getElementById('review-form');
const reviewer = document.getElementById('reviewer');
const rating = document.getElementById('rating');
const comment = document.getElementById('comment');
const reviewsList = document.getElementById('reviews-list');

movieForm.onsubmit = async function(e) {
  e.preventDefault();
  const title = movieInput.value.trim();
  if (!title) return;
  movieInfo.textContent = 'Loading...';
  reviewsSection.classList.add('hidden');
  try {
    const res = await fetch(`https://www.omdbapi.com/?apikey=${apiKey}&t=${encodeURIComponent(title)}`);
    const data = await res.json();
    if (data.Response === 'False') throw new Error(data.Error);
    renderMovie(data);
    loadReviews(data.imdbID);
  } catch (err) {
    movieInfo.textContent = 'Error: ' + err.message;
  }
};

function renderMovie(data) {
  movieInfo.innerHTML = `
    <img src="${data.Poster !== 'N/A' ? data.Poster : ''}" alt="${data.Title}">
    <div><b>${data.Title}</b> (${data.Year})</div>
    <div>${data.Genre}</div>
    <div>IMDB: ${data.imdbRating}</div>
    <div>${data.Plot}</div>
  `;
  reviewsSection.classList.remove('hidden');
}

function getReviewsKey(imdbID) {
  return `reviews_${imdbID}`;
}

function loadReviews(imdbID) {
  const reviews = JSON.parse(localStorage.getItem(getReviewsKey(imdbID)) || '[]');
  renderReviews(reviews);
  reviewForm.onsubmit = function(e) {
    e.preventDefault();
    const newReview = {
      name: reviewer.value,
      rating: rating.value,
      comment: comment.value
    };
    reviews.push(newReview);
    localStorage.setItem(getReviewsKey(imdbID), JSON.stringify(reviews));
    renderReviews(reviews);
    reviewForm.reset();
  };
}

function renderReviews(reviews) {
  reviewsList.innerHTML = '';
  if (!reviews.length) {
    reviewsList.innerHTML = '<li>No reviews yet. Be the first!</li>';
    return;
  }
  reviews.forEach(r => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="review-header">${r.name} - Rating: ${r.rating}/5</div>
      <div>${r.comment}</div>
    `;
    reviewsList.appendChild(li);
  });
}
