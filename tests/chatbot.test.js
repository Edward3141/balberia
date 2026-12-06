import test from 'node:test';
import assert from 'node:assert/strict';
import { getChatbotReply } from '../src/lib/chatbot.js';

const services = [
  { name: 'Corte Clásico', price: 350, duration: 30, active: true },
  { name: 'Diseño oculto', price: 900, duration: 50, active: false }
];
const settings = { isOpenToday: true, openHour: 9, closeHour: 19, hasLunchBreak: true, lunchHour: 13 };

test('el bot responde con los precios de los servicios activos', () => {
  const reply = getChatbotReply('¿Cuánto cuesta?', services, settings);
  assert.match(reply, /Corte Clásico: RD\$ 350/);
  assert.doesNotMatch(reply, /Diseño oculto/);
});

test('el bot explica cómo reservar sin registro', () => {
  assert.match(getChatbotReply('Quiero reservar una cita', services, settings), /no necesitas registrarte/i);
});

test('el bot responde con el horario configurado', () => {
  const reply = getChatbotReply('¿Cuál es el horario?', services, settings);
  assert.match(reply, /9:00 AM a 7:00 PM/);
  assert.match(reply, /almorzar a las 1:00 PM/);
});

test('el bot informa cuando el negocio está cerrado', () => {
  assert.equal(getChatbotReply('¿Están abiertos?', services, { ...settings, isOpenToday: false, closedMessage: 'Cerrado hoy' }), 'Cerrado hoy');
});

test('el bot no inventa una dirección', () => {
  assert.match(getChatbotReply('¿Dónde están?', services, settings), /No tengo una dirección confirmada/);
});
