// 本机练习记录的存取（练习票与账户页共用）。
// 键名与 PracticeTicket 写入的一致：fkj-records-v1。

export const RECORDS_KEY = "fkj-records-v1";

export type StoredRecord = {
  scene: string;
  text: string;
  time: string;
};

export function loadRecords(): StoredRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECORDS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (it): it is StoredRecord =>
        typeof it === "object" &&
        it !== null &&
        typeof (it as StoredRecord).text === "string",
    );
  } catch {
    return [];
  }
}
