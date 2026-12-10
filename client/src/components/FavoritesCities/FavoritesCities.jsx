import React from "react";
import "./styleFavoritesCities.css";

function FavoritesCities({
  favoriteCities,
  clearFavorites,
  onSelect,
  removeFavorite,
}) {
  return (
    <aside className="favoritesPanel" aria-labelledby="favorites-heading">
      <div className="favoritesHeader">
        <h2 id="favorites-heading">Favorite cities</h2>
        {favoriteCities.length > 0 && (
          <button className="clearFavoritesButton" type="button" onClick={clearFavorites}>
            Clear all
          </button>
        )}
      </div>
      {favoriteCities.length === 0 ? (
        <div className="favoritesEmpty">
          <div className="favoritesEmptyIcon">
            <img src="/icons/star-empty.png" alt="" />
          </div>
          <p>No favorites yet</p>
          <p>Use the star on a weather card to save a city.</p>
        </div>
      ) : (
        <ul className="favoritesList">
          {favoriteCities.map((city) => (
            <li className="favoritesListItem" key={`${city.lat}-${city.lon}`}>
              <button
                className="favoritesCityButton"
                type="button"
                onClick={() => onSelect(city.lat, city.lon)}
              >
                {city.name}{city.country && `, ${city.country}`}
              </button>
              <button
                className="removeCityButton"
                type="button"
                aria-label={`Remove ${city.name} from favorites`}
                onClick={() => removeFavorite(city)}
              >
                <img src="/icons/remove.png" alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

export default React.memo(FavoritesCities);
