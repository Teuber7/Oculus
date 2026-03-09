import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
// import { ServicesSection } from "@/components/services-section"
import { BookingWizard } from "@/components/booking-wizard"
import { HowItWorks } from "@/components/how-it-works"
import { LocationSection } from "@/components/location-section"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        {/* <ServicesSection /> */}
        <BookingWizard />
        <HowItWorks />
        <LocationSection />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
