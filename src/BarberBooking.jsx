import { useState, useContext, createContext, useCallback, useEffect, useRef } from "react";

// ─── BOOKING CONTEXT ──────────────────────────────────────────────────────────
const BookingContext = createContext(null);
const INITIAL_STATE = {
  service: null, professional: null, date: null, time: null, name: "", phone: "",
};

function BookingProvider({ children }) {
  const [booking, setBooking] = useState(INITIAL_STATE);
  const [step, setStep] = useState(0);
  const [history, setHistory] = useState([]);

  const update = useCallback((fields) => setBooking((p) => ({ ...p, ...fields })), []);

  const reset = useCallback(() => {
    setBooking(INITIAL_STATE);
    setStep(0);
  }, []);

  const addToHistory = useCallback((entry) => {
    setHistory((p) => [entry, ...p]);
  }, []);

  const cancelBooking = useCallback((code) => {
    setHistory((p) => p.map((b) => b.code === code ? { ...b, status: "cancelled" } : b));
  }, []);

  return (
    <BookingContext.Provider value={{ booking, update, step, setStep, reset, history, addToHistory, cancelBooking }}>
      {children}
    </BookingContext.Provider>
  );
}
function useBooking() { return useContext(BookingContext); }

// ─── DATA ─────────────────────────────────────────────────────────────────────
const SERVICES = [
  { id: 1, name: "Corte de Pelo", price: 22, duration: 30, icon: "✂️", desc: "Corte clásico o moderno" },
  { id: 2, name: "Barba", price: 15, duration: 20, icon: "🪒", desc: "Perfilado y arreglo" },
  { id: 3, name: "Corte + Barba", price: 32, duration: 50, icon: "💈", desc: "Pack completo" },
  { id: 4, name: "Tinte", price: 45, duration: 60, icon: "🎨", desc: "Color y tratamiento" },
  { id: 5, name: "Mechas", price: 65, duration: 90, icon: "✨", desc: "Highlights premium" },
  { id: 6, name: "Keratina", price: 80, duration: 120, icon: "💆", desc: "Alisado profesional" },
];

const PROFESSIONALS = [
  { id: 1, name: "Carlos Mendez", role: "Master Barber", rating: 4.9, reviews: 312, avatar: "CM", color: "#c9a96e", speciality: "Fades & Barbas" },
  { id: 2, name: "Laura Vidal", role: "Color Expert", rating: 4.8, reviews: 287, avatar: "LV", color: "#b07ba3", speciality: "Tintes & Mechas" },
  { id: 3, name: "Marco Santos", role: "Senior Stylist", rating: 4.7, reviews: 198, avatar: "MS", color: "#6e9cc9", speciality: "Cortes Modernos" },
  { id: 4, name: "Sofia Ruiz", role: "Hair Artist", rating: 5.0, reviews: 421, avatar: "SR", color: "#c96e8a", speciality: "Tratamientos" },
];

const OCCUPIED = {
  0: ["09:00","10:00","11:30","16:00","17:30"],
  1: ["09:30","11:00","12:00","15:00","16:30","18:00"],
  2: ["10:00","10:30","14:00","15:30"],
  3: ["09:00","11:00","12:30","16:00","17:00","18:30"],
  4: ["09:30","10:30","14:30","16:30"],
  5: ["11:00","12:00","13:00"],
  6: [],
};

const TIME_SLOTS = {
  morning: ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00"],
  afternoon: ["15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00"],
};

const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DAYS = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

function getDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function getFirstDayOfMonth(y, m) { return new Date(y, m, 1).getDay(); }

// ─── SHARED STYLES ────────────────────────────────────────────────────────────
const primaryBtn = {
  border: "none", borderRadius: "12px", padding: "0.9rem 2.5rem",
  fontFamily: "'Montserrat', sans-serif", fontWeight: "700",
  fontSize: "0.8rem", letterSpacing: "0.15em", textTransform: "uppercase",
  transition: "all 0.3s ease", cursor: "pointer",
};
const ghostBtn = {
  background: "transparent", border: "1px solid #222", borderRadius: "12px",
  padding: "0.9rem 1.8rem", color: "#555",
  fontFamily: "'Montserrat', sans-serif", fontWeight: "600",
  fontSize: "0.8rem", letterSpacing: "0.1em", textTransform: "uppercase",
  cursor: "pointer", transition: "all 0.3s ease",
};
const iconBtn = {
  background: "transparent", border: "1px solid #222", borderRadius: "8px",
  width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
  color: "#666", fontSize: "1.2rem", cursor: "pointer",
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = { success: "#c9a96e", error: "#c96e6e", info: "#6e9cc9" };
  return (
    <div style={{
      position: "fixed", bottom: "2rem", right: "2rem", zIndex: 9999,
      background: "#1a1a1a", border: `1px solid ${colors[type]}44`,
      borderLeft: `3px solid ${colors[type]}`, borderRadius: "12px",
      padding: "1rem 1.4rem", maxWidth: 340,
      boxShadow: "0 8px 32px #00000088",
      animation: "slideIn 0.4s ease",
      fontFamily: "'Montserrat', sans-serif",
    }}>
      <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
        <span style={{ fontSize: "1.1rem", marginTop: "0.1rem" }}>
          {type === "success" ? "✅" : type === "error" ? "❌" : "📱"}
        </span>
        <div style={{ flex: 1 }}>
          <p style={{ color: "#f5f0e8", fontSize: "0.82rem", margin: 0, lineHeight: 1.5 }}>{message}</p>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: "1rem", padding: 0, lineHeight: 1 }}>×</button>
      </div>
    </div>
  );
}

// ─── SMS PREVIEW BUBBLE ───────────────────────────────────────────────────────
function SmsBubble({ message, phone, visible }) {
  return (
    <div style={{
      overflow: "hidden",
      maxHeight: visible ? "300px" : "0",
      opacity: visible ? 1 : 0,
      transition: "all 0.5s ease",
      marginTop: visible ? "1.5rem" : 0,
    }}>
      <div style={{ background: "#0e0e0e", borderRadius: "16px", padding: "1rem", border: "1px solid #1a1a1a" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#1a3a1a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem" }}>📱</div>
          <div>
            <div style={{ fontSize: "0.6rem", color: "#444", fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.1em", textTransform: "uppercase" }}>SMS enviado a</div>
            <div style={{ fontSize: "0.78rem", color: "#6e9cc9", fontFamily: "'Montserrat', sans-serif" }}>{phone}</div>
          </div>
          <div style={{ marginLeft: "auto", fontSize: "0.6rem", color: "#333", fontFamily: "'Montserrat', sans-serif" }}>Ahora</div>
        </div>
        <div style={{
          background: "#1a2a1a", borderRadius: "12px 12px 12px 2px",
          padding: "0.85rem 1rem", maxWidth: "85%",
          border: "1px solid #2a3a2a",
        }}>
          <p style={{ color: "#a0c8a0", fontSize: "0.78rem", fontFamily: "'Montserrat', sans-serif", margin: 0, lineHeight: 1.6, whiteSpace: "pre-line" }}>
            {message}
          </p>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.4rem" }}>
          <span style={{ fontSize: "0.6rem", color: "#2a5a2a", fontFamily: "'Montserrat', sans-serif" }}>✓✓ Entregado</span>
        </div>
      </div>
    </div>
  );
}

// ─── STEP INDICATOR ───────────────────────────────────────────────────────────
function StepIndicator() {
  const { step } = useBooking();
  const steps = ["Servicio","Profesional","Fecha & Hora","Confirmar"];
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2rem" }}>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.25rem" }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: i < step ? "#c9a96e" : i === step ? "#1a1a1a" : "transparent",
              border: `2px solid ${i <= step ? "#c9a96e" : "#3a3a3a"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: i < step ? "#1a1a1a" : i === step ? "#c9a96e" : "#555",
              fontFamily: "'Playfair Display', serif", fontSize: "0.85rem", fontWeight: "700",
              transition: "all 0.4s ease",
            }}>{i < step ? "✓" : i + 1}</div>
            <span style={{
              fontSize: "0.6rem", letterSpacing: "0.12em", textTransform: "uppercase",
              color: i === step ? "#c9a96e" : i < step ? "#888" : "#444",
              fontFamily: "'Montserrat', sans-serif", fontWeight: "600",
            }}>{s}</span>
          </div>
          {i < steps.length - 1 && (
            <div style={{
              width: 48, height: 1,
              background: i < step ? "#c9a96e" : "#2a2a2a",
              margin: "0 0.25rem", marginBottom: "1.1rem",
              transition: "background 0.4s ease",
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── STEP 1: SERVICE ──────────────────────────────────────────────────────────
function ServiceStep() {
  const { booking, update, setStep } = useBooking();
  return (
    <div>
      <StepHeader step={1} title="Elige tu Servicio" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: "1rem" }}>
        {SERVICES.map((svc) => {
          const sel = booking.service?.id === svc.id;
          return (
            <button key={svc.id} onClick={() => update({ service: svc })} style={{
              background: sel ? "linear-gradient(135deg,#1e1a12,#2a2418)" : "#141414",
              border: `1px solid ${sel ? "#c9a96e" : "#222"}`, borderRadius: "16px",
              padding: "1.4rem", cursor: "pointer", textAlign: "left",
              transition: "all 0.3s ease",
              boxShadow: sel ? "0 0 0 1px #c9a96e33,0 8px 32px #c9a96e22" : "none",
              transform: sel ? "translateY(-2px)" : "none",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "1.8rem" }}>{svc.icon}</span>
                {sel && <Badge label="✓ Seleccionado" />}
              </div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", color: "#f5f0e8", marginBottom: "0.25rem" }}>{svc.name}</div>
              <div style={{ fontSize: "0.75rem", color: "#666", fontFamily: "'Montserrat', sans-serif", marginBottom: "0.75rem" }}>{svc.desc}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#c9a96e", fontFamily: "'Playfair Display', serif", fontSize: "1.3rem" }}>{svc.price}€</span>
                <span style={{ color: "#555", fontSize: "0.7rem", fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.05em" }}>{svc.duration} min</span>
              </div>
            </button>
          );
        })}
      </div>
      <NavRow onNext={() => booking.service && setStep(1)} nextEnabled={!!booking.service} />
    </div>
  );
}

// ─── STEP 2: PROFESSIONAL ─────────────────────────────────────────────────────
function ProfessionalStep() {
  const { booking, update, setStep } = useBooking();
  return (
    <div>
      <StepHeader step={2} title="Elige tu Profesional" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: "1rem" }}>
        {PROFESSIONALS.map((pro) => {
          const sel = booking.professional?.id === pro.id;
          return (
            <button key={pro.id} onClick={() => update({ professional: pro })} style={{
              background: sel ? "#1a1612" : "#141414",
              border: `1px solid ${sel ? pro.color : "#222"}`, borderRadius: "16px",
              padding: "1.5rem", cursor: "pointer", textAlign: "center",
              transition: "all 0.3s ease",
              boxShadow: sel ? `0 0 0 1px ${pro.color}44,0 8px 32px ${pro.color}22` : "none",
              transform: sel ? "translateY(-2px)" : "none",
            }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%", margin: "0 auto 1rem",
                background: `linear-gradient(135deg,${pro.color}88,${pro.color}44)`,
                border: `2px solid ${sel ? pro.color : "transparent"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "'Playfair Display', serif", fontSize: "1.3rem",
                color: pro.color, fontWeight: "700", transition: "all 0.3s ease",
              }}>{pro.avatar}</div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", color: "#f5f0e8", marginBottom: "0.2rem" }}>{pro.name}</div>
              <div style={{ fontSize: "0.7rem", color: pro.color, fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.08em", marginBottom: "0.5rem", textTransform: "uppercase" }}>{pro.role}</div>
              <div style={{ fontSize: "0.72rem", color: "#555", fontFamily: "'Montserrat', sans-serif", marginBottom: "0.75rem" }}>{pro.speciality}</div>
              <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", alignItems: "center" }}>
                <span style={{ color: "#c9a96e", fontSize: "0.8rem" }}>★</span>
                <span style={{ color: "#c9a96e", fontFamily: "'Montserrat', sans-serif", fontSize: "0.85rem", fontWeight: "700" }}>{pro.rating}</span>
                <span style={{ color: "#444", fontSize: "0.7rem", fontFamily: "'Montserrat', sans-serif" }}>({pro.reviews})</span>
              </div>
            </button>
          );
        })}
      </div>
      <NavRow onBack={() => setStep(0)} onNext={() => booking.professional && setStep(2)} nextEnabled={!!booking.professional} />
    </div>
  );
}

// ─── STEP 3: CALENDAR ─────────────────────────────────────────────────────────
function CalendarStep() {
  const { booking, update, setStep } = useBooking();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [period, setPeriod] = useState("morning");

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const allDays = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const isDisabled = (d) => {
    if (!d) return true;
    const dt = new Date(viewYear, viewMonth, d);
    return dt < new Date(today.getFullYear(), today.getMonth(), today.getDate()) || dt.getDay() === 0;
  };

  const isToday = (d) => d && viewYear === today.getFullYear() && viewMonth === today.getMonth() && d === today.getDate();
  const isSelected = (d) => {
    if (!booking.date || !d) return false;
    return new Date(viewYear, viewMonth, d).toDateString() === booking.date.toDateString();
  };

  const selectDay = (d) => { if (!isDisabled(d)) update({ date: new Date(viewYear, viewMonth, d), time: null }); };
  const prevMonth = () => { if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); } else setViewMonth(m => m - 1); };
  const nextMonth = () => { if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); } else setViewMonth(m => m + 1); };

  const dow = booking.date ? booking.date.getDay() : null;
  const occupied = dow !== null ? (OCCUPIED[dow] || []) : [];
  const slots = TIME_SLOTS[period];

  return (
    <div>
      <StepHeader step={3} title="Fecha & Hora" />
      <div style={{ display: "grid", gap: "1.5rem" }}>
        {/* Calendar */}
        <div style={{ background: "#141414", border: "1px solid #1e1e1e", borderRadius: "20px", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
            <button onClick={prevMonth} style={iconBtn}>‹</button>
            <span style={{ fontFamily: "'Playfair Display', serif", color: "#f5f0e8", fontSize: "1.1rem" }}>{MONTHS[viewMonth]} {viewYear}</span>
            <button onClick={nextMonth} style={iconBtn}>›</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: "2px", marginBottom: "0.5rem" }}>
            {DAYS.map(d => <div key={d} style={{ textAlign: "center", fontSize: "0.6rem", color: "#444", fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.05em", textTransform: "uppercase", padding: "0.25rem 0" }}>{d}</div>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: "4px" }}>
            {allDays.map((day, idx) => {
              const dis = isDisabled(day);
              const sel = isSelected(day);
              const tod = isToday(day);
              return (
                <button key={idx} onClick={() => selectDay(day)} disabled={dis} style={{
                  aspectRatio: "1", borderRadius: "10px",
                  border: tod && !sel ? "1px solid #c9a96e44" : "1px solid transparent",
                  background: sel ? "linear-gradient(135deg,#c9a96e,#a8824a)" : "transparent",
                  color: sel ? "#1a1a1a" : dis ? "#2a2a2a" : tod ? "#c9a96e" : "#aaa",
                  fontFamily: "'Montserrat', sans-serif", fontSize: "0.8rem", fontWeight: sel ? "700" : "400",
                  cursor: dis ? "not-allowed" : "pointer", transition: "all 0.2s ease",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>{day || ""}</button>
              );
            })}
          </div>
        </div>

        {/* Time slots */}
        {booking.date && (
          <div style={{ background: "#141414", border: "1px solid #1e1e1e", borderRadius: "20px", padding: "1.5rem" }}>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
              {["morning","afternoon"].map(p => (
                <button key={p} onClick={() => setPeriod(p)} style={{
                  flex: 1, padding: "0.6rem", borderRadius: "10px",
                  background: period === p ? "#1e1a12" : "transparent",
                  border: `1px solid ${period === p ? "#c9a96e" : "#222"}`,
                  color: period === p ? "#c9a96e" : "#555",
                  fontFamily: "'Montserrat', sans-serif", fontSize: "0.72rem",
                  letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer",
                  transition: "all 0.2s ease",
                }}>{p === "morning" ? "☀️ Mañana" : "🌙 Tarde"}</button>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.5rem" }}>
              {slots.map(t => {
                const occ = occupied.includes(t);
                const sel = booking.time === t;
                return (
                  <button key={t} disabled={occ} onClick={() => !occ && update({ time: t })} style={{
                    padding: "0.65rem 0.5rem", borderRadius: "10px",
                    background: sel ? "linear-gradient(135deg,#c9a96e,#a8824a)" : occ ? "#0e0e0e" : "#1a1a1a",
                    border: `1px solid ${sel ? "#c9a96e" : occ ? "#151515" : "#252525"}`,
                    color: sel ? "#1a1a1a" : occ ? "#2a2a2a" : "#aaa",
                    fontFamily: "'Montserrat', sans-serif", fontSize: "0.78rem", fontWeight: sel ? "700" : "400",
                    cursor: occ ? "not-allowed" : "pointer", transition: "all 0.2s ease",
                    textDecoration: occ ? "line-through" : "none", letterSpacing: "0.05em",
                  }}>{t}</button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <NavRow onBack={() => setStep(1)} onNext={() => booking.date && booking.time && setStep(3)} nextEnabled={!!(booking.date && booking.time)} />
    </div>
  );
}

// ─── STEP 4: CONFIRM ──────────────────────────────────────────────────────────
function ConfirmStep() {
  const { booking, update, setStep, addToHistory } = useBooking();
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sendStage, setSendStage] = useState(0); // 0 idle, 1 validating, 2 generating, 3 done
  const [smsMessage, setSmsMessage] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [bookingCode] = useState(`CB-${Math.random().toString(36).substr(2,6).toUpperCase()}`);
  const [toast, setToast] = useState(null);

  const dateStr = booking.date ? booking.date.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";

  function validate() {
    const e = {};
    if (!booking.name.trim()) e.name = "El nombre es obligatorio";
    if (!booking.phone.trim() || !/^\d{9}$/.test(booking.phone.replace(/\s/g,""))) e.phone = "Teléfono inválido (9 dígitos)";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleConfirm() {
    if (!validate()) return;
    setSending(true);
    setSendStage(1);

    try {
      // Stage 1: "Validating"
      await delay(800);
      setSendStage(2);

      // Stage 2: Generate SMS via Claude AI
      const prompt = `Eres el sistema de notificaciones de "Barber Studio", una peluquería premium en Barcelona.
Genera un SMS de confirmación de cita MUY CORTO (máximo 3 líneas, tono profesional y cálido) con estos datos:
- Cliente: ${booking.name}
- Servicio: ${booking.service?.name} (${booking.service?.duration} min, ${booking.service?.price}€)
- Profesional: ${booking.professional?.name}
- Fecha: ${dateStr} a las ${booking.time}
- Código de reserva: ${bookingCode}
Incluye instrucciones para cancelar respondiendo "CANCELAR" al SMS. Solo devuelve el texto del SMS, sin comillas.`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 200,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await res.json();
      const msg = data.content?.map(b => b.text || "").join("") || defaultSms(booking, dateStr, bookingCode);
      setSmsMessage(msg);
      setSendStage(3);

      // Save to history
      addToHistory({
        code: bookingCode,
        service: booking.service,
        professional: booking.professional,
        date: booking.date,
        time: booking.time,
        name: booking.name,
        phone: booking.phone,
        sms: msg,
        status: "confirmed",
        createdAt: new Date(),
      });

      await delay(600);
      setConfirmed(true);
      setToast({ message: `SMS enviado a ${booking.phone} ✓`, type: "success" });

    } catch {
      const msg = defaultSms(booking, dateStr, bookingCode);
      setSmsMessage(msg);
      setSendStage(3);
      addToHistory({
        code: bookingCode, service: booking.service, professional: booking.professional,
        date: booking.date, time: booking.time, name: booking.name, phone: booking.phone,
        sms: msg, status: "confirmed", createdAt: new Date(),
      });
      await delay(400);
      setConfirmed(true);
      setToast({ message: `SMS de confirmación enviado ✓`, type: "success" });
    } finally {
      setSending(false);
    }
  }

  if (confirmed) return <TicketView bookingCode={bookingCode} smsMessage={smsMessage} toast={toast} setToast={setToast} />;

  const stages = [
    { label: "Preparando reserva...", icon: "📋" },
    { label: "Validando disponibilidad...", icon: "🔍" },
    { label: "Generando mensaje personalizado con IA...", icon: "🤖" },
    { label: "¡Confirmado!", icon: "✅" },
  ];

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <StepHeader step={4} title="Confirmar Cita" />

      {/* Summary */}
      <div style={{ background: "#141414", border: "1px solid #1e1e1e", borderRadius: "20px", padding: "1.5rem", marginBottom: "1.5rem" }}>
        <div style={{ fontSize: "0.65rem", color: "#c9a96e", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'Montserrat', sans-serif", marginBottom: "1rem" }}>
          Resumen de tu reserva
        </div>
        {[
          { label: "Servicio", value: `${booking.service?.icon} ${booking.service?.name} — ${booking.service?.price}€` },
          { label: "Profesional", value: booking.professional?.name },
          { label: "Fecha", value: dateStr },
          { label: "Hora", value: booking.time },
          { label: "Duración", value: `${booking.service?.duration} min` },
        ].map(({ label, value }) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0", borderBottom: "1px solid #1e1e1e" }}>
            <span style={{ fontSize: "0.72rem", color: "#555", fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</span>
            <span style={{ fontSize: "0.85rem", color: "#ccc", fontFamily: "'Montserrat', sans-serif" }}>{value}</span>
          </div>
        ))}
      </div>

      {/* Form */}
      <div style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
        {[
          { key: "name", label: "Nombre completo", placeholder: "Tu nombre", type: "text" },
          { key: "phone", label: "Teléfono (para confirmación SMS)", placeholder: "612 345 678", type: "tel" },
        ].map(({ key, label, placeholder, type }) => (
          <div key={key}>
            <label style={{ display: "block", fontSize: "0.65rem", color: "#c9a96e", letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "'Montserrat', sans-serif", marginBottom: "0.4rem" }}>
              {label}
            </label>
            <input
              type={type}
              value={booking[key]}
              onChange={(e) => update({ [key]: e.target.value })}
              placeholder={placeholder}
              style={{
                width: "100%", background: "#141414",
                border: `1px solid ${errors[key] ? "#c96e6e" : "#222"}`,
                borderRadius: "12px", padding: "0.85rem 1rem",
                color: "#f5f0e8", fontFamily: "'Montserrat', sans-serif", fontSize: "0.9rem",
                outline: "none", boxSizing: "border-box",
              }}
            />
            {errors[key] && <p style={{ color: "#c96e6e", fontSize: "0.65rem", marginTop: "0.25rem", fontFamily: "'Montserrat', sans-serif" }}>{errors[key]}</p>}
          </div>
        ))}
      </div>

      {/* Progress stages while sending */}
      {sending && (
        <div style={{ background: "#0e0e0e", border: "1px solid #1a1a1a", borderRadius: "16px", padding: "1.25rem", marginBottom: "1.5rem" }}>
          {stages.slice(1).map((s, i) => {
            const stageIdx = i + 1;
            const done = sendStage > stageIdx;
            const active = sendStage === stageIdx;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.5rem 0", opacity: sendStage >= stageIdx ? 1 : 0.25, transition: "opacity 0.4s ease" }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: done ? "#1a2a1a" : active ? "#1a1a2a" : "#111", border: `1px solid ${done ? "#4a8a4a" : active ? "#6e9cc9" : "#222"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", flexShrink: 0 }}>
                  {done ? "✓" : active ? <Spinner /> : s.icon}
                </div>
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.78rem", color: done ? "#4a8a4a" : active ? "#6e9cc9" : "#444" }}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button onClick={() => setStep(2)} disabled={sending} style={{ ...ghostBtn, opacity: sending ? 0.4 : 1 }}>← Volver</button>
        <button
          onClick={handleConfirm}
          disabled={sending}
          style={{
            ...primaryBtn,
            background: sending ? "#1a1a1a" : "linear-gradient(135deg,#c9a96e,#a8824a)",
            color: sending ? "#555" : "#1a1a1a",
            cursor: sending ? "not-allowed" : "pointer",
            minWidth: 200, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
          }}
        >
          {sending ? <><Spinner color="#555" /> Procesando...</> : "📱 Confirmar y Enviar SMS"}
        </button>
      </div>
    </div>
  );
}

// ─── TICKET VIEW ──────────────────────────────────────────────────────────────
function TicketView({ bookingCode, smsMessage, toast, setToast }) {
  const { booking, reset, history } = useBooking();
  const [showSms, setShowSms] = useState(false);
  const dateStr = booking.date ? booking.date.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }) : "";

  useEffect(() => {
    const t = setTimeout(() => setShowSms(true), 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Success header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{
          width: 72, height: 72, borderRadius: "50%",
          background: "linear-gradient(135deg,#c9a96e,#a8824a)",
          margin: "0 auto 1rem", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.8rem", boxShadow: "0 0 40px #c9a96e44",
          animation: "pop 0.5s ease",
        }}>✓</div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.8rem", color: "#f5f0e8", fontWeight: "400", margin: "0 0 0.5rem" }}>
          ¡Reserva Confirmada!
        </h2>
        <p style={{ color: "#555", fontFamily: "'Montserrat', sans-serif", fontSize: "0.8rem" }}>
          Hemos enviado la confirmación por SMS al {booking.phone}
        </p>
      </div>

      {/* Ticket */}
      <div style={{
        background: "#141414", border: "1px solid #2a2a2a", borderRadius: "24px",
        maxWidth: 380, margin: "0 auto", overflow: "hidden",
        boxShadow: "0 20px 60px #00000066",
      }}>
        <div style={{ background: "linear-gradient(135deg,#1e1a12,#2a2418)", padding: "1.5rem", borderBottom: "1px dashed #2a2a2a", position: "relative" }}>
          <div style={{ fontSize: "0.65rem", color: "#c9a96e", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Montserrat', sans-serif", marginBottom: "0.5rem" }}>
            💈 Barber Studio
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", color: "#f5f0e8" }}>{booking.service?.name}</div>
          <div style={{ fontSize: "0.75rem", color: "#666", fontFamily: "'Montserrat', sans-serif", marginTop: "0.25rem" }}>con {booking.professional?.name}</div>
          <div style={{ position: "absolute", left: -12, top: "50%", transform: "translateY(-50%)", width: 24, height: 24, borderRadius: "50%", background: "#0d0d0d" }} />
          <div style={{ position: "absolute", right: -12, top: "50%", transform: "translateY(-50%)", width: 24, height: 24, borderRadius: "50%", background: "#0d0d0d" }} />
        </div>
        <div style={{ padding: "1.5rem" }}>
          {[
            { label: "Cliente", value: booking.name },
            { label: "Teléfono", value: booking.phone },
            { label: "Fecha", value: dateStr },
            { label: "Hora", value: booking.time },
            { label: "Duración", value: `${booking.service?.duration} min` },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid #1a1a1a" }}>
              <span style={{ fontSize: "0.65rem", color: "#555", fontFamily: "'Montserrat', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</span>
              <span style={{ fontSize: "0.82rem", color: "#ddd", fontFamily: "'Montserrat', sans-serif" }}>{value}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "0.75rem 0 0" }}>
            <span style={{ fontSize: "0.7rem", color: "#555", fontFamily: "'Montserrat', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Total</span>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", color: "#c9a96e" }}>{booking.service?.price}€</span>
          </div>
        </div>
        <div style={{ background: "#0e0e0e", padding: "1rem 1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "0.55rem", color: "#333", fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.1em", textTransform: "uppercase" }}>Código de reserva</div>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "0.9rem", color: "#c9a96e", fontWeight: "700", letterSpacing: "0.15em" }}>{bookingCode}</div>
          </div>
          <div style={{ display: "flex", gap: "2px" }}>
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={i} style={{ width: i % 3 === 0 ? 3 : 1, height: 28, background: "#2a2a2a" }} />
            ))}
          </div>
        </div>
      </div>

      {/* SMS Preview */}
      <SmsBubble message={smsMessage} phone={booking.phone} visible={showSms} />

      <button onClick={reset} style={{ ...ghostBtn, marginTop: "2rem", display: "inline-block" }}>
        ← Nueva Reserva
      </button>
    </div>
  );
}

// ─── HISTORY PANEL ────────────────────────────────────────────────────────────
function HistoryPanel({ onClose }) {
  const { history, cancelBooking } = useBooking();
  const [confirmCancel, setConfirmCancel] = useState(null);

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#00000099", zIndex: 1000,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      animation: "fadeIn 0.2s ease",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#111", border: "1px solid #1a1a1a", borderRadius: "24px 24px 0 0",
        width: "100%", maxWidth: 720, maxHeight: "80vh", overflow: "auto",
        padding: "2rem", boxShadow: "0 -20px 60px #00000099",
        animation: "slideUp 0.3s ease",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", color: "#f5f0e8", margin: 0 }}>Mis Reservas</h3>
          <button onClick={onClose} style={{ ...iconBtn, fontSize: "1.4rem" }}>×</button>
        </div>

        {history.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "#333", fontFamily: "'Montserrat', sans-serif", fontSize: "0.85rem" }}>
            No tienes reservas aún
          </div>
        ) : (
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {history.map((b) => {
              const cancelled = b.status === "cancelled";
              const dateStr = b.date ? b.date.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" }) : "";
              return (
                <div key={b.code} style={{
                  background: "#141414", border: `1px solid ${cancelled ? "#1a1a1a" : "#222"}`,
                  borderRadius: "16px", padding: "1.2rem",
                  opacity: cancelled ? 0.5 : 1, transition: "opacity 0.3s ease",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1rem", color: "#f5f0e8", marginBottom: "0.2rem" }}>
                        {b.service?.icon} {b.service?.name}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#555", fontFamily: "'Montserrat', sans-serif" }}>
                        {b.professional?.name} · {dateStr} · {b.time}
                      </div>
                      <div style={{ fontSize: "0.65rem", color: "#c9a96e", fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.1em", marginTop: "0.3rem" }}>
                        {b.code}
                      </div>
                    </div>
                    <div style={{ display: "flex", flex: "column", alignItems: "flex-end", gap: "0.5rem" }}>
                      <span style={{
                        fontSize: "0.6rem", fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.1em",
                        textTransform: "uppercase", padding: "0.25rem 0.6rem", borderRadius: "20px",
                        background: cancelled ? "#2a1a1a" : "#1a2a1a",
                        color: cancelled ? "#c96e6e" : "#6ec96e",
                        border: `1px solid ${cancelled ? "#3a1a1a" : "#1a3a1a"}`,
                      }}>{cancelled ? "Cancelada" : "Confirmada"}</span>
                      {!cancelled && (
                        confirmCancel === b.code ? (
                          <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.4rem" }}>
                            <button onClick={() => { cancelBooking(b.code); setConfirmCancel(null); }} style={{
                              background: "#2a1a1a", border: "1px solid #c96e6e33", borderRadius: "8px",
                              padding: "0.3rem 0.7rem", color: "#c96e6e", fontSize: "0.65rem",
                              fontFamily: "'Montserrat', sans-serif", cursor: "pointer",
                            }}>Cancelar</button>
                            <button onClick={() => setConfirmCancel(null)} style={{
                              background: "transparent", border: "1px solid #222", borderRadius: "8px",
                              padding: "0.3rem 0.7rem", color: "#555", fontSize: "0.65rem",
                              fontFamily: "'Montserrat', sans-serif", cursor: "pointer",
                            }}>No</button>
                          </div>
                        ) : (
                          <button onClick={() => setConfirmCancel(b.code)} style={{
                            background: "transparent", border: "1px solid #1e1e1e", borderRadius: "8px",
                            padding: "0.3rem 0.7rem", color: "#444", fontSize: "0.65rem",
                            fontFamily: "'Montserrat', sans-serif", cursor: "pointer", marginTop: "0.4rem",
                          }}>Cancelar cita</button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── SMALL COMPONENTS ─────────────────────────────────────────────────────────
function StepHeader({ step, title }) {
  return (
    <div style={{ textAlign: "center", marginBottom: "2rem" }}>
      <p style={{ color: "#c9a96e", fontSize: "0.7rem", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Montserrat', sans-serif", marginBottom: "0.5rem" }}>
        Paso {step}
      </p>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", color: "#f5f0e8", fontWeight: "400", margin: 0 }}>
        {title}
      </h2>
    </div>
  );
}

function NavRow({ onBack, onNext, nextEnabled }) {
  return (
    <div style={{ display: "flex", justifyContent: onBack ? "space-between" : "flex-end", marginTop: "2rem" }}>
      {onBack && <button onClick={onBack} style={ghostBtn}>← Volver</button>}
      <button onClick={onNext} disabled={!nextEnabled} style={{
        ...primaryBtn,
        background: nextEnabled ? "linear-gradient(135deg,#c9a96e,#a8824a)" : "#222",
        color: nextEnabled ? "#1a1a1a" : "#444",
        cursor: nextEnabled ? "pointer" : "not-allowed",
      }}>Continuar →</button>
    </div>
  );
}

function Badge({ label }) {
  return (
    <span style={{ background: "#c9a96e", color: "#1a1a1a", borderRadius: "20px", fontSize: "0.6rem", padding: "0.2rem 0.6rem", fontWeight: "700", fontFamily: "'Montserrat', sans-serif" }}>
      {label}
    </span>
  );
}

function Spinner({ color = "#6e9cc9" }) {
  return (
    <span style={{
      display: "inline-block", width: 14, height: 14,
      border: `2px solid ${color}33`, borderTop: `2px solid ${color}`,
      borderRadius: "50%", animation: "spin 0.7s linear infinite",
    }} />
  );
}

function defaultSms(booking, dateStr, code) {
  return `💈 Barber Studio\nHola ${booking.name}, tu cita está confirmada:\n📅 ${dateStr} a las ${booking.time}\n✂️ ${booking.service?.name} con ${booking.professional?.name}\nCódigo: ${code}\nPara cancelar responde CANCELAR`;
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
function AppInner() {
  const { step, history } = useBooking();
  const [showHistory, setShowHistory] = useState(false);
  const steps = [<ServiceStep />, <ProfessionalStep />, <CalendarStep />, <ConfirmStep />];

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d0d", display: "flex", flexDirection: "column", alignItems: "center", padding: "2rem 1rem", fontFamily: "'Montserrat', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Montserrat:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        input::placeholder { color: #333; }
        input:focus { border-color: #c9a96e !important; box-shadow: 0 0 0 3px #c9a96e11; }
        button:hover:not(:disabled) { opacity: 0.85; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pop { 0% { transform: scale(0.5); opacity: 0; } 80% { transform: scale(1.1); } 100% { transform: scale(1); opacity: 1; } }
        @keyframes slideIn { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      {showHistory && <HistoryPanel onClose={() => setShowHistory(false)} />}

      {/* Header */}
      <div style={{ width: "100%", maxWidth: 720, display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2.5rem" }}>
        <div style={{ textAlign: "center", flex: 1 }}>
          <div style={{ fontSize: "0.65rem", color: "#c9a96e", letterSpacing: "0.4em", textTransform: "uppercase", fontFamily: "'Montserrat', sans-serif", marginBottom: "0.5rem" }}>✦ Est. 2018 ✦</div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem,6vw,3rem)", color: "#f5f0e8", fontWeight: "400", margin: "0 0 0.25rem", letterSpacing: "0.05em" }}>Barber Studio</h1>
          <div style={{ width: 60, height: 1, background: "linear-gradient(90deg,transparent,#c9a96e,transparent)", margin: "0 auto" }} />
        </div>
        <button onClick={() => setShowHistory(true)} style={{
          background: "transparent", border: "1px solid #1e1e1e", borderRadius: "12px",
          padding: "0.6rem 1rem", color: "#555", cursor: "pointer",
          fontFamily: "'Montserrat', sans-serif", fontSize: "0.65rem",
          letterSpacing: "0.1em", textTransform: "uppercase",
          display: "flex", alignItems: "center", gap: "0.4rem", flexShrink: 0,
        }}>
          📋
          {history.length > 0 && (
            <span style={{ background: "#c9a96e", color: "#1a1a1a", borderRadius: "10px", padding: "0.1rem 0.4rem", fontSize: "0.6rem", fontWeight: "700" }}>
              {history.length}
            </span>
          )}
        </button>
      </div>

      {/* Card */}
      <div style={{
        width: "100%", maxWidth: 720,
        background: "#111", border: "1px solid #1a1a1a",
        borderRadius: "28px", padding: "clamp(1.5rem,4vw,2.5rem)",
        boxShadow: "0 40px 80px #00000088",
      }}>
        <StepIndicator />
        {steps[step]}
      </div>

      <p style={{ color: "#1e1e1e", fontSize: "0.65rem", fontFamily: "'Montserrat', sans-serif", letterSpacing: "0.15em", marginTop: "2rem", textTransform: "uppercase" }}>
        © 2025 Barber Studio — Barcelona
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BookingProvider>
      <AppInner />
    </BookingProvider>
  );
}
