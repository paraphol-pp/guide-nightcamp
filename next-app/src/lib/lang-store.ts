// ภาษาที่ผู้ใช้เลือก; หน้า static ที่สร้างไว้ล่วงหน้าเป็นภาษาไทยเสมอ
import { storedSetting } from "./stored-setting";
import { defaultLang, TEXT, type Lang, type Text } from "./text";

const setting = storedSetting<Lang>("nightcamp-lang", ["th", "en"], () => defaultLang(navigator.languages), "th");

export const setLang = setting.set;

export const useLang = setting.use;

export const useText = (): Text => TEXT[useLang()];
