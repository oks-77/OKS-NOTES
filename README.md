[README.md](https://github.com/user-attachments/files/36783478/README.md)
# OKS NOTES V18

## التشغيل على Windows

1. ثبّت Node.js 24 وفك الضغط على المشروع في مجلد جديد.
2. افتح المجلد اللي فيه package.json في VS Code.
3. من Terminal شغّل npm.cmd run dev وافتح http://127.0.0.1:3000 في المتصفح.
4. اضغط My account ثم Log in. أول مرة اختار اسم مستخدم وكلمة مرور جديدة ثم إنشاء حساب محلي. من بعد استعمل تسجيل الدخول. افتح البروفايل باش تلقى تسجيل الخروج.
5. الحسابات والمهام والصور المحلية محفوظة في .local/notes.sqlite. احتفظ بنسخة من المجلد .local بعد إيقاف السيرفر. لا ترفعه على GitHub.

## Development

Run `npm run dev` from this folder with Node 24. Restart to rebuild after edits. No npm dependencies are needed for the local server. Use the same browser address each time. Sessions expire after eight hours or a server restart. The local login is for development on your own machine. It has no email verification or password recovery. The local ID ending in @local.invalid is a generated identifier.

For a hosted build run `npm run build`. ChatGPT Sites supplies authentication, D1 as DB and R2 as BUCKET. The local server is separate from the hosted Worker. Local users do not sign into the live site or copy its data. Use Export backup and Import backup to transfer tasks and notes manually. Configure GEMINI_API_KEY in the server environment if desired.

## Independent hosting and GitHub

Read SELF-HOSTING.md before deployment. Keep the existing LICENSE in oks-77/OKS-NOTES if present. Do not overwrite it with this package's MIT file. Keep data-export/ private and outside any public upload. Original V18 copies of this README and .gitignore are in originals/.
