import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { fetchBarbers, fetchServices } from './api/pangkasApi.ts';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { ScrollTopButton } from './components/ScrollTopButton.tsx';
import { MARKETPLACE_LISTINGS } from './data/marketplace.ts';
import { useTheme } from './hooks/useTheme.ts';
import { AuthPage } from './pages/AuthPage.tsx';
import { BarberDashboardPage } from './pages/BarberDashboardPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ListingDetailPage } from './pages/ListingDetailPage.tsx';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage.tsx';
import type {
  AppPage,
  BarberAccount,
  BarberProfile,
  BarberServiceItem,
  MarketplaceListing,
  OwnerAccount,
  ReviewItem,
} from './types.ts';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing>(
    MARKETPLACE_LISTINGS[0],
  );
  const { theme, toggleTheme } = useTheme();
  const [services, setServices] = useState<BarberServiceItem[]>([]);
  const [barbers, setBarbers] = useState<BarberProfile[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  const [ownerAccount, setOwnerAccount] = useState<OwnerAccount>({
    ownerName: 'Hendra Wijaya',
    phone: '081234567890',
    shopName: 'Pangkas Rambut Utama',
    address: 'Jl. Merdeka No. 12',
    openHours: '10:00 – 21:00 WIB',
    inviteCode: 'PR-PANG-842',
  });

  const [barberAccount, setBarberAccount] = useState<BarberAccount>({
    name: 'Bagas Saputra',
    phone: '081298765432',
    specialty: 'Crop cut, buzz cut, dan pangkas anak',
    workDays: 'Rabu–Senin',
    mode: 'independent',
    joinedShopName: null,
  });

  useEffect(() => {
    Promise.all([fetchServices(), fetchBarbers()])
      .then(([servicesData, barbersData]) => {
        if (Array.isArray(servicesData)) setServices(servicesData);
        if (Array.isArray(barbersData)) setBarbers(barbersData);
      })
      .catch(() => {
        // Marketplace showcase uses listing data even if backend is offline.
      });
  }, []);

  const handleNavigate = (page: AppPage, anchor?: string) => {
    setCurrentPage(page);
    if (anchor) {
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectListing = (listing: MarketplaceListing) => {
    setSelectedListing(listing);
    handleNavigate('detail');
  };

  const handleAddReview = (review: ReviewItem) => {
    setReviews((prev) => [review, ...prev]);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Header
        currentPage={currentPage}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavigate}
      />
      <main id="top">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage === 'detail' ? `detail-${selectedListing.id}` : currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {currentPage === 'home' && (
              <HomePage
                reviews={reviews}
                onSelectListing={handleSelectListing}
              />
            )}
            {currentPage === 'detail' && (
              <ListingDetailPage
                listing={selectedListing}
                reviews={reviews.filter((r) => r.listingId === selectedListing.id)}
                onAddReview={handleAddReview}
                onBack={() => handleNavigate('home', 'jelajahi')}
              />
            )}
            {currentPage === 'auth' && (
              <AuthPage
                onRegisterOwner={setOwnerAccount}
                onRegisterBarber={setBarberAccount}
                onNavigate={handleNavigate}
              />
            )}
            {currentPage === 'owner' && (
              <OwnerDashboardPage
                owner={ownerAccount}
                services={services}
                barbers={barbers}
              />
            )}
            {currentPage === 'barber' && (
              <BarberDashboardPage
                barber={barberAccount}
                onUpdateBarber={setBarberAccount}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer onNavigate={handleNavigate} />
      <ScrollTopButton />
    </MotionConfig>
  );
}
