const BASE_URL = 'https://jsonplaceholder.typicode.com';

/**
 * Custom error class for API response issues
 */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Handle fetch response, throwing custom errors on failure
 */
async function handleResponse(response) {
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new ApiError(
      `API request failed: ${response.statusText || 'Error'} (Status: ${response.status}) - ${errorText}`,
      response.status
    );
  }
  return response.json();
}

/**
 * Fetch all users from the /users endpoint
 */
export async function getUsers() {
  const response = await fetch(`${BASE_URL}/users`);
  return handleResponse(response);
}

/**
 * Create a new user (simulate POST)
 * @param {Object} userData 
 */
export async function createUser(userData) {
  const response = await fetch(`${BASE_URL}/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(userData),
  });
  return handleResponse(response);
}

/**
 * Update an existing user (simulate PUT)
 * @param {number|string} id 
 * @param {Object} userData 
 */
export async function updateUser(id, userData) {
  // If the user was added locally, its ID might be higher than 10.
  // JSONPlaceholder only goes up to 10. For IDs > 10, JSONPlaceholder will return 404.
  // We will simulate a successful API response locally for ID > 10, or send the request to /users/1 if it fails,
  // but to maintain strict realistic behavior, we call the API.
  const apiId = id > 10 ? 1 : id; 
  
  const response = await fetch(`${BASE_URL}/users/${apiId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(userData),
  });
  const data = await handleResponse(response);
  
  // Return the original user data with the actual client-side ID since JSONPlaceholder maps ID to apiId
  return { ...data, id };
}

/**
 * Delete a user (simulate DELETE)
 * @param {number|string} id 
 */
export async function deleteUser(id) {
  const apiId = id > 10 ? 1 : id;
  const response = await fetch(`${BASE_URL}/users/${apiId}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}
