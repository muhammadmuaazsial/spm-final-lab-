# CUI Sahiwal Campus Complaint Portal

A local university course project for submitting facility complaints and managing their status. The application uses React/Vite, Node.js/Express, and a local MySQL database. It has only the Student and Administrator roles, three functional modules, and two database tables.

## Folder structure

```text
client/
  public/logo.png             Official logo supplied with the project
  src/App.jsx                 Login, registration and role-specific pages
  src/api.js                  Local API requests
  src/styles.css              Responsive campus-colour styling
  package.json                React and Vite scripts/dependencies
server/
  src/index.js                Express setup and API startup
  src/db.js                   Local MySQL connection pool
  src/passwords.js            Built-in scrypt password hashing
  src/validation.js           Shared category, status and input rules
  src/routes/auth.js          Registration, login, session and logout
  src/routes/complaints.js    Student complaint submission
  src/routes/admin.js         Admin table, status updates and summary
  .env.example                 Local server configuration template
database.sql                  Two-table schema and sample accounts
README.md                     Setup, demonstration and test cases
```

## Requirements

- Node.js and npm
- MySQL Community Server running on this computer
- A terminal with access to the project folder

No cloud resources, external APIs, remotely hosted fonts, or CDNs are used.

## 1. Create the local database

1. Start the local MySQL server.
2. From the project root, run:

   ```powershell
   cmd.exe /c "mysql -u root -p < database.sql"
   ```

   Enter your local MySQL root password when prompted. The script creates the `campus_complaints` database, its two tables, and three sample accounts. Running it again updates those sample accounts; it does not delete complaint records.
3. If your local MySQL root account has no password, use `cmd.exe /c "mysql -u root < database.sql"`.

### Sample sign-in accounts

| Role | Registration number | Password |
|---|---|---|
| Administrator | `ADMIN-001` | `Admin123!` |
| Student | `FA23-BSE-026` | `Student123!` |
| Student | `FA23-BSE-027` | `Student223!` |

These are demonstration credentials. Passwords are stored as salted scrypt hashes.

## 2. Configure and start the backend

Open a terminal in `server/`:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set `DB_PASSWORD` to the password for your local MySQL user. Replace `SESSION_SECRET` with a long random value. The default database name, host, and port match `database.sql` and a standard local MySQL installation.

Install dependencies and run the API:

```powershell
npm install
npm run dev
```

The API listens on `http://localhost:3001`. Its terminal shows a startup message; database-backed requests need MySQL to be running.

## 3. Start the frontend

Open a second terminal in `client/`:

```powershell
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Keep both the backend and local MySQL running while using the app.

## Module walkthrough

### Module 1 — Login and registration

- Register using a name, registration number in `FA23-BSE-026` format, password, and confirmation.
- Public registration always creates a Student account and signs it in.
- The Administrator account is seeded by `database.sql`.
- After login, the role determines which page is accessible. The server checks roles on protected endpoints as well as the frontend routes.
- Try a made-up registration format and then register the same valid number twice to see the validation and duplicate-number messages.
- Log out using the button in the header.

### Module 2 — Student complaint submission

- Sign in as a Student and submit a category, location, title, and description.
- All four fields are required; the server repeats validation even if browser validation is bypassed.
- The database assigns the submission date and sets new complaints to `Pending`.
- Check the success message, then sign in as the Administrator to see the record.

### Module 3 — Administrator management

- Sign in as `ADMIN-001`.
- Review all complaints and their student, category, location, title, description, and date.
- Change a complaint's status to `In Progress` or `Resolved`.
- The table and totals by status and category refresh after a successful update.

## Test cases

Run these checks through the local app after starting MySQL, the backend, and the frontend. Leave the last two columns blank until you perform your own test run.

| ID | Description | Steps | Expected result | Actual result | Pass/fail |
|---|---|---|---|---|---|
| TC-01 | Student submits a valid complaint | Sign in as `FA23-BSE-026`; fill all fields with valid values; submit; sign in as Administrator and inspect the row. | Complaint is saved with `Pending` status and a submission date. |  |  |
| TC-02 | Complaint fields are empty (negative) | Sign in as a Student; leave required complaint fields empty; submit. | Submission is blocked and a required-field validation message is shown. |  |  |
| TC-03 | Administrator changes complaint status | Sign in as Administrator; change a complaint from `Pending` to `Resolved`. | The row shows `Resolved`; Pending/Resolved totals update accordingly. |  |  |
| TC-04 | Student registration succeeds | Register a new name, unused number such as `FA24-BSE-099`, and matching password confirmation. | A Student account is created and the student page opens. |  |  |
| TC-05 | Invalid and duplicate registration are rejected (negative) | Attempt registration with an invalid number such as `abc`; then register `FA23-BSE-026` again. | Invalid format is rejected; duplicate number is rejected with a clear message. |  |  |

## Three-day implementation plan

- **Day 1:** Install local prerequisites; configure MySQL; create the schema and sample accounts; implement registration, login and role checks.
- **Day 2:** Implement the student complaint form, validation, and database submission.
- **Day 3:** Implement administrator status management and summary; verify the required test cases; finish setup documentation.
