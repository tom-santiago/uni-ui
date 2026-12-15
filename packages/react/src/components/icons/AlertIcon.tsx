"use client";

import { NotificationsIcon } from "./NotificationsIcon";
import type { StrokeIconProps } from "./BaseSvg";

/**
 * Props do antigo AlertIcon.
 * @deprecated Renomeado para `StrokeIconProps`/`NotificationsIconProps`.
 */
export type AlertIconProps = StrokeIconProps;

/**
 * @deprecated Renomeado para `NotificationsIcon` — no Material 3,
 * "Alert" é o triângulo de aviso; o sino é "Notifications".
 */
export const AlertIcon = NotificationsIcon;
