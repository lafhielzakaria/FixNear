export function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        resolve({
          type: 'Point',
          coordinates: [coords.longitude, coords.latitude]
        });
      },
      error => {
        const messages = {
          1: 'Location permission was denied. Allow location access to find nearby interventions.',
          2: 'Your current location is unavailable. Check your device location settings.',
          3: 'Location request timed out. Please try again.'
        };
        reject(new Error(messages[error.code] || 'Unable to get your current location.'));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
}

export async function updateTechnicianLocation() {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Your session has expired. Please log in again.');

  const location = await getCurrentLocation();
  const response = await fetch('http://localhost:3000/api/auth/location', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ location })
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Unable to update your location.');

  return data.user;
}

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
