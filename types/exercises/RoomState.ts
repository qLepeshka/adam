export interface RoomState {
  checkboxes: Record<string, boolean>;
  answers: Record<string, string>;
  scroll: { scrollTop: number; scrollHeight: number } | null;
  activeStep: string | null;
  splitView: boolean;
  activeTextbook: string | null;
  lastUpdate: number;
}
