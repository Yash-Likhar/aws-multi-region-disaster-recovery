
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ToastViewport from '../components/layout/ToastViewport';

function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {children}
      </main>

      <Footer />
      <ToastViewport />
    </div>
  );
}

export default MainLayout;
