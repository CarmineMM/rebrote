/**
 * ¿Ha pedido el jugador menos movimiento en su aparato (`prefers-reduced-motion`)? `reducedMotion` lo dice en cada momento: lo leen los
 * menus de React y los efectos del tablero que tiemblan u oscurecen (el reinicio, T-100).
 */
export const reducedMotion = (): boolean => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
