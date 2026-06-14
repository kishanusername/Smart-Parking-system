import { useState, useEffect } from 'react';

import LoginPage from "./pages/LoginPage";
import CreateId from "./pages/CreateId";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import PaymentPage from "./pages/PaymentPage"; 
import './App.css';

function App() {
  const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
  const savedToken = localStorage.getItem('token');

  const [currentPage, setCurrentPage] = useState("login");
  const [username, setUsername] = useState(savedUser?.nickname || "User");
  const [user, setUser] = useState(savedUser);
  const [paymentBooking, setPaymentBooking] = useState(null);

  // Restore session on page refresh
  useEffect(() => {
    if (savedToken && savedUser) {
      setCurrentPage(savedUser.role === 'admin' ? 'admin' : 'dashboard');
    }
  }, []);

  const handleLogin = (enteredUsername, userObj) => {
    if (enteredUsername) setUsername(enteredUsername);
    if (userObj) setUser(userObj);

    if (enteredUsername === "admin") {
      setCurrentPage("admin");
    } else {
      setCurrentPage("dashboard");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setUsername("User");
    setCurrentPage("login");
  };

  const handleGoToPayment = (booking) => {
    setPaymentBooking(booking);
    setCurrentPage("payment");
  };

  return (
    <div>
      {currentPage === "login" && (
        <LoginPage
          onNavigateToRegister={() => setCurrentPage("register")}
          onLogin={handleLogin}  
        />
      )}

      {currentPage === "register" && (
        <CreateId
          onNavigateToLogin={() => setCurrentPage("login")}
          onRegister={handleLogin}
        />
      )}

      {currentPage === "dashboard" && (
        <UserDashboard
          username={username}
          user={user}
          onLogout={handleLogout}
          onPayNow={handleGoToPayment}
        />
      )}

      {currentPage === "admin" && (
        <AdminDashboard 
          onLogout={handleLogout}
        />
      )}

      {currentPage === "payment" && (
        <PaymentPage
          booking={paymentBooking}
          user={user}
          onPaymentSuccess={() => {
  setCurrentPage("dashboard");
  setPaymentBooking(null);
}}
          onBack={() => setCurrentPage("dashboard")}
        />
      )}
    </div>
  );
}

export default App;