export async function searchGoogleMapsLeads(query: string) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  
  if (!apiKey || apiKey === "PENDING") {
    throw new Error("Google Maps API Key is missing. Please add it to your .env file.");
  }

  // Using Google Places API Text Search (New)
  const url = 'https://places.googleapis.com/v1/places:searchText';
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.rating'
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: "en"
    })
  });

  if (!response.ok) {
    throw new Error(`Google Maps API error: ${response.statusText}`);
  }

  const data = await response.json();
  
  if (!data.places) return [];

  return data.places.map((place: any) => ({
    name: place.displayName?.text || "Unknown",
    address: place.formattedAddress || "No address",
    phone: place.nationalPhoneNumber || "No phone",
    website: place.websiteUri || "No website",
    rating: place.rating || "No rating",
  }));
}
