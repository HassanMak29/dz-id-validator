<div dir="rtl">

# dz-id-validator

> أدوات تحقّق بلغة TypeScript بدون أيّ اعتماديات للمعرّفات الجزائرية — السجل التجاري (RC)، رقم التعريف الجبائي (NIF)، رقم التعريف الإحصائي (NIS)، رقم بطاقة التعريف الوطنية (NIN)، أرقام الهاتف ‎+213‎، و‎IBAN‎ الجزائري.

[![CI](https://github.com/HassanMak29/dz-id-validator/actions/workflows/ci.yml/badge.svg)](https://github.com/HassanMak29/dz-id-validator/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/dz-id-validator.svg)](https://www.npmjs.com/package/dz-id-validator)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

🇩🇿 مبنيّ من أجل منظومة المطوّرين الجزائريين. **[English](./README.md)**

- **بدون اعتماديات** — حجم صغير، قابل للـ tree-shaking، يعمل في المتصفّح وفي Node.
- **بناء مزدوج ESM + CJS** مع أنواع TypeScript كاملة.
- **نتائج غنية** — كل دالة تعيد سبب الفشل والبيانات المُستخلصة (الولاية، المتعامل، رقم الحساب…).

## التثبيت

<div dir="ltr">

```bash
npm install dz-id-validator
```

</div>

## البداية السريعة

<div dir="ltr">

```ts
import {
  validateIBAN,
  validatePhone,
  isValidNIF,
  validateRC,
} from "dz-id-validator";

validateIBAN("DZ16 0079 9999 0001 2345 6789");
// { valid: true, type: "iban", normalized: "DZ1600799999000123456789", ... }

validatePhone("0661 23 45 67");
// { valid: true, type: "mobile", normalized: "+213661234567",
//   meta: { operator: "Mobilis", ... } }

isValidNIF("160001234567890"); // true

validateRC("16/16-0123456 B");
// { valid: true, type: "rc", meta: { wilaya: "16", legalForm: "B", ... } }
```

</div>

## ما الذي يتمّ التحقّق منه

| المعرّف                                     | الدالة             | القاعدة                                         |
| ------------------------------------------ | ------------------ | ----------------------------------------------- |
| **RC** — السجل التجاري                     | `validateRC`       | بنية `YY/WW-SSSSSSS[ L]`؛ رمز الولاية `01`–`58` |
| **NIF** — رقم التعريف الجبائي              | `validateNIF`      | 15 رقمًا                                         |
| **NIS** — رقم التعريف الإحصائي             | `validateNIS`      | 15 رقمًا                                         |
| **NIN** — بطاقة التعريف الوطنية البيومترية | `validateNIN`      | 18 رقمًا                                         |
| **الهاتف النقّال**                          | `validateMobile`   | ‎+213‎ يبدأ بـ `5x`/`6x`/`7x`                   |
| **الهاتف الثابت**                          | `validateLandline` | ‎+213‎ ترميز المناطق `2x`/`3x`/`4x`             |
| **هاتف** (أيّهما)                           | `validatePhone`    | نقّال أو ثابت                                    |
| **IBAN الجزائري**                          | `validateIBAN`     | `DZ` + 24 خانة، تحقّق ISO 7064 MOD-97-10         |

## شكل النتيجة

كل دالة `validate*` تُعيد كائن `ValidationResult`:

<div dir="ltr">

```ts
interface ValidationResult<Meta> {
  valid: boolean;
  type: "rc" | "nif" | "nis" | "nin" | "phone" | "mobile" | "landline" | "iban";
  input: string; // المُدخل الأصلي
  normalized?: string; // الصيغة المعيارية عند الصحّة
  errors: { code: string; message: string }[];
  meta?: Meta; // التفاصيل المُستخلصة
}
```

</div>

## دوال مساعدة منطقية (boolean)

<div dir="ltr">

```ts
import {
  isValidRC,
  isValidNIF,
  isValidNIS,
  isValidNIN,
  isValidPhone,
  isValidMobile,
  isValidLandline,
  isValidIBAN,
} from "dz-id-validator";

isValidMobile("+213771234567"); // true
```

</div>

## دوال مساعدة للهاتف و IBAN

<div dir="ltr">

```ts
import { normalizePhone, formatPhone, formatIBAN } from "dz-id-validator";

normalizePhone("0661234567"); // "+213661234567"
formatPhone("0661234567"); // "0661 23 45 67"
formatIBAN("DZ1600799999000123456789"); // "DZ16 0079 9999 0001 2345 6789"
```

</div>

تُقبَل الصيغ ‎+213…‎ و‎00213…‎ و‎0213…‎ والصفر البادئ أو الرقم المجرّد. تُتجاهل المسافات والنقاط والشُّرَط والأقواس.

## ملاحظات وافتراضات

- **RC وNIF وNIS وNIN** لا تملك مجموع تحقّق عمومي، لذا فالتحقّق **بنيويّ** (الصيغة + الطول + مجال الولاية حيث ينطبق)، وهو يلتقط الغالبية العظمى من الأخطاء.
- **IBAN الجزائري**: الجزائر ليست (بعدُ) ضمن سجلّ ISO 13616 الرسمي. تَصدُر البنوك صيغة عمليّة مشتقّة من رقم الحساب RIB المكوّن من 20 خانة: `DZ` + خانتا تحقّق + 20 خانة = **24 محرفًا**، مع تحقّق ISO 7064 MOD-97-10 القياسي.
- **متعامل الهاتف** يُستنتَج من مجال الرقم الأصلي؛ ولمّا كانت الأرقام قابلة للنقل بين المتعاملين فاعتبِرْه إشارة لا ضمانًا.

## التطوير

<div dir="ltr">

```bash
npm install
npm run typecheck
npm test
npm run build
```

</div>

## الرخصة

[MIT](./LICENSE) © HassanMak29

</div>
