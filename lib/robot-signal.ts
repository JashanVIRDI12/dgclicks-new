/* ————————————————————————————————————————————————————————————————
   A tiny shared signal between the home hero's 3D robot and the site
   loader. The hero reports how far the robot has got; the loader shows
   that progress and, when it opens onto the page, tells the robot it
   has been revealed so it can wake up in front of the visitor.
   ———————————————————————————————————————————————————————————————— */

export type RobotStageStatus = "idle" | "loading" | "mounted" | "ready";

let status: RobotStageStatus = "idle";
let revealed = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((fn) => fn());

export const robotSignal = {
  get status() {
    return status;
  },
  set(next: RobotStageStatus) {
    if (next === status) return;
    status = next;
    emit();
  },
  get revealed() {
    return revealed;
  },
  reveal() {
    if (revealed) return;
    revealed = true;
    emit();
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
