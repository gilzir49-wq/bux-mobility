# BUX Mobility — מיפוי הגוף 🦌

כלי ראשוני (PWA) לטיפול בכאבים ומגבלות תנועה מאימונים, ל-**CrossFit BUX**.
המתאמן מסמן על דמות גוף איפה כואב ובאילו תנועות, אומר כמה זמן יש לו — ומקבל
**פרוטוקול מובנה ובטוח** של שחרור רקמות, ניידות, גמישות, טווח תנועה, הפעלה
וחיזוק, לפני ואחרי אימון.

> ⚠️ זהו כלי חינוכי לעזרה ראשונית בלבד. הוא **אינו אבחון רפואי** ואינו מחליף
> פיזיותרפיסט, רופא או טיפול מקצועי.

## מה מיוחד כאן

- **מנוע המלצות דטרמיניסטי** (לא AI) מעל ספריית תרגילים מקצועית ובדוקה
  (~86 תרגילים) — עובד לגמרי אופליין, בלי שום קריאת רשת, בלי שום נתון שיוצא
  מהמכשיר, וממליץ **רק** על תרגילים בטוחים ומאושרים מראש.
- **סינון בטיחות (Red Flags)**: כאב חד/מקרין/נימול/נפיחות/חוסר יציבות → מסלול
  עדין בלבד (ניידות, שחרור רקמות, טווח תנועה — ללא עומס וללא קצה טווח).
- **טיימרים, צ׳קליסט "בוצע", התקדמות, החלפת תרגיל, היסטוריית מפגשים** —
  הכול ב-LocalStorage.
- עברית RTL, מונחי CrossFit נשארים באנגלית, נגישות ויעדי מגע גדולים.

## הרצה מקומית

```bash
npm install
npm run dev      # http://localhost:3000
```

בדיקת תקינות המנוע (3,600+ בדיקות על מאות צירופי קלט):

```bash
npx --yes tsx scripts/audit-engine.mjs
```

## בנייה (Static export)

```bash
npm run build    # מפיק את התיקייה out/ (אתר סטטי)
```

## פריסה

### GitHub Pages (ברירת המחדל)

הריפו כולל `.github/workflows/deploy.yml`. כל `push` ל-`main` בונה ופורס
אוטומטית. הפעלה חד-פעמית:

```bash
gh repo create bux-mobility --public --source=. --remote=origin --push
gh api -X POST repos/<owner>/bux-mobility/pages -f build_type=workflow
```

האתר עולה ב-`https://<owner>.github.io/bux-mobility/`. ה-workflow מזריק
`NEXT_PUBLIC_BASE_PATH=/bux-mobility` בזמן הבנייה כדי שהנכסים ייטענו תחת
תת-הנתיב.

### Cloudflare Pages / Vercel

מארחים את התיקייה `out/` בשורש הדומיין. במקרה הזה **אין** להגדיר
`NEXT_PUBLIC_BASE_PATH` (האתר מוגש מהשורש):

- **Cloudflare Pages**: Build command `npm run build`, Output dir `out`,
  ללא base-path env.
- **Vercel**: Framework Preset = Next.js (Static Export). Output `out`,
  ללא base-path env.

## מבנה

```
app/                 layout + page.tsx (מכונת מצבים של המסכים)
components/           מסכים, דמות הגוף, כרטיס תרגיל, אייקונים
components/screens/   Welcome / BodyMap / Detail / RedFlag / TimeContext /
                     Building / Protocol / History / HowItWorks
lib/types.ts         טיפוסי הליבה
lib/regions.ts       אזורי גוף + מיפוי תנועות
lib/exercises.ts     ספריית התרגילים הבדוקה
lib/engine.ts        מנוע ההמלצות (ניקוד, סדר, תקציב זמן, red-flag, swap)
lib/storage.ts       שמירת מפגשים ב-LocalStorage
lib/share.ts         שיתוף (Web Share + נפילה ל-clipboard)
scripts/audit-engine.mjs  בדיקת אינווריאנטות של המנוע
```

Let&rsquo;s Go BUX 🦌
