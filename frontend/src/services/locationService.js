export async function getAddress(longitude, latitude) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1&accept-language=fr`;

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json'
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error('Unable to retrieve the address');
  }

  return data.display_name || '';
}
