const DEFAULT_TZ = 'Asia/Bangkok';
const DAY_MS = 24 * 60 * 60 * 1000;

function isValidTz(tz) {
    // Validate timezone string by attempting to create a DateTimeFormat object
  try { Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; }
}

exports.buildSafeRange = ({ from, to, tz, maxDays = 180 }) => {
  const zone = isValidTz(tz) ? tz : DEFAULT_TZ;

  const now = new Date(); // UTC
  const end = to ? new Date(to) : now; // ถ้าไม่มี to ให้ใช้ now
  const start = from ? new Date(from) : new Date(end.getTime() - 30 * DAY_MS); // ถ้าไม่มี from ให้ใช้ 30 วันก่อน to

  let fromDt = start, toDt = end; // เริ่มต้น
  if (fromDt > toDt) [fromDt, toDt] = [toDt, fromDt]; // สลับถ้า from > to

  // limit ช่วงเวลา
  if (toDt - fromDt > maxDays * DAY_MS) {
    fromDt = new Date(toDt.getTime() - maxDays * DAY_MS);
  }

  return { from: fromDt, to: toDt, tz: zone };
};