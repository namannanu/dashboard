/**
 * FRONTEND TO BACKEND API CONNECTION SUPERSET
 * 
 * This file provides complete integration between your React frontend
 * and the Event Management Platform backend APIs
 * 
 * Backend Server: http://localhost:3000
 * Frontend Usage: React Hooks, Service Layer, and Direct API calls
 */

import { API_CONFIG } from './config.js';

// ===================================================================
// CONFIGURATION & UTILITIES
// ===================================================================

export const BACKEND_CONFIG = {
  BASE_URL: API_CONFIG.BASE_URL || 'http://localhost:3000',
  API_PREFIX: '/api',
  AUTH_PREFIX: '/api/auth',
  TIMEOUT: 15000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

// ===================================================================
// AUTHENTICATION TOKEN MANAGEMENT
// ===================================================================

export const AuthManager = {
  getToken: () => localStorage.getItem('authToken'),
  setToken: (token) => localStorage.setItem('authToken', token),
  removeToken: () => localStorage.removeItem('authToken'),
  getUser: () => {
    const user = localStorage.getItem('admin_user'); // Use the same key as AuthContext
    return user ? JSON.parse(user) : null;
  },
  setUser: (user) => localStorage.setItem('admin_user', JSON.stringify(user)), // Use the same key
  removeUser: () => localStorage.removeItem('admin_user'), // Use the same key
  isAuthenticated: () => !!localStorage.getItem('authToken'),
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('admin_user'); // Use the same key as AuthContext
  }
};

// ===================================================================
// GENERIC API CALLER WITH ERROR HANDLING
// ===================================================================

export const ApiService = {
  async call(method, endpoint, data = null, options = {}) {
    const url = `${BACKEND_CONFIG.BASE_URL}${endpoint}`;
    const config = {
      method,
      headers: {
        ...BACKEND_CONFIG.HEADERS,
        ...options.headers
      }
    };

    // Add authentication token if available
    const token = AuthManager.getToken();
    console.log(`🔐 API Call [${method} ${endpoint}]:`, { 
      hasToken: !!token, 
      tokenLength: token ? token.length : 0,
      url 
    });
    
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Authorization header added');
    } else if (!token) {
      console.log('❌ No token available for authentication');
    }

    // Handle different content types
    if (data) {
      if (data instanceof FormData) {
        delete config.headers['Content-Type']; // Let browser set it for FormData
        config.body = data;
      } else if (method !== 'GET') {
        config.body = JSON.stringify(data);
      }
    }

    try {
      console.log(`🌐 Making API call to: ${url}`);
      const response = await fetch(url, config);
      console.log(`📡 Response status: ${response.status}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(`❌ API call failed [${method} ${endpoint}]:`, errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log(`✅ API call successful [${method} ${endpoint}]:`, result);
      return result;
    } catch (error) {
      console.error(`❌ API call failed [${method} ${endpoint}]:`, error);
      throw error;
    }
  },

  get: (endpoint, options = {}) => ApiService.call('GET', endpoint, null, options),
  post: (endpoint, data, options = {}) => ApiService.call('POST', endpoint, data, options),
  put: (endpoint, data, options = {}) => ApiService.call('PUT', endpoint, data, options),
  patch: (endpoint, data, options = {}) => ApiService.call('PATCH', endpoint, data, options),
  delete: (endpoint, options = {}) => ApiService.call('DELETE', endpoint, null, options)
};

// ===================================================================
// 1. AUTHENTICATION SERVICES
// ===================================================================

export const AuthService = {
  
  async login(credentials) {
    try {
      const response = await ApiService.post('/api/auth/login', credentials);
      
      if (response.status === "success" && response.token) {
        AuthManager.setToken(response.token);
        AuthManager.setUser(response.data.user);
      }
      
      return response;
    } catch (error) {
      throw new Error(`Login failed: ${error.message}`);
    }
  },

  async register(userData) {
    try {
      const response = await ApiService.post('/api/auth/register', userData);
      
      if (response.status === "success" && response.token) {
        AuthManager.setToken(response.token);
        AuthManager.setUser(response.data.user);
      }
      
      return response;
    } catch (error) {
      throw new Error(`Registration failed: ${error.message}`);
    }
  },

  async logout() {
    try {
      await ApiService.post('/api/auth/logout');
    } catch (error) {
      console.warn('Logout API call failed:', error.message);
    } finally {
      AuthManager.logout();
    }
  },

  async getCurrentUser() {
    try {
      return await ApiService.get('/api/auth/');
    } catch (error) {
      throw new Error(`Failed to get current user: ${error.message}`);
    }
  },

  async uploadImage(imageFile, fullName) {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('fullname', fullName);
      
      return await ApiService.post('/api/auth/upload', formData);
    } catch (error) {
      throw new Error(`Image upload failed: ${error.message}`);
    }
  }
};

// ===================================================================
// 2. EVENTS MANAGEMENT SERVICES
// ===================================================================

export const EventsService = {
  
  async getAllEvents() {
    try {
      const response = await ApiService.get('/api/events');
      return response.data?.events || [];
    } catch (error) {
      throw new Error(`Failed to fetch events: ${error.message}`);
    }
  },

  async getEventById(eventId) {
    try {
      return await ApiService.get(`/api/events/${eventId}`);
    } catch (error) {
      throw new Error(`Failed to fetch event: ${error.message}`);
    }
  },

  async createEvent(eventData) {
    try {
      return await ApiService.post('/api/events', eventData);
    } catch (error) {
      throw new Error(`Failed to create event: ${error.message}`);
    }
  },

  async updateEvent(eventId, updateData) {
    try {
      return await ApiService.patch(`/api/events/${eventId}`, updateData);
    } catch (error) {
      throw new Error(`Failed to update event: ${error.message}`);
    }
  },

  async deleteEvent(eventId) {
    try {
      return await ApiService.delete(`/api/events/${eventId}`);
    } catch (error) {
      throw new Error(`Failed to delete event: ${error.message}`);
    }
  },

  async getEventStats() {
    try {
      return await ApiService.get('/api/events/stats');
    } catch (error) {
      throw new Error(`Failed to fetch event stats: ${error.message}`);
    }
  }
};

// ===================================================================
// 3. USER REGISTRATION SERVICES
// ===================================================================

export const RegistrationService = {
  
  async getAllRegistrations() {
    try {
      const response = await ApiService.get('/api/registrations');
      return response.data?.registrations || [];
    } catch (error) {
      throw new Error(`Failed to fetch registrations: ${error.message}`);
    }
  },

  async createRegistration(registrationData) {
    try {
      return await ApiService.post('/api/registrations', registrationData);
    } catch (error) {
      throw new Error(`Failed to create registration: ${error.message}`);
    }
  },

  async getRegistrationById(registrationId) {
    try {
      return await ApiService.get(`/api/registrations/${registrationId}`);
    } catch (error) {
      throw new Error(`Failed to fetch registration: ${error.message}`);
    }
  },

  async updateRegistration(registrationId, updateData) {
    try {
      return await ApiService.put(`/api/registrations/${registrationId}`, updateData);
    } catch (error) {
      throw new Error(`Failed to update registration: ${error.message}`);
    }
  },

  async deleteRegistration(registrationId) {
    try {
      return await ApiService.delete(`/api/registrations/${registrationId}`);
    } catch (error) {
      throw new Error(`Failed to delete registration: ${error.message}`);
    }
  },

  async checkInUser(registrationId) {
    try {
      return await ApiService.put(`/api/registrations/${registrationId}/checkin`);
    } catch (error) {
      throw new Error(`Failed to check in user: ${error.message}`);
    }
  },

  async startFaceVerification(registrationId, faceVerificationId) {
    try {
      return await ApiService.put(
        `/api/registrations/${registrationId}/face-verification/start`,
        { faceVerificationId }
      );
    } catch (error) {
      throw new Error(`Failed to start face verification: ${error.message}`);
    }
  },

  async completeFaceVerification(registrationId, success, ticketAvailable) {
    try {
      return await ApiService.put(
        `/api/registrations/${registrationId}/face-verification/complete`,
        { success, ticketAvailable }
      );
    } catch (error) {
      throw new Error(`Failed to complete face verification: ${error.message}`);
    }
  },

  async issueTicket(registrationId) {
    try {
      return await ApiService.put(`/api/registrations/${registrationId}/issue-ticket`);
    } catch (error) {
      throw new Error(`Failed to issue ticket: ${error.message}`);
    }
  },

  async adminOverride(registrationId, overrideReason, issueTicket = false) {
    try {
      return await ApiService.put(
        `/api/registrations/${registrationId}/admin-override`,
        { overrideReason, issueTicket }
      );
    } catch (error) {
      throw new Error(`Failed to process admin override: ${error.message}`);
    }
  },

  async getRegistrationsByStatus(status) {
    try {
      return await ApiService.get(`/api/registrations/status/${status}`);
    } catch (error) {
      throw new Error(`Failed to fetch registrations by status: ${error.message}`);
    }
  },

  async getRegistrationsByEvent(eventId) {
    try {
      return await ApiService.get(`/api/registrations/event/${eventId}`);
    } catch (error) {
      throw new Error(`Failed to fetch event registrations: ${error.message}`);
    }
  },

  async getRegistrationsByUser(userId) {
    try {
      return await ApiService.get(`/api/registrations/user/${userId}`);
    } catch (error) {
      throw new Error(`Failed to fetch user registrations: ${error.message}`);
    }
  },

  async getRegistrationStats() {
    try {
      return await ApiService.get('/api/registrations/stats');
    } catch (error) {
      throw new Error(`Failed to fetch registration stats: ${error.message}`);
    }
  }
};

// ===================================================================
// 4. TICKETS MANAGEMENT SERVICES
// ===================================================================

export const TicketsService = {
  
  async getAllTickets() {
    try {
      return await ApiService.get('/api/tickets');
    } catch (error) {
      throw new Error(`Failed to fetch tickets: ${error.message}`);
    }
  },

  async getTicketById(ticketId) {
    try {
      return await ApiService.get(`/api/tickets/${ticketId}`);
    } catch (error) {
      throw new Error(`Failed to fetch ticket: ${error.message}`);
    }
  },

  async createTicket(ticketData) {
    try {
      return await ApiService.post('/api/tickets', ticketData);
    } catch (error) {
      throw new Error(`Failed to create ticket: ${error.message}`);
    }
  },

  async updateTicket(ticketId, updateData) {
    try {
      return await ApiService.patch(`/api/tickets/${ticketId}`, updateData);
    } catch (error) {
      throw new Error(`Failed to update ticket: ${error.message}`);
    }
  },

  async verifyTicket(ticketId, eventId) {
    try {
      return await ApiService.post('/api/tickets/verify', { ticketId, eventId });
    } catch (error) {
      throw new Error(`Failed to verify ticket: ${error.message}`);
    }
  }
};

// ===================================================================
// 5. ORGANIZERS MANAGEMENT SERVICES
// ===================================================================

export const OrganizersService = {
  
  async getAllOrganizers() {
    try {
      return await ApiService.get('/api/organizers');
    } catch (error) {
      throw new Error(`Failed to fetch organizers: ${error.message}`);
    }
  },

  async getOrganizerById(organizerId) {
    try {
      return await ApiService.get(`/api/organizers/${organizerId}`);
    } catch (error) {
      throw new Error(`Failed to fetch organizer: ${error.message}`);
    }
  },

  async createOrganizer(organizerData) {
    try {
      return await ApiService.post('/api/organizers', organizerData);
    } catch (error) {
      throw new Error(`Failed to create organizer: ${error.message}`);
    }
  },

  async updateOrganizer(organizerId, updateData) {
    try {
      return await ApiService.patch(`/api/organizers/${organizerId}`, updateData);
    } catch (error) {
      throw new Error(`Failed to update organizer: ${error.message}`);
    }
  },

  async deleteOrganizer(organizerId) {
    try {
      return await ApiService.delete(`/api/organizers/${organizerId}`);
    } catch (error) {
      throw new Error(`Failed to delete organizer: ${error.message}`);
    }
  }
};

// ===================================================================
// 6. USERS MANAGEMENT SERVICES
// ===================================================================

export const UsersService = {
  
  async getAllUsers() {
    try {
      return await ApiService.get('/api/users');
    } catch (error) {
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  },

  async getUserById(userId) {
    try {
      return await ApiService.get(`/api/users/${userId}`);
    } catch (error) {
      throw new Error(`Failed to fetch user: ${error.message}`);
    }
  },

  async createUser(userData) {
    try {
      return await ApiService.post('/api/users', userData);
    } catch (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }
  },

  async updateUser(userId, updateData) {
    try {
      return await ApiService.patch(`/api/users/${userId}`, updateData);
    } catch (error) {
      throw new Error(`Failed to update user: ${error.message}`);
    }
  },

  async deleteUser(userId) {
    try {
      return await ApiService.delete(`/api/users/${userId}`);
    } catch (error) {
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  },

  async getUserByFaceId(faceId) {
    try {
      return await ApiService.get(`/api/users/face/${faceId}`);
    } catch (error) {
      throw new Error(`Failed to fetch user by face ID: ${error.message}`);
    }
  },

  async verifyUser(userId) {
    try {
      return await ApiService.patch(`/api/users/${userId}/verify`);
    } catch (error) {
      throw new Error(`Failed to verify user: ${error.message}`);
    }
  },

  async searchUsers(query, limit = 10, offset = 0) {
    try {
      return await ApiService.get(`/api/users/search?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`);
    } catch (error) {
      throw new Error(`Failed to search users: ${error.message}`);
    }
  }
};

// ===================================================================
// 7. FACE RECOGNITION SERVICES
// ===================================================================

export const FaceRecognitionService = {
  
  async getAllFaceImages() {
    try {
      return await ApiService.get('/api/face-images');
    } catch (error) {
      throw new Error(`Failed to fetch face images: ${error.message}`);
    }
  },

  async getFaceImageById(rekognitionId) {
    try {
      return await ApiService.get(`/api/face-images/${rekognitionId}`);
    } catch (error) {
      throw new Error(`Failed to fetch face image: ${error.message}`);
    }
  },

  async getFaceImageByName(fullName) {
    try {
      return await ApiService.get(`/api/face-images/name/${encodeURIComponent(fullName)}`);
    } catch (error) {
      throw new Error(`Failed to fetch face image by name: ${error.message}`);
    }
  },

  async createFaceImage(faceImageData) {
    try {
      return await ApiService.post('/api/face-images', faceImageData);
    } catch (error) {
      throw new Error(`Failed to create face image: ${error.message}`);
    }
  },

  async updateFaceImage(rekognitionId, updateData) {
    try {
      return await ApiService.patch(`/api/face-images/${rekognitionId}`, updateData);
    } catch (error) {
      throw new Error(`Failed to update face image: ${error.message}`);
    }
  },

  async deleteFaceImage(rekognitionId) {
    try {
      return await ApiService.delete(`/api/face-images/${rekognitionId}`);
    } catch (error) {
      throw new Error(`Failed to delete face image: ${error.message}`);
    }
  }
};

// ===================================================================
// 8. FEEDBACK SERVICES
// ===================================================================

export const FeedbackService = {
  
  async getAllFeedback() {
    try {
      return await ApiService.get('/api/feedback');
    } catch (error) {
      throw new Error(`Failed to fetch feedback: ${error.message}`);
    }
  },

  async getFeedbackById(feedbackId) {
    try {
      return await ApiService.get(`/api/feedback/${feedbackId}`);
    } catch (error) {
      throw new Error(`Failed to fetch feedback: ${error.message}`);
    }
  },

  async createFeedback(feedbackData) {
    try {
      return await ApiService.post('/api/feedback', feedbackData);
    } catch (error) {
      throw new Error(`Failed to create feedback: ${error.message}`);
    }
  },

  async updateFeedback(feedbackId, updateData) {
    try {
      return await ApiService.patch(`/api/feedback/${feedbackId}`, updateData);
    } catch (error) {
      throw new Error(`Failed to update feedback: ${error.message}`);
    }
  },

  async deleteFeedback(feedbackId) {
    try {
      return await ApiService.delete(`/api/feedback/${feedbackId}`);
    } catch (error) {
      throw new Error(`Failed to delete feedback: ${error.message}`);
    }
  }
};

// ===================================================================
// 9. ADMIN SERVICES
// ===================================================================

export const AdminService = {
  
  async createEmployee(employeeData) {
    try {
      return await ApiService.post('/api/admin/employees', employeeData);
    } catch (error) {
      throw new Error(`Failed to create employee: ${error.message}`);
    }
  },

  async deleteEmployee(employeeId) {
    try {
      return await ApiService.delete(`/api/admin/employees/${employeeId}`);
    } catch (error) {
      throw new Error(`Failed to delete employee: ${error.message}`);
    }
  },

  async updateEmployeePermissions(employeeId, permissions) {
    try {
      return await ApiService.patch('/api/admin/employees/permissions', {
        employeeId,
        permissions
      });
    } catch (error) {
      throw new Error(`Failed to update employee permissions: ${error.message}`);
    }
  },

  async getActivityLog() {
    try {
      return await ApiService.get('/api/admin/activity');
    } catch (error) {
      throw new Error(`Failed to fetch activity log: ${error.message}`);
    }
  }
};

// ===================================================================
// 10. REACT HOOKS FOR EASY INTEGRATION
// ===================================================================

export const useApi = (serviceFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await serviceFunction();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await serviceFunction();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, refetch };
};

export const useAuth = () => {
  const [user, setUser] = useState(AuthManager.getUser());
  const [isAuthenticated, setIsAuthenticated] = useState(AuthManager.isAuthenticated());

  const login = async (credentials) => {
    try {
      const response = await AuthService.login(credentials);
      setUser(AuthManager.getUser());
      setIsAuthenticated(true);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AuthService.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.warn('Logout error:', error);
    }
  };

  const register = async (userData) => {
    try {
      const response = await AuthService.register(userData);
      setUser(AuthManager.getUser());
      setIsAuthenticated(true);
      return response;
    } catch (error) {
      throw error;
    }
  };

  return {
    user,
    isAuthenticated,
    login,
    logout,
    register
  };
};

export const useEvents = () => {
  const { data: events, loading, error, refetch } = useApi(() => EventsService.getAllEvents());

  const createEvent = async (eventData) => {
    const result = await EventsService.createEvent(eventData);
    await refetch(); // Refresh the events list
    return result;
  };

  const updateEvent = async (eventId, updateData) => {
    const result = await EventsService.updateEvent(eventId, updateData);
    await refetch(); // Refresh the events list
    return result;
  };

  const deleteEvent = async (eventId) => {
    const result = await EventsService.deleteEvent(eventId);
    await refetch(); // Refresh the events list
    return result;
  };

  return {
    events: events || [],
    loading,
    error,
    refetch,
    createEvent,
    updateEvent,
    deleteEvent
  };
};

export const useRegistrations = () => {
  const { data: registrations, loading, error, refetch } = useApi(() => RegistrationService.getAllRegistrations());

  const createRegistration = async (registrationData) => {
    const result = await RegistrationService.createRegistration(registrationData);
    await refetch();
    return result;
  };

  const checkInUser = async (registrationId) => {
    const result = await RegistrationService.checkInUser(registrationId);
    await refetch();
    return result;
  };

  const startFaceVerification = async (registrationId, faceVerificationId) => {
    const result = await RegistrationService.startFaceVerification(registrationId, faceVerificationId);
    await refetch();
    return result;
  };

  const completeFaceVerification = async (registrationId, success, ticketAvailable) => {
    const result = await RegistrationService.completeFaceVerification(registrationId, success, ticketAvailable);
    await refetch();
    return result;
  };

  const issueTicket = async (registrationId) => {
    const result = await RegistrationService.issueTicket(registrationId);
    await refetch();
    return result;
  };

  const adminOverride = async (registrationId, overrideReason, issueTicket) => {
    const result = await RegistrationService.adminOverride(registrationId, overrideReason, issueTicket);
    await refetch();
    return result;
  };

  return {
    registrations: registrations || [],
    loading,
    error,
    refetch,
    createRegistration,
    checkInUser,
    startFaceVerification,
    completeFaceVerification,
    issueTicket,
    adminOverride
  };
};

export const useUsers = () => {
  const { data: users, loading, error, refetch } = useApi(() => UsersService.getAllUsers());

  const createUser = async (userData) => {
    const result = await UsersService.createUser(userData);
    await refetch();
    return result;
  };

  const updateUser = async (userId, updateData) => {
    const result = await UsersService.updateUser(userId, updateData);
    await refetch();
    return result;
  };

  const deleteUser = async (userId) => {
    const result = await UsersService.deleteUser(userId);
    await refetch();
    return result;
  };

  const verifyUser = async (userId) => {
    const result = await UsersService.verifyUser(userId);
    await refetch();
    return result;
  };

  return {
    users: users || [],
    loading,
    error,
    refetch,
    createUser,
    updateUser,
    deleteUser,
    verifyUser
  };
};

export const useOrganizers = () => {
  const { data: organizers, loading, error, refetch } = useApi(() => OrganizersService.getAllOrganizers());

  const createOrganizer = async (organizerData) => {
    const result = await OrganizersService.createOrganizer(organizerData);
    await refetch();
    return result;
  };

  const updateOrganizer = async (organizerId, updateData) => {
    const result = await OrganizersService.updateOrganizer(organizerId, updateData);
    await refetch();
    return result;
  };

  const deleteOrganizer = async (organizerId) => {
    const result = await OrganizersService.deleteOrganizer(organizerId);
    await refetch();
    return result;
  };

  return {
    organizers: organizers || [],
    loading,
    error,
    refetch,
    createOrganizer,
    updateOrganizer,
    deleteOrganizer
  };
};

// ===================================================================
// 11. COMPONENT USAGE EXAMPLES
// ===================================================================

export const USAGE_EXAMPLES = {
  
  // Authentication Example
  LoginComponent: `
    import { useAuth } from './path/to/backend-api-superset.js';
    
    const LoginComponent = () => {
      const { login, isAuthenticated, user } = useAuth();
      const [credentials, setCredentials] = useState({ email: '', password: '' });
      
      const handleLogin = async (e) => {
        e.preventDefault();
        try {
          await login(credentials);
          // User is now logged in
        } catch (error) {
          alert('Login failed: ' + error.message);
        }
      };
      
      if (isAuthenticated) {
        return <div>Welcome, {user?.username}!</div>;
      }
      
      return (
        <form onSubmit={handleLogin}>
          <input 
            type="email" 
            value={credentials.email}
            onChange={(e) => setCredentials({...credentials, email: e.target.value})}
            placeholder="Email"
          />
          <input 
            type="password" 
            value={credentials.password}
            onChange={(e) => setCredentials({...credentials, password: e.target.value})}
            placeholder="Password"
          />
          <button type="submit">Login</button>
        </form>
      );
    };
  `,

  // Events Management Example
  EventsListComponent: `
    import { useEvents } from './path/to/backend-api-superset.js';
    
    const EventsList = () => {
      const { events, loading, error, createEvent, updateEvent, deleteEvent } = useEvents();
      
      const handleCreateEvent = async () => {
        try {
          await createEvent({
            name: 'New Event',
            description: 'Event description',
            location: 'Event location',
            date: '2024-12-31',
            startTime: '10:00',
            endTime: '18:00',
            totalTickets: 100,
            ticketPrice: 50,
            organiserId: 'organizer123'
          });
          alert('Event created successfully!');
        } catch (error) {
          alert('Failed to create event: ' + error.message);
        }
      };
      
      if (loading) return <div>Loading events...</div>;
      if (error) return <div>Error: {error}</div>;
      
      return (
        <div>
          <button onClick={handleCreateEvent}>Create Event</button>
          {events.map(event => (
            <div key={event.eventId}>
              <h3>{event.name}</h3>
              <p>{event.description}</p>
              <p>Date: {event.date}</p>
              <p>Location: {event.location}</p>
              <p>Tickets: {event.ticketsSold}/{event.totalTickets}</p>
              <button onClick={() => updateEvent(event.eventId, { status: 'active' })}>
                Activate Event
              </button>
              <button onClick={() => deleteEvent(event.eventId)}>
                Delete Event
              </button>
            </div>
          ))}
        </div>
      );
    };
  `,

  // Registrations Management Example
  RegistrationsManager: `
    import { useRegistrations } from './path/to/backend-api-superset.js';
    
    const RegistrationsManager = () => {
      const { 
        registrations, 
        loading, 
        error, 
        createRegistration, 
        checkInUser, 
        startFaceVerification,
        completeFaceVerification,
        issueTicket,
        adminOverride 
      } = useRegistrations();
      
      const handleCheckIn = async (registrationId) => {
        try {
          await checkInUser(registrationId);
          alert('User checked in successfully!');
        } catch (error) {
          alert('Check-in failed: ' + error.message);
        }
      };
      
      const handleFaceVerification = async (registrationId) => {
        try {
          await startFaceVerification(registrationId, 'face-id-123');
          // After face verification process...
          await completeFaceVerification(registrationId, true, true);
          await issueTicket(registrationId);
          alert('Face verification and ticket issuance completed!');
        } catch (error) {
          alert('Face verification failed: ' + error.message);
        }
      };
      
      if (loading) return <div>Loading registrations...</div>;
      if (error) return <div>Error: {error}</div>;
      
      return (
        <div>
          {registrations.map(registration => (
            <div key={registration.registrationId}>
              <h4>Registration {registration.registrationId}</h4>
              <p>Status: {registration.status}</p>
              <p>Face Verification: {registration.faceVerificationStatus}</p>
              <p>Ticket Issued: {registration.ticketIssued ? 'Yes' : 'No'}</p>
              
              <button onClick={() => handleCheckIn(registration.registrationId)}>
                Check In
              </button>
              <button onClick={() => handleFaceVerification(registration.registrationId)}>
                Verify Face
              </button>
              <button onClick={() => adminOverride(registration.registrationId, 'Override reason', true)}>
                Admin Override
              </button>
            </div>
          ))}
        </div>
      );
    };
  `,

  // Direct Service Usage Example
  DirectServiceUsage: `
    import { EventsService, RegistrationService, UsersService } from './path/to/backend-api-superset.js';
    
    const AdminDashboard = () => {
      const [dashboardData, setDashboardData] = useState(null);
      
      useEffect(() => {
        const loadDashboardData = async () => {
          try {
            const [events, registrations, users] = await Promise.all([
              EventsService.getAllEvents(),
              RegistrationService.getAllRegistrations(),
              UsersService.getAllUsers()
            ]);
            
            setDashboardData({
              totalEvents: events.length,
              totalRegistrations: registrations.length,
              totalUsers: users.length,
              pendingRegistrations: registrations.filter(r => r.status === 'pending').length
            });
          } catch (error) {
            console.error('Failed to load dashboard data:', error);
          }
        };
        
        loadDashboardData();
      }, []);
      
      if (!dashboardData) return <div>Loading dashboard...</div>;
      
      return (
        <div>
          <h2>Admin Dashboard</h2>
          <div>Total Events: {dashboardData.totalEvents}</div>
          <div>Total Registrations: {dashboardData.totalRegistrations}</div>
          <div>Total Users: {dashboardData.totalUsers}</div>
          <div>Pending Registrations: {dashboardData.pendingRegistrations}</div>
        </div>
      );
    };
  `
};

// ===================================================================
// 12. COMPLETE EXPORT
// ===================================================================

export default {
  BACKEND_CONFIG,
  AuthManager,
  ApiService,
  AuthService,
  EventsService,
  RegistrationService,
  TicketsService,
  OrganizersService,
  UsersService,
  FaceRecognitionService,
  FeedbackService,
  AdminService,
  useApi,
  useAuth,
  useEvents,
  useRegistrations,
  useUsers,
  useOrganizers,
  USAGE_EXAMPLES
};
