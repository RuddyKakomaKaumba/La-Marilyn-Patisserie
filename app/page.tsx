import ContactCTA from "@/components/ContactCTA";
import Craftsmanship from "@/components/Craftsmanship";
import GourmetUniverses from "@/components/GourmetUniverses";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import HolidayEdition from "@/components/HolidayEdition";
import Occasions from "@/components/Occasions";
import Reveal from "@/components/Reveal";
import SiteFooter from "@/components/SiteFooter";
import ChristmasLogs from "@/components/seasonal/ChristmasLogs";
import WhatsAppFloat from "@/components/WhatsAppFloat";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ChristmasLogs />
        <HolidayEdition />
        <GourmetUniverses />
        <Craftsmanship />
        <Occasions />
        <ContactCTA />
      </main>
      <SiteFooter />
      <WhatsAppFloat />
      <Reveal />
    </>
  );
}
