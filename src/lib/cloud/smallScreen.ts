/** Width under which the cloud pages use their phone close-ups. */
export const PHONE_MEDIA = '(max-width: 600px)';

/** True on a phone, held upright or sideways. Call it from an event handler. */
export function isSmallScreen(): boolean {
    return window.matchMedia(`${PHONE_MEDIA}, (max-height: 500px) and (pointer: coarse)`).matches;
}
