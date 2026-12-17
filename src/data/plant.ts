/** Estágios da plantinha do cenário. Ela só cresce: dias sem regar não fazem mal a ela. */
export const PLANT_STAGES = [
  { min: 0, name: 'Semente' },
  { min: 1, name: 'Broto' },
  { min: 3, name: 'Mudinha' },
  { min: 6, name: 'Plantinha' },
  { min: 10, name: 'Florida' },
] as const;

export const plantStage = (water: number) => {
  let i = 0;
  PLANT_STAGES.forEach((st, k) => water >= st.min && (i = k));
  return i;
};
