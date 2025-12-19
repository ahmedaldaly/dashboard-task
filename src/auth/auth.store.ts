export type UserRole = "viewer" | "manager" | "admin";

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

class AuthStore {
  private accessToken: string | null = localStorage.getItem("accessToken");
  private refreshTokenValue: string | null = localStorage.getItem("refreshToken");
  public user: User | null = JSON.parse(localStorage.getItem("user") || "null");

  login(email: string, password: string): LoginResponse {
    // تحقق بسيط من بيانات وهمية
    if (email === "admin@test.com" && password === "123456") {
      const data: LoginResponse = {
        access_token: "mock_access_token",
        refresh_token: "mock_refresh_token",
        user: {
          id: "uuid-123",
          name: "Admin User",
          role: "admin",
        },
      };
      this.accessToken = data.access_token;
      this.refreshTokenValue = data.refresh_token;
      this.user = data.user;
      localStorage.setItem("accessToken", data.access_token);
      localStorage.setItem("refreshToken", data.refresh_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      return data;
    }
    throw new Error("Invalid credentials");
  }

  getAccessToken() {
    return this.accessToken;
  }

  refreshToken(): string {
    // توكن وهمي دائماً ناجح
    this.accessToken = "mock_access_token_refreshed";
    localStorage.setItem("accessToken", this.accessToken);
    return this.accessToken;
  }

  logout() {
    this.accessToken = null;
    this.refreshTokenValue = null;
    this.user = null;
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
}

export const authStore = new AuthStore();
