import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import SignatureDishes from "@/components/SignatureDishes";
import FullMenu from "@/components/FullMenu";
import Footer from "@/components/Footer";
import LoginModal from "@/components/LoginModal";
import ManagerDashboard from "@/components/ManagerDashboard";
import BookTableModal from "@/components/BookTableModal";

export default function Home() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [bookTableOpen, setBookTableOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => setIsLoggedIn(true);
  const handleLogout = () => setIsLoggedIn(false);

  if (isLoggedIn) {
    return (
      <>
        <Navbar />
        <ManagerDashboard onLogout={handleLogout} />
      </>
    );
  }

  return (
    <>
      <Navbar
        onEmployeeLogin={() => setLoginOpen(true)}
        onBookTable={() => setBookTableOpen(true)}
      />
      <Hero onBookTable={() => setBookTableOpen(true)} />
      <About />
      <SignatureDishes />
      <FullMenu />
      <Footer />

      <LoginModal
        open={loginOpen}
        onOpenChange={setLoginOpen}
        onLogin={handleLogin}
      />
      <BookTableModal
        open={bookTableOpen}
        onOpenChange={setBookTableOpen}
      />
    </>
  );
}
