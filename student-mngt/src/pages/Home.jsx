
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  X,
  ArrowRight,
  GraduationCap,
  BookOpen,
  Users,
  Award,
  Microscope,
  Library,
  Monitor,
  Building2,
  Globe,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  ChevronRight,
  Quote,
  Lightbulb,
  BriefcaseBusiness,
  ShieldCheck,
} from "lucide-react";

const programs = [
  {
    title: "Computer Science & Engineering",
    category: "ENGINEERING",
    description:
      "Explore software engineering, artificial intelligence, cloud computing and emerging technologies.",
    image:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900",
    duration: "4 Years",
  },
  {
    title: "Business Administration",
    category: "MANAGEMENT",
    description:
      "Develop leadership, entrepreneurship, strategic thinking and business management skills.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900",
    duration: "3 Years",
  },
  {
    title: "Life Sciences",
    category: "SCIENCE",
    description:
      "Discover biology, biotechnology, research methods and scientific innovation.",
    image:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=900",
    duration: "3 Years",
  },
];

const facilities = [
  {
    icon: Library,
    title: "Modern Library",
    description: "Access thousands of academic books, journals and digital resources.",
  },
  {
    icon: Microscope,
    title: "Advanced Laboratories",
    description: "Experience practical learning with modern research facilities.",
  },
  {
    icon: Monitor,
    title: "Digital Learning",
    description: "Learn through modern technology and interactive learning platforms.",
  },
  {
    icon: Building2,
    title: "Smart Campus",
    description: "Enjoy a comfortable, secure and technology-enabled campus.",
  },
];

const announcements = [
  {
    category: "ADMISSIONS",
    date: "12 DEC 2026",
    title: "Applications Open for the New Academic Session",
    description:
      "Explore our undergraduate and postgraduate programs and begin your admission journey.",
  },
  {
    category: "EXAMINATIONS",
    date: "15 DEC 2026",
    title: "Upcoming Semester Examination Schedule",
    description:
      "Students can check the latest examination timetable through their student portal.",
  },
  {
    category: "CAMPUS EVENTS",
    date: "20 DEC 2026",
    title: "Annual University Innovation and Technology Fest",
    description:
      "Join students and faculty members for an exciting celebration of creativity and innovation.",
  },
];

const stats = [
  { value: "15K+", label: "Students", icon: Users },
  { value: "500+", label: "Faculty Members", icon: GraduationCap },
  { value: "80+", label: "Academic Programs", icon: BookOpen },
  { value: "25+", label: "Years of Excellence", icon: Award },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    ["Home", "#home"],
    ["About", "#about"],
    ["Programs", "#programs"],
    ["Facilities", "#facilities"],
    ["Admissions", "#admissions"],
    ["Contact", "#contact"],
  ];

  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-950 text-amber-400">
            <GraduationCap size={30} />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-blue-950">
              UNIVERA
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500">
              University Management
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map(([name, link]) => (
            <a
              key={name}
              href={link}
              className="text-sm font-semibold text-gray-600 transition hover:text-blue-800"
            >
              {name}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="px-4 py-2.5 text-sm font-bold text-blue-950 transition hover:text-blue-700"
          >
            Student Login
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-blue-950 transition hover:bg-amber-400"
          >
            Apply Now <ArrowRight className="ml-1 inline" size={16} />
          </Link>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-blue-950 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {menuOpen && (
        <nav className="border-t border-gray-100 bg-white px-6 py-5 lg:hidden">
          {navLinks.map(([name, link]) => (
            <a
              key={name}
              href={link}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-gray-100 py-3 font-semibold text-gray-700"
            >
              {name}
            </a>
          ))}
          <Link
            to="/login"
            onClick={() => setMenuOpen(false)}
            className="mt-4 block font-bold text-blue-950"
          >
            Student Login
          </Link>
          <Link
            to="/register"
            onClick={() => setMenuOpen(false)}
            className="mt-3 block rounded-lg bg-amber-500 p-3 text-center font-bold text-blue-950"
          >
            Apply Now
          </Link>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[720px] items-center overflow-hidden bg-blue-950 pt-24"
    >
      <div className="absolute inset-0">
     <img
  src="/images/student-grad.jpg"
  alt="University campus"
  className="absolute inset-0 z-0 h-full w-full object-cover"
/>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950 via-blue-950/90 to-blue-950/35" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-24 lg:grid-cols-2 lg:px-8">
        <div className="max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-amber-300">
            <Award size={15} />
            Excellence in Education
          </div>

          <h1 className="text-5xl font-extrabold leading-tight text-white sm:text-6xl lg:text-7xl">
            Discover Your
            <span className="mt-2 block text-amber-400">
              Future With Us.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-blue-100 sm:text-lg">
            Empowering the next generation of leaders, innovators and
            professionals through quality education, research and
            transformative learning experiences.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="rounded-lg bg-amber-500 px-7 py-4 font-bold text-blue-950 shadow-lg transition hover:-translate-y-1 hover:bg-amber-400"
            >
              Explore Admissions <ArrowRight className="ml-2 inline" size={18} />
            </Link>

            <a
              href="#programs"
              className="rounded-lg border border-white/50 px-7 py-4 font-bold text-white transition hover:bg-white hover:text-blue-950"
            >
              Explore Programs
            </a>
          </div>

          <div className="mt-12 flex flex-wrap gap-8 text-sm text-blue-100">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="text-amber-400" size={18} />
              Quality Education
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="text-amber-400" size={18} />
              Career Focused
            </span>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="ml-auto max-w-md rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-md">
            <img
              src="./public/images/student-grad.jpg"
              alt="Students celebrating graduation"
              className="h-64 w-full rounded-xl object-cover"
            />
            <div className="p-3">
              <p className="text-sm font-semibold text-amber-300">
                YOUR JOURNEY STARTS HERE
              </p>
              <h3 className="mt-2 text-2xl font-bold text-white">
                Learn. Innovate. Lead.
              </h3>
              <p className="mt-2 text-sm leading-6 text-blue-100">
                Build the knowledge and confidence to shape tomorrow.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Statistics() {
  return (
    <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-5 lg:px-8">
      <div className="grid grid-cols-2 gap-5 rounded-2xl bg-white p-7 shadow-xl sm:grid-cols-4 sm:p-10">
        {stats.map(({ value, label, icon: Icon }) => (
          <div key={label} className="text-center">
            <Icon className="mx-auto mb-3 text-amber-500" size={30} />
            <h3 className="text-3xl font-extrabold text-blue-950">{value}</h3>
            <p className="mt-1 text-sm font-medium text-gray-500">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mx-auto mb-14 max-w-2xl text-center">
      <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.2em] text-amber-600">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-extrabold leading-tight text-blue-950 sm:text-4xl">
        {title}
      </h2>
      <p className="mt-5 leading-7 text-gray-500">{description}</p>
    </div>
  );
}

function About() {
  return (
    <section id="about" className="bg-white py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-2 lg:px-8">
        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1000"
            alt="University students studying together"
            className="h-[450px] w-full rounded-2xl object-cover"
          />
          <div className="absolute -bottom-7 -right-3 rounded-xl bg-amber-500 p-6 shadow-xl sm:right-5">
            <p className="text-4xl font-extrabold text-blue-950">25+</p>
            <p className="mt-1 text-sm font-bold text-blue-950">
              Years of Excellence
            </p>
          </div>
        </div>

        <div className="pt-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
            About Our University
          </p>
          <h2 className="text-4xl font-extrabold leading-tight text-blue-950">
            Education That Inspires. Knowledge That Transforms.
          </h2>
          <p className="mt-6 leading-8 text-gray-500">
            We believe education is more than earning a degree. It is about
            discovering potential, developing critical thinking and preparing
            students for meaningful careers.
          </p>
          <p className="mt-4 leading-8 text-gray-500">
            Our university combines academic excellence, experienced faculty,
            research opportunities and a vibrant campus community.
          </p>

          <div className="mt-8 space-y-4">
            {[
              "Experienced and dedicated faculty",
              "Industry-oriented academic curriculum",
              "Research and innovation opportunities",
              "Student-centered learning environment",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 className="shrink-0 text-amber-500" size={20} />
                <span className="font-semibold text-gray-700">{item}</span>
              </div>
            ))}
          </div>

          <a
            href="#facilities"
            className="mt-9 inline-flex items-center font-bold text-blue-950 hover:text-amber-600"
          >
            Discover Our Campus <ArrowRight className="ml-2" size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

function Programs() {
  return (
    <section id="programs" className="bg-gray-50 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Academic Excellence"
          title="Explore Our Academic Programs"
          description="Discover programs designed to build your knowledge, develop your skills and prepare you for a successful future."
        />

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => (
            <article
              key={program.title}
              className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={program.image}
                  alt={program.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
                <span className="absolute left-5 top-5 rounded-md bg-amber-500 px-3 py-2 text-xs font-extrabold text-blue-950">
                  {program.category}
                </span>
              </div>

              <div className="p-7">
                <h3 className="text-xl font-extrabold text-blue-950">
                  {program.title}
                </h3>
                <p className="mt-4 leading-7 text-gray-500">
                  {program.description}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                  <span className="text-sm font-semibold text-gray-500">
                    {program.duration}
                  </span>
                  <Link
                    to="/register"
                    className="inline-flex items-center text-sm font-bold text-blue-900 hover:text-amber-600"
                  >
                    Learn More <ChevronRight size={18} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/register"
            className="inline-flex items-center rounded-lg bg-blue-950 px-7 py-4 font-bold text-white transition hover:bg-blue-800"
          >
            View All Programs <ArrowRight className="ml-2" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Facilities() {
  return (
    <section id="facilities" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Campus Experience"
          title="Everything You Need to Succeed"
          description="A learning environment designed to encourage exploration, collaboration, creativity and academic growth."
        />

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {facilities.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-gray-100 bg-white p-8 transition hover:border-amber-300 hover:shadow-lg"
            >
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-950 text-amber-400">
                <Icon size={27} />
              </div>
              <h3 className="text-lg font-extrabold text-blue-950">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-gray-500">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyChooseUs() {
  return (
    <section className="bg-blue-950 py-24 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            Why Choose Us
          </p>
          <h2 className="text-4xl font-extrabold leading-tight">
            Building Brighter Futures Through Education.
          </h2>
          <p className="mt-6 leading-8 text-blue-100">
            We provide an environment where academic knowledge meets
            practical experience, helping students become confident
            professionals and responsible global citizens.
          </p>

          <div className="mt-9 grid gap-7 sm:grid-cols-2">
            {[
              [Lightbulb, "Innovation & Research", "Encouraging new ideas and discovery."],
              [BriefcaseBusiness, "Career Development", "Preparing students for professional success."],
              [Globe, "Global Perspective", "Connecting learning with global opportunities."],
              [ShieldCheck, "Student Support", "A safe and supportive academic environment."],
            ].map(([Icon, title, desc]) => (
              <div key={title} className="flex gap-4">
                <Icon className="shrink-0 text-amber-400" size={27} />
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-blue-200">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <img
          src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1100"
          alt="Students working together on campus"
          className="h-[460px] w-full rounded-2xl object-cover"
        />
      </div>
    </section>
  );
}

function Admissions() {
  const steps = [
    ["01", "Choose Your Program", "Explore academic programs and select your preferred course."],
    ["02", "Submit Application", "Complete your application with the required details."],
    ["03", "Application Review", "Our admissions team reviews your application."],
    ["04", "Start Your Journey", "Complete enrollment and begin your university experience."],
  ];

  return (
    <section id="admissions" className="bg-gray-50 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Start Your Journey"
          title="Your Admission Journey Starts Here"
          description="A simple process to take the first step toward your academic future."
        />

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([number, title, desc]) => (
            <div key={number} className="relative rounded-xl bg-white p-7 shadow-sm">
              <span className="text-4xl font-extrabold text-amber-500">{number}</span>
              <h3 className="mt-6 text-lg font-bold text-blue-950">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-gray-500">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/register"
            className="inline-flex items-center rounded-lg bg-amber-500 px-8 py-4 font-bold text-blue-950 hover:bg-amber-400"
          >
            Apply for Admission <ArrowRight className="ml-2" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Announcements() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
              Stay Informed
            </p>
            <h2 className="text-3xl font-extrabold text-blue-950 sm:text-4xl">
              Latest News & Announcements
            </h2>
          </div>
          <Link
            to="/announcements"
            className="font-bold text-blue-950 hover:text-amber-600"
          >
            View All News <ArrowRight className="ml-1 inline" size={17} />
          </Link>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {announcements.map((item) => (
            <article
              key={item.title}
              className="rounded-xl border border-gray-100 p-7 transition hover:shadow-lg"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-md bg-blue-50 px-3 py-2 text-[10px] font-extrabold tracking-wider text-blue-900">
                  {item.category}
                </span>
                <span className="text-xs text-gray-400">{item.date}</span>
              </div>
              <h3 className="mt-7 text-xl font-extrabold leading-7 text-blue-950">
                {item.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-gray-500">
                {item.description}
              </p>
              <a
                href="#contact"
                className="mt-6 inline-flex items-center text-sm font-bold text-blue-950 hover:text-amber-600"
              >
                Read More <ArrowRight className="ml-2" size={16} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="bg-gray-50 py-24">
      <div className="mx-auto max-w-4xl px-5 text-center">
        <Quote className="mx-auto mb-7 text-amber-500" size={45} />
        <p className="text-2xl font-semibold leading-relaxed text-blue-950 sm:text-3xl">
          "The learning environment, experienced faculty and opportunities
          for growth have helped me build confidence and prepare for my career."
        </p>
        <div className="mt-9">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-950 text-xl font-bold text-amber-400">
            AS
          </div>
          <h3 className="mt-4 font-extrabold text-blue-950">Aarav Sharma</h3>
          <p className="mt-1 text-sm text-gray-500">University Student</p>
        </div>
      </div>
    </section>
  );
}

function ContactCTA() {
  return (
    <section id="contact" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-blue-950 to-blue-800 px-7 py-16 text-center sm:px-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            Your Future Begins Today
          </p>
          <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold text-white sm:text-5xl">
            Ready to Begin Your University Journey?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-7 text-blue-100">
            Explore opportunities, connect with our academic community and
            take the next step toward your future.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="rounded-lg bg-amber-500 px-7 py-4 font-bold text-blue-950 hover:bg-amber-400"
            >
              Get Started <ArrowRight className="ml-2 inline" size={18} />
            </Link>
            <a
              href="mailto:admissions@example.com"
              className="rounded-lg border border-white/50 px-7 py-4 font-bold text-white hover:bg-white hover:text-blue-950"
            >
              Contact Admissions
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#07152e] text-blue-100">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <GraduationCap className="text-amber-400" size={35} />
            <span className="text-xl font-extrabold text-white">UNIVERA</span>
          </div>
          <p className="mt-6 text-sm leading-7 text-blue-200">
            Empowering students through academic excellence, innovation,
            research and transformative learning.
          </p>
         <div className="flex items-center gap-4">
  <a href="https://www.instagram.com/" target="_blank" rel="noreferrer"
     className="hover:text-amber-400">Instagram</a>

  <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer"
     className="hover:text-amber-400">LinkedIn</a>

  <a href="https://www.youtube.com/" target="_blank" rel="noreferrer"
     className="hover:text-amber-400">YouTube</a>
</div>
        </div>

        <div>
          <h3 className="font-extrabold text-white">Quick Links</h3>
          <div className="mt-6 space-y-4 text-sm">
            <a className="block hover:text-amber-400" href="#about">About Us</a>
            <a className="block hover:text-amber-400" href="#programs">Academic Programs</a>
            <a className="block hover:text-amber-400" href="#facilities">Campus Facilities</a>
            <a className="block hover:text-amber-400" href="#admissions">Admissions</a>
          </div>
        </div>

        <div>
          <h3 className="font-extrabold text-white">Student Resources</h3>
          <div className="mt-6 space-y-4 text-sm">
            <Link className="block hover:text-amber-400" to="/login">Student Portal</Link>
            <Link className="block hover:text-amber-400" to="/login">Faculty Portal</Link>
            <a className="block hover:text-amber-400" href="#contact">Academic Calendar</a>
            <a className="block hover:text-amber-400" href="#contact">Help & Support</a>
          </div>
        </div>

        <div>
          <h3 className="font-extrabold text-white">Contact Us</h3>
          <div className="mt-6 space-y-5 text-sm">
            <p className="flex gap-3">
              <MapPin className="shrink-0 text-amber-400" size={19} />
              University Campus, Hyderabad, Telangana, India
            </p>
            <p className="flex gap-3">
              <Phone className="shrink-0 text-amber-400" size={19} />
              +91 98765 43210
            </p>
            <p className="flex gap-3">
              <Mail className="shrink-0 text-amber-400" size={19} />
              admissions@example.com
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-6 text-center text-xs text-blue-300">
        © {new Date().getFullYear()} Univera University. All rights reserved.
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Statistics />
        <About />
        <Programs />
        <Facilities />
        <WhyChooseUs />
        <Admissions />
        <Announcements />
        <Testimonials />
        <ContactCTA />
      </main>
      <Footer />
    </>
  );
}
