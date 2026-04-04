import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, GitBranch, ExternalLink, Code2, Cpu, Database, Wifi } from 'lucide-react';

const team = [
  {
    name: 'Krithiikaa',
    role: 'Full Stack Lead',
    skills: ['React', 'Firebase', 'UI/UX'],
    color: 'var(--blue)',
    emoji: '👩‍💻',
    desc: 'Led the frontend architecture, Firebase integration, and real-time dashboard development.',
    linkedin: 'https://www.linkedin.com/in/kiruthigaa-k',
    github: 'https://github.com/Krithiikaa'
  },
  {
    name: 'Janani K',
    role: 'IoT & Hardware',
    skills: ['Arduino', 'ESP8266', 'Sensors'],
    color: 'var(--amber)',
    emoji: '🔧',
    desc: 'Designed the ultrasonic sensor circuit, echo-analysis algorithm, and hardware deployment.',
    linkedin: 'https://www.linkedin.com/in/jananikuppan/',
    github: 'https://github.com/jananikuppan04-sys'
  },
  {
    name: 'Biya Liza Abraham',
    role: 'AI/ML Engineer',
    skills: ['Python', 'TensorFlow', 'Data Analysis'],
    color: 'var(--primary)',
    emoji: '🤖',
    desc: 'Built the waste classification model, route optimization algorithm, and data pipelines.',
    linkedin: 'https://www.linkedin.com/in/biya-liza-abraham/',
    github: 'https://github.com/biyalizabraham08'
  },
];

const techStack = [
  { icon: Code2, name: 'React 18 + Vite', category: 'Frontend', color: 'var(--blue)' },
  { icon: Database, name: 'Firebase RTDB', category: 'Backend', color: 'var(--amber)' },
  { icon: Cpu, name: 'ESP8266 + HC-SR04', category: 'Hardware', color: 'var(--red)' },
  { icon: Wifi, name: 'Framer Motion', category: 'Animations', color: 'var(--green)' },
];

const timeline = [
  { date: 'Week 1', event: 'Problem Validation', desc: 'Surveyed 50 kabadiwalas and 100 households in Chennai' },
  { date: 'Week 2', event: 'Hardware Prototype', desc: 'Built first ultrasonic sensor bin with ESP8266 WiFi module' },
  { date: 'Week 3', event: 'Echo AI Algorithm', desc: 'Trained classification model on 10,000 waste echo samples' },
  { date: 'Week 4', event: 'Firebase Integration', desc: 'Connected hardware to real-time cloud database' },
  { date: 'Week 5', event: 'Three Portals Built', desc: 'Citizen, Kabadiwala, and Government dashboards live' },
  { date: 'Week 6', event: 'TNWISE 2026 Submission', desc: 'Presenting to judges with live hardware demo' },
];

export default function About() {
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div style={{ paddingTop: 100, paddingBottom: 80, minHeight: '100vh', background: 'var(--base)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px' }}>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 80 }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--base-alt)', border: '1px solid var(--border)',
            borderRadius: 100, padding: '8px 20px', marginBottom: 20, boxShadow: 'var(--shadow-sm)'
          }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Team Tech Titans · UCEK · TNWISE 2026
            </span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: 'clamp(2.5rem,5vw,3.5rem)', color: 'var(--ink)', marginBottom: 20, lineHeight: 1.1 }}>
            Built by Tamil Nadu Students <br />
            <span style={{ color: 'var(--primary)' }}>for Tamil Nadu Cities</span>
          </h1>
          <p style={{ color: 'var(--ink-light)', fontSize: '1.2rem', fontFamily: "'Crimson Pro', Georgia, serif", maxWidth: 750, margin: '0 auto', lineHeight: 1.6 }}>
            We're a team of engineering students from UCEK who spent 6 weeks validating, building, and deploying SwachhNet — because Chennai's waste crisis is personal to us.
          </p>
        </motion.div>

        {/* Problem Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            background: '#FFFFFF', border: '1px solid var(--border)',
            borderRadius: 16, padding: '40px', marginBottom: 80, position: 'relative', overflow: 'hidden',
            boxShadow: 'var(--shadow-md)'
          }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 4, background: 'var(--red)' }} />
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.8rem', marginBottom: 24, textAlign: 'center', color: 'var(--ink)' }}>
            🚨 The Crisis We're Solving
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 24 }}>
            {[
              { stat: '15,000+', label: 'Tons waste generated daily', sub: 'Chennai alone' },
              { stat: '30%', label: 'Recyclables actually recovered', sub: 'Rest goes to landfill' },
              { stat: '₹45 Cr', label: 'Annual revenue lost', sub: 'In recyclable materials' },
              { stat: '40%', label: 'Kabadiwala time wasted', sub: 'Checking empty bins' },
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center', background: 'var(--base)', border: '1px dashed var(--border)', borderRadius: 12, padding: '20px' }}>
                <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: '2.5rem', color: 'var(--red)', marginBottom: 4 }}>{item.stat}</div>
                <div style={{ fontWeight: 700, fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1.1rem', color: 'var(--ink)' }}>{item.label}</div>
                <div style={{ color: 'var(--ink-lighter)', fontSize: '0.9rem', fontFamily: "'Crimson Pro', Georgia, serif", marginTop: 4 }}>{item.sub}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Team */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ marginBottom: 100 }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '2.5rem', marginBottom: 40, textAlign: 'center', color: 'var(--ink)' }}>
            Meet the Team - TECH TITAN
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 24 }}>
            {team.map((member, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6, boxShadow: 'var(--shadow-md)' }}
                style={{
                  background: '#FFFFFF', border: '1px solid var(--border)',
                  borderRadius: 16, padding: 32, textAlign: 'center',
                  transition: 'all 0.3s', boxShadow: 'var(--shadow-sm)',
                  position: 'relative', overflow: 'hidden'
                }}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 4, background: member.color }} />

                <div style={{
                  width: 80, height: 80, borderRadius: '50%', margin: '0 auto 20px',
                  background: 'var(--base-alt)', border: `2px solid var(--border)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2.5rem', boxShadow: 'var(--shadow-sm)'
                }}>
                  {member.emoji}
                </div>
                <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.4rem', color: 'var(--ink)', marginBottom: 4 }}>{member.name}</div>
                <div style={{ color: member.color, fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700, fontSize: '1rem', marginBottom: 16, letterSpacing: '0.02em', textTransform: 'uppercase' }}>{member.role}</div>
                <p style={{ color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif", fontSize: '1rem', lineHeight: 1.6, marginBottom: 20 }}>{member.desc}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 24 }}>
                  {member.skills.map((s, j) => (
                    <span key={j} style={{ padding: '4px 12px', borderRadius: 100, background: 'var(--base)', border: '1px solid var(--border)', fontSize: '0.8rem', fontFamily: "'Crimson Pro', Georgia, serif", color: 'var(--ink)', fontWeight: 700 }}>{s}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 16, justifyContent: 'center', paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                  <a href={member.github} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ink-lighter)', transition: 'color 0.2s', display: 'flex', alignItems: 'center' }} onMouseEnter={e => e.currentTarget.style.color = member.color} onMouseLeave={e => e.currentTarget.style.color = 'var(--ink-lighter)'}>
                    <GitBranch size={22} />
                  </a>
                  <a href={member.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ink-lighter)', transition: 'color 0.2s', display: 'flex', alignItems: 'center' }} onMouseEnter={e => e.currentTarget.style.color = member.color} onMouseLeave={e => e.currentTarget.style.color = 'var(--ink-lighter)'}>
                    <ExternalLink size={22} />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 1fr', gap: 40, alignItems: 'start', marginBottom: 100 }}>
          {/* Development Timeline */}
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '2rem', marginBottom: 32, color: 'var(--ink)' }}>
              ⏱️ 6-Week Journey
            </h2>
            <div style={{ position: 'relative', paddingLeft: 32 }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, background: 'var(--primary)', borderRadius: 1, opacity: 0.3 }} />
              {timeline.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  style={{ display: 'flex', gap: 20, marginBottom: 24, position: 'relative' }}
                >
                  <div style={{ position: 'absolute', left: -38, top: 6, width: 14, height: 14, borderRadius: '50%', background: 'var(--primary)', border: '3px solid #FFF', boxShadow: 'var(--shadow-sm)' }} />
                  <div style={{
                    background: '#FFFFFF', border: '1px solid var(--border)',
                    borderRadius: 12, padding: '16px 24px', flex: 1, boxShadow: 'var(--shadow-sm)'
                  }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, fontFamily: "'Crimson Pro', Georgia, serif", textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.date}</span>
                      <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--border)' }} />
                      <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)' }}>{item.event}</span>
                    </div>
                    <p style={{ color: 'var(--ink-light)', fontSize: '1rem', fontFamily: "'Crimson Pro', Georgia, serif", lineHeight: 1.5 }}>{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            {/* Tech Stack */}
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '2rem', marginBottom: 32, color: 'var(--ink)' }}>🛠️ Tech Stack</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                {techStack.map((tech, i) => {
                  const Icon = tech.icon;
                  return (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.05 }}
                      style={{
                        background: '#FFFFFF', border: '1px solid var(--border)',
                        borderRadius: 16, padding: '24px 20px', textAlign: 'center',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                        <div style={{ padding: 12, background: 'var(--base-alt)', borderRadius: 12, display: 'inline-flex' }}>
                          <Icon size={28} color={tech.color} />
                        </div>
                      </div>
                      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)' }}>{tech.name}</div>
                      <div style={{ color: 'var(--ink-lighter)', fontSize: '0.85rem', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 600, marginTop: 4 }}>{tech.category}</div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Contact */}
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 800, fontSize: '2rem', marginBottom: 32, color: 'var(--ink)' }}>📬 Get in Touch</h2>
              <div style={{ background: '#FFFFFF', padding: 32, borderRadius: 16, border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {[
                    { id: 'name', label: 'Your Name', type: 'text', placeholder: 'Judge / Mentor / Partner' },
                    { id: 'email', label: 'Email', type: 'email', placeholder: 'your@email.com' },
                  ].map(field => (
                    <div key={field.id}>
                      <label style={{ display: 'block', marginBottom: 8, fontSize: '0.9rem', color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700 }}>{field.label}</label>
                      <input
                        type={field.type}
                        placeholder={field.placeholder}
                        value={contactForm[field.id]}
                        onChange={e => setContactForm(f => ({ ...f, [field.id]: e.target.value }))}
                        style={{
                          width: '100%', padding: '14px 16px', borderRadius: 12,
                          background: 'var(--base-alt)', border: '1px solid var(--border)',
                          color: 'var(--ink)', fontSize: '1rem', outline: 'none',
                          fontFamily: "'Crimson Pro', Georgia, serif",
                          transition: 'border-color 0.2s, box-shadow 0.2s',
                          boxSizing: 'border-box'
                        }}
                        onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(56, 116, 120, 0.1)'; }}
                        onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                      />
                    </div>
                  ))}
                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontSize: '0.9rem', color: 'var(--ink-light)', fontFamily: "'Crimson Pro', Georgia, serif", fontWeight: 700 }}>Message</label>
                    <textarea
                      rows={4} placeholder="We'd love to hear from you..."
                      value={contactForm.message}
                      onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))}
                      style={{
                        width: '100%', padding: '14px 16px', borderRadius: 12,
                        background: 'var(--base-alt)', border: '1px solid var(--border)',
                        color: 'var(--ink)', fontSize: '1rem', outline: 'none', resize: 'vertical',
                        fontFamily: "'Crimson Pro', Georgia, serif",
                        transition: 'border-color 0.2s, box-shadow 0.2s',
                        boxSizing: 'border-box'
                      }}
                      onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(56, 116, 120, 0.1)'; }}
                      onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                    />
                  </div>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      padding: '16px', borderRadius: 12,
                      background: submitted ? 'var(--green)' : 'var(--primary)',
                      border: 'none', color: 'white', fontWeight: 800, fontSize: '1.05rem',
                      fontFamily: "'Crimson Pro', Georgia, serif", letterSpacing: '0.02em',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                      boxShadow: 'var(--shadow-md)', transition: 'background 0.3s'
                    }}
                  >
                    <Mail size={20} />
                    {submitted ? '✅ Message Sent!' : 'Send Message'}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
