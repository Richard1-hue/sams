# SAMS: setting up a new school

Keep this file in the **private** repo (`isms`), never in a public one.

## 1. How it fits together

Each school gets its own copy of everything. No school can reach another school's data.

| Part | Where it lives | One per school |
|---|---|---|
| Database | Google Sheet | Yes |
| App code | Apps Script attached to that Sheet | Yes |
| Install shell | A public GitHub repo | Yes |

## 2. How the app knows which database to use

There is **no database ID or token to edit**. Line 1 of `Code.js` (`Code.gs` in the editor) is:

```javascript
const SPREADSHEET = SpreadsheetApp.getActiveSpreadsheet();
```

It means "use the Sheet this script is attached to". So:

- Copy the Sheet, and the copied script uses the copied Sheet.
- Leave that line as it is.
- In `OscarLibrary`, keep `var OSCAR_LOG_SPREADSHEET_ID_ = '';` empty. If it holds another school's ID, questions are logged in their Sheet.

The only link you change between schools is in the shell's `config.js`.

## 3. Database structure

Tab names must match exactly. Columns are read **by position**, so never reorder or insert columns. Row 1 is the header.

### USERS
| A | B | C | D | E |
|---|---|---|---|---|
| Username | Email | Serial Number | Role | Status |

- Role: `ADMIN` or `STAFF`. Status: `ACTIVE` or `INACTIVE`.
- Format column C as **Plain text** so leading zeros are kept.
- Type the first `ADMIN` row by hand. The app only creates `STAFF` accounts.

### CLASSES
| A | B |
|---|---|
| Class | Status |

Status is `ACTIVE` or `INACTIVE`. Classes can be added from the admin dashboard.

### ATTENDANCE (19 columns, filled by the app)
| Col | Name | Col | Name |
|---|---|---|---|
| A | Timestamp | K | Girls Present |
| B | Date | L | Girls Absent |
| C | Staff | M | Girls Present % |
| D | Class | N | Girls Absent % |
| E | Boys Total | O | Total Students |
| F | Boys Present | P | Total Present |
| G | Boys Absent | Q | Total Absent |
| H | Boys Present % | R | Attendance % |
| I | Boys Absent % | S | Absence % |
| J | Girls Total | | |

### Other tabs
| Tab | Columns | Notes |
|---|---|---|
| SETTINGS | none | Named in the code but not used yet |
| ACTIVITY_LOG | Time, User, Action, Detail | Created automatically |
| Oscar_Unanswered | Time, User, Role, Question, Normalised, Suggested, Status | Created automatically |

## 4. Make a clean template (once)

Never give a school a copy of another school's Sheet: it carries their data.

1. Create a new blank Google Sheet named `SAMS Template`.
2. Open **Extensions > Apps Script**.
3. Add every code file from your working project, with the same names: `Code`, `PdfReport.gs`, `OscarLibrary`, `OscarPlus`, and the HTML files `index`, `oscar`, `pdf-report`, `school-details`.
   - Copy `index` from your **working Apps Script project**, not the `index.html` in GitHub's latest files, which is only a frame.
4. In **Project Settings**, show `appsscript.json` and copy yours into it.
5. Add a script file named `Setup`, paste this, and run `setupNewSchool` once:

```javascript
function setupNewSchool() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tabs = {
    USERS: ['Username', 'Email', 'Serial Number', 'Role', 'Status'],
    CLASSES: ['Class', 'Status'],
    ATTENDANCE: ['Timestamp', 'Date', 'Staff', 'Class',
      'Boys Total', 'Boys Present', 'Boys Absent', 'Boys Present %', 'Boys Absent %',
      'Girls Total', 'Girls Present', 'Girls Absent', 'Girls Present %', 'Girls Absent %',
      'Total Students', 'Total Present', 'Total Absent', 'Attendance %', 'Absence %'],
    SETTINGS: []
  };
  Object.keys(tabs).forEach(function (name) {
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    const head = tabs[name];
    if (head.length && sheet.getLastRow() === 0) {
      sheet.appendRow(head);
      sheet.setFrozenRows(1);
    }
  });
  ss.getSheetByName('USERS').getRange('C:C').setNumberFormat('@');
}
```

## 5. Set up each new school

### A. Database and app
1. Open the template and choose **File > Make a copy**. Name it `SAMS - School Name`. The script is copied with it.
2. Keep sharing **Restricted**.
3. In `USERS`, add the admin: username, email, a long random serial number, `ADMIN`, `ACTIVE`.
4. Open **Extensions > Apps Script** and change the items in section 6.
5. **Deploy > New deployment > Web app**. Execute as **Me**, access **Anyone**.
6. Approve the permissions and copy the link ending in `/exec`.

The copy does not keep the old deployment, so each school gets its own link.

### B. GitHub shell
1. Create a **public** repo, for example `sams-schoolname`.
2. Upload the shell files (`index.html`, `config.js`, `manifest.webmanifest`, `sw.js`, `icons/`).
3. Edit `config.js` and paste the school's link:

```javascript
window.SAMS_APP_URL = "https://script.google.com/macros/s/SCHOOL_LINK_HERE/exec";
```

4. **Settings > Pages > Deploy from a branch > main, / (root)**.
5. The school's address is `https://YOUR-USERNAME.github.io/sams-schoolname/`.

Copy the shell only. Never put your Apps Script code in a public repo.

## 6. What to change for each school

| What | File | Change |
|---|---|---|
| Name, motto, logo | `school-details.html` | The values inside `window.SCHOOL` |
| School name in Oscar's replies | `OscarLibrary` | Search for `St Michael` and replace every match (4 places) |
| Time zone | `appsscript.json` | `"timeZone"`, for example `Africa/Kigali` |
| Sheet time zone | Sheet: **File > Settings** | Same time zone as above |
| App link | `config.js` in the shell | The school's `/exec` link |
| Name under the icon (optional) | `manifest.webmanifest` | `"short_name"` |

For the logo, use a direct image link, as explained inside `school-details.html`.

## 7. Updating a school later

1. Paste the changed code into that school's Apps Script.
2. **Deploy > Manage deployments > pencil > New version**. The link stays the same.

Do not use **New deployment** for updates, or the link changes.

## 8. Test before handover

- [ ] Admin and teacher can sign in
- [ ] A class can be added
- [ ] A teacher can submit, and a second submission for that class and day is refused
- [ ] The row appears in **this** school's Sheet
- [ ] Oscar names the right school
- [ ] CSV, print and PDF work
- [ ] Install works on Android, iPhone and a computer

## 9. Before you take money

- **Hosting:** GitHub Pages rules do not allow free hosting of a commercial software service. Move the shell to a host that permits commercial use.
  https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- **Security:** serial numbers are stored as plain text and login attempts are not limited. Fix both, and add admin 2FA.
- **Ownership:** decide whose Google account owns each school's Sheet. The owner can read everything.
- **Icon:** confirm you are allowed to use it commercially.
