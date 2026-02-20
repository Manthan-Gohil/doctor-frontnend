const PORTAL_API = '/api/doctor-portal';

class ApiClient {
    constructor() {
        this.token = localStorage.getItem('doctor_token');
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('doctor_token', token);
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('doctor_token');
        localStorage.removeItem('doctor_info');
    }

    async request(url, options = {}) {
        const headers = { 'Content-Type': 'application/json' };
        if (this.token) headers['Authorization'] = `Bearer ${this.token}`;

        const res = await fetch(url, {
            ...options,
            headers: { ...headers, ...options.headers },
        });
        const data = await res.json();

        if (!res.ok) {
            if (res.status === 401) {
                this.clearToken();
                window.location.href = '/login';
            }
            throw new Error(data.message || 'Something went wrong');
        }
        return data;
    }

    // Auth
    async login(email, password) {
        const res = await this.request(`${PORTAL_API}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        this.setToken(res.data.token);
        localStorage.setItem('doctor_info', JSON.stringify(res.data.doctor));
        return res.data;
    }

    async register(email, password, name, specialty) {
        const res = await this.request(`${PORTAL_API}/auth/register`, {
            method: 'POST',
            body: JSON.stringify({ email, password, name, specialty }),
        });
        this.setToken(res.data.token);
        localStorage.setItem('doctor_info', JSON.stringify(res.data.doctor));
        return res.data;
    }

    // Dashboard
    async getDashboard() {
        const res = await this.request(`${PORTAL_API}/dashboard`);
        return res.data;
    }

    // Bookings
    async getBookings(query = {}) {
        const params = new URLSearchParams(
            Object.fromEntries(Object.entries(query).filter(([, v]) => v))
        ).toString();
        const res = await this.request(`${PORTAL_API}/bookings?${params}`);
        return res.data;
    }

    async updateBookingStatus(bookingId, status) {
        const res = await this.request(`${PORTAL_API}/bookings/${bookingId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        });
        return res.data;
    }

    // Patients
    async getPatients(query = {}) {
        const params = new URLSearchParams(
            Object.fromEntries(Object.entries(query).filter(([, v]) => v))
        ).toString();
        const res = await this.request(`${PORTAL_API}/patients?${params}`);
        return res.data;
    }

    // Slots
    async getSlots(date) {
        const params = date ? `?date=${date}` : '';
        const res = await this.request(`${PORTAL_API}/slots${params}`);
        return res.data;
    }

    async createSlots(data) {
        const res = await this.request(`${PORTAL_API}/slots`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
        return res.data;
    }

    async toggleSlot(slotId, isActive) {
        const res = await this.request(`${PORTAL_API}/slots/${slotId}`, {
            method: 'PATCH',
            body: JSON.stringify({ isActive }),
        });
        return res.data;
    }

    async deleteSlot(slotId) {
        const res = await this.request(`${PORTAL_API}/slots/${slotId}`, {
            method: 'DELETE',
        });
        return res.data;
    }

    // Meet
    async generateMeetLink(bookingId) {
        const res = await this.request(`${PORTAL_API}/bookings/${bookingId}/meet`, {
            method: 'POST',
        });
        return res.data;
    }

    // Analytics
    async getAnalytics(range = '30d') {
        const res = await this.request(`${PORTAL_API}/analytics?range=${range}`);
        return res.data;
    }

    // Profile
    async getMe() {
        const res = await this.request(`${PORTAL_API}/me`);
        return res.data;
    }

    async updateProfile(data) {
        const res = await this.request(`${PORTAL_API}/profile`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
        return res.data;
    }
}

const api = new ApiClient();
export default api;
