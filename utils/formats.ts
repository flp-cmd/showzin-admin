export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD") // separa acentos
    .replace(/[\u0300-\u036f]/g, "") // remove acentos
    .replace(/[^a-z0-9]+/g, "-") // substitui qualquer caractere não alfanumérico por hífen
    .replace(/--+/g, "-") // evita hífens duplos
    .replace(/^-+|-+$/g, ""); // remove hífens no início/fim
}