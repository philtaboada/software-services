export function canalDeContacto(value: string) {
  if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value)) return "Correo";
  if (/^\+?[\d ()-]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, ""))) return "WhatsApp";
  return null;
}
