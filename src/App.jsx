import React, { useState, useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { getChatbotReply } from './lib/chatbot';
import {
  Scissors,
  Calendar,
  Clock,
  CheckCircle2,
  User,
  Phone,
  Plus,
  Edit3,
  Save,
  Lock,
  LogOut,
  MessageCircle,
  Check,
  X,
  UserPlus,
  DollarSign,
  AlertCircle,
  Bot,
  Send,
  FastForward,
  CheckCheck,
  Smartphone,
  Sparkles,
  Power,
  KeyRound,
  Settings,
  ShieldCheck,
  ArrowLeft,
  Wallet
} from 'lucide-react';

// ==========================================
// CONSTANTES Y DATOS INICIALES
// ==========================================
const DEFAULT_SERVICES = [
  { id: 'srv-1', name: 'Corte Clásico', price: 350, duration: 30, active: true },
  { id: 'srv-2', name: 'Fade / Degradado', price: 450, duration: 40, active: true },
  { id: 'srv-3', name: 'Arreglo de Barba', price: 250, duration: 20, active: true },
  { id: 'srv-4', name: 'Cerquillo / Limpieza', price: 150, duration: 15, active: true },
  { id: 'srv-5', name: 'Cejas', price: 100, duration: 10, active: true },
  { id: 'srv-6', name: 'Tinte / Diseño Especial', price: 700, duration: 50, active: false }
];

// Todos los bloques horarios posibles de 8:00 AM a 9:00 PM
const ALL_POSSIBLE_SLOTS = [
  { label: '08:00 AM', hour24: 8 },
  { label: '09:00 AM', hour24: 9 },
  { label: '10:00 AM', hour24: 10 },
  { label: '11:00 AM', hour24: 11 },
  { label: '12:00 PM', hour24: 12 },
  { label: '01:00 PM', hour24: 13 },
  { label: '02:00 PM', hour24: 14 },
  { label: '03:00 PM', hour24: 15 },
  { label: '04:00 PM', hour24: 16 },
  { label: '05:00 PM', hour24: 17 },
  { label: '06:00 PM', hour24: 18 },
  { label: '07:00 PM', hour24: 19 },
  { label: '08:00 PM', hour24: 20 },
  { label: '09:00 PM', hour24: 21 }
];

const DEFAULT_SHOP_CONFIG = {
  isOpenToday: true,
  closedMessage: 'Hoy estamos cerrados por motivo personal. ¡Agenda tu turno para mañana!',
  openHour: 9, // 9:00 AM
  closeHour: 19, // 7:00 PM (último turno)
  hasLunchBreak: true,
  lunchHour: 13, // 01:00 PM bloqueado para almuerzo
  barberWhatsApp: '849-580-4709',
  botEnabled: true,
  reminderMinutesBefore: 15
};

// Utilidades de fecha (Hoy y Mañana)
const getDateOffsetStr = (daysOffset = 0) => {
  const target = new Date();
  target.setDate(target.getDate() + daysOffset);
  const yyyy = target.getFullYear();
  const mm = String(target.getMonth() + 1).padStart(2, '0');
  const dd = String(target.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const formatDateFriendly = (dateStr) => {
  const today = getDateOffsetStr(0);
  const tomorrow = getDateOffsetStr(1);
  if (dateStr === today) return 'Hoy';
  if (dateStr === tomorrow) return 'Mañana';
  return dateStr;
};

const getCurrentTimeLabel = () => {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const sanitizeWhatsAppDigits = (phoneStr) => {
  const digits = String(phoneStr || '').replace(/\D/g, '');
  if (digits.length === 10) return `1${digits}`;
  return digits;
};

// Mensajes iniciales del simulador interno del Bot
const getInitialBotLogs = (barberPhone) => [
  {
    id: 'log-1',
    direction: 'system',
    text: `🤖 *El Menol Bot* en modo simulación.\nNúmero de contacto configurado: *${barberPhone}*.\n\nEste monitor permite probar el flujo visual de avisos, pero no envía mensajes ni notificaciones de WhatsApp.`,
    timestamp: getCurrentTimeLabel(),
    appointmentId: null,
    awaitingClientTestReply: false
  }
];


function CustomerChatbot({ services, shopConfig }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([{ from: 'bot', text: '¡Hola! Soy el asistente de El Menol Barber Shop. Puedo ayudarte con precios, servicios, horarios y reservas. ¿Qué necesitas saber?' }]);
  const answer = (raw) => getChatbotReply(raw, services, shopConfig);
  const send = (e) => {
    e?.preventDefault();
    const text = draft.trim(); if (!text) return;
    setMessages((prev) => [...prev, { from: 'user', text }, { from: 'bot', text: answer(text) }]);
    setDraft('');
  };
  return <div className="fixed bottom-4 right-4 z-50">
    {open && <div className="mb-3 w-[min(88vw,360px)] overflow-hidden rounded-2xl border border-amber-500/30 bg-[#111113] shadow-2xl shadow-black/60">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-[#18181b] px-4 py-3"><div className="flex items-center gap-2"><Bot className="h-5 w-5 text-amber-400"/><div><p className="text-sm font-black text-white">Asistente El Menol</p><p className="text-[10px] text-emerald-400">Respuestas automáticas</p></div></div><button onClick={() => setOpen(false)} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800" aria-label="Cerrar chat"><X className="h-4 w-4"/></button></div>
      <div className="max-h-72 space-y-2 overflow-y-auto p-3">{messages.map((m,i)=><div key={i} className={`max-w-[90%] whitespace-pre-line rounded-xl px-3 py-2 text-xs leading-relaxed ${m.from === 'user' ? 'ml-auto bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-100'}`}>{m.text}</div>)}</div>
      <form onSubmit={send} className="flex gap-2 border-t border-zinc-800 p-3"><input value={draft} onChange={(e)=>setDraft(e.target.value)} placeholder="Escribe tu pregunta…" className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-[#09090b] px-3 py-2 text-xs text-white outline-none focus:border-amber-500"/><button type="submit" className="rounded-xl bg-amber-500 px-3 text-zinc-950" aria-label="Enviar"><Send className="h-4 w-4"/></button></form>
    </div>}
    <button onClick={() => setOpen((v)=>!v)} className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-300/40 bg-amber-500 text-zinc-950 shadow-xl shadow-amber-500/20" aria-label="Abrir asistente"><MessageCircle className="h-6 w-6"/></button>
  </div>;
}

export default function App() {
  // Control de ruta/pantalla actual: 'public' | 'login' | 'admin'
  const [screenMode, setScreenMode] = useState('public');
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [appointments, setAppointments] = useState([]);
  const [shopConfig, setShopConfig] = useState(DEFAULT_SHOP_CONFIG);
  const [botLogs, setBotLogs] = useState(() => getInitialBotLogs(DEFAULT_SHOP_CONFIG.barberWhatsApp));
  const [dataReady, setDataReady] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [barberProfile, setBarberProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [registrationName, setRegistrationName] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const mapService = (row) => ({ id: row.id, name: row.name, price: Number(row.price), duration: Number(row.duration), active: row.active });
  const mapAppointment = (row) => ({
    id: row.id, date: row.date, time: row.time, clientName: row.client_name || '',
    clientPhone: row.client_phone || '', services: row.services || [],
    totalPrice: Number(row.total_price || 0), totalDuration: Number(row.total_duration || 0),
    status: row.status, botStatus: row.bot_status || 'pendiente'
  });
  const mapShopConfig = (row) => ({
    isOpenToday: row.is_open_today, closedMessage: row.closed_message,
    openHour: row.open_hour, closeHour: row.close_hour, hasLunchBreak: row.has_lunch_break,
    lunchHour: row.lunch_hour, barberWhatsApp: row.barber_whatsapp || DEFAULT_SHOP_CONFIG.barberWhatsApp,
    botEnabled: row.bot_enabled, reminderMinutesBefore: row.reminder_minutes_before
  });

  useEffect(() => {
    let alive = true;
    const load = async (user = null) => {
      if (!isSupabaseConfigured) { setDataReady(true); return; }
      try {
        const [{ data: serviceRows }, { data: settingsRow }] = await Promise.all([
          supabase.from('services').select('*').order('created_at', { ascending: true }),
          supabase.from('shop_settings').select('*').eq('id', 1).maybeSingle()
        ]);
        if (!alive) return;
        if (serviceRows?.length) setServices(serviceRows.map(mapService));
        if (settingsRow) { const config = mapShopConfig(settingsRow); setShopConfig(config); setBarberPhoneInput(config.barberWhatsApp); setReminderMinutesInput(String(config.reminderMinutesBefore)); }
        let bookingQuery = supabase.from('appointments').select(user ? '*' : 'date,time,status').order('date').order('time');
        if (user) {
          const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
          if (!alive) return;
          setBarberProfile(profile || null);
          if (profile?.status !== 'active') {
            await supabase.auth.signOut();
            if (alive) { setAuthUser(null); setBarberProfile(null); await load(null); }
            return;
          }
          if (profile?.status === 'active') {
            setScreenMode('admin');
            const { data: rows } = await bookingQuery;
            if (alive && rows) setAppointments(rows.map(mapAppointment));
          } else {
            setAppointments([]);
          }
        } else {
          const { data: rows } = await bookingQuery;
          if (alive && rows) setAppointments(rows.map(mapAppointment));
        }
      } catch (err) {
        console.error('No se pudieron cargar los datos de Supabase:', err);
      } finally {
        if (alive) setDataReady(true);
      }
    };
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data }) => {
        if (!alive) return;
        const user = data.session?.user || null;
        setAuthUser(user);
        load(user);
      });
      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        const user = session?.user || null;
        setAuthUser(user);
        if (!user) { setBarberProfile(null); setAppointments([]); setScreenMode('public'); }
      });
      return () => { alive = false; listener.subscription.unsubscribe(); };
    }
    load(null);
    return () => { alive = false; };
  }, []);

  // Persistencia centralizada: solo cuentas aprobadas escriben datos administrativos.
  useEffect(() => {
    if (!dataReady || barberProfile?.status !== 'active' || !authUser || !services.length) return;
    const rows = services.map(({ id, name, price, duration, active }) => ({ id, name, price, duration, active }));
    supabase.from('services').upsert(rows).then(({ error }) => { if (error) console.error('Error guardando servicios:', error); });
  }, [services, dataReady, barberProfile, authUser]);

  useEffect(() => {
    if (!dataReady || barberProfile?.status !== 'active' || !authUser || !appointments.length) return;
    const rows = appointments.filter((a) => a.id && !String(a.id).startsWith('local-')).map((a) => ({
      id: a.id, date: a.date, time: a.time, client_name: a.clientName,
      client_phone: a.clientPhone, services: a.services, total_price: a.totalPrice,
      total_duration: a.totalDuration, status: a.status, bot_status: a.botStatus || 'pendiente'
    }));
    if (rows.length) supabase.from('appointments').upsert(rows).then(({ error }) => { if (error) console.error('Error sincronizando citas:', error); });
  }, [appointments, dataReady, barberProfile, authUser]);

  useEffect(() => {
    if (!dataReady || barberProfile?.role !== 'owner' || barberProfile?.status !== 'active') return;
    supabase.from('shop_settings').update({
      id: 1, is_open_today: shopConfig.isOpenToday, closed_message: shopConfig.closedMessage,
      open_hour: shopConfig.openHour, close_hour: shopConfig.closeHour,
      has_lunch_break: shopConfig.hasLunchBreak, lunch_hour: shopConfig.lunchHour,
      barber_whatsapp: shopConfig.barberWhatsApp, bot_enabled: shopConfig.botEnabled,
      reminder_minutes_before: shopConfig.reminderMinutesBefore
    }).eq('id', 1).then(({ error }) => { if (error) console.error('Error guardando configuración:', error); });
  }, [shopConfig, dataReady, barberProfile]);

  // ==========================================
  // CÁLCULO DE HORARIOS DISPONIBLES SEGÚN CONFIG
  // ==========================================
  const configuredTimeSlots = ALL_POSSIBLE_SLOTS.filter((slot) => {
    const withinOpenClose =
      slot.hour24 >= Number(shopConfig.openHour) &&
      slot.hour24 <= Number(shopConfig.closeHour);
    const isLunch =
      shopConfig.hasLunchBreak && slot.hour24 === Number(shopConfig.lunchHour);
    return withinOpenClose && !isLunch;
  }).map((s) => s.label);

  // ==========================================
  // ESTADOS DE VISTA PÚBLICA DEL CLIENTE
  // ==========================================
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getDateOffsetStr(0));
  const [selectedTime, setSelectedTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);
  const visibleTimeSlots = configuredTimeSlots.filter((label) => {
    if (selectedDate !== getDateOffsetStr(0)) return true;
    const hour = ALL_POSSIBLE_SLOTS.find((slot) => slot.label === label)?.hour24 ?? 0;
    return hour > new Date().getHours();
  });

  useEffect(() => {
    if (screenMode !== 'public' || !isSupabaseConfigured || !dataReady) return;
    supabase.from('appointments').select('date,time,status').eq('date', selectedDate).then(({ data, error }) => {
      if (error || !data) return;
      setAppointments((prev) => [
        ...prev.filter((item) => item.date !== selectedDate),
        ...data.map((row) => ({ id: `slot-${row.date}-${row.time}`, date: row.date, time: row.time, status: row.status }))
      ]);
    });
  }, [selectedDate, screenMode, dataReady]);

  // ==========================================
  // ESTADOS DE LOGIN DEL BARBERO
  // ==========================================
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // ==========================================
  // ESTADOS DEL PANEL PRIVADO DEL BARBERO
  // ==========================================
  const [adminTab, setAdminTab] = useState('agenda'); // 'agenda' | 'bot' | 'services' | 'settings'
  const [barberFilterDate, setBarberFilterDate] = useState(getDateOffsetStr(0));

  // Edición de número WhatsApp del barbero en el Bot
  const [barberPhoneInput, setBarberPhoneInput] = useState(shopConfig.barberWhatsApp);
  const [reminderMinutesInput, setReminderMinutesInput] = useState(
    String(shopConfig.reminderMinutesBefore)
  );

  // Edición de servicios en línea
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editPriceValue, setEditPriceValue] = useState('');
  const [editNameValue, setEditNameValue] = useState('');
  const [editDurationValue, setEditDurationValue] = useState('');

  // Nuevo servicio
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('30');

  // Cliente presencial sin cita (Walk-in)
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInTime, setWalkInTime] = useState('');
  const [walkInServiceIds, setWalkInServiceIds] = useState([]);

  // Toast de notificación
  const [toastMessage, setToastMessage] = useState('');
  const botLogEndRef = useRef(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };

  useEffect(() => {
    if (screenMode === 'admin' && adminTab === 'bot' && botLogEndRef.current) {
      botLogEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [botLogs, screenMode, adminTab]);

  // ==========================================
  // ACCIONES DE VISTA CLIENTE (100% PÚBLICA)
  // ==========================================
  const activeServices = services.filter((s) => s.active);

  const toggleServiceSelection = (id) => {
    setBookingError('');
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedServicesList = activeServices.filter((s) =>
    selectedServiceIds.includes(s.id)
  );

  const totalClientPrice = selectedServicesList.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );

  const totalClientDuration = selectedServicesList.reduce(
    (sum, item) => sum + Number(item.duration),
    0
  );

  const bookedTimesForDate = appointments
    .filter((apt) => apt.date === selectedDate && apt.status !== 'cancelada')
    .map((apt) => apt.time);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingError('');

    if (!shopConfig.isOpenToday && selectedDate === getDateOffsetStr(0)) {
      setBookingError('Hoy la barbería está cerrada. Selecciona Mañana para agendar.');
      return;
    }
    if (selectedServicesList.length === 0) {
      setBookingError('Selecciona al menos un trabajo que te vayas a hacer.');
      return;
    }
    if (!selectedTime) {
      setBookingError('Elige una hora disponible.');
      return;
    }
    if (bookedTimesForDate.includes(selectedTime)) {
      setBookingError('Esa hora ya fue ocupada. Elige otra disponible.');
      setSelectedTime('');
      return;
    }
    if (!clientName.trim()) {
      setBookingError('Escribe tu nombre o apodo.');
      return;
    }
    if (!clientPhone.trim()) {
      setBookingError('Escribe tu número de WhatsApp.');
      return;
    }

    const newAppointment = {
      id: crypto.randomUUID(),
      date: selectedDate,
      time: selectedTime,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      services: selectedServicesList.map(({ id, name, price, duration }) => ({
        id,
        name,
        price,
        duration
      })),
      totalPrice: totalClientPrice,
      totalDuration: totalClientDuration,
      status: 'pendiente',
      botStatus: 'pendiente'
    };

    if (!isSupabaseConfigured) { setBookingError('El sistema de reservas no está configurado. Intenta más tarde.'); return; }
    const { error: bookingInsertError } = await supabase.from('appointments').insert({
      date: newAppointment.date, time: newAppointment.time, client_name: newAppointment.clientName,
      client_phone: newAppointment.clientPhone, services: newAppointment.services,
      total_price: newAppointment.totalPrice, total_duration: newAppointment.totalDuration, status: 'pendiente'
    });
    if (bookingInsertError) {
      console.error(bookingInsertError);
      setBookingError(bookingInsertError.code === '23505' ? 'Esa hora acaba de ser reservada. Elige otra disponible.' : 'No pudimos guardar tu reserva. Revisa los datos e inténtalo otra vez.');
      return;
    }
    setAppointments((prev) => [...prev, { ...newAppointment, id: `local-${Date.now()}` }]);
    setConfirmedReceipt(newAppointment);

    // Registrar silenciosamente en el historial interno del Bot del barbero
    const workList = newAppointment.services.map((s) => s.name).join(' + ');
    setBotLogs((prev) => [
      ...prev,
      {
        id: `log-${Date.now()}`,
        direction: 'to_barber',
        text: `🆕 *Nueva Reserva Web*\n👤 *Cliente:* ${newAppointment.clientName} (${
          newAppointment.clientPhone
        })\n📅 *Turno:* ${formatDateFriendly(newAppointment.date)} • *${
          newAppointment.time
        }*\n✂️ *Trabajo:* ${workList} (RD$ ${
          newAppointment.totalPrice
        })\n📌 *Reserva guardada en la agenda.* No se envió WhatsApp automático.`,
        timestamp: getCurrentTimeLabel(),
        appointmentId: newAppointment.id,
        awaitingClientTestReply: false
      }
    ]);

    setSelectedServiceIds([]);
    setSelectedTime('');
    setClientName('');
    setClientPhone('');
  };

  // Enlace directo de WhatsApp al número configurado por el barbero
  const getClientReceiptWhatsAppUrl = (receipt) => {
    const cleanBarberPhone = sanitizeWhatsAppDigits(shopConfig.barberWhatsApp);
    const works = receipt.services.map((s) => `• ${s.name} (RD$ ${s.price})`).join('\n');
    const message =
      `¡Hola *El Menol Barber Shop*! ✂️\n` +
      `Acabo de apartar mi turno:\n\n` +
      `👤 *Nombre:* ${receipt.clientName}\n` +
      `📅 *Fecha:* ${formatDateFriendly(receipt.date)}\n` +
      `⏰ *Hora:* ${receipt.time}\n` +
      `💈 *Lo que me voy a hacer:*\n${works}\n\n` +
      `💵 *Total estimado:* RD$ ${receipt.totalPrice}`;

    return `https://wa.me/${cleanBarberPhone}?text=${encodeURIComponent(message)}`;
  };

  // ==========================================
  // ACCIONES DE LOGIN DEL BARBERO
  // ==========================================
  const handleBarberLogin = async (e) => {
    e.preventDefault();
    setLoginError(''); setAuthNotice('');
    if (!isSupabaseConfigured) { setLoginError('La conexión segura todavía no está configurada.'); return; }
    setAuthLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email: loginUser.trim().toLowerCase(), password: loginPass });
    if (error || !data.user) {
      setLoginError('Correo o contraseña incorrectos.'); setAuthLoading(false); return;
    }
    const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
    if (profileError || !profile || profile.status !== 'active') {
      await supabase.auth.signOut();
      setScreenMode('login');
      setLoginError(profile?.status === 'disabled' ? 'Esta cuenta fue desactivada. Contacta al propietario.' : 'Tu registro está pendiente de aprobación del propietario.');
      setAuthLoading(false); return;
    }
    setAuthUser(data.user); setBarberProfile(profile); setScreenMode('admin');
    const { data: rows } = await supabase.from('appointments').select('*').order('date').order('time');
    if (rows) setAppointments(rows.map(mapAppointment));
    const { data: serviceRows } = await supabase.from('services').select('*').order('created_at');
    if (serviceRows) setServices(serviceRows.map(mapService));
    setLoginUser(''); setLoginPass('');
    setBarberPhoneInput(shopConfig.barberWhatsApp);
    setReminderMinutesInput(String(shopConfig.reminderMinutesBefore));
    setAuthLoading(false);
  };

  const handleBarberRegister = async (e) => {
    e.preventDefault(); setLoginError(''); setAuthNotice('');
    if (!isSupabaseConfigured) { setLoginError('La conexión segura todavía no está configurada.'); return; }
    if (loginPass.length < 10 || !/[A-Z]/.test(loginPass) || !/[a-z]/.test(loginPass) || !/[0-9]/.test(loginPass)) {
      setLoginError('Usa al menos 10 caracteres, con mayúscula, minúscula y número.'); return;
    }
    setAuthLoading(true);
    const { error } = await supabase.auth.signUp({
      email: loginUser.trim().toLowerCase(), password: loginPass,
      options: { data: { display_name: registrationName.trim() } }
    });
    setAuthLoading(false);
    if (error) { setLoginError(error.message.includes('already registered') ? 'Ese correo ya está registrado.' : 'No se pudo crear la cuenta. Revisa el correo y vuelve a intentarlo.'); return; }
    await supabase.auth.signOut();
    setAuthNotice('Registro recibido. Revisa tu correo si se solicita confirmación. El propietario debe aprobar tu cuenta antes de entrar al panel.');
    setScreenMode('login');
    setAuthMode('login'); setLoginPass(''); setRegistrationName('');
  };

  const handleBarberLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setAuthUser(null); setBarberProfile(null); setAppointments([]); setAdminTab('agenda'); setScreenMode('public');
  };

  // ==========================================
  // ACCIONES PRIVADAS DEL BARBERO Y BOT
  // ==========================================
  const handleSaveBotConfig = (e) => {
    e.preventDefault();
    if (!barberPhoneInput.trim()) {
      triggerToast('Ingresa un número de WhatsApp válido para recibir las alertas.');
      return;
    }
    const mins = parseInt(reminderMinutesInput, 10) || 30;
    setShopConfig((prev) => ({
      ...prev,
      barberWhatsApp: barberPhoneInput.trim(),
      reminderMinutesBefore: mins
    }));

    setBotLogs((prev) => [
      ...prev,
      {
        id: `log-${Date.now()}-cfg`,
        direction: 'system',
        text: `✅ *Contacto actualizado:* ${barberPhoneInput.trim()}. Los avisos por WhatsApp siguen siendo manuales hasta conectar un proveedor oficial.`,
        timestamp: getCurrentTimeLabel(),
        appointmentId: null,
        awaitingClientTestReply: false
      }
    ]);
    triggerToast(`Número del bot actualizado a ${barberPhoneInput.trim()}`);
  };



  // Simular disparo del bot automático (solo dentro del panel privado del barbero)
  const handleTriggerBotReminder = (appointment) => {
    if (!appointment || appointment.status !== 'pendiente') {
      triggerToast('No hay citas pendientes para probar el aviso.');
      return;
    }

    const workList = appointment.services.map((s) => s.name).join(' + ');
    const nowLabel = getCurrentTimeLabel();

    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointment.id
          ? { ...apt, botStatus: 'recordatorio_enviado' }
          : apt
      )
    );

    setBotLogs((prev) => [
      ...prev.map((item) =>
        item.appointmentId === appointment.id
          ? { ...item, awaitingClientTestReply: false }
          : item
      ),
      {
        id: `log-${Date.now()}-out`,
        direction: 'to_client',
        text: `📤 *Bot → Cliente (${appointment.clientName} - ${
          appointment.clientPhone
        }):*\n"¡Ey ${appointment.clientName}! Faltan *${
          shopConfig.reminderMinutesBefore
        } min* para tu cita en *El Menol Barber Shop* a las *${
          appointment.time
        }* (${workList}). Responde *1* para confirmar o *2* para cancelar."`,
        timestamp: nowLabel,
        appointmentId: appointment.id,
        awaitingClientTestReply: true
      }
    ]);

    setAdminTab('bot');
    triggerToast(`Simulación de aviso completada para ${appointment.clientName}; no se envió WhatsApp.`);
  };

  // Simular respuesta del cliente ('1' o '2') desde el simulador privado del barbero
  const handleSimulateClientResponse = (appointmentId, choice) => {
    const target = appointments.find((a) => a.id === appointmentId);
    if (!target) return;

    const nowLabel = getCurrentTimeLabel();
    const isConfirm = choice === '1';

    setBotLogs((prev) =>
      prev.map((item) =>
        item.appointmentId === appointmentId
          ? { ...item, awaitingClientTestReply: false }
          : item
      )
    );

    if (isConfirm) {
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentId
            ? { ...apt, botStatus: 'confirmado_whatsapp' }
            : apt
        )
      );

      setBotLogs((prev) => [
        ...prev,
        {
          id: `log-${Date.now()}-res1`,
          direction: 'to_barber',
          text: `🧪 *Respuesta simulada "1":* El cliente *${target.clientName}* aparece como confirmado para las *${target.time}*. No se envió WhatsApp.`,
          timestamp: nowLabel,
          appointmentId,
          awaitingClientTestReply: false
        }
      ]);
      triggerToast('Respuesta simulada: cita marcada como confirmada.');
    } else {
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentId
            ? {
                ...apt,
                status: 'cancelada',
                botStatus: 'cancelado_whatsapp'
              }
            : apt
        )
      );

      setBotLogs((prev) => [
        ...prev,
        {
          id: `log-${Date.now()}-res2`,
          direction: 'to_barber',
          text: `🧪 *Respuesta simulada "2":* *${target.clientName}* canceló el turno de las *${target.time}*. No se envió WhatsApp.`,
          timestamp: nowLabel,
          appointmentId,
          awaitingClientTestReply: false
        }
      ]);
      triggerToast(`Simulación: turno ${target.time} cancelado y liberado.`);
    }
  };

  // Gestión de servicios
  const handleStartEditService = (service) => {
    setEditingServiceId(service.id);
    setEditNameValue(service.name);
    setEditPriceValue(String(service.price));
    setEditDurationValue(String(service.duration));
  };

  const handleSaveEditService = (id) => {
    const parsedPrice = parseInt(editPriceValue, 10);
    const parsedDuration = parseInt(editDurationValue, 10) || 30;
    if (!editNameValue.trim() || isNaN(parsedPrice) || parsedPrice < 0) {
      triggerToast('Revisa el nombre y el precio.');
      return;
    }
    setServices((prev) =>
      prev.map((srv) =>
        srv.id === id
          ? {
              ...srv,
              name: editNameValue.trim(),
              price: parsedPrice,
              duration: parsedDuration
            }
          : srv
      )
    );
    setEditingServiceId(null);
    triggerToast('Precio actualizado.');
  };

  const handleToggleServiceActive = (id) => {
    setServices((prev) =>
      prev.map((srv) => (srv.id === id ? { ...srv, active: !srv.active } : srv))
    );
  };

  const handleAddNewService = (e) => {
    e.preventDefault();
    const parsedPrice = parseInt(newServicePrice, 10);
    const parsedDuration = parseInt(newServiceDuration, 10) || 30;
    if (!newServiceName.trim() || isNaN(parsedPrice) || parsedPrice <= 0) {
      triggerToast('Escribe el nombre y un precio válido.');
      return;
    }
    setServices((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: newServiceName.trim(),
        price: parsedPrice,
        duration: parsedDuration,
        active: true
      }
    ]);
    setNewServiceName('');
    setNewServicePrice('');
    setNewServiceDuration('30');
    setShowAddServiceForm(false);
    triggerToast('Trabajo nuevo agregado.');
  };

  // Gestión de citas y Walk-ins
  const handleAppointmentStatus = (id, newStatus) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: newStatus } : apt))
    );
    triggerToast(
      newStatus === 'completada'
        ? 'Corte completado y sumado a caja.'
        : 'Cita cancelada y hora liberada.'
    );
  };

  const handleAddWalkIn = (e) => {
    e.preventDefault();
    const chosen = services.filter((s) => walkInServiceIds.includes(s.id));
    const slotToUse = walkInTime || configuredTimeSlots[0] || '04:00 PM';
    if (!walkInName.trim() || chosen.length === 0) {
      triggerToast('Escribe el nombre y selecciona qué se va a hacer.');
      return;
    }
    const totalP = chosen.reduce((sum, s) => sum + Number(s.price), 0);
    const totalD = chosen.reduce((sum, s) => sum + Number(s.duration), 0);

    setAppointments((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        date: barberFilterDate,
        time: slotToUse,
        clientName: `${walkInName.trim()} (En local)`,
        clientPhone: 'Presencial',
        services: chosen,
        totalPrice: totalP,
        totalDuration: totalD,
        status: 'pendiente',
        botStatus: 'confirmado_whatsapp'
      }
    ]);
    setWalkInName('');
    setWalkInServiceIds([]);
    setShowWalkInModal(false);
    triggerToast('Cliente presencial anotado en agenda.');
  };

  // Cálculos de agenda y caja diaria del barbero
  const barberAppointmentsForDate = appointments
    .filter((apt) => apt.date === barberFilterDate)
    .sort(
      (a, b) =>
        ALL_POSSIBLE_SLOTS.findIndex((s) => s.label === a.time) -
        ALL_POSSIBLE_SLOTS.findIndex((s) => s.label === b.time)
    );

  const completedRevenue = barberAppointmentsForDate
    .filter((a) => a.status === 'completada')
    .reduce((sum, a) => sum + a.totalPrice, 0);

  const pendingRevenue = barberAppointmentsForDate
    .filter((a) => a.status === 'pendiente')
    .reduce((sum, a) => sum + a.totalPrice, 0);

  const renderBotStatusBadge = (apt) => {
    if (apt.status === 'cancelada' || apt.botStatus === 'cancelado_whatsapp') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 text-red-300 border border-red-500/30">
          Cancelada
        </span>
      );
    }
    if (apt.status === 'completada') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          Cobrado ✓
        </span>
      );
    }
    if (apt.botStatus === 'confirmado_whatsapp') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          Confirmado WhatsApp ✅
        </span>
      );
    }
    if (apt.botStatus === 'recordatorio_enviado') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
          Aviso simulado ⏳
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">
        En espera
      </span>
    );
  };

  const todayStr = getDateOffsetStr(0);
  const tomorrowStr = getDateOffsetStr(1);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-amber-500 selection:text-zinc-950 flex flex-col justify-between">
      {/* NOTIFICACIÓN FLOTANTE */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md bg-amber-500 text-zinc-950 font-extrabold px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between border border-amber-300">
          <span className="text-xs sm:text-sm">{toastMessage}</span>
          <button
            onClick={() => setToastMessage('')}
            className="p-1 rounded-lg hover:bg-amber-600/30"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ============================================================ */}
      {/* 1. VISTA PÚBLICA DEL CLIENTE (100% LIMPIA, SIN ACCESO ADMIN) */}
      {/* ============================================================ */}
      {screenMode === 'public' && (
        <>
          <header className="sticky top-0 z-30 bg-[#09090b]/95 backdrop-blur-md border-b border-zinc-800/90 px-4 py-3.5">
            <div className="max-w-lg mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <Scissors className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-base font-black tracking-tight text-white uppercase leading-none">
                    El Menol Barber Shop
                  </h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Reserva tu turno al instante
                  </p>
                </div>
              </div>

              {/* Estado Abierto / Cerrado controlado por el barbero */}
              {shopConfig.isOpenToday ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Abierto hoy
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-red-500/15 text-red-400 border border-red-500/30">
                  <span className="w-2 h-2 rounded-full bg-red-400" />
                  Cerrado hoy
                </span>
              )}
            </div>
          </header>

          <main className="max-w-lg mx-auto w-full px-4 pt-5 pb-10 flex-1 space-y-6">
            {/* Aviso si el barbero cerró hoy desde su panel */}
            {!shopConfig.isOpenToday && (
              <div className="bg-red-950/40 border border-red-500/40 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-black text-red-200">
                    Aviso de El Menol Barber Shop
                  </h3>
                  <p className="text-xs text-red-300/90 mt-1 leading-relaxed">
                    {shopConfig.closedMessage}
                  </p>
                </div>
              </div>
            )}

            {/* COMPROBANTE DE RESERVA CONFIRMADA */}
            {confirmedReceipt ? (
              <div className="bg-emerald-950/35 border-2 border-[#10b981]/60 rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-7 h-7 text-[#10b981] shrink-0" />
                    <div>
                      <h2 className="text-lg font-black text-white">
                        ¡Tu turno quedó apartado!
                      </h2>
                      <p className="text-xs text-emerald-300">
                        Tu cita quedó registrada. Conserva este comprobante para consultar tu turno.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setConfirmedReceipt(null)}
                    className="text-xs text-zinc-400 hover:text-white underline font-semibold"
                  >
                    Nueva cita
                  </button>
                </div>

                <div className="bg-[#09090b] rounded-xl p-4 space-y-2.5 border border-zinc-800 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Nombre:</span>
                    <span className="font-bold text-white">
                      {confirmedReceipt.clientName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Día y Hora:</span>
                    <span className="font-bold text-amber-400">
                      {formatDateFriendly(confirmedReceipt.date)} • {confirmedReceipt.time}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-zinc-800">
                    <span className="text-zinc-400 block mb-1.5 text-xs uppercase font-bold">
                      Trabajos seleccionados:
                    </span>
                    <ul className="space-y-1">
                      {confirmedReceipt.services.map((srv) => (
                        <li
                          key={srv.id}
                          className="flex justify-between text-zinc-200 text-sm"
                        >
                          <span>• {srv.name}</span>
                          <span className="font-semibold">RD$ {srv.price}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-zinc-800 flex justify-between items-center text-base">
                    <span className="font-bold text-zinc-300">Total estimado:</span>
                    <span className="font-black text-[#10b981] text-lg">
                      RD$ {confirmedReceipt.totalPrice}
                    </span>
                  </div>
                </div>

                {/* Botón directo al WhatsApp configurado del barbero */}
                <a
                  href={getClientReceiptWhatsAppUrl(confirmedReceipt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-xl bg-[#10b981] hover:bg-emerald-400 text-zinc-950 font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                >
                  <MessageCircle className="w-5 h-5" />
                  Enviar mi comprobante al Barbero por WhatsApp
                </a>
              </div>
            ) : (
              /* FORMULARIO PÚBLICO DE CITA */
              <form onSubmit={handleConfirmBooking} className="space-y-6">
                {/* PASO 1: ¿QUÉ TE VAS A HACER? */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-black text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-amber-500 text-zinc-950 text-xs font-black flex items-center justify-center">
                        1
                      </span>
                      ¿Qué te vas a hacer?
                    </h2>
                    <span className="text-xs text-zinc-400">
                      Elige uno o varios
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {activeServices.map((service) => {
                      const isSelected = selectedServiceIds.includes(service.id);
                      return (
                        <button
                          type="button"
                          key={service.id}
                          onClick={() => toggleServiceSelection(service.id)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-amber-500/15 border-amber-500 shadow-md shadow-amber-500/10'
                              : 'bg-[#18181b] border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <div
                              className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-colors ${
                                isSelected
                                  ? 'bg-amber-500 border-amber-500 text-zinc-950'
                                  : 'border-zinc-600 bg-[#09090b]'
                              }`}
                            >
                              {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                            </div>
                            <div>
                              <p className="font-bold text-white text-base">
                                {service.name}
                              </p>
                              <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3" /> {service.duration} min aprox.
                              </p>
                            </div>
                          </div>

                          <span
                            className={`text-base font-black ${
                              isSelected ? 'text-amber-400' : 'text-zinc-200'
                            }`}
                          >
                            RD$ {service.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedServicesList.length > 0 && (
                    <div className="bg-[#18181b] border border-amber-500/40 rounded-xl p-3.5 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-zinc-400">
                          {selectedServicesList.length}{' '}
                          {selectedServicesList.length === 1
                            ? 'trabajo seleccionado'
                            : 'trabajos seleccionados'}{' '}
                          ({totalClientDuration} min)
                        </p>
                        <p className="text-xs text-amber-300 font-semibold truncate max-w-[215px]">
                          {selectedServicesList.map((s) => s.name).join(' + ')}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase text-zinc-400 font-bold block">
                          Total
                        </span>
                        <span className="text-lg font-black text-amber-400">
                          RD$ {totalClientPrice}
                        </span>
                      </div>
                    </div>
                  )}
                </section>

                {/* PASO 2: DÍA Y HORA */}
                <section className="space-y-3">
                  <h2 className="text-base font-black text-white flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-500 text-zinc-950 text-xs font-black flex items-center justify-center">
                      2
                    </span>
                    Elige el día y la hora
                  </h2>

                  <div className="bg-[#18181b] border border-zinc-800 rounded-2xl p-4 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                        Día del turno
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDate(todayStr);
                            setSelectedTime('');
                          }}
                          className={`py-3 px-3 rounded-xl text-xs font-black border transition-all ${
                            selectedDate === todayStr
                              ? 'bg-amber-500 border-amber-500 text-zinc-950'
                              : 'bg-[#09090b] border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          Hoy ({todayStr.slice(5)})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDate(tomorrowStr);
                            setSelectedTime('');
                          }}
                          className={`py-3 px-3 rounded-xl text-xs font-black border transition-all ${
                            selectedDate === tomorrowStr
                              ? 'bg-amber-500 border-amber-500 text-zinc-950'
                              : 'bg-[#09090b] border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          Mañana ({tomorrowStr.slice(5)})
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase">
                          Horas disponibles
                        </label>
                        <span className="text-[11px] text-zinc-500">
                          Tachado = Ocupado
                        </span>
                      </div>

                      {!shopConfig.isOpenToday && selectedDate === todayStr ? (
                        <div className="bg-[#09090b] border border-zinc-800 rounded-xl p-4 text-center text-xs text-zinc-400">
                          Hoy no hay turnos disponibles. Selecciona{' '}
                          <button
                            type="button"
                            onClick={() => setSelectedDate(tomorrowStr)}
                            className="text-amber-400 font-bold underline"
                          >
                            Mañana
                          </button>{' '}
                          para reservar.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {visibleTimeSlots.map((slot) => {
                            const isBooked = bookedTimesForDate.includes(slot);
                            const isChosen = selectedTime === slot;
                            return (
                              <button
                                type="button"
                                key={slot}
                                disabled={isBooked}
                                onClick={() => {
                                  setSelectedTime(slot);
                                  setBookingError('');
                                }}
                                className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all flex items-center justify-center gap-1.5 ${
                                  isBooked
                                    ? 'bg-[#09090b]/60 border-zinc-800/80 text-zinc-600 line-through cursor-not-allowed'
                                    : isChosen
                                    ? 'bg-amber-500 border-amber-500 text-zinc-950 shadow-md'
                                    : 'bg-[#09090b] border-zinc-800 text-zinc-200 hover:border-amber-500/60'
                                }`}
                              >
                                <Clock className="w-3.5 h-3.5" />
                                {isBooked ? 'Ocupado' : slot}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* PASO 3: DATOS DEL CLIENTE */}
                <section className="space-y-3">
                  <h2 className="text-base font-black text-white flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-500 text-zinc-950 text-xs font-black flex items-center justify-center">
                      3
                    </span>
                    Tus datos para apartar
                  </h2>

                  <div className="bg-[#18181b] border border-zinc-800 rounded-2xl p-4 space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                        Tu Nombre o Apodo
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Ej: Kelvin, Carlos..."
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          className="w-full bg-[#09090b] border border-zinc-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                        Tu Número de WhatsApp
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#10b981] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          placeholder="Ej: 809-000-0000"
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          className="w-full bg-[#09090b] border border-zinc-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#10b981]"
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {bookingError && (
                  <div className="bg-red-950/60 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    {bookingError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-4 px-5 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-zinc-950 font-black text-base tracking-wide transition-all shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2"
                >
                  <Scissors className="w-5 h-5" />
                  Apartar Turno{' '}
                  {totalClientPrice > 0 ? `(RD$ ${totalClientPrice})` : ''}
                </button>
              </form>
            )}
          </main>

          {/* Pie de página público con acceso discreto para el barbero */}
          <footer className="max-w-lg mx-auto w-full px-4 py-6 border-t border-zinc-800/80 text-center space-y-2">
            <p className="text-xs text-zinc-500">
              El Menol Barber Shop • Desarrollado por{' '}
              <span className="text-zinc-300 font-semibold">Ing. Edward Tejada</span>
            </p>
            <div>
              <button
                type="button"
                onClick={() => {
                  setLoginError('');
                  setScreenMode('login');
                }}
                className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 hover:text-amber-400 transition-colors py-1 px-2.5 rounded-lg"
              >
                <Lock className="w-3 h-3" />
                Acceso Barbero
              </button>
            </div>
          </footer>
        </>
      )}

      {/* ============================================================ */}
      {/* 2. PANTALLA DE INICIO DE SESIÓN PRIVADO (SOLO EL MENOL)      */}
      {/* ============================================================ */}
      {screenMode === 'login' && (
        <div className="min-h-screen flex flex-col justify-between px-4 py-8 max-w-md mx-auto w-full">
          <div>
            <button
              type="button"
              onClick={() => setScreenMode('public')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white py-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver a la página de citas
            </button>
          </div>

          <div className="bg-[#18181b] border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h1 className="text-xl font-black text-white">
                Panel Administrativo
              </h1>
              <p className="text-xs text-zinc-400">
                Acceso exclusivo para el barbero de{' '}
                <span className="text-amber-400 font-bold">El Menol Barber Shop</span>
              </p>
            </div>

            <form onSubmit={authMode === 'login' ? handleBarberLogin : handleBarberRegister} className="space-y-4">
              {authMode === 'register' && <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Nombre del barbero</label>
                <input type="text" required minLength={2} maxLength={80} value={registrationName} onChange={(e) => setRegistrationName(e.target.value)} placeholder="Tu nombre" className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500" />
              </div>}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                  Correo electrónico
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="correo@ejemplo.com"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    className="w-full bg-[#09090b] border border-zinc-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                  Contraseña
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={authMode === 'register' ? 10 : 1}
                    placeholder={authMode === 'register' ? 'Mínimo 10 caracteres' : '••••••••'}
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="w-full bg-[#09090b] border border-zinc-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {loginError && (
                <div className="bg-red-950/60 border border-red-500/40 text-red-200 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  {loginError}
                </div>
              )}

              <button type="submit" disabled={authLoading} className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-black text-sm shadow-lg shadow-amber-500/20 transition-all">
                {authLoading ? 'Procesando…' : authMode === 'login' ? 'Iniciar Sesión' : 'Crear cuenta de barbero'}
              </button>
            </form>

            <div className="pt-4 border-t border-zinc-800 text-center space-y-3">
              {authNotice && <p className="text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-700/40 rounded-xl p-3">{authNotice}</p>}
              <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setLoginError(''); setAuthNotice(''); }} className="text-amber-400 text-xs font-bold hover:underline">
                {authMode === 'login' ? '¿Eres barbero? Crear cuenta con correo' : 'Ya tengo cuenta. Iniciar sesión'}
              </button>
              <p className="text-[10px] text-zinc-500">Las cuentas nuevas requieren aprobación antes de acceder al panel.</p>
            </div>
          </div>

          <p className="text-center text-[11px] text-zinc-500">
            Desarrollado por Ing. Edward Tejada
          </p>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. PANEL PRIVADO DEL BARBERO (AGENDA + BOT + CONFIGURACIÓN)  */}
      {/* ============================================================ */}
      {screenMode === 'admin' && (
        <>
          <header className="sticky top-0 z-40 bg-[#09090b]/95 backdrop-blur-md border-b border-zinc-800 px-3 py-3">
            <div className="max-w-lg mx-auto space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500 text-zinc-950 flex items-center justify-center font-black">
                    <Scissors className="w-4 h-4" />
                  </div>
                  <div>
                    <h1 className="text-sm font-black text-white uppercase leading-none">
                      Panel Privado — El Menol
                    </h1>
                    <p className="text-[11px] text-[#10b981] font-semibold mt-1">
                      Panel seguro · {authUser?.email || "Barbero"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBarberLogout}
                  className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 flex items-center gap-1.5 border border-zinc-700"
                >
                  <LogOut className="w-3.5 h-3.5 text-amber-400" />
                  Salir
                </button>
              </div>

              {/* Pestañas privadas del Barbero */}
              <nav className="grid grid-cols-3 sm:grid-cols-4 gap-1 bg-[#18181b] p-1 rounded-xl border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setAdminTab('agenda')}
                  className={`py-2 px-1.5 rounded-lg text-[11px] font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                    adminTab === 'agenda'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Agenda</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdminTab('bot')}
                  className={`py-2 px-1.5 rounded-lg text-[11px] font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                    adminTab === 'bot'
                      ? 'bg-[#10b981] text-zinc-950'
                      : 'text-emerald-400 hover:bg-emerald-500/10'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Bot / Avisos</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdminTab('services')}
                  className={`py-2 px-1.5 rounded-lg text-[11px] font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                    adminTab === 'services'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Precios</span>
                </button>

                {barberProfile?.role === 'owner' && <button
                  type="button"
                  onClick={() => setAdminTab('settings')}
                  className={`py-2 px-1.5 rounded-lg text-[11px] font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                    adminTab === 'settings'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Ajustes</span>
                </button>} 
              </nav>
            </div>
          </header>

          <main className="max-w-lg mx-auto w-full px-4 pt-5 pb-12 flex-1 space-y-5">
            {/* ======================================================== */}
            {/* TAB 1: AGENDA Y CAJA DEL DÍA                             */}
            {/* ======================================================== */}
            {adminTab === 'agenda' && (
              <div className="space-y-4">
                {/* Interruptor rápido Abierto / Cerrado Hoy */}
                <div className="bg-[#18181b] border border-zinc-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-zinc-400 block">
                        Estado de la Barbería Hoy
                      </span>
                      <span
                        className={`text-sm font-black ${
                          shopConfig.isOpenToday ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {shopConfig.isOpenToday
                          ? 'Abierta y recibiendo citas'
                          : 'Cerrada hoy (Bloqueada en web)'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setShopConfig((prev) => ({
                          ...prev,
                          isOpenToday: !prev.isOpenToday
                        }))
                      }
                      className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 border transition-all ${
                        shopConfig.isOpenToday
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-red-500/20 border-red-500/40 text-red-300'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      {shopConfig.isOpenToday ? 'Cerrar Hoy' : 'Abrir Hoy'}
                    </button>
                  </div>

                  {!shopConfig.isOpenToday && (
                    <input
                      type="text"
                      value={shopConfig.closedMessage}
                      onChange={(e) =>
                        setShopConfig((prev) => ({
                          ...prev,
                          closedMessage: e.target.value
                        }))
                      }
                      placeholder="Mensaje que verán los clientes..."
                      className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-200"
                    />
                  )}
                </div>

                {/* Cierre de Caja Diario */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#18181b] border border-emerald-500/30 rounded-2xl p-3.5">
                    <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-bold uppercase">
                      <Wallet className="w-3.5 h-3.5" />
                      Cobrado en Caja
                    </div>
                    <p className="text-xl font-black text-white mt-1">
                      RD$ {completedRevenue}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Cortes completados ({formatDateFriendly(barberFilterDate)})
                    </p>
                  </div>

                  <div className="bg-[#18181b] border border-zinc-800 rounded-2xl p-3.5">
                    <div className="flex items-center gap-1.5 text-amber-400 text-[11px] font-bold uppercase">
                      <Clock className="w-3.5 h-3.5" />
                      Por Cobrar
                    </div>
                    <p className="text-xl font-black text-amber-400 mt-1">
                      RD$ {pendingRevenue}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Turnos pendientes hoy
                    </p>
                  </div>
                </div>

                {/* Filtro de fecha y botón Walk-in */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setBarberFilterDate(todayStr)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                        barberFilterDate === todayStr
                          ? 'bg-amber-500 text-zinc-950 border-amber-500'
                          : 'bg-[#18181b] border-zinc-800 text-zinc-400'
                      }`}
                    >
                      Hoy
                    </button>
                    <button
                      type="button"
                      onClick={() => setBarberFilterDate(tomorrowStr)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                        barberFilterDate === tomorrowStr
                          ? 'bg-amber-500 text-zinc-950 border-amber-500'
                          : 'bg-[#18181b] border-zinc-800 text-zinc-400'
                      }`}
                    >
                      Mañana
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowWalkInModal(!showWalkInModal)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs flex items-center gap-1 hover:bg-amber-400"
                  >
                    <UserPlus className="w-3.5 h-3.5" />+ Sin Cita
                  </button>
                </div>

                {/* Modal Walk-in */}
                {showWalkInModal && (
                  <form
                    onSubmit={handleAddWalkIn}
                    className="bg-[#18181b] border border-amber-500/40 rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black text-amber-400">
                        Cliente que llegó sin cita
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowWalkInModal(false)}
                        className="text-zinc-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Nombre del cliente"
                        value={walkInName}
                        onChange={(e) => setWalkInName(e.target.value)}
                        className="bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <select
                        value={walkInTime || configuredTimeSlots[0]}
                        onChange={(e) => setWalkInTime(e.target.value)}
                        className="bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        {configuredTimeSlots.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeServices.map((srv) => {
                        const checked = walkInServiceIds.includes(srv.id);
                        return (
                          <button
                            type="button"
                            key={srv.id}
                            onClick={() =>
                              setWalkInServiceIds((prev) =>
                                prev.includes(srv.id)
                                  ? prev.filter((x) => x !== srv.id)
                                  : [...prev, srv.id]
                              )
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                              checked
                                ? 'bg-amber-500 text-zinc-950 border-amber-500'
                                : 'bg-[#09090b] text-zinc-300 border-zinc-700'
                            }`}
                          >
                            {srv.name} (RD${srv.price})
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs"
                    >
                      Bloquear Hora y Guardar
                    </button>
                  </form>
                )}

                {/* Lista de Citas */}
                {barberAppointmentsForDate.length === 0 ? (
                  <div className="bg-[#18181b]/70 border border-zinc-800 rounded-2xl p-6 text-center">
                    <p className="text-sm text-zinc-400">
                      No hay turnos registrados para {formatDateFriendly(barberFilterDate)}.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {barberAppointmentsForDate.map((apt) => {
                      const isDone = apt.status === 'completada';
                      const isCancelled = apt.status === 'cancelada';
                      return (
                        <div
                          key={apt.id}
                          className={`rounded-2xl p-4 border transition-all ${
                            isCancelled
                              ? 'bg-[#09090b]/60 border-zinc-800/60 opacity-60'
                              : isDone
                              ? 'bg-emerald-950/20 border-emerald-500/30'
                              : 'bg-[#18181b] border-zinc-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-400 font-black text-xs">
                                  {apt.time}
                                </span>
                                <h4 className="font-black text-white text-base">
                                  {apt.clientName}
                                </h4>
                              </div>
                              <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                                <Phone className="w-3 h-3 text-[#10b981]" />{' '}
                                {apt.clientPhone}
                              </p>
                            </div>

                            <div className="text-right space-y-1">
                              <span className="text-base font-black text-[#10b981] block">
                                RD$ {apt.totalPrice}
                              </span>
                              {renderBotStatusBadge(apt)}
                            </div>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-zinc-800">
                            <span className="text-[10px] uppercase font-bold text-zinc-400 block mb-1.5">
                              Qué se va a hacer:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {apt.services.map((srv, idx) => (
                                <span
                                  key={`${apt.id}-${idx}`}
                                  className="px-2.5 py-1 rounded-lg bg-[#09090b] border border-zinc-700 text-xs font-semibold text-zinc-200"
                                >
                                  {srv.name} • RD${srv.price}
                                </span>
                              ))}
                            </div>
                          </div>

                          {apt.status === 'pendiente' && (
                            <div className="mt-3 pt-2.5 border-t border-zinc-800 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleTriggerBotReminder(apt)}
                                className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-[#10b981]/15 hover:bg-[#10b981]/25 border border-[#10b981]/40 text-[#10b981] text-xs font-extrabold flex items-center justify-center gap-1.5"
                              >
                                <Bot className="w-3.5 h-3.5" />
                                Simular aviso
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleAppointmentStatus(apt.id, 'completada')
                                }
                                className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center justify-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Cobrar
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleAppointmentStatus(apt.id, 'cancelada')
                                }
                                className="py-2 px-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-bold"
                                title="Cancelar turno"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 2: BOT WHATSAPP (PRIVADO PARA EL BARBERO)            */}
            {/* ======================================================== */}
            {adminTab === 'bot' && (
              <div className="space-y-4">
                {/* Configuración de avisos: solo el propietario */}
                {barberProfile?.role === 'owner' && <form
                  onSubmit={handleSaveBotConfig}
                  className="bg-[#18181b] border border-zinc-800 rounded-2xl p-4 space-y-3.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bot className="w-5 h-5 text-[#10b981]" />
                      <h2 className="text-sm font-black text-white">
                        Registro de actividad del bot
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setShopConfig((prev) => ({
                          ...prev,
                          botEnabled: !prev.botEnabled
                        }))
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                        shopConfig.botEnabled
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      {shopConfig.botEnabled ? 'Bot Activo ●' : 'Bot Pausado ○'}
                    </button>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Este apartado configura el contacto que se muestra en los mensajes manuales. Los avisos automáticos por WhatsApp requieren una integración oficial adicional.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
                        Tu Número de WhatsApp (Receptor)
                      </label>
                      <div className="relative">
                        <Smartphone className="w-4 h-4 text-[#10b981] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          value={barberPhoneInput}
                          onChange={(e) => setBarberPhoneInput(e.target.value)}
                          placeholder="849-580-4709"
                          className="w-full bg-[#09090b] border border-zinc-700 rounded-xl pl-9 pr-3 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#10b981]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
                        Avisar antes
                      </label>
                      <select
                        value={reminderMinutesInput}
                        onChange={(e) => setReminderMinutesInput(e.target.value)}
                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="15">15 min</option>
                        <option value="30">30 min</option>
                        <option value="45">45 min</option>
                        <option value="60">1 hora</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#10b981] hover:bg-emerald-400 text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    Guardar Número de WhatsApp
                  </button>
                </form>}

                <section className="rounded-2xl border border-emerald-500/30 bg-[#102019] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-black text-white">Conecta WhatsApp Business</p>
                      <p className="text-[11px] text-zinc-300">Configuración guiada desde Menol Barber Pro</p>
                    </div>
                    <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold text-amber-300">Pendiente de vincular</span>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-300">Vincula el número de la barbería en la plataforma oficial de Meta. Cuando se complete la verificación, la aplicación podrá enviar recordatorios de citas 15 minutos antes mediante una plantilla aprobada.</p>
                  <a href="https://business.facebook.com/wa/manage" target="_blank" rel="noreferrer" className="block w-full rounded-xl bg-emerald-400 px-4 py-3 text-center text-xs font-black text-zinc-950">Abrir conexión oficial de WhatsApp</a>
                  <p className="text-[10px] leading-relaxed text-zinc-400">Por seguridad, las credenciales se guardan en Supabase Edge Functions, nunca aquí en el navegador. El envío real permanece desactivado hasta terminar la conexión y aprobar la plantilla de Meta.</p>
                </section>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-100">
                  El asistente de preguntas frecuentes funciona en la web. El monitor de abajo es una simulación de prueba; no representa mensajes enviados. Consulta docs/WHATSAPP_META_SETUP.md para completar el servicio real.
                </div>
                {/* Consola de prueba interna del Bot (solo visible para el barbero) */}
                <div className="bg-[#0b141a] border border-zinc-800 rounded-2xl overflow-hidden flex flex-col h-[370px]">
                  <div className="bg-[#1f2c34] px-4 py-3 flex items-center justify-between border-b border-zinc-800">
                    <div>
                      <p className="text-xs font-black text-white">
                        Monitor y Prueba del Bot (Privado)
                      </p>
                      <p className="text-[11px] text-amber-300">
                        Simulación local · sin conexión externa
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nextPending = appointments.find(
                          (a) => a.status === 'pendiente'
                        );
                        handleTriggerBotReminder(nextPending);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-[11px] flex items-center gap-1"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      Probar aviso {shopConfig.reminderMinutesBefore}m
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                    {botLogs.map((log) => (
                      <div key={log.id} className="space-y-2">
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                            log.direction === 'to_client'
                              ? 'bg-[#202c33] border-zinc-700 text-zinc-100'
                              : log.direction === 'to_barber'
                              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                              : 'bg-zinc-900/90 border-zinc-800 text-zinc-300'
                          }`}
                        >
                          <p className="whitespace-pre-line">{log.text}</p>
                          <span className="block text-right text-[10px] text-zinc-400 mt-1">
                            {log.timestamp}
                          </span>
                        </div>

                        {log.awaitingClientTestReply && log.appointmentId && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleSimulateClientResponse(log.appointmentId, '1')
                              }
                              className="flex-1 py-2 px-3 rounded-xl bg-[#10b981] text-zinc-950 font-black text-xs flex items-center justify-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Simular Cliente: "1" (Confirma)
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleSimulateClientResponse(log.appointmentId, '2')
                              }
                              className="flex-1 py-2 px-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 font-extrabold text-xs flex items-center justify-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              Simular Cliente: "2" (Cancela)
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                    <div ref={botLogEndRef} />
                  </div>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 3: SERVICIOS Y PRECIOS                               */}
            {/* ======================================================== */}
            {adminTab === 'services' && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-black text-white">
                      Precios y Trabajos
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Cualquier cambio se refleja al instante para los clientes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddServiceForm(!showAddServiceForm)}
                    className="px-3 py-2 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Nuevo
                  </button>
                </div>

                {showAddServiceForm && (
                  <form
                    onSubmit={handleAddNewService}
                    className="bg-[#18181b] border border-amber-500/40 rounded-2xl p-4 space-y-3"
                  >
                    <h3 className="text-sm font-black text-amber-400">
                      Agregar trabajo nuevo
                    </h3>
                    <input
                      type="text"
                      placeholder="Nombre del corte o servicio"
                      value={newServiceName}
                      onChange={(e) => setNewServiceName(e.target.value)}
                      className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] uppercase text-zinc-400 font-bold block mb-1">
                          Precio (RD$)
                        </label>
                        <input
                          type="number"
                          placeholder="500"
                          value={newServicePrice}
                          onChange={(e) => setNewServicePrice(e.target.value)}
                          className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase text-zinc-400 font-bold block mb-1">
                          Minutos
                        </label>
                        <input
                          type="number"
                          placeholder="30"
                          value={newServiceDuration}
                          onChange={(e) => setNewServiceDuration(e.target.value)}
                          className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddServiceForm(false)}
                        className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 font-bold text-xs"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2.5">
                  {services.map((service) => {
                    const isEditing = editingServiceId === service.id;
                    return (
                      <div
                        key={service.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          service.active
                            ? 'bg-[#18181b] border-zinc-800'
                            : 'bg-[#09090b]/70 border-zinc-800/60 opacity-65'
                        }`}
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={editNameValue}
                              onChange={(e) => setEditNameValue(e.target.value)}
                              className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2 text-sm font-bold text-white"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[10px] text-zinc-400 uppercase font-bold">
                                  Precio RD$
                                </label>
                                <input
                                  type="number"
                                  value={editPriceValue}
                                  onChange={(e) => setEditPriceValue(e.target.value)}
                                  className="w-full bg-[#09090b] border border-amber-500 rounded-xl px-3 py-2 text-sm font-black text-amber-400"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-zinc-400 uppercase font-bold">
                                  Minutos
                                </label>
                                <input
                                  type="number"
                                  value={editDurationValue}
                                  onChange={(e) =>
                                    setEditDurationValue(e.target.value)
                                  }
                                  className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                                />
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleSaveEditService(service.id)}
                                className="flex-1 py-2 rounded-xl bg-[#10b981] text-zinc-950 font-black text-xs flex items-center justify-center gap-1"
                              >
                                <Save className="w-3.5 h-3.5" />
                                Guardar
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingServiceId(null)}
                                className="px-3 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <h4 className="font-bold text-white text-sm">
                                {service.name}
                              </h4>
                              <p className="text-xs text-zinc-400 mt-0.5">
                                <span className="text-amber-400 font-black">
                                  RD$ {service.price}
                                </span>{' '}
                                • {service.duration} min
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleStartEditService(service)}
                                className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-amber-400"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleServiceActive(service.id)}
                                className={`px-3 py-2 rounded-xl text-xs font-extrabold border ${
                                  service.active
                                    ? 'bg-[#10b981]/10 border-[#10b981]/30 text-[#10b981]'
                                    : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                                }`}
                              >
                                {service.active ? 'Activo' : 'Oculto'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 4: HORARIOS DE TRABAJO Y SEGURIDAD (USUARIO/CLAVE)   */}
            {/* ======================================================== */}
            {adminTab === 'settings' && barberProfile?.role === 'owner' && (
              <div className="space-y-5">
                {/* Horario de atención y almuerzo */}
                <div className="bg-[#18181b] border border-zinc-800 rounded-2xl p-4 space-y-4">
                  <div>
                    <h2 className="text-sm font-black text-white flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-400" />
                      Horario de Trabajo y Almuerzo
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Define qué horas aparecen disponibles para los clientes.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                        Primer turno
                      </label>
                      <select
                        value={shopConfig.openHour}
                        onChange={(e) =>
                          setShopConfig((prev) => ({
                            ...prev,
                            openHour: Number(e.target.value)
                          }))
                        }
                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2.5 text-xs font-bold text-white"
                      >
                        {ALL_POSSIBLE_SLOTS.filter((s) => s.hour24 <= 14).map((s) => (
                          <option key={s.hour24} value={s.hour24}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                        Último turno
                      </label>
                      <select
                        value={shopConfig.closeHour}
                        onChange={(e) =>
                          setShopConfig((prev) => ({
                            ...prev,
                            closeHour: Number(e.target.value)
                          }))
                        }
                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2.5 text-xs font-bold text-white"
                      >
                        {ALL_POSSIBLE_SLOTS.filter((s) => s.hour24 >= 15).map((s) => (
                          <option key={s.hour24} value={s.hour24}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-200">
                        Bloquear hora de almuerzo
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setShopConfig((prev) => ({
                            ...prev,
                            hasLunchBreak: !prev.hasLunchBreak
                          }))
                        }
                        className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                          shopConfig.hasLunchBreak
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {shopConfig.hasLunchBreak ? 'Activado' : 'Desactivado'}
                      </button>
                    </div>

                    {shopConfig.hasLunchBreak && (
                      <select
                        value={shopConfig.lunchHour}
                        onChange={(e) =>
                          setShopConfig((prev) => ({
                            ...prev,
                            lunchHour: Number(e.target.value)
                          }))
                        }
                        className="w-full bg-[#09090b] border border-zinc-700 rounded-xl px-3 py-2.5 text-xs font-bold text-white"
                      >
                        <option value={12}>12:00 PM (Almuerzo)</option>
                        <option value={13}>01:00 PM (Almuerzo)</option>
                        <option value={14}>02:00 PM (Almuerzo)</option>
                      </select>
                    )}
                  </div>
                </div>

                <div className="bg-[#18181b] border border-zinc-800 rounded-2xl p-4 space-y-3">
                  <h2 className="text-sm font-black text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" />Cuenta segura</h2>
                  <p className="text-xs text-zinc-400">Sesión: {authUser?.email || 'Barbero'} · Rol: {barberProfile?.role || 'barbero'}</p>
                  <p className="text-[11px] text-zinc-500">La contraseña se administra de forma segura mediante Supabase Auth. Nunca se guarda en el navegador.</p>
                  <button type="button" onClick={handleBarberLogout} className="w-full py-3 rounded-xl border border-red-500/40 text-red-300 font-bold text-xs">Cerrar sesión segura</button>
                </div>
              </div>
            )}
          </main>

          <footer className="max-w-lg mx-auto w-full px-4 py-5 border-t border-zinc-800/80 text-center">
            <p className="text-[11px] text-zinc-500">
              El Menol Barber Shop • Desarrollado por{' '}
              <span className="text-amber-400 font-semibold">Ing. Edward Tejada</span>
            </p>
          </footer>
        </>
      )}
      {screenMode === 'public' && <CustomerChatbot services={services} shopConfig={shopConfig} />}
    </div>
  );
}