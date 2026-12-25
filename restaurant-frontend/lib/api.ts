export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Helper function for public API calls (no auth required)
async function fetchPublic(endpoint: string, options: RequestInit = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      // Add cache and timeout for server components
      cache: 'no-store',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Request failed" }));
      throw new Error(error.error || error.message || "Request failed");
    }

    return response.json();
  } catch (error: any) {
    // If it's a network error (backend not running), throw a more descriptive error
    if (error.message?.includes('fetch failed') || error.code === 'ECONNREFUSED') {
      throw new Error("Unable to connect to server. Please ensure the backend is running.");
    }
    throw error;
  }
}

// Helper function for authenticated API calls
async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as any)["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem("admin_token");
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    let errorMessage = "Request failed";
    try {
      const error = await response.json();
      errorMessage = error.error || error.message || errorMessage;
    } catch {
      errorMessage = `Request failed with status ${response.status}`;
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

// Auth API
export async function login(username: string, password: string) {
  return fetchPublic("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

// Confirms with the server that the stored token is still a valid admin session
export async function getSession() {
  return fetchWithAuth("/api/auth/me");
}

// Revokes the token on the server, then forgets it
export async function logout() {
  try {
    await fetchWithAuth("/api/auth/logout", { method: "POST" });
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    localStorage.removeItem("admin_token");
  }
}

// Menu API
export async function getMenu() {
  return fetchPublic("/api/menu");
}

export async function getMenuAdmin() {
  return fetchWithAuth("/api/menu/admin");
}

export async function updateMenuItem(id: string, data: any) {
  return fetchWithAuth(`/api/menu/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function createMenuItem(data: any) {
  return fetchWithAuth("/api/menu", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function deleteMenuItem(id: string) {
  return fetchWithAuth(`/api/menu/${id}`, {
    method: "DELETE",
  });
}






// Order API
export async function createOrder(orderData: {
  customerName: string;
  phone: string;
  address: string;
  items: Array<{ menuItem: string; quantity: number; price: number }>;
  totalAmount: number;
  status?: string;
}) {
  return fetchPublic("/api/orders", {
    method: "POST",
    body: JSON.stringify(orderData),
  });
}

export async function getOrderById(id: string) {
  return fetchPublic(`/api/orders/${id}`);
}

export async function getAllOrders() {
  return fetchWithAuth("/api/orders");
}

export async function updateOrderStatus(id: string, status: string) {
  return fetchWithAuth(`/api/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// Contact API
export async function submitContact(contactData: {
  name: string;
  email: string;
  phone?: string;
  message: string;
  subject?: string;
}) {
  return fetchPublic("/api/contact", {
    method: "POST",
    body: JSON.stringify(contactData),
  });
}

export async function getAllContacts() {
  return fetchWithAuth("/api/contact");
}

// Review API
export async function createReview(reviewData: {
  customerName: string;
  rating: number;
  comment: string;
}) {
  return fetchPublic("/api/reviews", {
    method: "POST",
    body: JSON.stringify(reviewData),
  });
}

export async function getAllReviews() {
  return fetchPublic("/api/reviews");
}

export async function deleteReview(id: string) {
  return fetchWithAuth(`/api/reviews/${id}`, {
    method: "DELETE",
  });
}
