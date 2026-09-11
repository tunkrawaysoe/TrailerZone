import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { fetchMovie, getMovie } from "../../../redux/movieSlice";
import CreateAndEditForm from "../../../components/admin/CreateAndEditForm";
import api from "../../../lib/axios";

const EditMoviePage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const movie = useSelector(getMovie);
  const [form, setForm] = useState({
    title: "",
    description: "",
    releaseDate: "",
    duration: "",
    posterUrl: "",
    backdropUrl: "",
    language: "",
    genreIds: [],
    actors: [],
    directorIds: [],
  });

  useEffect(() => {
    dispatch(fetchMovie(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (!movie) return;

    setForm({
      title: movie.title || "",
      description: movie.description || "",
      releaseDate: movie.releaseDate
        ? movie.releaseDate.slice(0, 10)
        : "",
      duration: movie.duration || "",
      posterUrl: movie.posterUrl || "",
      backdropUrl: movie.backdropUrl || "",
      language: movie.language || "",

      genreIds: movie.genres
        ? movie.genres.map((genre) => genre.id)
        : [],

      actors: movie.actors
        ? movie.actors.map((actor) => ({
            actorId: actor.id,
            characterName: actor.characterName,
          }))
        : [],

      directorIds: movie.directors
        ? movie.directors.map((director) => director.id)
        : [],
    });
  }, [movie]);

  const updateMovie = async (e) => {
    e.preventDefault();

    try {
      await api.patch(`/admin/movies/${id}`, form);
      navigate("/admin/movies");
    } catch (error) {
      console.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <CreateAndEditForm
      submitForm={updateMovie}
      title={"Edit Movie"}
      form={form}
      setForm={setForm}
    />
  );
};

export default EditMoviePage;
