export function getChatbotReply(question, services, shopConfig) {
  const q = String(question || '').toLowerCase();
  if (/precio|cu[aá]nto|cuesta|vale|costo/.test(q)) {
    const rows = (services || []).filter((item) => item.active)
      .map((item) => `• ${item.name}: RD$ ${item.price} (${item.duration} min)`).join('\n');
    return rows || 'Ahora mismo no tengo servicios publicados. Escríbenos por WhatsApp para confirmar.';
  }
  if (/horario|abren|abierto|cierran|hora/.test(q)) {
    if (!shopConfig?.isOpenToday) return shopConfig?.closedMessage || 'Hoy estamos cerrados. Puedes elegir otra fecha en el calendario.';
    const fmt = (hour) => `${Number(hour) % 12 || 12}:00 ${Number(hour) >= 12 ? 'PM' : 'AM'}`;
    return `Nuestro horario configurado es de ${fmt(shopConfig.openHour)} a ${fmt(shopConfig.closeHour)}. ${shopConfig.hasLunchBreak ? `Pausamos para almorzar a las ${fmt(shopConfig.lunchHour)}.` : ''} Puedes consultar los espacios libres en el calendario de reservas.`;
  }
  if (/reserv|cita|turno|agend/.test(q)) return 'Para reservar no necesitas registrarte. Vuelve al formulario, elige uno o varios servicios, selecciona fecha y hora, escribe tu nombre y WhatsApp y pulsa “Apartar Turno”.';
  if (/ubicaci[oó]n|direcci[oó]n|d[oó]nde|llegar/.test(q)) return 'No tengo una dirección confirmada en la información de la barbería. Usa el contacto de WhatsApp que aparece en la página para solicitar la ubicación.';
  if (/cancel|cambiar|modificar/.test(q)) return 'Para cambiar o cancelar una reserva, comunícate directamente con la barbería usando el contacto de WhatsApp que aparece en la página.';
  return 'Puedo ayudarte con precios, servicios, horarios y cómo reservar. Si necesitas algo diferente, contacta directamente con la barbería.';
}
