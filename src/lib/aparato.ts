/** Celular o tableta: se controla con el dedo, así que se ahorran los efectos que más pesan en Safari. */
export const TACTIL = matchMedia("(hover: none) and (pointer: coarse)").matches;
