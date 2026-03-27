import { clamp } from './utils'

export type PanBounds = {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

/**
 * Horizontal camera motion (translate X only). React owns scene + selection.
 * `y` / `targetY` stay 0 for transform compatibility.
 */
export type EngineState = {
  x: number
  y: number
  targetX: number
  targetY: number
  /** Spring integration velocity (horizontal). */
  velocityX: number
  /** Active primary-pointer drag, or null. */
  dragPointerId: number | null
  /** `clientX` at pointerdown for the active drag. */
  dragStartClientX: number
  /** Camera `x` at pointerdown (`dragBaseX + (clientX - dragStartClientX)` while dragging). */
  dragBaseX: number
}

export type Engine = {
  state: EngineState
  setCurrent: (x: number) => void
  setTarget: (targetX: number) => void
  resetVelocity: () => void
  /** Clears spring integration clock (call when (re)starting spring from user intent). */
  resetSpringClock: () => void
  beginDrag: (pointerId: number, clientX: number) => void
  updateDrag: (clientX: number, bounds: PanBounds) => void
  /**
   * Wheel / trackpad: both deltas move along X (vertical wheel pans the horizontal rail).
   */
  panBy: (deltaX: number, deltaY: number, bounds: PanBounds) => void
  clampToBounds: (bounds: PanBounds) => void
  endDrag: () => void
  /**
   * One spring frame. Returns true when settled on target.
   */
  stepSpring: (
    timeMs: number,
    stiffness: number,
    damping: number,
    precision: number,
  ) => boolean
}

function defaultState(): EngineState {
  return {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    velocityX: 0,
    dragPointerId: null,
    dragStartClientX: 0,
    dragBaseX: 0,
  }
}

function syncVerticalLocked(state: EngineState) {
  state.y = 0
  state.targetY = 0
}

export function createEngine(initial?: Partial<EngineState>): Engine {
  const state: EngineState = { ...defaultState(), ...initial }
  syncVerticalLocked(state)
  let previousSpringTimeMs: number | null = null

  return {
    state,
    setCurrent(x) {
      state.x = x
      syncVerticalLocked(state)
    },
    setTarget(targetX) {
      state.targetX = targetX
      syncVerticalLocked(state)
    },
    resetVelocity() {
      state.velocityX = 0
    },
    resetSpringClock() {
      previousSpringTimeMs = null
    },
    beginDrag(pointerId, clientX) {
      state.dragPointerId = pointerId
      state.dragStartClientX = clientX
      state.dragBaseX = state.x
    },
    updateDrag(clientX, bounds) {
      const dx = clientX - state.dragStartClientX
      state.x = clamp(state.dragBaseX + dx, bounds.minX, bounds.maxX)
      syncVerticalLocked(state)
    },
    panBy(deltaX, deltaY, bounds) {
      state.x = clamp(
        state.x - deltaX - deltaY,
        bounds.minX,
        bounds.maxX,
      )
      syncVerticalLocked(state)
    },
    clampToBounds(bounds) {
      state.x = clamp(state.x, bounds.minX, bounds.maxX)
      syncVerticalLocked(state)
    },
    endDrag() {
      state.dragPointerId = null
    },
    stepSpring(timeMs, stiffness, damping, precision) {
      const previousTime = previousSpringTimeMs ?? timeMs
      const deltaSeconds = Math.min((timeMs - previousTime) / 1000, 0.064)
      previousSpringTimeMs = timeMs

      syncVerticalLocked(state)

      const displacement = state.targetX - state.x
      const acceleration =
        displacement * stiffness - state.velocityX * damping
      const nextVelocity = state.velocityX + acceleration * deltaSeconds
      const nextX = state.x + nextVelocity * deltaSeconds

      if (
        Math.abs(state.targetX - nextX) < precision &&
        Math.abs(nextVelocity) < precision
      ) {
        state.x = state.targetX
        state.velocityX = 0
        syncVerticalLocked(state)
        return true
      }

      state.x = nextX
      state.velocityX = nextVelocity
      syncVerticalLocked(state)
      return false
    },
  }
}
