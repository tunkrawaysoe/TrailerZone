import { useDispatch, useSelector } from "react-redux";
import { fetchWatchList, getWatchList } from "../../../redux/watchListSlice";
import api from "../../../lib/axios";
import { getMovie } from "../../../redux/movieSlice";
import { getAccessToken } from "../../../redux/authSlice";

const MovieDetailsCard = ({ movieId }) => {
  const movie = useSelector(getMovie);
  const accessToken = useSelector(getAccessToken);
  const watchlist = useSelector(getWatchList);
  const dispatch = useDispatch();

  const addedToWatchList = watchlist?.some(
    (list) => list.id === Number(movieId),
  );

  async function handleWatchList() {
    try {
      if (!addedToWatchList) {
        await api.post(`/watchlist/${movie.id}`);
        dispatch(fetchWatchList(accessToken));
        return;
      }

      await api.delete(`/watchlist/${movie.id}`);
      dispatch(fetchWatchList(accessToken));
    } catch (error) {
      console.log(error.response?.data?.message || error.message);
    }
  }
  return (
    <>
      <section className="movie-details-container">
        <div className="details-image-card">
          <img src={movie.posterUrl} />
        </div>
        <div className="movie-details">
          <h1>{movie.title}</h1>
          <div className="movie-meta">
            {movie.genres?.map((genre) => (
              <span key={genre.id}>{genre.name}</span>
            ))}
          </div>
          <p className="overview">{movie.description}</p>

          <div className="buttons">
            <button
              onClick={() => {
                document.getElementById("trailers").scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              ▶ Watch Trailer
            </button>

            <button className="watchlist" onClick={handleWatchList}>
              {addedToWatchList ? "✓ Added" : "+ Add Watchlist"}
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default MovieDetailsCard;
