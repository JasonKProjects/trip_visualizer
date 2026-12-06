// Layer groups behind the legend toggles. The Overnight stay group also holds
// the overland paths, and the Airport group also holds the flight paths, so
// one toggle hides or restores both.
export function createMapLayers(map) {
  const addGroup = (parent) => window.L.layerGroup().addTo(parent);
  const overnightGroup = addGroup(map);
  const airportGroup = addGroup(map);
  const markers = {
    overnight: addGroup(overnightGroup),
    visit: addGroup(map),
    mountain: addGroup(map),
    airport: addGroup(airportGroup)
  };
  return {
    overnightGroup,
    airportGroup,
    markers,
    overlandRoutes: addGroup(overnightGroup),
    flightPaths: addGroup(airportGroup)
  };
}

// The layer a legend checkbox for `category` shows or hides.
export function layerForCategory(layers, category) {
  if (category === "airport") return layers.airportGroup;
  if (category === "overnight") return layers.overnightGroup;
  return layers.markers[category];
}
