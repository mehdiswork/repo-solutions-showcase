export type LocalTimeContext = {
  date: string;
  time: string;
  timeZone: string;
  utcOffsetMinutes: number;
  capturedAt: string;
};

export function getLocalTimeContext(now = new Date()): LocalTimeContext {
  let timeZone = "Device local time";
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || timeZone;
  } catch {
    // Date still exposes local values on older Android versions.
  }

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return {
    date: `${year}-${month}-${day}`,
    time: now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
    timeZone,
    utcOffsetMinutes: -now.getTimezoneOffset(),
    capturedAt: now.toISOString(),
  };
}

export function getLocalTimezonePayload() {
  const local = getLocalTimeContext();
  return {
    pickupTimezone: local.timeZone,
    pickupUtcOffsetMinutes: local.utcOffsetMinutes,
  };
}
