/** True on a phone, held upright or sideways. Call it from an event handler. */
export function isSmallScreen(): boolean {
    return window.matchMedia('(max-width: 600px), (max-height: 500px) and (pointer: coarse)').matches;
}
