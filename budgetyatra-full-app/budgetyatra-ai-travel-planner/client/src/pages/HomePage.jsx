import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/home/Hero';
import HowItWorks from '../components/home/HowItWorks';
import PopularDestinations from '../components/home/PopularDestinations';
import AIFeatures from '../components/home/AIFeatures';
import WhyChooseUs from '../components/home/WhyChooseUs';
import Testimonials from '../components/home/Testimonials';
import CTASection from '../components/home/CTASection';
import TripSummary from '../components/results/TripSummary';
import ExpenseBreakdown from '../components/results/ExpenseBreakdown';
import ItineraryTimeline from '../components/results/ItineraryTimeline';
import TravelTips from '../components/results/TravelTips';
import TripActions from '../components/results/TripActions';
import PreviousTrips from '../components/results/PreviousTrips';
import Loader from '../components/common/Loader';
import { useTrip } from '../hooks/useTrip';

const INITIAL_FORM_VALUES = {
  destination: '',
  totalBudget: '',
  days: '',
  travellers: '',
  travelType: 'Solo',
  accommodation: 'Budget',
  interests: [],
};

export default function HomePage({ registerScrollToPlanner }) {
  const location = useLocation();
  const destInputRef = useRef(null);
  const resultRef = useRef(null);

  const [formValues, setFormValues] = useState(INITIAL_FORM_VALUES);
  const [highlightDest, setHighlightDest] = useState(false);

  const {
    currentTrip,
    previousTrips,
    isGenerating,
    isListLoading,
    listError,
    apiError,
    serverValidationErrors,
    loadSavedTrips,
    generateTrip,
    clearCurrentTrip,
    clearErrors,
    createShareLink,
  } = useTrip();

  const focusPlanner = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      destInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  useEffect(() => {
    if (registerScrollToPlanner) {
      registerScrollToPlanner(() => focusPlanner);
    }
  }, [registerScrollToPlanner]);

  useEffect(() => {
    if (location.state?.scrollToPlanner) {
      focusPlanner();
    } else if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, [location]);

  const handleSubmit = async (payload) => {
    const result = await generateTrip(payload);
    if (result.success) {
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  const handleSelectDestination = (dest) => {
    setFormValues((prev) => ({
      ...prev,
      destination: dest.name,
      totalBudget: String(dest.budget),
      days: String(dest.days),
      travellers: String(dest.travellers),
    }));
    clearErrors();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setHighlightDest(true);
    setTimeout(() => {
      destInputRef.current?.focus({ preventScroll: true });
    }, 450);
    setTimeout(() => {
      setHighlightDest(false);
    }, 1800);
  };

  const handlePlanAnother = () => {
    clearCurrentTrip();
    setFormValues(INITIAL_FORM_VALUES);
    focusPlanner();
  };

  return (
    <>
      <Loader isVisible={isGenerating} mode="overlay" />

      <Hero
        formValues={formValues}
        onChangeValues={setFormValues}
        onSubmit={handleSubmit}
        isLoading={isGenerating}
        apiError={apiError}
        serverErrors={serverValidationErrors}
        onClearErrors={clearErrors}
        destInputRef={destInputRef}
        highlightDest={highlightDest}
      />

      {currentTrip && (
        <section id="result" ref={resultRef} className="by-result-wrap" aria-label="Generated trip plan">
          <div className="by-result-card fade-up">
            <TripSummary trip={currentTrip} />
            <div className="by-result-body" style={{ paddingTop: 0 }}>
              <ExpenseBreakdown
                expenseBreakdown={currentTrip.expenseBreakdown}
                totalBudget={currentTrip.totalBudget}
                estimatedTotalCost={currentTrip.estimatedTotalCost}
              />
              <ItineraryTimeline itinerary={currentTrip.itinerary} />
              <TravelTips
                hotelRecommendations={currentTrip.hotelRecommendations}
                foodRecommendations={currentTrip.foodRecommendations}
                transportationSuggestions={currentTrip.transportationSuggestions}
                hiddenGems={currentTrip.hiddenGems}
                travelTips={currentTrip.travelTips}
              />
              <TripActions
                trip={currentTrip}
                onCreateShareLink={createShareLink}
                onPlanAnother={handlePlanAnother}
              />
            </div>
          </div>
        </section>
      )}

      <PreviousTrips
        trips={previousTrips}
        isLoading={isListLoading}
        error={listError}
        onRetry={loadSavedTrips}
        activeTripId={currentTrip?._id}
      />

      <HowItWorks />
      <PopularDestinations onSelectDestination={handleSelectDestination} />
      <AIFeatures />
      <WhyChooseUs />
      <Testimonials />
      <CTASection onStartPlanning={focusPlanner} />
    </>
  );
}
