"use client";

import { useState } from "react";
import { ACADEMY, COURSES } from "@/data/academyData";

export default function WhatsAppForm({
  defaultCourse,
  defaultCity = "",
  title = "Book Free 3-Day Trial",
  academy = ACADEMY,
  courses = COURSES
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [course, setCourse] = useState(defaultCourse || courses[0]?.title || "Noorani Qaida");
  const [tutor, setTutor] = useState("Boy (Male Qari)");
  const [city, setCity] = useState(defaultCity);

  const handleSubmit = (e) => {
    e.preventDefault();
    const msg = [
      "السلام علیکم ورحمتہ اللہ وبرکاتہ",
      `*Free 3-Day Trial Inquiry (${academy.academyName})*`,
      `👤 Name: ${name.trim()}`,
      `📱 Phone/WhatsApp: ${phone.trim()}`,
      `📖 Course: ${course}`,
      `🎓 Tutor: ${tutor}`,
      `🌍 City/Country: ${city.trim()}`,
      "Please schedule my Free 3-Day Trial."
    ].join("\n");
    window.open(`https://wa.me/${academy.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="card">
      <h3 style={{ fontSize: "1.3rem", marginBottom: 4 }}>{title}</h3>
      <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: 16 }}>
        Submits straight to {academy.founder}&apos;s WhatsApp ({academy.phoneDisplay}).
      </p>
      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label htmlFor="wf-name">Name *</label>
          <input id="wf-name" type="text" className="input" placeholder="Student / Parent name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="wf-phone">Phone / WhatsApp *</label>
          <input id="wf-phone" type="tel" className="input" placeholder="+91 98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="wf-course">Course *</label>
          <select id="wf-course" className="input" value={course} onChange={(e) => setCourse(e.target.value)}>
            {courses.map((c) => (
              <option key={c.slug} value={c.title}>{c.title}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="wf-tutor">Tutor Preference *</label>
          <select id="wf-tutor" className="input" value={tutor} onChange={(e) => setTutor(e.target.value)}>
            <option value="Boy (Male Qari)">Boy (Male Qari)</option>
            <option value="Girl (Female Aalimah)">Girl (Female Aalimah)</option>
            <option value="Woman (Female Aalimah)">Woman (Female Aalimah)</option>
            <option value="Man (Male Qari)">Man (Male Qari)</option>
          </select>
        </div>
        <div className="form-group full">
          <label htmlFor="wf-city">City &amp; Country *</label>
          <input id="wf-city" type="text" className="input" placeholder="e.g., Muzaffarnagar / Delhi / Dubai / London" value={city} onChange={(e) => setCity(e.target.value)} required />
        </div>
        <div className="form-group full">
          <button type="submit" className="btn-wa" style={{ width: "100%" }}>
            Send on WhatsApp
          </button>
        </div>
      </form>
    </div>
  );
}
