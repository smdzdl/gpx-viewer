import { Coordinates, GpxStats } from '../types';

// Haversine formula to calculate distance between two points in km
export const calculateDistance = (p1: Pick<Coordinates, 'lat' | 'lon'>, p2: Pick<Coordinates, 'lat' | 'lon'>): number => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(p2.lat - p1.lat);
  const dLon = deg2rad(p2.lon - p1.lon);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(p1.lat)) *
      Math.cos(deg2rad(p2.lat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
};

const deg2rad = (deg: number): number => {
  return deg * (Math.PI / 180);
};

const calculateDifficulty = (distanceKm: number, gainM: number): 'Easy' | 'Moderate' | 'Hard' | 'Expert' => {
  // Climb score points = distance(km) + (gain(m) / 100)
  const score = distanceKm + (gainM / 100);

  if (score < 10) return 'Easy';
  if (score < 25) return 'Moderate';
  if (score < 50) return 'Hard';
  return 'Expert';
};

export const parseGpxContent = (gpxString: string): GpxStats => {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(gpxString, "text/xml");

  const parseError = xmlDoc.getElementsByTagName("parsererror");
  if (parseError.length > 0) {
    throw new Error("Error parsing XML");
  }

  const trkName = xmlDoc.querySelector("trk > name")?.textContent || "Untitled Track";

  const trkpts = Array.from(xmlDoc.querySelectorAll("trkpt"));
  
  if (trkpts.length === 0) {
    const rtepts = Array.from(xmlDoc.querySelectorAll("rtept"));
    if (rtepts.length === 0) {
        throw new Error("No track points or route points found in GPX");
    }
  }

  // First pass: extract raw data
  const rawPoints = trkpts.map((pt) => ({
    lat: parseFloat(pt.getAttribute("lat") || "0"),
    lon: parseFloat(pt.getAttribute("lon") || "0"),
    ele: pt.querySelector("ele") ? parseFloat(pt.querySelector("ele")?.textContent || "0") : 0,
    time: pt.querySelector("time")?.textContent || undefined,
  }));

  const points: Coordinates[] = [];
  let totalDistanceKm = 0;
  let elevationGain = 0;
  let elevationMin = rawPoints.length > 0 ? rawPoints[0].ele : 0;
  let elevationMax = rawPoints.length > 0 ? rawPoints[0].ele : 0;

  // Second pass: calculate cumulative stats
  for (let i = 0; i < rawPoints.length; i++) {
    const current = rawPoints[i];
    
    // Update Min/Max
    if (current.ele < elevationMin) elevationMin = current.ele;
    if (current.ele > elevationMax) elevationMax = current.ele;

    let distFromPrev = 0;
    if (i > 0) {
      distFromPrev = calculateDistance(rawPoints[i - 1], current);
      totalDistanceKm += distFromPrev;

      // Elevation Gain
      const diff = current.ele - rawPoints[i - 1].ele;
      if (diff > 0) {
        elevationGain += diff;
      }
    }

    points.push({
      ...current,
      distanceFromStart: totalDistanceKm
    });
  }

  const difficulty = calculateDifficulty(totalDistanceKm, elevationGain);

  return {
    points,
    totalDistanceKm,
    elevationGain,
    elevationMin,
    elevationMax,
    difficulty,
    name: trkName,
  };
};