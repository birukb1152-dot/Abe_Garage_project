import {
  ArrowRight,
  Play,
  Wrench,
  Settings,
  Disc,
  Car,
  ShieldCheck,
  Clock,
  Award,
  MapPin,
  Mail,
  Phone,
  Menu,
  X,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";
import "../App.css";

const services = [
  { name: "Performance Upgrade", icon: Settings },
  { name: "Transmission Services", icon: Wrench },
  { name: "Brake Repair & Service", icon: Disc },
  { name: "Engine Service & Repair", icon: Settings },
  { name: "Tyre & Wheels", icon: Disc },
  { name: "Denting & Painting", icon: Car },
];

const advantages = [
  { title: "Certified Expert Mechanics", icon: ShieldCheck },
  { title: "Fast And Quality Service", icon: Wrench },
  { title: "Best Prices in Town", icon: CheckCircle },
  { title: "Awarded Workshop", icon: Award },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="public-layout">
      {/* Top information bar */}
      <div className="top-bar">
        <div className="top-message">Enjoy the Beso while we fix your car</div>
        <div className="top-hours">Monday - Saturday 7:00AM - 6:00PM</div>
        <div className="top-welcome">Welcome to Abe Garage</div>
      </div>

      {/* Navigation */}
      <header className="main-header">
        <a href="#home" className="brand">
          <span className="brand-symbol">AG</span>
          <span className="brand-name">
            <strong>ABE</strong>
            <b>GARAGE</b>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            HOME
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            ABOUT US
          </a>
          <a href="#services" onClick={() => setMenuOpen(false)}>
            SERVICES
          </a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            CONTACT US
          </a>
          <a href="/login" onClick={() => setMenuOpen(false)}>
            ADMIN
          </a>
          <a
            href="/login"
            className="login-button"
            onClick={() => setMenuOpen(false)}
          >
            LOG IN
          </a>
        </nav>
      </header>

      <main>
        {/* Hero section */}
        <section className="hero-section" id="home">
          <div className="hero-overlay">
            <div className="page-container hero-content">
              <span className="eyebrow">WORKING SINCE 1992</span>
              <h1>
                Tuneup Your Car
                <br />
                to Next Level
              </h1>
              <p>
                Professional automotive repair and maintenance services you can
                trust.
              </p>
              <a href="#services" className="primary-button">
                EXPLORE OUR SERVICES <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </section>

        {/* About section */}
        <section className="about-section" id="about">
          <div className="page-container about-content">
            <div className="about-visual">
              <div className="about-image-placeholder">
                <Wrench size={70} />
                <span>ABE GARAGE</span>
              </div>
              <div className="experience-card">
                <strong>24</strong>
                <span>YEARS EXPERIENCE</span>
              </div>
            </div>

            <div className="about-text">
              <span className="section-label">WELCOME TO OUR WORKSHOP</span>
              <h2>We Have 24 Years Experience</h2>
              <div className="red-line" />
              <p>
                Welcome to Abe Garage, your trusted automotive repair and
                maintenance workshop. We are committed to providing reliable
                vehicle services with professional care.
              </p>
              <p>
                Our experienced mechanics work to keep your vehicle safe,
                reliable and performing at its best. Customer satisfaction and
                quality workmanship are our priorities.
              </p>
              <a href="#contact" className="primary-button">
                ABOUT US <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>

        {/* Services */}
        <section className="services-section" id="services">
          <div className="page-container">
            <div className="section-heading">
              <h2>Our Services</h2>
              <div className="red-line" />
              <p>
                Professional automotive repair and maintenance solutions to keep
                your vehicle in excellent condition.
              </p>
            </div>

            <div className="services-grid">
              {services.map((service) => {
                const Icon = service.icon;

                return (
                  <article className="service-card" key={service.name}>
                    <span className="section-label">SERVICE AND REPAIRS</span>
                    <h3>{service.name}</h3>
                    <a href="#contact">
                      READ MORE <ArrowRight size={13} />
                    </a>
                    <Icon className="service-icon" size={36} />
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Customer satisfaction */}
        <section className="quality-section">
          <div className="quality-content">
            <span className="section-label">ABE GARAGE</span>
            <h2>Quality Service And Customer Satisfaction!</h2>
            <p>
              We understand that your vehicle is important to your daily life.
              Our team is dedicated to delivering quality repairs, reliable
              maintenance and professional customer service.
            </p>
            <a href="#contact" className="light-button">
              CONTACT US <ArrowRight size={16} />
            </a>
          </div>

          <div className="quality-visual">
            <Car size={110} strokeWidth={1} />
            <span>DRIVE WITH CONFIDENCE</span>
          </div>
        </section>

        {/* Why choose us */}
        <section className="advantages-section">
          <div className="page-container advantages-grid">
            <div>
              <div className="section-heading">
                <h2>Why Choose Us</h2>
                <div className="red-line" />
              </div>

              <div className="advantages-list">
                {advantages.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div className="advantage-item" key={item.title}>
                      <Icon size={23} />
                      <strong>{item.title}</strong>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="additional-services">
              <div className="section-heading">
                <h2>Additional Services</h2>
                <div className="red-line" />
              </div>

              {[
                "General Auto Repair & Maintenance",
                "Transmission Repair & Replacement",
                "Tire Repair and Replacement",
                "State Emissions Inspection",
                "Brake Job / Brake Services",
                "Electrical Diagnostics",
                "Fuel System Repairs",
                "Starting and Charging Repair",
                "Steering and Suspension Work",
                "Wheel Alignment",
              ].map((item) => (
                <p key={item}>
                  <CheckCircle size={15} /> {item}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* Contact banner */}
        <section className="contact-banner" id="contact">
          <div className="page-container contact-banner-content">
            <div>
              <h2>Schedule Your Appointment Today</h2>
              <p>Your Automotive Repair & Maintenance Specialist</p>
            </div>
            <a href="tel:+18004567890" className="contact-phone">
              1800.456.7890
            </a>
            <a href="mailto:contact@abegarage.com" className="light-button">
              CONTACT US <ArrowRight size={15} />
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="main-footer">
        <div className="footer-contact">
          <div className="page-container footer-contact-grid">
            <div>
              <MapPin />{" "}
              <span>
                Visit our workshop
                <br />
                Abe Garage
              </span>
            </div>
            <div>
              <Mail />{" "}
              <span>
                Email us
                <br />
                contact@abegarage.com
              </span>
            </div>
            <div>
              <Phone />{" "}
              <span>
                Call us
                <br />
                Contact our team
              </span>
            </div>
          </div>
        </div>

        <div className="page-container footer-bottom">
          <div>
            <h3>ABE GARAGE</h3>
            <p>
              Your trusted automotive repair and maintenance workshop. Quality
              service and customer satisfaction are our priorities.
            </p>
          </div>

          <div>
            <h3>Useful Links</h3>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#services">Our Services</a>
            <a href="#contact">Contact Us</a>
          </div>

          <div>
            <h3>Our Services</h3>
            {services.slice(0, 4).map((service) => (
              <a href="#services" key={service.name}>
                {service.name}
              </a>
            ))}
          </div>

          <div>
            <h3>Newsletter</h3>
            <p>Get the latest updates and offers.</p>
          </div>
        </div>

        <div className="copyright">
          © {new Date().getFullYear()} Abe Garage. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;
