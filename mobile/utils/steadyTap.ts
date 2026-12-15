export interface TapPoint { x: number | undefined; y: number | undefined }

/** Quanto o dedo pode andar entre encostar e soltar e ainda ser um toque. Um toque normal fica bem abaixo disso. */
export const TAP_TOLERANCE = 10;

/** Sem posição (leitor de tela) o toque sempre vale. */
export const isSteadyTap = (from: TapPoint | null, to: TapPoint): boolean => {
  if (from?.x === undefined || from.y === undefined || to.x === undefined || to.y === undefined) return true;
  return Math.hypot(to.x - from.x, to.y - from.y) <= TAP_TOLERANCE;
};
