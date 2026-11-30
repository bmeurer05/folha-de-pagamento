export const tipos = { PADRAO: 'Padrão', COMISSIONADO: 'Comissionado', PRODUCAO: 'Por produção' };
export const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format;
export const comparar = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' }).compare;
const compararCentavos = new Intl.Collator('pt-BR', { numeric: true }).compare;
export const compararSalarios = (a, b) => compararCentavos(a.replace('.', ''), b.replace('.', ''));
export const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
