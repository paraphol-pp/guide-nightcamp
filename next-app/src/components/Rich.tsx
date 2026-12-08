/** ข้อความจาก lib/text ที่มี **ตัวหนา** และ `ปุ่มคีย์บอร์ด` */
export default function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) => {
    if (part.startsWith("**")) return <b key={i}>{part.slice(2, -2)}</b>;
    if (part.startsWith("`")) return <kbd key={i}>{part.slice(1, -1)}</kbd>;
    return part;
  });
}
