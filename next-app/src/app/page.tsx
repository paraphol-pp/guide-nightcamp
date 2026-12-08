import BossFinder from "@/components/BossFinder";
import TimeEntry from "@/components/TimeEntry";
import { BOSSES } from "@/data";

const withMap = BOSSES.filter((b) => b.maps.length > 0).length;

export default function Home() {
  return (
    <div className="app">
      <header className="top rise">
        <div>
          <div className="mono-label">Night Camp · Boss Locator</div>
          <h1>บอสตัวนี้เกิดที่แมพไหน?</h1>
        </div>
        <p className="sub">
          พิมพ์ชื่อบอส หรือชื่อแมพ/ย่านที่เห็นในหน้าต่าง “แข่งล่าบอส” แล้วดูวงแดงบนแผนที่ได้เลย (ข้อมูล {BOSSES.length}{" "}
          บอสจากวิกิเกม มีแมพแล้ว {withMap} ตัว)
        </p>
        <TimeEntry />
        <span className="pill">
          <span className="dot" />
          ไม่ยุ่งกับตัวเกม
        </span>
      </header>

      <BossFinder />

      <footer className="foot">
        <span>
          <b>เว็บแฟนเมดที่ไม่เป็นทางการ ไม่เกี่ยวข้องกับทีมพัฒนาเกม</b> · ภาพและชื่อทั้งหมดเป็นของทีมงาน Night Camp
        </span>
        <details>
          <summary>เกี่ยวกับเว็บนี้</summary>
          <div className="foot-more">
            ข้อมูลบอส แมพ และชื่อไทยมาจากวิกิของเกม (season SS2 v0.2, อัปเดต 30 พ.ย. 2026)
            ส่วนตำแหน่งวงแดงคำนวณจากตำแหน่งแมพในวิกิแล้ววางบนภาพแคปแผนที่ของเกม เว็บนี้ไม่ต่อกับตัวเกม ไม่ดูหน้าจอเอง
            และไม่ควบคุมตัวละคร ถ้าคุณวางภาพแคป ภาพจะถูกอ่านในเบราว์เซอร์ของคุณเท่านั้น ไม่ถูกส่งไปไหน
            <br />
            บอสสนามส่วนใหญ่เดินเกิดได้หลายแมพในแถบเดียวกัน หน้าต่าง “แข่งล่าบอส” จะบอกว่ารอบนี้อยู่ย่านไหน
            ให้พิมพ์ชื่อย่านนั้นเพื่อดูว่าอยู่ช่องไหน · เวลาบอสมาจากที่คุณกรอกหรือวางภาพเอง เก็บไว้ในเบราว์เซอร์นี้เท่านั้น ·
            ข้อมูลในเกมอาจเปลี่ยนตามอัปเดต
          </div>
        </details>
      </footer>
    </div>
  );
}
